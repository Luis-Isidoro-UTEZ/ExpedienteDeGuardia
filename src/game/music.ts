export type MusicMood = "room" | "dialogue" | "inspect";

export interface BackgroundMusicController {
  start: () => void;
  unlock: () => void;
  setEnabled: (enabled: boolean) => void;
  setMood: (mood: MusicMood) => void;
  isEnabled: () => boolean;
  dispose: () => void;
}

// Progresión cálida lo-fi vespertina (Fmaj7 -> Em7 -> Dm9 -> Cmaj9 -> Am7 -> G6)
const CHORD_PROGRESSION: { bass: number; notes: number[]; melody: number[] }[] =
  [
    {
      bass: 87.31, // F2
      notes: [174.61, 220.0, 261.63, 329.63], // F3 A3 C4 E4
      melody: [523.25, 659.25, 587.33],
    },
    {
      bass: 82.41, // E2
      notes: [164.81, 196.0, 246.94, 293.66], // E3 G3 B3 D4
      melody: [493.88, 587.33, 523.25],
    },
    {
      bass: 73.42, // D2
      notes: [146.83, 220.0, 261.63, 329.63], // D3 A3 C4 E4
      melody: [440.0, 523.25, 493.88],
    },
    {
      bass: 65.41, // C2
      notes: [130.81, 196.0, 246.94, 293.66], // C3 G3 B3 D4
      melody: [392.0, 493.88, 523.25],
    },
    {
      bass: 110.0, // A2
      notes: [220.0, 261.63, 329.63, 392.0], // A3 C4 E4 G4
      melody: [659.25, 587.33, 523.25],
    },
    {
      bass: 98.0, // G2
      notes: [196.0, 246.94, 293.66, 329.63], // G3 B3 D4 E4
      melody: [587.33, 523.25, 493.88],
    },
  ];

/**
 * Música de fondo generativa estilo lo-fi / Rhodes eléctrico vespertino
 * (inspirada en Coffee Talk / VA-11 Hall-A). 0 KB de descarga, bucle continuo
 * sin saltos, atenuación adaptativa al conversar y control independiente en pausa.
 */
export function createBackgroundMusic(
  initialEnabled = true,
): BackgroundMusicController {
  let enabled = initialEnabled;
  let mood: MusicMood = "room";
  let disposed = false;
  let started = false;
  let audioContext: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let filterNode: BiquadFilterNode | null = null;
  let stepIndex = 0;
  let timerId: number | null = null;

  const targetGainForMood = (): number => {
    if (!enabled) return 0.0001;
    if (mood === "dialogue") return 0.12;
    if (mood === "inspect") return 0.15;
    return 0.18;
  };

  const targetCutoffForMood = (): number => {
    if (mood === "dialogue") return 980;
    if (mood === "inspect") return 1550;
    return 1350;
  };

  const applyMix = (): void => {
    if (!audioContext || !masterGain || !filterNode) return;
    const now = audioContext.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(targetGainForMood(), now, 0.35);
    filterNode.frequency.cancelScheduledValues(now);
    filterNode.frequency.setTargetAtTime(targetCutoffForMood(), now, 0.4);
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
    // Ligero desafine cálido analógico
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

  const scheduleBar = (): void => {
    const ctx = audioContext;
    const dest = filterNode;
    if (disposed || !ctx || !dest) return;
    if (!enabled || ctx.state !== "running") return;

    const chord = CHORD_PROGRESSION[stepIndex % CHORD_PROGRESSION.length];
    const barDuration = 3.2; // ~75 BPM relajado
    const beat = barDuration / 4;
    const now = ctx.currentTime + 0.05;

    // Bajo suave tipo pad cálido
    triggerRhodesNote(
      ctx,
      dest,
      chord.bass,
      now,
      barDuration * 0.95,
      0.24,
      "sine",
    );

    // Acorde Rhodes arpegiado suavemente
    chord.notes.forEach((freq, idx) => {
      triggerRhodesNote(
        ctx,
        dest,
        freq,
        now + idx * 0.055,
        barDuration * 0.92,
        0.09,
        "sine",
      );
    });

    // Motivo melódico delicado y espaciado
    const melodyNote = chord.melody[stepIndex % chord.melody.length];
    triggerRhodesNote(
      ctx,
      dest,
      melodyNote,
      now + beat * 1.5,
      beat * 1.8,
      mood === "inspect" ? 0.075 : 0.055,
      "triangle",
    );

    if (stepIndex % 2 === 1) {
      const secondNote = chord.melody[(stepIndex + 1) % chord.melody.length];
      triggerRhodesNote(
        ctx,
        dest,
        secondNote,
        now + beat * 3.0,
        beat * 1.1,
        0.042,
        "sine",
      );
    }

    // Pulso de escobilla muy sutil (ambiente nocturno acogedor)
    triggerSoftBrush(ctx, dest, now + beat, false);
    triggerSoftBrush(ctx, dest, now + beat * 2.5, true);
    triggerSoftBrush(ctx, dest, now + beat * 3.5, false);

    stepIndex += 1;
  };

  const ensureEngine = (): void => {
    if (disposed || typeof window === "undefined") return;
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

    if (audioContext.state === "suspended") {
      void audioContext.resume().then(() => {
        if (!disposed) {
          applyMix();
          if (!started) {
            started = true;
            scheduleBar();
            timerId = window.setInterval(scheduleBar, 3200);
          }
        }
      });
    } else if (!started) {
      started = true;
      applyMix();
      scheduleBar();
      timerId = window.setInterval(scheduleBar, 3200);
    } else {
      applyMix();
    }
  };

  const start = (): void => {
    if (disposed || !enabled) return;
    ensureEngine();
  };

  const setEnabled = (nextEnabled: boolean): void => {
    enabled = nextEnabled;
    if (enabled && audioContext) {
      ensureEngine();
    } else {
      applyMix();
    }
  };

  const setMood = (nextMood: MusicMood): void => {
    if (mood === nextMood) return;
    mood = nextMood;
    applyMix();
  };

  const isEnabled = (): boolean => enabled;

  const dispose = (): void => {
    disposed = true;
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      masterGain = null;
      filterNode = null;
      void ctx.close().catch(() => {});
    }
  };

  return { start, unlock: start, setEnabled, setMood, isEnabled, dispose };
}
