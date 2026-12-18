import { PlayerPromptTopic } from './types';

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

const CRYING_CLIPS: VoiceLineDef[] = [
  {
    id: 'cry_soft_1',
    text: 'Kyun... kyun band kar diya mujhe is andhere mein... bahut thand hai... koi toh suno...',
    subtitle: '[Manjulika weeps softly in the corridor...]',
    style: 'Genuinely heartbroken Indian woman sobbing quietly with shaky tearful breathing, fragile grieving voice echoing in an ancient dark palace, deeply human and emotional, slow pacing',
    language: 'hi-IN',
  },
  {
    id: 'cry_soft_2',
    text: 'Mere ghungroo... mere pairon ki zanjeer... mujhe azaad kar do... please...',
    subtitle: '[A trembling, tearful sob echoes through the haveli...]',
    style: 'Sorrowful crying young Indian woman weeping softly in Hindi, choked up voice breaking with tears and quiet gasps, haunting and tragic',
    language: 'hi-IN',
  },
];

const VOICE_LINES: Record<VoiceContext, VoiceLineDef[]> = {
  patrol: [
    {
      id: 'patrol_1',
      text: 'Kahan chhupe ho... meri payal ki aawaaz aa rahi hai na... main tumhe dhoondh lungi...',
      subtitle: '“Kahan chhupe ho... meri payal ki aawaaz aa rahi hai na...”',
      style: 'Chilling intimate Indian woman whispering slowly in a quiet echoing corridor, calm yet deeply unsettling natural human tone',
      language: 'hi-IN',
    },
    {
      id: 'patrol_2',
      text: 'Koi nahi jaata yahan se... sab mujhe yahin chhod gaye...',
      subtitle: '“Koi nahi jaata yahan se... sab mujhe yahin chhod gaye...”',
      style: 'Eerie, mournful Indian woman speaking with quiet grief and dark menace, breathy and soft',
      language: 'hi-IN',
    },
    {
      id: 'patrol_3',
      text: 'Come out... do not be afraid of the dark... let me see your face once...',
      subtitle: '“Come out... let me see your face once...”',
      style: 'Soft, breathy, unsettling Indian female whisper close to the ear, slow measured cadence',
      language: 'en-IN',
    },
  ],
  chase: [
    {
      id: 'chase_1',
      text: 'Mil gaye tum! Ab kahin nahi bhaag sakte! Meri haveli mein koi nahi bachta!',
      subtitle: '“Mil gaye tum! Ab kahin nahi bhaag sakte!”',
      style: 'Fierce, breathless, furious Indian woman screaming in terror and rage while chasing someone down a dark stone hall',
      language: 'hi-IN',
    },
    {
      id: 'chase_2',
      text: 'Found you! Stay here in the dark with me forever!',
      subtitle: '“Found you! Stay here in the dark with me forever!”',
      style: 'Intense, frantic, heartbroken yet terrifying Indian female voice echoing loudly',
      language: 'en-IN',
    },
  ],
  hiding_near: [
    {
      id: 'hide_1',
      text: 'Lakdi ke peeche saans rokne se kuch nahi hoga... mujhe tumhari dhadkan sunai de rahi hai...',
      subtitle: '“Lakdi ke peeche saans rokne se kuch nahi hoga...”',
      style: 'Razor-close menacing whisper just outside a wooden wardrobe door, slow chilling breaths',
      language: 'hi-IN',
    },
    {
      id: 'hide_2',
      text: 'I can hear your heartbeat inside that almirah... open the door...',
      subtitle: '“I can hear your heartbeat inside that almirah...”',
      style: 'Very quiet, close-up eerie Indian woman whisper with sadistic softness',
      language: 'en-IN',
    },
  ],
  relic_taken: [
    {
      id: 'relic_1',
      text: 'Mat chhuo mera shringaar! Wapas rakh do use... abhi!',
      subtitle: '“Mat chhuo mera shringaar! Wapas rakh do!”',
      style: 'Enraged, devastated Indian woman shouting in anguish and fury',
      language: 'hi-IN',
    },
  ],
  door_unlocked: [
    {
      id: 'unlock_1',
      text: 'Kisne khola mera kamra... ab tum kabhi bahar nahi jaa paoge...',
      subtitle: '“Kisne khola mera kamra... ab tum bahar nahi jaoge...”',
      style: 'Cold, trembling, ominous Indian female voice reacting with quiet shock and dark anger',
      language: 'hi-IN',
    },
  ],
  exorcism: [
    {
      id: 'exorcism_1',
      text: 'Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe... mukti de do!',
      subtitle: '“Nahi! Yeh havan ki aag mujhe jala rahi hai! Chhod do mujhe!”',
      style: 'Agonized, desperate wailing Indian woman voice dissolving into tears and fading echoes',
      language: 'hi-IN',
    },
  ],
};

const PLAYER_REPLY_LINES: Record<PlayerPromptTopic, VoiceLineDef> = {
  where: {
    id: 'reply_where',
    text: 'Main upar aur neeche har jagah hoon... aur ab bilkul tumhare peeche...',
    subtitle: '“Main upar aur neeche har jagah hoon... aur ab tumhare peeche...”',
    style: 'Creepy, hushed Indian woman whispering directly behind the listener, natural breath',
    language: 'hi-IN',
  },
  story: {
    id: 'reply_story',
    text: 'Unhone mujhe shayan kaksha mein qaid kar diya tha... mera pyar cheen liya... meri payal aaj bhi roti hai...',
    subtitle: '“Unhone mujhe shayan kaksha mein qaid kar diya tha... meri payal aaj bhi roti hai...”',
    style: 'Deeply sorrowful, weeping Indian woman trembling with grief and bitter betrayal',
    language: 'hi-IN',
  },
  leave: {
    id: 'reply_leave',
    text: 'Mukhya Dwar tantra se band hai... yahan se aaj tak koi zinda nahi gaya...',
    subtitle: '“Mukhya Dwar tantra se band hai... yahan se koi zinda nahi gaya...”',
    style: 'Dark quiet irony turning into a cold terrifying whisper',
    language: 'hi-IN',
  },
  forgive: {
    id: 'reply_forgive',
    text: 'Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!',
    subtitle: '“Agar mukti chahiye toh Havan Kund mein chaaron pavitra cheezein jalao... par main tumhe rokungi!”',
    style: 'Tragic, conflicted Indian woman voice shifting from tearful pleading to fierce anger',
    language: 'hi-IN',
  },
};

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private echoDelay: DelayNode | null = null;
  private echoFeedback: GainNode | null = null;
  private voicePanner: StereoPannerNode | null = null;
  private voiceDistanceFilter: BiquadFilterNode | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  private audioBufferCache = new Map<string, AudioBuffer>();
  private inFlightFetches = new Map<string, Promise<AudioBuffer | null>>();

  private muted = false;
  private started = false;
  private ttsCooldownUntil = 0;
  private speakingUntilMs = 0;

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
    this.masterGain.gain.value = this.muted ? 0 : 0.82;
    this.masterGain.connect(this.ctx.destination);

    // 2.2s rich dark stone-haveli reverb impulse response
    this.reverbNode = this.createStoneReverb(2.2);
    const reverbGain = this.ctx.createGain();
    reverbGain.gain.value = 0.52;
    this.reverbNode.connect(reverbGain);
    reverbGain.connect(this.masterGain);

    // Subtle corridor slapback echo for distant voice trails
    this.echoDelay = this.ctx.createDelay(0.6);
    this.echoDelay.delayTime.value = 0.275;
    this.echoFeedback = this.ctx.createGain();
    this.echoFeedback.gain.value = 0.26;
    const echoLP = this.ctx.createBiquadFilter();
    echoLP.type = 'lowpass';
    echoLP.frequency.value = 2100;
    const echoOut = this.ctx.createGain();
    echoOut.gain.value = 0.28;
    this.echoDelay.connect(echoLP);
    echoLP.connect(this.echoFeedback);
    this.echoFeedback.connect(this.echoDelay);
    echoLP.connect(echoOut);
    echoOut.connect(this.masterGain);

    // Spatial distance filter + stereo panner for Manjulika's voice & ghungroo
    this.voiceDistanceFilter = this.ctx.createBiquadFilter();
    this.voiceDistanceFilter.type = 'lowpass';
    this.voiceDistanceFilter.frequency.value = 6500;
    this.voicePanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (this.voicePanner) {
      this.voiceDistanceFilter.connect(this.voicePanner);
      this.voicePanner.connect(this.masterGain);
      this.voicePanner.connect(this.reverbNode);
      this.voicePanner.connect(this.echoDelay);
    } else {
      this.voiceDistanceFilter.connect(this.masterGain);
      this.voiceDistanceFilter.connect(this.reverbNode);
      this.voiceDistanceFilter.connect(this.echoDelay);
    }

    this.startAmbientDrone();
    this.started = true;

    // Warm up just 1 priority crying clip at startup to respect TTS rate limits
    void this.preloadLine(CRYING_CLIPS[0]);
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
      // Muffle her voice naturally through stone walls when far away; crisp & terrifying up close
      const cutoff = 1150 + Math.pow(Math.max(0, Math.min(1, proximity)), 1.3) * 8500;
      this.voiceDistanceFilter.frequency.setTargetAtTime(cutoff, now, 0.1);
    }
  }

  private createStoneReverb(durationSec: number): ConvolverNode {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const decay = Math.pow(1 - t, 2.35);
        // Subtle early reflections give real stone room character
        const earlyBoost = i < ctx.sampleRate * 0.045 ? 1.35 : 1.0;
        data[i] = (Math.random() * 2 - 1) * decay * earlyBoost;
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
            language: line.language,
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

  private playDecodedVoiceBuffer(
    buffer: AudioBuffer,
    proximity: number,
    layeredGhost = false
  ): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 95;

    const presence = this.ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 2400;
    presence.Q.value = 1.4;
    presence.gain.value = 3.2;

    const dryGain = this.ctx.createGain();
    const vol = Math.min(1.0, Math.max(0.28, 0.34 + proximity * 0.66));
    dryGain.gain.value = vol;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(hp);
    hp.connect(presence);
    presence.connect(dryGain);

    if (this.voiceDistanceFilter) {
      dryGain.connect(this.voiceDistanceFilter);
    } else {
      dryGain.connect(this.masterGain);
    }
    src.start(now);

    // Subtle spectral double-layer during chases/exorcism/close whispers
    if (layeredGhost) {
      const ghostSrc = this.ctx.createBufferSource();
      ghostSrc.buffer = buffer;
      ghostSrc.playbackRate.value = 0.94;
      const ghostGain = this.ctx.createGain();
      ghostGain.gain.value = vol * 0.22;
      ghostSrc.connect(hp);
      hp.connect(ghostGain);
      if (this.reverbNode) ghostGain.connect(this.reverbNode);
      ghostSrc.start(now + 0.055);
    }

    this.speakingUntilMs = Math.max(
      this.speakingUntilMs,
      performance.now() + buffer.duration * 1000
    );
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
    const vol = Math.min(0.22, 0.06 + proximity * 0.16);
    // Two organic trembling formant-filtered weeping sighs (more realistic than single noise burst)
    [0, 0.62].forEach((offset, idx) => {
      if (!this.ctx || !this.masterGain) return;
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
      if (this.voiceDistanceFilter) {
        gain.connect(this.voiceDistanceFilter);
      } else {
        gain.connect(this.masterGain);
      }
      noise.start(t);
    });
    this.speakingUntilMs = Math.max(this.speakingUntilMs, performance.now() + 1400);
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
    const layered = context === 'chase' || context === 'hiding_near' || context === 'exorcism';

    void this.preloadLine(line).then((buf) => {
      if (buf) {
        this.playDecodedVoiceBuffer(buf, proximity, layered);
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
        this.playDecodedVoiceBuffer(buf, Math.max(0.55, proximity), true);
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
