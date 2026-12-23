import { GoogleGenAI } from '@google/genai';

interface VoiceRequestBody {
  lineId?: unknown;
  text?: unknown;
  style?: unknown;
  language?: unknown;
}

interface NodeLikeReq {
  method?: string;
  body?: VoiceRequestBody | string;
}

interface NodeLikeRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => NodeLikeRes;
  json: (payload: Record<string, unknown>) => void;
}

// Per-instance cache & serialization to prevent concurrent Gemini TTS rate-limit bursts
const voiceCache = new Map<string, string>();
const inFlightTts = new Map<string, Promise<string | null>>();
let ttsQueue: Promise<void> = Promise.resolve();
let rateLimitedUntil = 0;

function enqueueTts<T>(fn: () => Promise<T>): Promise<T> {
  const run = ttsQueue.then(fn, fn);
  ttsQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

export default async function handler(req: NodeLikeReq, res: NodeLikeRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY),
      cachedLines: voiceCache.size,
      rateLimited: Date.now() < rateLimitedUntil,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  let parsedBody: VoiceRequestBody = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as VoiceRequestBody;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body;
  }

  const lineId = typeof parsedBody.lineId === 'string' ? parsedBody.lineId.trim() : '';
  const text = typeof parsedBody.text === 'string' ? parsedBody.text.trim() : '';
  const language =
    parsedBody.language === 'hi-IN' || parsedBody.language === 'en-IN'
      ? parsedBody.language
      : 'en-IN';
  const style =
    typeof parsedBody.style === 'string' && parsedBody.style.trim()
      ? parsedBody.style.trim()
      : 'Close-mic, dry studio recording with zero echo or reverb. Cold, chilling, sorrowful Indian woman speaking softly with natural emotional breath and clear pronunciation';

  if (!lineId || !text) {
    res.status(400).json({ error: 'lineId and text are required' });
    return;
  }

  const cached = voiceCache.get(lineId);
  if (cached) {
    res.status(200).json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('[api/voice] GEMINI_API_KEY is not configured in Vercel environment variables.');
    res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server' });
    return;
  }

  if (Date.now() < rateLimitedUntil) {
    const retryAfterSec = Math.max(1, Math.ceil((rateLimitedUntil - Date.now()) / 1000));
    res.status(429).json({ error: 'TTS rate limit cooldown active', retryAfterSec });
    return;
  }

  const audioAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  try {
    let pending = inFlightTts.get(lineId);
    if (!pending) {
      pending = enqueueTts(async () => {
        const again = voiceCache.get(lineId);
        if (again) return again;
        if (Date.now() < rateLimitedUntil) return null;

        const interaction = await audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language,
                voice: 'Kore',
              },
            ],
          },
          store: false,
        });

        const audioData = interaction.output_audio?.data ?? null;
        if (audioData) {
          voiceCache.set(lineId, audioData);
        }
        return audioData;
      }).finally(() => {
        inFlightTts.delete(lineId);
      });
      inFlightTts.set(lineId, pending);
    }

    const audioData = await pending;
    if (!audioData) {
      if (Date.now() < rateLimitedUntil) {
        res.status(429).json({ error: 'TTS rate limit cooldown active' });
        return;
      }
      res.status(502).json({ error: 'No audio returned from Gemini TTS' });
      return;
    }

    res.status(200).json({ audioBase64: audioData, mimeType: 'audio/wav', cached: false });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS generation failed';
    if (/429|rate limit|quota/i.test(message)) {
      const match = message.match(/retry in\s+(\d+)s/i);
      const waitSec = match ? Number(match[1]) + 2 : 45;
      rateLimitedUntil = Date.now() + waitSec * 1000;
      console.warn(`[api/voice] Rate limited, cooling down for ${waitSec}s`);
      res.status(429).json({ error: 'TTS rate limit exceeded', retryAfterSec: waitSec });
      return;
    }
    console.error('[api/voice] Gemini TTS error:', message);
    res.status(500).json({ error: message });
  }
}
