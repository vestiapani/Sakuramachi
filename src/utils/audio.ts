import type { SceneLocation, TimeOfDay, ZoneId } from '../types/game';

export type BgmMood = 'town_day' | 'town_dusk' | 'apato' | 'shrine' | 'shop';

const PREFERRED_VOICE_PATTERNS = [
  /nanami.*natural/i,
  /keita.*natural/i,
  /shiori.*natural/i,
  /mayu.*natural/i,
  /google.*日本語/i,
  /kyoko/i,
  /o-ren/i,
  /hattori/i,
  /sayaka/i,
  /ayumi/i,
  /haruka/i,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private rainGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMood: BgmMood = 'town_day';
  private bgmEnabled = true;
  private muted = false;
  private lastStepAt = 0;
  private preferredVoiceName = '';
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices();
        } catch {
          // ignore
        }
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  getJapaneseVoices(): SpeechSynthesisVoice[] {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && this.cachedVoices.length === 0) {
      try {
        this.cachedVoices = window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    }
    return this.cachedVoices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
  }

  setPreferredVoice(name: string): void {
    this.preferredVoiceName = name;
  }

  getBestJapaneseVoice(): SpeechSynthesisVoice | null {
    const jp = this.getJapaneseVoices();
    if (jp.length === 0) return null;
    if (this.preferredVoiceName) {
      const exact = jp.find((v) => v.name === this.preferredVoiceName);
      if (exact) return exact;
    }
    for (const pat of PREFERRED_VOICE_PATTERNS) {
      const match = jp.find((v) => pat.test(v.name));
      if (match) return match;
    }
    return jp[0];
  }

  hasJapaneseVoice(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    if (this.cachedVoices.length === 0) return true;
    return this.getJapaneseVoices().length > 0;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.setRainAmbience(false);
      this.updateBgmVolume();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    } else {
      this.updateBgmVolume();
    }
  }

  setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    this.updateBgmVolume();
  }

  setBgmMoodFromWorld(scene: SceneLocation, zone: ZoneId, time: TimeOfDay): void {
    let next: BgmMood = 'town_day';
    if (scene === 'apato_interior') next = 'apato';
    else if (scene !== 'town') next = 'shop';
    else if (zone === 'shrine' || zone === 'viewpoint') next = 'shrine';
    else if (time === 'blue_hour' || time === 'night') next = 'town_dusk';
    else next = 'town_day';
    this.bgmMood = next;
  }

  private ensureCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private updateBgmVolume(): void {
    if (!this.bgmGain || !this.ctx) return;
    const target = this.muted || !this.bgmEnabled ? 0.0 : 0.28;
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  /**
   * Lush Japanese Slice-of-Life BGM Engine:
   * - Warm Rhodes Electric Piano (fundamental + gentle 2nd harmonic shimmer)
   * - Soft Nylon-Pluck / Koto Arpeggios
   * - Warm Sub-Bass & Soft Brushed Lo-Fi Beat
   * - 8-Bar Expressive Japanese Anime Melody Phrase!
   */
  startBgm(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (!this.bgmGain) {
      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.value = this.muted || !this.bgmEnabled ? 0.0 : 0.28;
      this.bgmGain.connect(ctx.destination);
    }
    this.updateBgmVolume();
    if (this.bgmTimer !== null) return;

    // Classic Japanese Anime Pop / Royal Road (IVmaj7 - V7 - IIIm7 - VIm7 -> IIm7 - V7 - Imaj7 - I7)
    const dayChords = [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [130.81, 196.0, 261.63, 329.63], // Cadd9
    ];

    const duskChords = [
      [146.83, 220.0, 261.63, 329.63], // Dm9
      [196.0, 246.94, 329.63, 349.23], // G13
      [164.81, 196.0, 246.94, 329.63], // Em7
      [220.0, 246.94, 261.63, 329.63], // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
    ];

    // 32-step (8 bar x 4 eighth-beats) cozy memorable Japanese slice-of-life melody
    const townLead: Array<number | null> = [
      659.25, null, 783.99, 659.25,
      587.33, null, 659.25, 523.25,
      493.88, null, 587.33, 659.25,
      523.25, null, 440.0, null,
      587.33, 659.25, 698.46, 659.25,
      587.33, null, 523.25, 587.33,
      659.25, null, 523.25, null,
      523.25, null, null, null,
    ];

    // Serene Japanese Hirajoshi Koto scale for Hilltop Shrine
    const kotoPhrase: Array<number | null> = [
      523.25, null, 587.33, 622.25,
      783.99, null, 622.25, null,
      587.33, null, 523.25, 392.0,
      415.3, null, 392.0, null,
      523.25, 587.33, 783.99, null,
      830.61, null, 783.99, 622.25,
      587.33, null, 523.25, null,
      392.0, null, null, null,
    ];

    const playRhodes = (freq: number, vol: number, dur: number, delay = 0) => {
      if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
      const now = this.ctx.currentTime + delay;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now); // bell-like tine overtone
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(1600, now);
      lpf.frequency.exponentialRampToValueAtTime(620, now + dur);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.18, now);
      g2.gain.exponentialRampToValueAtTime(0.01, now + dur * 0.45);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc1.connect(lpf);
      osc2.connect(g2);
      g2.connect(lpf);
      lpf.connect(g);
      g.connect(this.bgmGain);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    };

    const playPluck = (freq: number, vol: number, dur: number, delay = 0) => {
      if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      lpf.type = 'lowpass';
      lpf.frequency.setValueAtTime(2400, now);
      lpf.frequency.exponentialRampToValueAtTime(520, now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0007, now + dur);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    };

    const playSoftKick = (vol: number) => {
      if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      osc.connect(g);
      g.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 0.18);
    };

    const playBrush = (vol: number) => {
      if (!this.ctx || !this.bgmGain || this.muted || !this.bgmEnabled) return;
      const now = this.ctx.currentTime;
      const len = Math.floor(this.ctx.sampleRate * 0.045);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4200;
      const g = this.ctx.createGain();
      g.gain.value = vol;
      src.connect(hp);
      hp.connect(g);
      g.connect(this.bgmGain);
      src.start(now);
    };

    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.bgmEnabled) return;
      const step = this.bgmStep++;
      const phrasePos = step % 32;
      const bar = Math.floor(phrasePos / 4);
      const beat = phrasePos % 4;

      if (this.bgmMood === 'shrine') {
        if (beat === 0) {
          playRhodes(130.81, 0.09, 2.3);
          playRhodes(196.0, 0.06, 2.1, 0.09);
        }
        const kNote = kotoPhrase[phrasePos];
        if (kNote) playPluck(kNote, 0.11, 1.45);
        return;
      }

      const chords = this.bgmMood === 'town_dusk' || this.bgmMood === 'apato' ? duskChords : dayChords;
      const chord = chords[bar];

      // 1. Rolled Warm Rhodes Chord on Beat 0 + Soft Re-voice on Beat 2
      if (beat === 0) {
        chord.forEach((f, i) => playRhodes(f, 0.075, 2.0, i * 0.045));
        playRhodes(chord[0] * 0.5, 0.085, 1.9); // warm bass root
      } else if (beat === 2) {
        playPluck(chord[1] * 2, 0.04, 0.8);
        playPluck(chord[2] * 2, 0.035, 0.8, 0.14);
      }

      // 2. Gentle Lo-Fi Rhythm Groove (Soft Kick on 0, Brushed Shaker on 1 & 3)
      if (this.bgmMood === 'town_day' || this.bgmMood === 'shop') {
        if (beat === 0) playSoftKick(0.065);
        if (beat === 1 || beat === 3) playBrush(0.025);
      } else if (this.bgmMood === 'town_dusk' && beat === 2) {
        playBrush(0.018);
      }

      // 3. Expressive Anime Slice-of-Life Melody Voice
      const lead = townLead[phrasePos];
      if (lead) {
        const oct = this.bgmMood === 'apato' ? 1.0 : this.bgmMood === 'town_dusk' ? 0.5 : 1.0;
        if (this.bgmMood === 'apato') {
          playRhodes(lead * oct, 0.075, 0.95);
        } else {
          playPluck(lead * oct, 0.075, 0.9);
        }
      }
    };

    tick();
    this.bgmTimer = window.setInterval(tick, 440);
  }

  private randPitch(): number {
    return 0.92 + Math.random() * 0.16;
  }

  speakJapanese(text: string, opts?: { rate?: number; pitch?: number; speaker?: 'female' | 'male' | 'neutral' }): void {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const clean = text.replace(/[（(][^）)]*[）)]/g, '').trim();
    if (!clean) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'ja-JP';
      const voice = this.getBestJapaneseVoice();
      if (voice) utter.voice = voice;

      const speaker = opts?.speaker ?? 'female';
      utter.rate = opts?.rate ?? 0.96;
      utter.pitch = opts?.pitch ?? (speaker === 'male' ? 0.92 : speaker === 'female' ? 1.08 : 1.0);
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore
    }
  }

  speakSlow(text: string, speaker: 'female' | 'male' | 'neutral' = 'female'): void {
    this.speakJapanese(text, { rate: 0.66, speaker });
  }

  playUiClick(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const f = 760 * this.randPitch();
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f * 1.25, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.032, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  playKeypadBeep(toneIdx = 0): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const f = 680 + (toneIdx % 9) * 55;
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    gain.gain.setValueAtTime(0.032, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  }

  playFootstep(surface: 'grass' | 'stone' | 'wood' = 'stone'): void {
    if (this.muted) return;
    const now = performance.now();
    if (now - this.lastStepAt < 210) return;
    this.lastStepAt = now;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = surface === 'grass' ? 'sine' : 'triangle';
    const baseFreq = surface === 'grass' ? 140 : surface === 'wood' ? 195 : 240;
    osc.frequency.setValueAtTime(baseFreq * this.randPitch(), ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.024, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  playChime(freq = 587.33, duration = 0.32): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const f = freq * this.randPitch();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(f * 1.48, ctx.currentTime + duration * 0.42);
    gain.gain.setValueAtTime(0.065, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  /**
   * Authentic Japanese Bronze Shrine Suzu Bell (Inharmonic metallic partials + soft rattle shimmer + long warm decay!)
   */
  playShrineBell(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = 392.0 * this.randPitch(); // Warm bronze G4 fundamental

    // Metallic bronze bell partial ratios (hum, prime, tierce, quint, nominal, shimmer)
    const partials: Array<[number, number, number]> = [
      [0.5, 0.09, 2.8],
      [1.0, 0.12, 2.5],
      [1.183, 0.065, 1.9],
      [1.506, 0.05, 1.6],
      [2.0, 0.055, 1.4],
      [2.756, 0.032, 0.95],
      [3.82, 0.02, 0.65],
    ];

    // Two subtle rope-pull rattles (shaka-shaka) before main resonant ring
    for (const offset of [0.0, 0.14]) {
      const gainScale = offset === 0 ? 0.55 : 1.0;
      for (const [ratio, amp, decay] of partials) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * ratio, now + offset);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(amp * gainScale, now + offset + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0005, now + offset + decay);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + decay + 0.05);
      }
    }
  }

  playCanDispense(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Mechanical clunk + metallic can drop
    [130, 210, 420].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 2 ? 'sine' : 'triangle';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.12);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  setRainAmbience(active: boolean): void {
    if (!active || this.muted) {
      if (this.rainGain && this.ctx) {
        this.rainGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.25);
      }
      return;
    }
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (!this.noiseNode) {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1050;
      filter.Q.value = 0.7;
      const gain = ctx.createGain();
      gain.gain.value = 0.025;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      this.noiseNode = src;
      this.rainGain = gain;
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(0.025, this.ctx.currentTime, 0.25);
    }
  }
}

export const soundEngine = new SoundEngine();
