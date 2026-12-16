import { PlayerPromptTopic } from './types';

export interface VoiceLineDef {
  id: string;
  text: string;
  subtitle: string;
  style: string;
}

export type VoiceContext =
  | 'patrol'
  | 'chase'
  | 'hiding_near'
  | 'relic_taken'
  | 'door_unlocked'
  | 'exorcism';

const CRYING_CLIPS: VoiceLineDef[] = [
  {
    id: 'cry_soft_1',
    text: 'Why... why did they lock me in the dark... so cold...',
    subtitle: '[Manjulika weeps softly in the corridor...]',
    style: 'Heartbroken, terrified Indian woman sobbing softly and gasping for breath in tears, echoing in an empty stone palace, fragile weeping voice',
  },
  {
    id: 'cry_soft_2',
    text: 'Mere ghungroo... koi toh suno... mujhe yahan se nikaalo...',
    subtitle: '[A trembling, tearful sob echoes through the haveli...]',
    style: 'Sorrowful crying Indian woman weeping in Hindi with broken trembling breath and muffled sobs, tragic and eerie',
  },
];

const VOICE_LINES: Record<VoiceContext, VoiceLineDef[]> = {
  patrol: [
    {
      id: 'patrol_1',
      text: 'Kahan chhupe ho... main tumhe dhoondh lungi...',
      subtitle: '“Kahan chhupe ho... main tumhe dhoondh lungi...”',
      style: 'Chilling, soft-spoken haunting Indian woman whispering slowly in a dark echoing corridor',
    },
    {
      id: 'patrol_2',
      text: 'Koi nahi jaata yahan se... sun rahe ho meri payal?',
      subtitle: '“Koi nahi jaata yahan se... sun rahe ho meri payal?”',
      style: 'Eerie, mournful Indian ghostly woman speaking softly with sorrow and menace',
    },
    {
      id: 'patrol_3',
      text: 'Come out... let me look at you once...',
      subtitle: '“Come out... let me look at you once...”',
      style: 'Creepy breathy Indian female whisper, slow and unsettling',
    },
  ],
  chase: [
    {
      id: 'chase_1',
      text: 'Mil gaye tum! Ab kahin nahi bhaag sakte!',
      subtitle: '“Mil gaye tum! Ab kahin nahi bhaag sakte!”',
      style: 'Fierce, furious, breathless screaming ghostly Indian woman chasing prey',
    },
    {
      id: 'chase_2',
      text: 'Found you! Stay here in the dark with me forever!',
      subtitle: '“Found you! Stay here in the dark with me forever!”',
      style: 'Unsettling manic laughing and intense angry Indian female spirit voice',
    },
  ],
  hiding_near: [
    {
      id: 'hide_1',
      text: 'Lakdi ke peeche saans rokne se kuch nahi hoga... main sun sakti hoon...',
      subtitle: '“Lakdi ke peeche saans rokne se kuch nahi hoga... main sun sakti hoon...”',
      style: 'Intimate menacing whisper right outside a wooden closet door, slow and chilling',
    },
    {
      id: 'hide_2',
      text: 'I can hear your heartbeat inside that almirah...',
      subtitle: '“I can hear your heartbeat inside that almirah...”',
      style: 'Creepy close-up female whisper with subtle dark amusement',
    },
  ],
  relic_taken: [
    {
      id: 'relic_1',
      text: 'Mat chhuo mera shringaar! Wapas rakh do!',
      subtitle: '“Mat chhuo mera shringaar! Wapas rakh do!”',
      style: 'Enraged, heartbroken screaming ghostly Indian woman',
    },
  ],
  door_unlocked: [
    {
      id: 'unlock_1',
      text: 'Kisne khola mera kamra... ab tum bahar nahi jaoge...',
      subtitle: '“Kisne khola mera kamra... ab tum bahar nahi jaoge...”',
      style: 'Cold, ominous Indian female voice reacting in shock and anger',
    },
  ],
  exorcism: [
    {
      id: 'exorcism_1',
      text: 'Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe!',
      subtitle: '“Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe!”',
      style: 'Agonized, desperate wailing female spirit fading away in fire',
    },
  ],
};

const PLAYER_REPLY_LINES: Record<PlayerPromptTopic, VoiceLineDef> = {
  where: {
    id: 'reply_where',
    text: 'Main upar aur neeche har jagah hoon... aur ab tumhare peeche...',
    subtitle: '“Main upar aur neeche har jagah hoon... aur ab tumhare peeche...”',
    style: 'Creepy, intimate Indian ghostly woman whispering softly from behind',
  },
  story: {
    id: 'reply_story',
    text: 'Unhone mujhe shayan kaksha mein qaid kar diya tha... meri payal aaj bhi roti hai...',
    subtitle: '“Unhone mujhe shayan kaksha mein qaid kar diya tha... meri payal aaj bhi roti hai...”',
    style: 'Deeply sorrowful, weeping Indian woman trembling with grief and rage',
  },
  leave: {
    id: 'reply_leave',
    text: 'Mukhya Dwar tantra se band hai... yahan se koi zinda nahi gaya...',
    subtitle: '“Mukhya Dwar tantra se band hai... yahan se koi zinda nahi gaya...”',
    style: 'Dark mocking chuckle turning into a cold warning whisper',
  },
  forgive: {
    id: 'reply_forgive',
    text: 'Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!',
    subtitle: '“Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!”',
    style: 'Tragic yet fierce spectral Indian woman torn between pain and fury',
  },
};

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  private audioBufferCache = new Map<string, AudioBuffer>();
  private inFlightFetches = new Map<string, Promise<AudioBuffer | null>>();

  private muted = false;
  private started = false;
  private ttsCooldownUntil = 0;

  private lastStepTime = 0;
  private lastGhungrooTime = 0;
  private lastHeartbeatTime = 0;
  private lastCryTime = 0;
  private lastSpeechTime = 0;

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.78;
    this.masterGain.connect(this.ctx.destination);

    // Build 1.8s procedural stone-haveli echo/reverb impulse response
    this.reverbNode = this.createStoneReverb(1.85);
    const reverbGain = this.ctx.createGain();
    reverbGain.gain.value = 0.48;
    this.reverbNode.connect(reverbGain);
    reverbGain.connect(this.masterGain);

    this.startAmbientDrone();
    this.started = true;

    // Warm up just 1 priority crying clip at startup to respect TTS rate limits
    void this.preloadLine(CRYING_CLIPS[0]);
  }

  private createStoneReverb(durationSec: number): ConvolverNode {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private async preloadLine(line: VoiceLineDef): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    const existing = this.audioBufferCache.get(line.id);
    if (existing) return existing;

    if (Date.now() < this.ttsCooldownUntil) return null;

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
          }),
        });
        if (res.status === 429) {
          this.ttsCooldownUntil = Date.now() + 25000;
          return null;
        }
        if (!res.ok) {
          return null;
        }
        const json = (await res.json()) as { audioBase64?: string };
        if (!json.audioBase64 || !this.ctx) return null;

        const binary = atob(json.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const decoded = await this.ctx.decodeAudioData(bytes.buffer.slice(0));
        this.audioBufferCache.set(line.id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.inFlightFetches.delete(line.id);
      }
    })();

    this.inFlightFetches.set(line.id, promise);
    return promise;
  }

  private playDecodedVoiceBuffer(buffer: AudioBuffer, proximity: number): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const dryGain = this.ctx.createGain();
    const vol = Math.min(1.0, Math.max(0.24, 0.28 + proximity * 0.72));
    dryGain.gain.value = vol;

    src.connect(dryGain);
    dryGain.connect(this.masterGain);
    if (this.reverbNode) {
      dryGain.connect(this.reverbNode);
    }
    src.start();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private startAmbientDrone(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.07;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 165;

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sawtooth';
    this.droneOsc1.frequency.setValueAtTime(44, now);

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.setValueAtTime(47.2, now);

    this.droneOsc1.connect(filter);
    this.droneOsc2.connect(filter);
    filter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    this.droneOsc1.start(now);
    this.droneOsc2.start(now);
  }

  public playFootstep(sprinting: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const interval = sprinting ? 0.29 : 0.47;
    if (now - this.lastStepTime < interval) return;
    this.lastStepTime = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(sprinting ? 96 : 76, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.09);

    gain.gain.setValueAtTime(sprinting ? 0.19 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playGhungroo(proximity: number, chasing: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted || proximity <= 0.04) return;
    const now = this.ctx.currentTime;
    const interval = chasing ? 0.26 : 0.54;
    if (now - this.lastGhungrooTime < interval) return;
    this.lastGhungrooTime = now;

    const freqs = [2820, 3440, 4210, 5140];
    const vol = Math.min(0.28, proximity * (chasing ? 0.28 : 0.16));

    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 140, now + idx * 0.012);

      gain.gain.setValueAtTime(0.001, now + idx * 0.012);
      gain.gain.linearRampToValueAtTime(vol * 0.35, now + idx * 0.012 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.012 + 0.16);

      osc.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(now + idx * 0.012);
      osc.stop(now + idx * 0.012 + 0.18);
    });
  }

  public playHeartbeat(danger: number): void {
    if (!this.ctx || !this.masterGain || this.muted || danger < 0.28) return;
    const now = this.ctx.currentTime;
    const interval = 1.05 - danger * 0.62;
    if (now - this.lastHeartbeatTime < interval) return;
    this.lastHeartbeatTime = now;

    const thump = (delay: number, amp: number) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(62, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.14);
      gain.gain.setValueAtTime(amp * danger, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.18);
    };

    thump(0, 0.32);
    thump(0.16, 0.2);
  }

  /**
   * Plays realistic Gemini TTS crying/weeping audio through stone reverb.
   */
  public maybePlayCrying(proximity: number, chasing: boolean): string | null {
    if (!this.ctx || !this.masterGain || this.muted || proximity < 0.08) return null;
    const now = this.ctx.currentTime;
    const cooldown = chasing ? 8.0 : 12.0;
    if (now - this.lastCryTime < cooldown) return null;
    this.lastCryTime = now;

    const clip = CRYING_CLIPS[Math.floor(Math.random() * CRYING_CLIPS.length)];
    void this.preloadLine(clip).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, proximity);
      } else {
        this.playFallbackBreathSob(proximity);
      }
    });

    return proximity > 0.2 ? clip.subtitle : null;
  }

  private playFallbackBreathSob(proximity: number): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const vol = Math.min(0.2, 0.05 + proximity * 0.15);
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.55);
    const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 4.5;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbNode) gain.connect(this.reverbNode);
    noise.start(now);
  }

  public speakManjulika(
    context: VoiceContext,
    proximity: number,
    force = false
  ): string | null {
    const nowMs = performance.now();
    const minCooldown = force ? 2500 : 10500;
    if (nowMs - this.lastSpeechTime < minCooldown) return null;

    const pool = VOICE_LINES[context];
    const line = pool[Math.floor(Math.random() * pool.length)];
    this.lastSpeechTime = nowMs;

    void this.preloadLine(line).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, proximity);
      } else {
        this.playFallbackBreathSob(proximity);
      }
    });

    return line.subtitle;
  }

  public respondToPlayer(topic: PlayerPromptTopic, proximity: number): string {
    const line = PLAYER_REPLY_LINES[topic];
    this.lastSpeechTime = performance.now();
    void this.preloadLine(line).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, Math.max(0.55, proximity));
      } else {
        this.playFallbackBreathSob(Math.max(0.55, proximity));
      }
    });
    return line.subtitle;
  }

  public playDoorCreak(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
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
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playLockedRattle(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.09].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(110, now + offset);
      osc.frequency.exponentialRampToValueAtTime(60, now + offset + 0.06);
      gain.gain.setValueAtTime(0.11, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.07);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playPickup(isRelic: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = isRelic ? [523.25, 659.25, 783.99] : [698.46, 987.77];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playTempleBell(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const partials = [440, 882, 1318, 1765];
    partials.forEach((f, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.22 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(now);
      osc.stop(now + 2.25);
    });
  }

  public playJumpscare(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [290, 415, 610, 940, 1280];
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.35, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.9);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  public playExorcismVictory(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
      osc.connect(gain);
      gain.connect(this.masterGain);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 2.65);
    });
  }

  public dispose(): void {
    if (this.started && this.ctx) {
      try {
        this.droneOsc1?.stop();
        this.droneOsc2?.stop();
        void this.ctx.close();
      } catch {
        // ignore close errors
      }
    }
    this.ctx = null;
    this.started = false;
  }
}
