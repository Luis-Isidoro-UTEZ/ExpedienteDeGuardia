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
  | "ring"
  | "typeBlip"
  | "pause";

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
};

export interface GameSoundController {
  unlock: () => void;
  play: (effect: SoundEffect) => void;
  setMuted: (muted: boolean) => void;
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
export function createGameSound(initialMuted = false): GameSoundController {
  let muted = initialMuted;
  let disposed = false;
  let audioContext: AudioContext | null = null;
  let preloadStarted = false;
  const decoded = new Map<string, AudioBuffer>();
  const pending = new Set<string>();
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

  const loadSample = (url: string, ctx: AudioContext): void => {
    if (decoded.has(url) || pending.has(url) || disposed) return;
    pending.add(url);
    void fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf && !disposed ? ctx.decodeAudioData(buf) : null))
      .then((audioBuf) => {
        if (audioBuf && !disposed) decoded.set(url, audioBuf);
      })
      .catch(() => {
        // El respaldo sintetizado cubre cualquier fallo de red o códec.
      })
      .finally(() => {
        pending.delete(url);
      });
  };

  const preloadAll = (ctx: AudioContext): void => {
    if (preloadStarted) return;
    preloadStarted = true;
    const uniqueUrls = new Set(Object.values(AUDIO_FILES).filter(Boolean));
    for (const url of uniqueUrls) {
      if (url) loadSample(url, ctx);
    }
  };

  const playBuffer = (
    ctx: AudioContext,
    url: string,
    gainLevel: number,
    rate: number,
  ): boolean => {
    const buffer = decoded.get(url);
    if (!buffer) {
      loadSample(url, ctx);
      return false;
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.setValueAtTime(rate, ctx.currentTime);
    gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime);
    return true;
  };

  const playTone = (
    ctx: AudioContext,
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number,
    type: OscillatorType = "triangle",
  ): void => {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.015);
  };

  const unlock = (): void => {
    if (disposed || muted) return;
    const ctx = ensureContext();
    if (ctx) preloadAll(ctx);
  };

  const play = (effect: SoundEffect): void => {
    if (disposed || muted) return;

    const nowMs = performance.now();
    const minInterval =
      effect === "typeBlip" ? 42 : effect === "hover" ? 65 : 35;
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
        // Dos golpes cálidos sobre vidrio/madera de la ventanilla.
        playTone(ctx, jitter(145, 8), 0, 0.075, 0.11, "triangle");
        playTone(ctx, jitter(192, 10), 0.01, 0.05, 0.05, "sine");
        playTone(ctx, jitter(150, 8), 0.16, 0.08, 0.1, "triangle");
        playTone(ctx, jitter(198, 10), 0.17, 0.05, 0.045, "sine");
        break;
      }
      case "ring": {
        // Timbre breve y suave del intercomunicador de escritorio.
        playTone(ctx, 740, 0, 0.14, 0.055, "sine");
        playTone(ctx, 987.77, 0.12, 0.18, 0.05, "sine");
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
    }
  };

  const setMuted = (nextMuted: boolean): void => {
    muted = nextMuted;
  };

  const isMuted = (): boolean => muted;

  const dispose = (): void => {
    disposed = true;
    decoded.clear();
    pending.clear();
    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      void ctx.close().catch(() => {});
    }
  };

  return { unlock, play, setMuted, isMuted, dispose };
}
