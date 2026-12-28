import { FloorLevel, PlayerPromptTopic } from './types';

export interface VoiceLineDef {
  id: string;
  text: string;
  subtitle: string;
  style: string;
  language: 'hi-IN' | 'en-IN';
}

export type VoiceContext =
  | 'patrol'
  | 'chase'
  | 'hiding_near'
  | 'relic_taken'
  | 'door_unlocked'
  | 'exorcism';

export type VoiceStatus = 'ready' | 'fallback' | 'loading' | 'unavailable';

export interface AudioVolumes {
  master: number;
  music: number;
  voice: number;
  sfx: number;
  muted: boolean;
}

const CRYING_CLIPS: VoiceLineDef[] = [
  {
    id: 'cry_soft_1',
    text: 'Kyun... kyun band kar diya mujhe is andhere mein... bahut thand hai... koi toh suno...',
    subtitle: '[Manjulika weeps softly in the dark...]',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Heartbroken Indian woman sobbing quietly with shaky tearful breathing, fragile grieving voice, deeply human and emotional, slow pacing, crisp intelligible speech',
    language: 'hi-IN',
  },
  {
    id: 'cry_soft_2',
    text: 'Mere ghungroo... mere pairon ki zanjeer... mujhe azaad kar do... please...',
    subtitle: '[A trembling, tearful sob breaks the silence...]',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Sorrowful young Indian woman weeping softly in Hindi, choked voice breaking with quiet tears and soft gasps, haunting, clear and tragic',
    language: 'hi-IN',
  },
];

const VOICE_LINES: Record<VoiceContext, VoiceLineDef[]> = {
  patrol: [
    {
      id: 'patrol_1',
      text: 'Kahan chhupe ho... meri payal ki aawaaz aa rahi hai na... main tumhe dhoondh lungi...',
      subtitle: '“Kahan chhupe ho... meri payal ki aawaaz aa rahi hai na...”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Chilling intimate Indian woman whispering slowly, cold yet deeply unsettling natural human tone, crisp and intelligible',
      language: 'hi-IN',
    },
    {
      id: 'patrol_2',
      text: 'Koi nahi jaata yahan se... sab mujhe yahin chhod gaye...',
      subtitle: '“Koi nahi jaata yahan se... sab mujhe yahin chhod gaye...”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Eerie, mournful Indian woman speaking with quiet grief and dark menace, soft and crystal clear',
      language: 'hi-IN',
    },
    {
      id: 'patrol_3',
      text: 'Come out... do not be afraid of the dark... let me see your face once...',
      subtitle: '“Come out... let me see your face once...”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Soft, cold, unsettling Indian female whisper right near the ear, slow measured cadence, clear speech',
      language: 'en-IN',
    },
  ],
  chase: [
    {
      id: 'chase_1',
      text: 'Mil gaye tum! Ab kahin nahi bhaag sakte! Meri haveli mein koi nahi bachta!',
      subtitle: '“Mil gaye tum! Ab kahin nahi bhaag sakte!”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Fierce, breathless, furious Indian woman shouting in raw rage and dread, sharp and completely clear with no room tail',
      language: 'hi-IN',
    },
    {
      id: 'chase_2',
      text: 'Found you! Stay here in the dark with me forever!',
      subtitle: '“Found you! Stay here in the dark with me forever!”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Intense, frantic, heartbroken yet terrifying Indian female voice, dry and direct with zero reverb',
      language: 'en-IN',
    },
  ],
  hiding_near: [
    {
      id: 'hide_1',
      text: 'Lakdi ke peeche saans rokne se kuch nahi hoga... mujhe tumhari dhadkan sunai de rahi hai...',
      subtitle: '“Lakdi ke peeche saans rokne se kuch nahi hoga...”',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Razor-close menacing Indian female whisper, slow chilling breaths, crisp and intimate with no room ambiance',
      language: 'hi-IN',
    },
    {
      id: 'hide_2',
      text: 'I can hear your heartbeat inside that almirah... open the door...',
      subtitle: '“I can hear your heartbeat inside that almirah...”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Very quiet, direct, eerie Indian woman whisper with cold softness, zero delay',
      language: 'en-IN',
    },
  ],
  relic_taken: [
    {
      id: 'relic_1',
      text: 'Mat chhuo mera shringaar! Wapas rakh do use... abhi!',
      subtitle: '“Mat chhuo mera shringaar! Wapas rakh do!”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Enraged, devastated Indian woman shouting in anguish and fury, direct vocal with no reverb tail',
      language: 'hi-IN',
    },
  ],
  door_unlocked: [
    {
      id: 'unlock_1',
      text: 'Kisne khola mera kamra... ab tum kabhi bahar nahi jaa paoge...',
      subtitle: '“Kisne khola mera kamra... ab tum bahar nahi jaoge...”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Cold, trembling, ominous Indian female voice reacting with quiet shock and dark anger, sharp and clear',
      language: 'hi-IN',
    },
  ],
  exorcism: [
    {
      id: 'exorcism_1',
      text: 'Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe... mukti de do!',
      subtitle: '“Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe!”',
      style:
        'Close-mic, dry studio recording with zero echo or reverb. Agonized, desperate wailing Indian woman voice dissolving into raw tears, dry vocal with no room echo',
      language: 'hi-IN',
    },
  ],
};

const PLAYER_REPLY_LINES: Record<PlayerPromptTopic, VoiceLineDef> = {
  where: {
    id: 'reply_where',
    text: 'Main upar aur neeche har jagah hoon... aur ab bilkul tumhare peeche...',
    subtitle: '“Main upar aur neeche har jagah hoon... aur ab tumhare peeche...”',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Creepy, hushed Indian woman whispering directly behind the listener, natural breath, crisp speech',
    language: 'hi-IN',
  },
  story: {
    id: 'reply_story',
    text: 'Unhone mujhe shayan kaksha mein qaid kar diya tha... mera pyar cheen liya... meri payal aaj bhi roti hai...',
    subtitle: '“Unhone mujhe shayan kaksha mein qaid kar diya tha... meri payal aaj bhi roti hai...”',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Deeply sorrowful, weeping Indian woman trembling with grief and bitter betrayal, clear and intimate',
    language: 'hi-IN',
  },
  leave: {
    id: 'reply_leave',
    text: 'Mukhya Dwar tantra se band hai... yahan se aaj tak koi zinda nahi gaya...',
    subtitle: '“Mukhya Dwar tantra se band hai... yahan se koi zinda nahi gaya...”',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Dark quiet irony turning into a cold terrifying whisper, intelligible with zero reverb',
    language: 'hi-IN',
  },
  forgive: {
    id: 'reply_forgive',
    text: 'Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!',
    subtitle:
      '“Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!”',
    style:
      'Close-mic, dry studio recording with zero echo or reverb. Tragic, conflicted Indian woman voice shifting from tearful pleading to fierce anger, direct and clear',
    language: 'hi-IN',
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Centralized AudioManager for Manjulika.
 * Controls independent Music, Voice, and SFX buses, handles browser autoplay unlock,
 * prevents overlapping voice clips, integrates with /api/voice (Express & Vercel serverless),
 * and logs clear diagnostics for production debugging.
 */
export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private musicBus: GainNode | null = null;
  private voiceBus: GainNode | null = null;
  private voiceCompressor: DynamicsCompressorNode | null = null;
  private sfxBus: GainNode | null = null;
  private voicePanner: StereoPannerNode | null = null;
  private voiceDistanceFilter: BiquadFilterNode | null = null;

  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneOsc3: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;

  private audioBufferCache = new Map<string, AudioBuffer>();
  private inFlightFetches = new Map<string, Promise<AudioBuffer | null>>();
  private activeVoiceNodes: AudioBufferSourceNode[] = [];
  private activeVoiceGain: GainNode | null = null;
  private voiceToken = 0;

  private volumes: AudioVolumes = {
    master: 0.9,
    music: 0.72,
    voice: 1.0,
    sfx: 0.85,
    muted: false,
  };

  private started = false;
  private paused = false;
  private voiceHealthChecked = false;
  private voiceStatus: VoiceStatus = 'ready';
  private ttsCooldownUntil = 0;
  private speakingUntilMs = 0;

  private lastStepTime = 0;
  private lastGhungrooTime = 0;
  private lastHeartbeatTime = 0;
  private lastCryTime = 0;
  private lastSpeechTime = 0;
  private lastAmbientEventTime = 0;

  public async unlock(): Promise<boolean> {
    this.init();
    if (!this.ctx) {
      console.error('[AudioManager] Web Audio API is not supported in this browser.');
      return false;
    }

    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      this.applyBusGains();
      if (!this.voiceHealthChecked) {
        this.voiceHealthChecked = true;
        void this.checkVoiceEndpointHealth();
      }
      // Warm up one priority clip safely after unlock
      if (!this.audioBufferCache.has(CRYING_CLIPS[0].id)) {
        void this.preloadLine(CRYING_CLIPS[0]);
      }
      return this.ctx.state === 'running';
    } catch (err) {
      console.error('[AudioManager] Failed to resume AudioContext:', err);
      return false;
    }
  }

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch((err) => {
          console.warn('[AudioManager] AudioContext resume deferred until user gesture:', err);
        });
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      this.voiceStatus = 'unavailable';
      console.error('[AudioManager] No AudioContext available.');
      return;
    }

    try {
      this.ctx = new AudioCtx();
    } catch (err) {
      this.voiceStatus = 'unavailable';
      console.error('[AudioManager] Could not construct AudioContext:', err);
      return;
    }

    // Master + Independent Buses with gentle compression/limiting to prevent clipping
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volumes.muted ? 0 : this.volumes.master;

    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      this.masterCompressor = this.ctx.createDynamicsCompressor();
      this.masterCompressor.threshold.value = -8;
      this.masterCompressor.knee.value = 12;
      this.masterCompressor.ratio.value = 4;
      this.masterCompressor.attack.value = 0.005;
      this.masterCompressor.release.value = 0.14;
      this.masterGain.connect(this.masterCompressor);
      this.masterCompressor.connect(this.ctx.destination);
    } else {
      this.masterGain.connect(this.ctx.destination);
    }

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = this.volumes.music;
    this.musicBus.connect(this.masterGain);

    this.voiceBus = this.ctx.createGain();
    this.voiceBus.gain.value = this.volumes.voice;

    // Gentle voice compressor keeps whispered lines intelligible without sudden spikes
    if (typeof this.ctx.createDynamicsCompressor === 'function') {
      this.voiceCompressor = this.ctx.createDynamicsCompressor();
      this.voiceCompressor.threshold.value = -16;
      this.voiceCompressor.knee.value = 10;
      this.voiceCompressor.ratio.value = 3;
      this.voiceCompressor.attack.value = 0.006;
      this.voiceCompressor.release.value = 0.12;
      this.voiceBus.connect(this.voiceCompressor);
      this.voiceCompressor.connect(this.masterGain);
    } else {
      this.voiceBus.connect(this.masterGain);
    }

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.volumes.sfx;
    this.sfxBus.connect(this.masterGain);

    // Clean, DRY signal path for Manjulika's voice (NO reverb, NO delay, NO slapback echo)
    this.voiceDistanceFilter = this.ctx.createBiquadFilter();
    this.voiceDistanceFilter.type = 'lowpass';
    this.voiceDistanceFilter.frequency.value = 10500;
    this.voiceDistanceFilter.Q.value = 0.5;
    this.voicePanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (this.voicePanner) {
      this.voiceDistanceFilter.connect(this.voicePanner);
      this.voicePanner.connect(this.voiceBus);
    } else {
      this.voiceDistanceFilter.connect(this.voiceBus);
    }

    this.startAmbientMusic();
    this.applyBusGains();
    this.started = true;
    console.info('[AudioManager] Initialized successfully (state:', this.ctx.state, ')');
  }

  private async checkVoiceEndpointHealth(): Promise<void> {
    try {
      const res = await fetch('/api/voice', { method: 'GET' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        this.voiceStatus = 'fallback';
        console.error(
          `[AudioManager] /api/voice health check failed (status ${res.status}, content-type: "${contentType}"). ` +
            'Ensure api/voice.ts is deployed on Vercel and vercel.json routes /api/* properly.'
        );
        return;
      }
      const data = (await res.json()) as { configured?: boolean; rateLimited?: boolean };
      if (!data.configured) {
        this.voiceStatus = 'fallback';
        console.error(
          '[AudioManager] /api/voice is reachable, but GEMINI_API_KEY is NOT set in server environment variables. ' +
            'Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables and redeploy.'
        );
        return;
      }
      this.voiceStatus = 'ready';
      console.info('[AudioManager] /api/voice is healthy and configured.');
    } catch (err) {
      this.voiceStatus = 'fallback';
      console.warn('[AudioManager] /api/voice health check network error:', err);
    }
  }

  public getVoiceStatus(): VoiceStatus {
    return this.voiceStatus;
  }

  public setVolumes(next: Partial<AudioVolumes>): void {
    if (typeof next.master === 'number') this.volumes.master = clamp01(next.master);
    if (typeof next.music === 'number') this.volumes.music = clamp01(next.music);
    if (typeof next.voice === 'number') this.volumes.voice = clamp01(next.voice);
    if (typeof next.sfx === 'number') this.volumes.sfx = clamp01(next.sfx);
    if (typeof next.muted === 'boolean') this.volumes.muted = next.muted;
    this.applyBusGains();
  }

  public getVolumes(): AudioVolumes {
    return { ...this.volumes };
  }

  public setMuted(muted: boolean): void {
    this.volumes.muted = muted;
    this.applyBusGains();
  }

  public isMuted(): boolean {
    return this.volumes.muted;
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.stopActiveVoice();
    }
    this.applyBusGains();
  }

  public resetForNewGame(): void {
    this.stopActiveVoice();
    this.paused = false;
    this.lastStepTime = 0;
    this.lastGhungrooTime = 0;
    this.lastHeartbeatTime = 0;
    this.lastCryTime = 0;
    this.lastSpeechTime = 0;
    this.lastAmbientEventTime = 0;
    this.speakingUntilMs = 0;
    this.applyBusGains();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => {
        console.warn('[AudioManager] Resume on restart failed:', err);
      });
    }
  }

  public suspendForBackground(): void {
    if (!this.ctx) return;
    this.stopActiveVoice();
    if (this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {
        // Ignore suspend errors on restricted browsers
      });
    }
  }

  public resumeFromBackground(): void {
    if (!this.ctx || this.volumes.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Will resume on next explicit user touch/click gesture
      });
    }
    this.applyBusGains();
  }

  private applyBusGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const masterTarget = this.volumes.muted ? 0 : this.volumes.master;
    const pauseDuck = this.paused ? 0.25 : 1.0;

    this.masterGain?.gain.setTargetAtTime(masterTarget, now, 0.05);
    this.musicBus?.gain.setTargetAtTime(this.volumes.music * pauseDuck, now, 0.08);
    this.voiceBus?.gain.setTargetAtTime(this.paused ? 0 : this.volumes.voice, now, 0.05);
    this.sfxBus?.gain.setTargetAtTime(this.volumes.sfx * pauseDuck, now, 0.05);
  }

  public isSpeaking(): boolean {
    return performance.now() < this.speakingUntilMs;
  }

  public setSpatialListener(pan: number, proximity: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.voicePanner) {
      const clampedPan = Math.max(-0.92, Math.min(0.92, pan));
      this.voicePanner.pan.setTargetAtTime(clampedPan, now, 0.08);
    }
    if (this.voiceDistanceFilter) {
      // Keep voice intimate, bright, and intelligible (never muffled or distant)
      const cutoff = 4800 + Math.pow(clamp01(proximity), 1.1) * 7200;
      this.voiceDistanceFilter.frequency.setTargetAtTime(cutoff, now, 0.1);
    }
    // Duck ambient music gently while Manjulika speaks so dialogue stays crystal clear
    if (this.musicBus && !this.paused) {
      const duck = this.isSpeaking() ? 0.52 : 1.0;
      this.musicBus.gain.setTargetAtTime(this.volumes.music * duck, now, 0.12);
    }
    // Modulate tension drone subtly with danger proximity
    if (this.droneGain && !this.paused) {
      const targetDrone = 0.055 + clamp01(proximity) * 0.055;
      this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.25);
    }
  }

  public stopActiveVoice(): void {
    this.voiceToken += 1;
    const now = this.ctx?.currentTime ?? 0;
    if (this.activeVoiceGain && this.ctx) {
      try {
        this.activeVoiceGain.gain.cancelScheduledValues(now);
        this.activeVoiceGain.gain.setTargetAtTime(0.0001, now, 0.025);
      } catch {
        // ignore fade error
      }
    }
    const oldNodes = this.activeVoiceNodes;
    this.activeVoiceNodes = [];
    this.activeVoiceGain = null;
    for (const node of oldNodes) {
      try {
        node.stop(now + 0.06);
      } catch {
        // node may have already stopped
      }
    }
    this.speakingUntilMs = 0;
  }

  private async preloadLine(line: VoiceLineDef): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    const existing = this.audioBufferCache.get(line.id);
    if (existing) return existing;

    if (Date.now() < this.ttsCooldownUntil) {
      return null;
    }

    const inflight = this.inFlightFetches.get(line.id);
    if (inflight) return inflight;

    const promise = (async (): Promise<AudioBuffer | null> => {
      try {
        const res = await fetch('/api/voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lineId: line.id,
            text: line.text,
            style: line.style,
            language: line.language,
          }),
        });

        const contentType = res.headers.get('content-type') || '';

        if (res.status === 429) {
          const waitJson = contentType.includes('application/json')
            ? ((await res.json().catch(() => ({}))) as { retryAfterSec?: number })
            : {};
          const waitSec = waitJson.retryAfterSec ?? 25;
          this.ttsCooldownUntil = Date.now() + waitSec * 1000;
          console.warn(`[AudioManager] /api/voice rate-limited (429). Retrying after ${waitSec}s.`);
          return null;
        }

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          this.voiceStatus = 'fallback';
          console.error(
            `[AudioManager] /api/voice returned HTTP ${res.status} for line "${line.id}": ${errText.slice(0, 200)}`
          );
          return null;
        }

        if (!contentType.includes('application/json')) {
          this.voiceStatus = 'fallback';
          console.error(
            `[AudioManager] /api/voice returned unexpected content-type "${contentType}" (likely SPA rewrite hiding missing serverless function).`
          );
          return null;
        }

        const json = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!json.audioBase64 || !this.ctx) {
          console.error(`[AudioManager] /api/voice response missing audioBase64 for line "${line.id}".`);
          return null;
        }

        const binary = atob(json.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const decoded = await this.ctx.decodeAudioData(bytes.buffer.slice(0));
        this.audioBufferCache.set(line.id, decoded);
        this.voiceStatus = 'ready';
        console.info(`[AudioManager] Loaded Manjulika voice line "${line.id}" (${decoded.duration.toFixed(1)}s)`);
        return decoded;
      } catch (err) {
        this.voiceStatus = 'fallback';
        console.error(`[AudioManager] Failed to load/decode voice line "${line.id}":`, err);
        return null;
      } finally {
        this.inFlightFetches.delete(line.id);
      }
    })();

    this.inFlightFetches.set(line.id, promise);
    return promise;
  }

  private playDecodedVoiceBuffer(
    buffer: AudioBuffer,
    proximity: number,
    expectedToken?: number
  ): void {
    if (!this.ctx || !this.voiceBus || this.volumes.muted || this.paused) return;
    if (expectedToken !== undefined && expectedToken !== this.voiceToken) return;

    // Ensure AudioContext is running right before playback
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => console.warn('[AudioManager] Voice resume failed:', err));
    }

    // Strictly single dry voice playback — zero overlapping layers or echoes
    this.stopActiveVoice();
    const myToken = this.voiceToken;
    const now = this.ctx.currentTime;

    // Clean studio vocal shaping: roll off muddy rumble, subtle clarity boost for whispers
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 125;

    const mudCut = this.ctx.createBiquadFilter();
    mudCut.type = 'peaking';
    mudCut.frequency.value = 320;
    mudCut.Q.value = 1.2;
    mudCut.gain.value = -2.4;

    const presence = this.ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2800;
    presence.Q.value = 1.2;
    presence.gain.value = 2.8;

    const dryGain = this.ctx.createGain();
    const vol = Math.min(1.0, Math.max(0.55, 0.58 + proximity * 0.42));
    dryGain.gain.setValueAtTime(0.001, now);
    dryGain.gain.linearRampToValueAtTime(vol, now + 0.025);

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(hp);
    hp.connect(mudCut);
    mudCut.connect(presence);
    presence.connect(dryGain);

    if (this.voiceDistanceFilter) {
      dryGain.connect(this.voiceDistanceFilter);
    } else {
      dryGain.connect(this.voiceBus);
    }

    src.start(now);

    this.activeVoiceNodes = [src];
    this.activeVoiceGain = dryGain;
    this.speakingUntilMs = performance.now() + buffer.duration * 1000;

    // Gently duck music bed during speech
    if (this.musicBus) {
      this.musicBus.gain.setTargetAtTime(this.volumes.music * 0.52, now, 0.1);
    }

    src.onended = () => {
      try {
        src.disconnect();
        hp.disconnect();
        mudCut.disconnect();
        presence.disconnect();
        dryGain.disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
      if (this.voiceToken === myToken) {
        this.activeVoiceNodes = [];
        this.activeVoiceGain = null;
        this.speakingUntilMs = 0;
        if (this.musicBus && this.ctx && !this.paused) {
          this.musicBus.gain.setTargetAtTime(this.volumes.music, this.ctx.currentTime, 0.25);
        }
      }
    };
  }

  private startAmbientMusic(): void {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;

    // Low eerie tanpura / horror sub-drone
    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.07;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 175;
    this.droneFilter = filter;

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sawtooth';
    this.droneOsc1.frequency.setValueAtTime(44, now);

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.setValueAtTime(47.2, now);

    this.droneOsc3 = this.ctx.createOscillator();
    this.droneOsc3.type = 'sine';
    this.droneOsc3.frequency.setValueAtTime(65.41, now); // eerie fifth/C2 harmonic

    const osc3Gain = this.ctx.createGain();
    osc3Gain.gain.value = 0.28;

    this.droneOsc1.connect(filter);
    this.droneOsc2.connect(filter);
    this.droneOsc3.connect(osc3Gain);
    osc3Gain.connect(filter);
    filter.connect(this.droneGain);
    this.droneGain.connect(this.musicBus);

    this.droneOsc1.start(now);
    this.droneOsc2.start(now);
    this.droneOsc3.start(now);

    // Subtle looping courtyard night wind bed
    const windSec = 4;
    const windLen = Math.floor(this.ctx.sampleRate * windSec);
    const windBuf = this.ctx.createBuffer(1, windLen, this.ctx.sampleRate);
    const data = windBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < windLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.6;
    }

    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = windBuf;
    this.windSource.loop = true;

    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 260;
    this.windFilter.Q.value = 1.6;

    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.09;

    this.windSource.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.musicBus);
    this.windSource.start(now);
  }

  public updateAmbience(elapsedSec: number, danger: number, floor: FloorLevel = 0): void {
    if (!this.ctx || !this.sfxBus || this.paused) return;

    const now = this.ctx.currentTime;
    // Floor-aware acoustic shift: deeper rumble in Basement, slightly airier on First Floor
    const floorWindShift = floor === -1 ? -65 : floor === 1 ? 65 : 0;
    const floorDroneCutoff = floor === -1 ? 132 : floor === 1 ? 205 : 175;

    if (this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(floorDroneCutoff + danger * 70, now, 0.4);
    }

    // Gentle moving wind swell
    if (this.windFilter && this.windGain) {
      const swell = Math.max(95, 210 + floorWindShift + Math.sin(elapsedSec * 0.17) * 95 + danger * 180);
      const windLevel =
        (floor === -1 ? 0.055 : floor === 1 ? 0.095 : 0.075) +
        Math.sin(elapsedSec * 0.11) * 0.03 +
        danger * 0.05;
      this.windFilter.frequency.setTargetAtTime(swell, now, 0.25);
      this.windGain.gain.setTargetAtTime(Math.max(0.02, windLevel), now, 0.3);
    }

    if (this.volumes.muted) return;

    // Occasional distant eerie haveli sounds (creaks, distant footsteps) for suspense
    if (this.ctx.currentTime - this.lastAmbientEventTime > 14 + Math.random() * 14) {
      this.lastAmbientEventTime = this.ctx.currentTime;
      const roll = Math.random();
      if (roll < 0.45) {
        this.playDistantFootsteps();
      } else if (roll < 0.8) {
        this.playDistantWoodGroan();
      } else {
        this.playDistantTempleBell();
      }
    }
  }

  private playDistantFootsteps(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const pan = (Math.random() - 0.5) * 1.4;
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = pan;
      panner.connect(this.sfxBus);
    }
    const target = panner ?? this.sfxBus;

    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.58;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(68, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.11);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(target);
      osc.start(t);
      osc.stop(t + 0.16);
    }
  }

  private playDistantWoodGroan(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(86, now);
    osc.frequency.linearRampToValueAtTime(118, now + 0.55);
    osc.frequency.linearRampToValueAtTime(72, now + 1.1);
    filter.type = 'bandpass';
    filter.frequency.value = 320;
    filter.Q.value = 4.2;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  private playDistantTempleBell(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    [392, 784.5, 1179].forEach((f, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.032 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 2.8);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 2.85);
    });
  }

  public playFootstep(sprinting: boolean): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted || this.paused) return;
    const now = this.ctx.currentTime;
    const interval = sprinting ? 0.29 : 0.47;
    if (now - this.lastStepTime < interval) return;
    this.lastStepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const jitter = (Math.random() - 0.5) * 10;
    osc.frequency.setValueAtTime((sprinting ? 96 : 76) + jitter, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.09);

    gain.gain.setValueAtTime(sprinting ? 0.19 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playGhungroo(proximity: number, chasing: boolean): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted || this.paused || proximity <= 0.04) return;
    const now = this.ctx.currentTime;
    const interval = chasing ? 0.26 : 0.54;
    if (now - this.lastGhungrooTime < interval) return;
    this.lastGhungrooTime = now;

    const freqs = [2820, 3440, 4210, 5140];
    const vol = Math.min(0.28, proximity * (chasing ? 0.28 : 0.16));

    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 140, now + idx * 0.012);

      gain.gain.setValueAtTime(0.001, now + idx * 0.012);
      gain.gain.linearRampToValueAtTime(vol * 0.35, now + idx * 0.012 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.012 + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now + idx * 0.012);
      osc.stop(now + idx * 0.012 + 0.18);
    });
  }

  public playHeartbeat(danger: number): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted || this.paused || danger < 0.28) return;
    const now = this.ctx.currentTime;
    const interval = 1.05 - danger * 0.62;
    if (now - this.lastHeartbeatTime < interval) return;
    this.lastHeartbeatTime = now;

    const thump = (delay: number, amp: number) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(62, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.14);
      gain.gain.setValueAtTime(amp * danger, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.18);
    };

    thump(0, 0.32);
    thump(0.16, 0.2);
  }

  public maybePlayCrying(proximity: number, chasing: boolean): string | null {
    if (!this.ctx || !this.voiceBus || this.volumes.muted || this.paused || proximity < 0.08) {
      return null;
    }
    if (this.isSpeaking()) return null;

    const now = this.ctx.currentTime;
    const cooldown = chasing ? 8.5 : 13.0;
    if (now - this.lastCryTime < cooldown) return null;
    this.lastCryTime = now;

    const clip = CRYING_CLIPS[Math.floor(Math.random() * CRYING_CLIPS.length)];
    const expectedToken = this.voiceToken;
    void this.preloadLine(clip).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, proximity, expectedToken);
      } else {
        this.playFallbackBreathSob(proximity, expectedToken);
      }
    });

    return proximity > 0.2 ? clip.subtitle : null;
  }

  private playFallbackBreathSob(proximity: number, expectedToken?: number): void {
    if (!this.ctx || !this.voiceBus || this.volumes.muted || this.paused) return;
    if (expectedToken !== undefined && expectedToken !== this.voiceToken) return;
    // Cancel any previous voice or sob so fallback breaths never overlap
    this.stopActiveVoice();
    const myToken = this.voiceToken;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.22, 0.06 + proximity * 0.16);
    const masterSobGain = this.ctx.createGain();
    masterSobGain.gain.value = 1;
    if (this.voiceDistanceFilter) {
      masterSobGain.connect(this.voiceDistanceFilter);
    } else {
      masterSobGain.connect(this.voiceBus);
    }
    const createdNodes: AudioBufferSourceNode[] = [];
    [0, 0.62].forEach((offset, idx) => {
      if (!this.ctx || !this.voiceBus) return;
      const t = now + offset;
      const dur = idx === 0 ? 0.52 : 0.78;
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const u = i / bufferSize;
        const env = Math.sin(u * Math.PI) * (0.65 + 0.35 * Math.sin(u * Math.PI * 7));
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(idx === 0 ? 780 : 620, t);
      filter.frequency.exponentialRampToValueAtTime(idx === 0 ? 520 : 390, t + dur);
      filter.Q.value = 5.5;
      const gain = this.ctx.createGain();
      gain.gain.value = vol;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterSobGain);
      noise.onended = () => {
        try {
          noise.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // Ignore already-disconnected nodes
        }
        if (idx === 1) {
          try {
            masterSobGain.disconnect();
          } catch {
            // Ignore already-disconnected node
          }
          if (this.voiceToken === myToken) {
            this.activeVoiceNodes = [];
            this.activeVoiceGain = null;
            this.speakingUntilMs = 0;
          }
        }
      };
      noise.start(t);
      createdNodes.push(noise);
    });
    this.activeVoiceNodes = createdNodes;
    this.activeVoiceGain = masterSobGain;
    this.speakingUntilMs = Math.max(this.speakingUntilMs, performance.now() + 1400);
  }

  public speakManjulika(
    context: VoiceContext,
    proximity: number,
    force = false
  ): string | null {
    const nowMs = performance.now();
    const minCooldown = force ? 2500 : 10500;
    if (!force && this.isSpeaking()) return null;
    if (nowMs - this.lastSpeechTime < minCooldown) return null;

    const pool = VOICE_LINES[context];
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.lastSpeechTime = nowMs;

    if (force) {
      this.stopActiveVoice();
    }
    const expectedToken = this.voiceToken;

    void this.preloadLine(line).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, proximity, expectedToken);
      } else {
        this.playFallbackBreathSob(proximity, expectedToken);
      }
    });

    return line.subtitle;
  }

  public respondToPlayer(topic: PlayerPromptTopic, proximity: number): string {
    const line = PLAYER_REPLY_LINES[topic];
    this.lastSpeechTime = performance.now();
    this.stopActiveVoice();
    const expectedToken = this.voiceToken;

    void this.preloadLine(line).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, Math.max(0.65, proximity), expectedToken);
      } else {
        this.playFallbackBreathSob(Math.max(0.55, proximity), expectedToken);
      }
    });
    return line.subtitle;
  }

  public playDoorCreak(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(215, now + 0.18);
    osc.frequency.linearRampToValueAtTime(125, now + 0.42);

    filter.type = 'bandpass';
    filter.frequency.value = 480;
    filter.Q.value = 5;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playDoorClose(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;

    // Deep wooden frame thud
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(108, now);
    thud.frequency.exponentialRampToValueAtTime(36, now + 0.16);
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    thud.connect(thudGain);
    thudGain.connect(this.sfxBus);
    thud.start(now);
    thud.stop(now + 0.2);

    // Metallic latch click
    const latch = this.ctx.createOscillator();
    const latchGain = this.ctx.createGain();
    latch.type = 'square';
    latch.frequency.setValueAtTime(380, now + 0.06);
    latch.frequency.exponentialRampToValueAtTime(160, now + 0.11);
    latchGain.gain.setValueAtTime(0.055, now + 0.06);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    latch.connect(latchGain);
    latchGain.connect(this.sfxBus);
    latch.start(now + 0.06);
    latch.stop(now + 0.13);
  }

  public playUnlockChime(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;

    // Crisp iron key turn
    [0, 0.075].forEach((offset, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 790, t);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 290 : 480, t + 0.055);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.07);
    });

    // Subtle brass resonant shimmer
    const chime = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1046.5, now + 0.11);
    chimeGain.gain.setValueAtTime(0.1, now + 0.11);
    chimeGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.48);
    chime.connect(chimeGain);
    chimeGain.connect(this.sfxBus);
    chime.start(now + 0.11);
    chime.stop(now + 0.5);
  }

  public playLockedRattle(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.09].forEach((offset) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(110, now + offset);
      osc.frequency.exponentialRampToValueAtTime(60, now + offset + 0.06);
      gain.gain.setValueAtTime(0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playPickup(isRelic: boolean): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const freqs = isRelic ? [523.25, 659.25, 783.99] : [698.46, 987.77];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playFlashlightClick(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1250, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playTempleBell(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const partials = [440, 882, 1318, 1765];
    partials.forEach((f, i) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.22 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 2.25);
    });
  }

  public playJumpscare(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    this.stopActiveVoice();
    const now = this.ctx.currentTime;
    const freqs = [290, 415, 610, 940, 1280];
    freqs.forEach((f) => {
      if (!this.ctx || !this.sfxBus) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.9);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  public playExorcismVictory(): void {
    if (!this.ctx || !this.sfxBus || this.volumes.muted) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, idx) => {
      if (!this.ctx || !this.sfxBus) return;
      const t = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
      osc.connect(gain);
      gain.connect(this.sfxBus);
      osc.start(t);
      osc.stop(t + 2.65);
    });
  }

  public dispose(): void {
    this.stopActiveVoice();
    this.audioBufferCache.clear();
    this.inFlightFetches.clear();
    if (this.started && this.ctx) {
      try {
        this.droneOsc1?.stop();
        this.droneOsc2?.stop();
        this.droneOsc3?.stop();
        this.windSource?.stop();
        this.droneOsc1?.disconnect();
        this.droneOsc2?.disconnect();
        this.droneOsc3?.disconnect();
        this.windSource?.disconnect();
        void this.ctx.close();
      } catch {
        // ignore close errors
      }
    }
    this.ctx = null;
    this.started = false;
  }
}
