import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Dedicated v1beta audio client for Gemini TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory audio cache + request serialization to avoid concurrent TTS rate-limit bursts
interface CachedVoiceEntry {
  audioBase64: string;
  mimeType: string;
}
const voiceCache = new Map<string, CachedVoiceEntry>();
const inFlightTts = new Map<string, Promise<CachedVoiceEntry | null>>();
let ttsQueue: Promise<void> = Promise.resolve();
let rateLimitedUntil = 0;

function makeCacheKey(lineId: string, language: string, text: string, style: string): string {
  return `${lineId}::${language}::${text}::${style}`;
}

function enqueueTts<T>(fn: () => Promise<T>): Promise<T> {
  const run = ttsQueue.then(fn, fn);
  ttsQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/voice', async (req, res) => {
    const body = req.body as {
      lineId?: string;
      text?: string;
      style?: string;
      language?: string;
    };

    const lineId = typeof body.lineId === 'string' ? body.lineId.trim() : '';
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const language =
      body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'en-IN';
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim()
        : 'Close-mic, dry studio recording with zero echo or reverb. Cold, chilling, sorrowful Indian woman speaking softly with natural emotional breath and clear pronunciation';

    if (!lineId || !text) {
      res.status(400).json({ error: 'lineId and text are required' });
      return;
    }

    const cacheKey = makeCacheKey(lineId, language, text, style);
    const cached = voiceCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached.audioBase64, mimeType: cached.mimeType, cached: true });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server' });
      return;
    }

    if (Date.now() < rateLimitedUntil) {
      const retryAfterSec = Math.max(1, Math.ceil((rateLimitedUntil - Date.now()) / 1000));
      res.status(429).json({ error: 'TTS rate limit cooldown active', retryAfterSec });
      return;
    }

    try {
      let pending = inFlightTts.get(cacheKey);
      if (!pending) {
        pending = enqueueTts(async () => {
          const again = voiceCache.get(cacheKey);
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

          const outputAudio = interaction.output_audio as { data?: string; mime_type?: string } | undefined;
          const audioData = outputAudio?.data ?? null;
          if (audioData) {
            const entry: CachedVoiceEntry = {
              audioBase64: audioData,
              mimeType: outputAudio?.mime_type || 'audio/wav',
            };
            voiceCache.set(cacheKey, entry);
            return entry;
          }
          return null;
        }).finally(() => {
          inFlightTts.delete(cacheKey);
        });
        inFlightTts.set(cacheKey, pending);
      }

      const result = await pending;
      if (!result) {
        if (Date.now() < rateLimitedUntil) {
          res.status(429).json({ error: 'TTS rate limit cooldown active' });
          return;
        }
        res.status(502).json({ error: 'No audio returned from Gemini TTS' });
        return;
      }

      res.json({ audioBase64: result.audioBase64, mimeType: result.mimeType, cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      if (/429|rate limit|quota/i.test(message)) {
        const match = message.match(/retry in\s+(\d+)s/i);
        const waitSec = match ? Number(match[1]) + 2 : 45;
        rateLimitedUntil = Date.now() + waitSec * 1000;
        res.status(429).json({ error: 'TTS rate limit exceeded', retryAfterSec: waitSec });
        return;
      }
      console.error('Gemini TTS error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/voice', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY),
      cachedLines: voiceCache.size,
      rateLimited: Date.now() < rateLimitedUntil,
    });
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Manjulika server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
