export type MusicMood =
  | "menu"
  | "intro"
  | "room"
  | "arrival"
  | "dialogue"
  | "inspect"
  | "verdict";

export interface AudioPrefs {
  musicEnabled: boolean;
  sfxMuted: boolean;
}

const PREFS_KEY = "expediente-audio-prefs";

export function loadAudioPrefs(): AudioPrefs {
  if (typeof window === "undefined") {
    return { musicEnabled: true, sfxMuted: false };
  }
  try {
    const raw = window.sessionStorage.getItem(PREFS_KEY);
    if (!raw) return { musicEnabled: true, sfxMuted: false };
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      musicEnabled: parsed.musicEnabled !== false,
      sfxMuted: Boolean(parsed.sfxMuted),
    };
  } catch {
    return { musicEnabled: true, sfxMuted: false };
  }
}

export function saveAudioPrefs(prefs: AudioPrefs): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignorar si sessionStorage está restringido.
  }
}

export interface BackgroundMusicController {
  start: () => void;
  unlock: () => void;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volumePercent: number) => void;
  getVolume: () => number;
  setMood: (mood: MusicMood) => void;
  isEnabled: () => boolean;
  dispose: () => void;
}

// Progresión cálida lo-fi vespertina (Fmaj7 -> Em7 -> Dm9 -> Cmaj9 -> Am7 -> G6)
const CHORD_PROGRESSION: { bass: number; notes: number[]; melody: number[] }[] =
  [
    {
      bass: 87.31,
      notes: [174.61, 220.0, 261.63, 329.63],
      melody: [523.25, 659.25, 587.33],
    },
    {
      bass: 82.41,
      notes: [164.81, 196.0, 246.94, 293.66],
      melody: [493.88, 587.33, 523.25],
    },
    {
      bass: 73.42,
      notes: [146.83, 220.0, 261.63, 329.63],
      melody: [440.0, 523.25, 493.88],
    },
    {
      bass: 65.41,
      notes: [130.81, 196.0, 246.94, 293.66],
      melody: [392.0, 493.88, 523.25],
    },
    {
      bass: 110.0,
      notes: [220.0, 261.63, 329.63, 392.0],
      melody: [659.25, 587.33, 523.25],
    },
    {
      bass: 98.0,
      notes: [196.0, 246.94, 329.63, 329.63],
      melody: [587.33, 523.25, 493.88],
    },
  ];

type Chord = { bass: number; notes: number[]; melody: number[] };

/** Menú: tema nostálgico en Re (Dmaj9 -> Bm7 -> Gmaj7 -> A6). */
const MENU_PROGRESSION: Chord[] = [
  {
    bass: 73.42,
    notes: [146.83, 220.0, 277.18, 329.63],
    melody: [739.99, 659.25, 587.33],
  },
  {
    bass: 61.74,
    notes: [146.83, 185.0, 220.0, 293.66],
    melody: [587.33, 554.37, 493.88],
  },
  {
    bass: 98.0,
    notes: [196.0, 246.94, 293.66, 369.99],
    melody: [493.88, 587.33, 659.25],
  },
  {
    bass: 110.0,
    notes: [220.0, 277.18, 329.63, 369.99],
    melody: [554.37, 659.25, 739.99],
  },
];

/** Conversación: cálida y en voz baja (Fmaj7 -> Am7 -> Bbmaj7 -> C6). */
const DIALOGUE_PROGRESSION: Chord[] = [
  {
    bass: 87.31,
    notes: [174.61, 220.0, 261.63, 329.63],
    melody: [440.0, 523.25],
  },
  {
    bass: 110.0,
    notes: [164.81, 220.0, 261.63, 392.0],
    melody: [392.0, 440.0],
  },
  {
    bass: 116.54,
    notes: [174.61, 233.08, 293.66, 349.23],
    melody: [466.16, 440.0],
  },
  {
    bass: 65.41,
    notes: [196.0, 261.63, 329.63, 440.0],
    melody: [523.25, 392.0],
  },
];

/** Investigación: menor y suspendida (Am9 -> Fmaj7 -> Dm7 -> E7sus4). */
const INSPECT_PROGRESSION: Chord[] = [
  {
    bass: 110.0,
    notes: [220.0, 261.63, 329.63, 493.88],
    melody: [659.25, 587.33, 523.25],
  },
  {
    bass: 87.31,
    notes: [174.61, 220.0, 261.63, 329.63],
    melody: [523.25, 440.0, 493.88],
  },
  {
    bass: 73.42,
    notes: [146.83, 174.61, 220.0, 261.63],
    melody: [440.0, 523.25, 587.33],
  },
  {
    bass: 82.41,
    notes: [164.81, 220.0, 246.94, 293.66],
    melody: [493.88, 415.3, 440.0],
  },
];

/** Llegada: pedal en La con acordes suspendidos que no resuelven. */
const ARRIVAL_PROGRESSION: Chord[] = [
  { bass: 55.0, notes: [220.0, 293.66, 329.63], melody: [659.25, 587.33] },
  { bass: 55.0, notes: [220.0, 261.63, 349.23], melody: [698.46, 659.25] },
  { bass: 55.0, notes: [207.65, 293.66, 329.63], melody: [622.25, 587.33] },
  { bass: 55.0, notes: [220.0, 277.18, 329.63], melody: [554.37, 659.25] },
];

/** Prólogo y cierre: largo, abierto y luminoso (Cmaj9 -> Am9 -> Fmaj9 -> Gsus). */
const INTRO_PROGRESSION: Chord[] = [
  {
    bass: 65.41,
    notes: [130.81, 196.0, 246.94, 293.66],
    melody: [587.33, 659.25, 783.99],
  },
  {
    bass: 110.0,
    notes: [164.81, 220.0, 246.94, 329.63],
    melody: [659.25, 523.25, 493.88],
  },
  {
    bass: 87.31,
    notes: [174.61, 220.0, 329.63, 392.0],
    melody: [523.25, 587.33, 659.25],
  },
  {
    bass: 98.0,
    notes: [196.0, 261.63, 293.66, 392.0],
    melody: [587.33, 523.25, 493.88],
  },
];

/** Dictamen: mayor y ascendente (C -> G/B -> Am7 -> Fmaj7 -> G). */
const VERDICT_PROGRESSION: Chord[] = [
  {
    bass: 65.41,
    notes: [261.63, 329.63, 392.0],
    melody: [783.99, 659.25, 1046.5],
  },
  {
    bass: 61.74,
    notes: [246.94, 293.66, 392.0],
    melody: [739.99, 783.99, 587.33],
  },
  {
    bass: 110.0,
    notes: [220.0, 261.63, 329.63, 392.0],
    melody: [659.25, 880.0, 783.99],
  },
  {
    bass: 87.31,
    notes: [174.61, 220.0, 261.63, 329.63],
    melody: [698.46, 659.25, 523.25],
  },
  {
    bass: 98.0,
    notes: [196.0, 246.94, 293.66, 392.0],
    melody: [587.33, 783.99, 987.77],
  },
];

interface Arrangement {
  progression: Chord[];
  /** Duración del compás en segundos. */
  bar: number;
  /** Escobillas suaves de la base lo-fi. */
  brush: boolean;
  /** Pulso de reloj en corcheas (investigación). */
  tick: boolean;
  /** Bajo repetido en negras (tensión de la llegada). */
  pulse: boolean;
  /** Arpegio en lugar de acorde plaqué. */
  arpeggio: boolean;
  melodyPeak: number;
}

const ARRANGEMENTS: Record<MusicMood, Arrangement> = {
  menu: {
    progression: MENU_PROGRESSION,
    bar: 3.6,
    brush: false,
    tick: false,
    pulse: false,
    arpeggio: true,
    melodyPeak: 0.085,
  },
  intro: {
    progression: INTRO_PROGRESSION,
    bar: 4.4,
    brush: false,
    tick: false,
    pulse: false,
    arpeggio: true,
    melodyPeak: 0.05,
  },
  room: {
    progression: CHORD_PROGRESSION,
    bar: 3.2,
    brush: true,
    tick: false,
    pulse: false,
    arpeggio: false,
    melodyPeak: 0.055,
  },
  arrival: {
    progression: ARRIVAL_PROGRESSION,
    bar: 2.4,
    brush: false,
    tick: true,
    pulse: true,
    arpeggio: true,
    melodyPeak: 0.04,
  },
  dialogue: {
    progression: DIALOGUE_PROGRESSION,
    bar: 3.4,
    brush: false,
    tick: false,
    pulse: false,
    arpeggio: false,
    melodyPeak: 0.045,
  },
  inspect: {
    progression: INSPECT_PROGRESSION,
    bar: 2.8,
    brush: false,
    tick: true,
    pulse: false,
    arpeggio: true,
    melodyPeak: 0.07,
  },
  verdict: {
    progression: VERDICT_PROGRESSION,
    bar: 3.0,
    brush: true,
    tick: false,
    pulse: false,
    arpeggio: true,
    melodyPeak: 0.075,
  },
};

/**
 * Música de fondo generativa estilo lo-fi / Rhodes eléctrico vespertino.
 * Garantiza apagado inmediato (<= 55 ms con suspensión real del AudioContext)
 * y reanudación instantánea (0 ms de espera al reactivar).
 */
export function createBackgroundMusic(
  initialEnabled = true,
  initialVolumePercent = 75,
): BackgroundMusicController {
  let enabled = initialEnabled;
  let volumePercent = Math.max(0, Math.min(100, initialVolumePercent));
  let mood: MusicMood = "room";
  let disposed = false;
  let audioContext: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let filterNode: BiquadFilterNode | null = null;
  let stepIndex = 0;
  let timerId: number | null = null;
  let suspendTimerId: number | null = null;
  let gestureListenersAttached = false;

  const targetGainForMood = (): number => {
    const scale = volumePercent / 100;
    if (!enabled || scale <= 0.005) return 0.0001;
    if (mood === "dialogue") return 0.12 * scale;
    if (mood === "menu") return 0.16 * scale;
    if (mood === "inspect") return 0.15 * scale;
    if (mood === "arrival") return 0.17 * scale;
    if (mood === "intro") return 0.17 * scale;
    if (mood === "verdict") return 0.17 * scale;
    return 0.18 * scale;
  };

  const targetCutoffForMood = (): number => {
    if (mood === "dialogue") return 980;
    if (mood === "menu") return 1280;
    if (mood === "inspect") return 1550;
    if (mood === "arrival") return 1900;
    if (mood === "intro") return 1150;
    if (mood === "verdict") return 2200;
    return 1350;
  };

  const clearLoop = (): void => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  };

  const clearSuspendTimer = (): void => {
    if (suspendTimerId !== null) {
      window.clearTimeout(suspendTimerId);
      suspendTimerId = null;
    }
  };

  const applyMix = (timeConstant = 0.2): void => {
    if (!audioContext || !masterGain || !filterNode) return;
    const now = audioContext.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetGainForMood(), now, timeConstant);
    filterNode.frequency.cancelScheduledValues(now);
    filterNode.frequency.setTargetAtTime(targetCutoffForMood(), now, 0.25);
  };

  const triggerRhodesNote = (
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    peak: number,
    wave: OscillatorType = "sine",
  ): void => {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overtone.detune.setValueAtTime(3.5, startTime);

    overtoneGain.gain.setValueAtTime(0.14, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.45);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peak, startTime + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.45, startTime + 0.9);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(dest);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + duration + 0.05);
    overtone.stop(startTime + duration + 0.05);
  };

  const triggerSoftBrush = (
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    accent: boolean,
  ): void => {
    const length = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(accent ? 3200 : 2100, startTime);
    band.Q.setValueAtTime(1.4, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.045 : 0.024, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);

    source.connect(band);
    band.connect(gain);
    gain.connect(dest);
    source.start(startTime);
  };

  const triggerTick = (
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    accent: boolean,
  ): void => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(accent ? 2400 : 1800, startTime);
    gain.gain.setValueAtTime(accent ? 0.014 : 0.008, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.03);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + 0.04);
  };

  const scheduleBar = (): void => {
    const ctx = audioContext;
    const dest = filterNode;
    if (disposed || !enabled || !ctx || !dest || ctx.state !== "running") {
      // Sin bucle activo: `ensureEngine` lo vuelve a arrancar al reanudar.
      timerId = null;
      return;
    }

    const arrangement = ARRANGEMENTS[mood];
    const { progression } = arrangement;
    const chord = progression[stepIndex % progression.length];
    const barDuration = arrangement.bar;
    const beat = barDuration / 4;
    const now = ctx.currentTime + 0.03;

    if (arrangement.pulse) {
      for (let i = 0; i < 4; i++)
        triggerRhodesNote(
          ctx,
          dest,
          chord.bass,
          now + beat * i,
          beat * 0.8,
          i === 0 ? 0.26 : 0.17,
          "sine",
        );
    } else {
      triggerRhodesNote(
        ctx,
        dest,
        chord.bass,
        now,
        barDuration * 0.95,
        0.24,
        "sine",
      );
    }

    chord.notes.forEach((freq, idx) => {
      const offset = arrangement.arpeggio ? idx * (beat / 2) : idx * 0.05;
      triggerRhodesNote(
        ctx,
        dest,
        freq,
        now + offset,
        barDuration * 0.92 - offset,
        arrangement.arpeggio ? 0.075 : 0.09,
        "sine",
      );
    });

    const melodyNote = chord.melody[stepIndex % chord.melody.length];
    triggerRhodesNote(
      ctx,
      dest,
      melodyNote,
      now + beat * 1.4,
      beat * 1.8,
      arrangement.melodyPeak,
      "triangle",
    );

    if (stepIndex % 2 === 1) {
      const secondNote = chord.melody[(stepIndex + 1) % chord.melody.length];
      triggerRhodesNote(
        ctx,
        dest,
        secondNote,
        now + beat * 2.9,
        beat * 1.1,
        0.042,
        "sine",
      );
    }

    if (arrangement.brush) {
      triggerSoftBrush(ctx, dest, now + beat, false);
      triggerSoftBrush(ctx, dest, now + beat * 2.5, true);
      triggerSoftBrush(ctx, dest, now + beat * 3.5, false);
    }
    if (arrangement.tick) {
      for (let i = 0; i < 8; i++)
        triggerTick(ctx, dest, now + (beat / 2) * i, i % 2 === 0);
    }

    stepIndex += 1;
    timerId = window.setTimeout(scheduleBar, barDuration * 1000);
  };

  const startLoopNow = (): void => {
    if (
      disposed ||
      !enabled ||
      !audioContext ||
      audioContext.state !== "running"
    )
      return;
    clearLoop();
    applyMix(0.08);
    scheduleBar();
  };

  const detachGestureListeners = (): void => {
    if (!gestureListenersAttached || typeof window === "undefined") return;
    gestureListenersAttached = false;
    window.removeEventListener("pointerdown", onFirstGesture, true);
    window.removeEventListener("keydown", onFirstGesture, true);
    window.removeEventListener("click", onFirstGesture, true);
  };

  const onFirstGesture = (): void => {
    if (disposed) {
      detachGestureListeners();
      return;
    }
    if (!enabled) return;
    ensureEngine();
  };

  const attachGestureListeners = (): void => {
    if (gestureListenersAttached || typeof window === "undefined") return;
    gestureListenersAttached = true;
    window.addEventListener("pointerdown", onFirstGesture, true);
    window.addEventListener("keydown", onFirstGesture, true);
    window.addEventListener("click", onFirstGesture, true);
  };

  const ensureEngine = (): void => {
    if (disposed || !enabled || typeof window === "undefined") return;
    clearSuspendTimer();

    const AudioCtx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioContext) {
      audioContext = new AudioCtx();
      filterNode = audioContext.createBiquadFilter();
      filterNode.type = "lowpass";
      filterNode.frequency.value = targetCutoffForMood();
      filterNode.Q.value = 0.7;

      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.0001;

      filterNode.connect(masterGain);
      masterGain.connect(audioContext.destination);
    }

    if (audioContext.state === "running") {
      detachGestureListeners();
      if (timerId === null) {
        startLoopNow();
      } else {
        applyMix(0.08);
      }
      return;
    }

    // Si el navegador aún espera gesto de usuario, reintentar automáticamente al primer toque/tecla.
    attachGestureListeners();
    void audioContext
      .resume()
      .then(() => {
        if (!disposed && enabled && audioContext?.state === "running") {
          detachGestureListeners();
          startLoopNow();
        }
      })
      .catch(() => {
        // Queda armado onFirstGesture para iniciar de inmediato en cuanto haya interacción.
      });
  };

  const stopImmediately = (): void => {
    clearLoop();
    clearSuspendTimer();
    const ctx = audioContext;
    const gain = masterGain;
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.045);
    suspendTimerId = window.setTimeout(() => {
      suspendTimerId = null;
      if (!disposed && !enabled && audioContext?.state === "running") {
        void audioContext.suspend().catch(() => {});
      }
    }, 55);
  };

  const start = (): void => {
    if (disposed || !enabled) return;
    ensureEngine();
  };

  const setEnabled = (nextEnabled: boolean): void => {
    if (disposed) return;
    enabled = nextEnabled;
    if (enabled && volumePercent > 0) {
      ensureEngine();
    } else {
      stopImmediately();
    }
  };

  const setVolume = (nextVolumePercent: number): void => {
    if (disposed) return;
    volumePercent = Math.max(0, Math.min(100, Math.round(nextVolumePercent)));
    if (volumePercent <= 0) {
      stopImmediately();
      return;
    }
    if (enabled) {
      if (audioContext?.state !== "running") {
        ensureEngine();
      } else {
        applyMix(0.08);
      }
    }
  };

  const getVolume = (): number => volumePercent;

  const setMood = (nextMood: MusicMood): void => {
    if (mood === nextMood) return;
    mood = nextMood;
    if (!enabled) return;
    const ctx = audioContext;
    const gain = masterGain;
    if (!ctx || !gain || ctx.state !== "running" || timerId === null) {
      applyMix(0.22);
      return;
    }
    // Cambio de escena audible: baja el volumen, entra el arreglo nuevo
    // desde su primer acorde y vuelve a subir.
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0.0001, now, 0.07);
    clearLoop();
    timerId = window.setTimeout(() => {
      timerId = null;
      if (disposed || !enabled) return;
      stepIndex = 0;
      startLoopNow();
    }, 320);
  };

  const isEnabled = (): boolean => enabled;

  const dispose = (): void => {
    disposed = true;
    clearLoop();
    clearSuspendTimer();
    detachGestureListeners();
    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      masterGain = null;
      filterNode = null;
      void ctx.close().catch(() => {});
    }
  };

  return {
    start,
    unlock: start,
    setEnabled,
    setVolume,
    getVolume,
    setMood,
    isEnabled,
    dispose,
  };
}
