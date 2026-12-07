export type SoundEffect =
  | "hover"
  | "tooltip"
  | "click"
  | "terminal"
  | "evidence"
  | "dialogue"
  | "dossier"
  | "decisionOk"
  | "decisionWarn"
  | "knock"
  | "knockInsistent"
  | "ring"
  | "intercomAnswer"
  | "typeBlip"
  | "pause"
  | "sceneEnter"
  | "chapterStart"
  | "resultGood"
  | "resultBad"
  | "streak"
  | "clue"
  | "verdictStamp"
  | "emote"
  | "endingFanfare";

const AUDIO_FILES: Partial<Record<SoundEffect, string>> = {
  hover: "/audio/ui-hover.wav",
  tooltip: "/audio/ui-click.wav",
  click: "/audio/ui-click.wav",
  terminal: "/audio/terminal-switch.wav",
  evidence: "/audio/terminal-switch.wav",
  dialogue: "/audio/dossier-flip.ogg",
  dossier: "/audio/dossier-open.ogg",
  decisionOk: "/audio/ui-click.wav",
  decisionWarn: "/audio/terminal-switch.wav",
  ring: "/audio/intercom-ring.mp3",
  intercomAnswer: "/audio/intercom-answer.mp3",
  knock: "/audio/window-knock.mp3",
  knockInsistent: "/audio/window-knock-insistent.mp3",
};

export interface GameSoundController {
  unlock: () => void;
  play: (effect: SoundEffect) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volumePercent: number) => void;
  getVolume: () => number;
  isMuted: () => boolean;
  dispose: () => void;
}

function jitter(base: number, spread: number): number {
  return base + (Math.random() * 2 - 1) * spread;
}

/**
 * Motor de diseño sonoro híbrido: combina muestras CC0 en `public/audio/`
 * con capas sutiles sintetizadas en Web Audio API y micro-variación de tono.
 * Solo inicializa y decodifica audio tras un gesto del jugador.
 */
export function createGameSound(
  initialMuted = false,
  initialVolumePercent = 85,
): GameSoundController {
  let muted = initialMuted;
  let volumePercent = Math.max(0, Math.min(100, initialVolumePercent));
  let disposed = false;
  let audioContext: AudioContext | null = null;
  let preloadStarted = false;
  const decoded = new Map<string, AudioBuffer>();
  const inFlight = new Map<string, Promise<AudioBuffer | null>>();
  const lastPlayedAt = new Map<SoundEffect, number>();

  const ensureContext = (): AudioContext | null => {
    if (disposed || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioContext) {
      audioContext = new AudioCtx();
    }
    if (audioContext.state === "suspended") {
      void audioContext.resume().catch(() => {});
    }
    return audioContext;
  };

  const loadSample = (
    url: string,
    ctx: AudioContext,
  ): Promise<AudioBuffer | null> => {
    const cached = decoded.get(url);
    if (cached) return Promise.resolve(cached);
    const activePromise = inFlight.get(url);
    if (activePromise) return activePromise;

    const promise = fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf && !disposed ? ctx.decodeAudioData(buf) : null))
      .then((audioBuf) => {
        if (audioBuf && !disposed) {
          decoded.set(url, audioBuf);
          return audioBuf;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        inFlight.delete(url);
      });

    inFlight.set(url, promise);
    return promise;
  };

  const preloadAll = (ctx: AudioContext): void => {
    if (preloadStarted) return;
    preloadStarted = true;
    const uniqueUrls = new Set(Object.values(AUDIO_FILES).filter(Boolean));
    for (const url of uniqueUrls) {
      if (url) void loadSample(url, ctx);
    }
  };

  const startBuffer = (
    ctx: AudioContext,
    buffer: AudioBuffer,
    gainLevel: number,
    rate: number,
  ): void => {
    const scale = volumePercent / 100;
    if (disposed || muted || scale <= 0.005) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, ctx.currentTime);
    gain.gain.setValueAtTime(
      Math.max(0.0001, gainLevel * scale),
      ctx.currentTime,
    );
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime);
  };

  const playBuffer = (
    ctx: AudioContext,
    url: string,
    gainLevel: number,
    rate: number,
  ): boolean => {
    const buffer = decoded.get(url);
    if (!buffer) {
      void loadSample(url, ctx);
      return false;
    }
    startBuffer(ctx, buffer, gainLevel, rate);
    return true;
  };

  const playSampleOrFallback = (
    ctx: AudioContext,
    url: string | undefined,
    gainLevel: number,
    rate: number,
    fallback: () => void,
  ): void => {
    if (!url) {
      fallback();
      return;
    }
    const cached = decoded.get(url);
    if (cached) {
      startBuffer(ctx, cached, gainLevel, rate);
      return;
    }
    void loadSample(url, ctx).then((buffer) => {
      if (disposed || muted) return;
      if (buffer) {
        startBuffer(ctx, buffer, gainLevel, rate);
      } else {
        fallback();
      }
    });
  };

  const playTone = (
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = "triangle",
  ): void => {
    const scale = volumePercent / 100;
    if (disposed || muted || scale <= 0.005) return;
    const scaledPeak = Math.max(0.0002, peakGain * scale);
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  };

  /** Barrido de ruido filtrado para transiciones de escena. */
  const playWhoosh = (
    ctx: AudioContext,
    startOffset: number,
    duration: number,
    peakGain: number,
    from: number,
    to: number,
  ): void => {
    const scale = volumePercent / 100;
    if (disposed || muted || scale <= 0.005) return;
    const now = ctx.currentTime + startOffset;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.setValueAtTime(1.1, now);
    band.frequency.setValueAtTime(from, now);
    band.frequency.exponentialRampToValueAtTime(to, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, peakGain * scale),
      now + duration * 0.45,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(band);
    band.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  };

  const unlock = (): void => {
    if (disposed || muted || volumePercent <= 0) return;
    const ctx = ensureContext();
    if (ctx) preloadAll(ctx);
  };

  const play = (effect: SoundEffect): void => {
    if (disposed || muted || volumePercent <= 0) return;

    const nowMs = performance.now();
    const minInterval =
      effect === "typeBlip"
        ? 42
        : effect === "hover"
          ? 65
          : effect === "ring" ||
              effect === "knock" ||
              effect === "knockInsistent"
            ? 400
            : effect === "intercomAnswer"
              ? 120
              : 35;
    if (nowMs - (lastPlayedAt.get(effect) ?? 0) < minInterval) return;
    lastPlayedAt.set(effect, nowMs);

    const ctx = ensureContext();
    if (!ctx) return;
    preloadAll(ctx);

    const sampleUrl = AUDIO_FILES[effect];

    switch (effect) {
      case "hover": {
        const played = sampleUrl
          ? playBuffer(ctx, sampleUrl, jitter(0.14, 0.02), jitter(1.06, 0.04))
          : false;
        if (!played) playTone(ctx, jitter(620, 22), 0, 0.045, 0.025, "sine");
        break;
      }
      case "tooltip": {
        const played = sampleUrl
          ? playBuffer(ctx, sampleUrl, jitter(0.2, 0.02), jitter(1.22, 0.04))
          : false;
        if (!played) playTone(ctx, jitter(760, 25), 0, 0.055, 0.04, "triangle");
        break;
      }
      case "click": {
        const played = sampleUrl
          ? playBuffer(ctx, sampleUrl, jitter(0.26, 0.02), jitter(1.0, 0.03))
          : false;
        if (!played) playTone(ctx, jitter(520, 18), 0, 0.06, 0.055, "triangle");
        break;
      }
      case "terminal": {
        if (sampleUrl) {
          playBuffer(ctx, sampleUrl, 0.28, jitter(1.02, 0.03));
        }
        playTone(ctx, jitter(587.33, 8), 0.01, 0.09, 0.06, "triangle");
        break;
      }
      case "evidence": {
        if (sampleUrl) {
          playBuffer(ctx, sampleUrl, 0.3, jitter(1.0, 0.02));
        }
        // Acorde cálido ascendente al confirmar pista decisiva.
        playTone(ctx, 587.33, 0.02, 0.11, 0.07, "triangle");
        playTone(ctx, 880, 0.095, 0.17, 0.08, "triangle");
        playTone(ctx, 1174.66, 0.17, 0.22, 0.045, "sine");
        break;
      }
      case "dialogue": {
        const played = sampleUrl
          ? playBuffer(ctx, sampleUrl, jitter(0.28, 0.03), jitter(1.0, 0.05))
          : false;
        if (!played) playTone(ctx, jitter(390, 15), 0, 0.07, 0.04, "sine");
        break;
      }
      case "dossier": {
        const played = sampleUrl
          ? playBuffer(ctx, sampleUrl, jitter(0.32, 0.03), jitter(0.98, 0.03))
          : false;
        playTone(ctx, 440, 0.03, 0.12, 0.045, "sine");
        if (!played) playTone(ctx, 554.37, 0.11, 0.14, 0.04, "triangle");
        break;
      }
      case "decisionOk": {
        if (sampleUrl) {
          playBuffer(ctx, sampleUrl, 0.2, jitter(1.04, 0.02));
        }
        playTone(ctx, 523.25, 0.015, 0.11, 0.065, "triangle");
        playTone(ctx, 659.25, 0.085, 0.15, 0.07, "triangle");
        playTone(ctx, 783.99, 0.155, 0.2, 0.05, "sine");
        break;
      }
      case "decisionWarn": {
        if (sampleUrl) {
          playBuffer(ctx, sampleUrl, 0.22, jitter(0.92, 0.02));
        }
        playTone(ctx, 349.23, 0.02, 0.12, 0.06, "sine");
        playTone(ctx, 311.13, 0.11, 0.18, 0.055, "sine");
        break;
      }
      case "knock": {
        playSampleOrFallback(ctx, sampleUrl, 0.65, 1.0, () => {
          playTone(ctx, jitter(145, 8), 0, 0.075, 0.11, "triangle");
          playTone(ctx, jitter(192, 10), 0.01, 0.05, 0.05, "sine");
          playTone(ctx, jitter(150, 8), 0.16, 0.08, 0.1, "triangle");
          playTone(ctx, jitter(198, 10), 0.17, 0.05, 0.045, "sine");
        });
        break;
      }
      case "knockInsistent": {
        playSampleOrFallback(ctx, sampleUrl, 0.78, 1.0, () => {
          playTone(ctx, jitter(138, 6), 0, 0.085, 0.15, "triangle");
          playTone(ctx, jitter(142, 6), 0.14, 0.085, 0.15, "triangle");
          playTone(ctx, jitter(148, 6), 0.28, 0.095, 0.16, "triangle");
        });
        break;
      }
      case "ring": {
        playSampleOrFallback(ctx, sampleUrl, 0.55, 1.0, () => {
          playTone(ctx, 740, 0, 0.14, 0.055, "sine");
          playTone(ctx, 987.77, 0.12, 0.18, 0.05, "sine");
        });
        break;
      }
      case "intercomAnswer": {
        playSampleOrFallback(ctx, sampleUrl, 0.62, 1.0, () => {
          playTone(ctx, 520, 0, 0.055, 0.07, "triangle");
        });
        break;
      }
      case "typeBlip": {
        // Pulso mínimo para texto tipo novela visual.
        playTone(ctx, jitter(460, 48), 0, 0.026, 0.015, "triangle");
        break;
      }
      case "pause": {
        playTone(ctx, 440, 0, 0.07, 0.045, "sine");
        playTone(ctx, 330, 0.055, 0.09, 0.04, "sine");
        break;
      }
      case "sceneEnter": {
        // Pasar de la sala 3D a la conversación.
        playWhoosh(ctx, 0, 0.42, 0.09, 600, 3200);
        playTone(ctx, 659.25, 0.2, 0.18, 0.035, "sine");
        break;
      }
      case "chapterStart": {
        // Golpe grave y campana: se abre un expediente nuevo.
        playTone(ctx, 98, 0, 0.6, 0.12, "sine");
        playTone(ctx, 196, 0.01, 0.4, 0.05, "triangle");
        playTone(ctx, 783.99, 0.12, 0.9, 0.04, "sine");
        playTone(ctx, 1174.66, 0.16, 0.8, 0.025, "sine");
        playWhoosh(ctx, 0, 0.5, 0.05, 2400, 300);
        break;
      }
      case "resultGood": {
        // Arpegio brillante en Do mayor con remate en la octava.
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playTone(ctx, f, i * 0.07, 0.26, 0.07, "triangle");
        });
        playTone(ctx, 1567.98, 0.3, 0.5, 0.03, "sine");
        break;
      }
      case "resultBad": {
        // Dos notas que bajan con un golpe sordo.
        playTone(ctx, 220, 0, 0.32, 0.08, "sawtooth");
        playTone(ctx, 207.65, 0.16, 0.42, 0.07, "sawtooth");
        playTone(ctx, 82.41, 0, 0.35, 0.12, "sine");
        break;
      }
      case "streak": {
        [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
          playTone(ctx, f, i * 0.045, 0.12, 0.04, "square");
        });
        break;
      }
      case "clue": {
        playTone(ctx, 1318.51, 0, 0.12, 0.05, "triangle");
        playTone(ctx, 1760, 0.07, 0.22, 0.045, "sine");
        break;
      }
      case "verdictStamp": {
        playWhoosh(ctx, 0, 0.18, 0.08, 3000, 500);
        playTone(ctx, 73.42, 0.16, 0.4, 0.18, "sine");
        playTone(ctx, 146.83, 0.16, 0.18, 0.08, "triangle");
        break;
      }
      case "emote": {
        playTone(ctx, jitter(880, 30), 0, 0.07, 0.035, "sine");
        playTone(ctx, jitter(1174.66, 30), 0.05, 0.08, 0.03, "sine");
        break;
      }
      case "endingFanfare": {
        [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playTone(ctx, f, i * 0.11, 0.5, 0.06, "triangle");
        });
        playTone(ctx, 130.81, 0, 1.2, 0.1, "sine");
        playTone(ctx, 1567.98, 0.6, 1.1, 0.03, "sine");
        break;
      }
    }
  };

  const setMuted = (nextMuted: boolean): void => {
    muted = nextMuted;
  };

  const setVolume = (nextVolumePercent: number): void => {
    volumePercent = Math.max(0, Math.min(100, Math.round(nextVolumePercent)));
  };

  const getVolume = (): number => volumePercent;

  const isMuted = (): boolean => muted || volumePercent <= 0;

  const dispose = (): void => {
    disposed = true;
    decoded.clear();
    inFlight.clear();
    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      void ctx.close().catch(() => {});
    }
  };

  return { unlock, play, setMuted, setVolume, getVolume, isMuted, dispose };
}
