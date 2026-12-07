import { loadAudioPrefs, saveAudioPrefs } from "./music";

export type DisplayMode = "window" | "fullscreen";

export interface ShiftPreferences {
  displayMode: DisplayMode;
  textSpeed: number;
  autoAdvanceMs: number;
  musicVolume: number;
  sfxVolume: number;
  /** Saltar también líneas que aún no se han leído. */
  skipUnread: boolean;
  /** Muestra métricas de la sala 3D y el botón para reportar fallos. */
  diagnostics: boolean;
}

export const DEFAULT_PREFERENCES: ShiftPreferences = {
  displayMode: "window",
  textSpeed: 72,
  autoAdvanceMs: 0,
  musicVolume: 75,
  sfxVolume: 85,
  skipUnread: false,
  diagnostics: false,
};

const STORAGE_KEY = "expediente_shift_prefs_v1";

function clampPercent(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.min(100, Math.round(value)));
}

function clampAutoAdvance(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  if (value <= 0) {
    return 0;
  }
  return Math.max(900, Math.min(5000, Math.round(value)));
}

export function charDelayMs(textSpeed: number): number {
  const clamped = clampPercent(textSpeed, DEFAULT_PREFERENCES.textSpeed);
  if (clamped >= 98) {
    return 0;
  }
  return Math.round(38 - (clamped / 97) * 32);
}

export function loadShiftPreferences(): ShiftPreferences {
  const audio = loadAudioPrefs();
  const fallback: ShiftPreferences = {
    ...DEFAULT_PREFERENCES,
    musicVolume: audio.musicEnabled ? DEFAULT_PREFERENCES.musicVolume : 0,
    sfxVolume: audio.sfxMuted ? 0 : DEFAULT_PREFERENCES.sfxVolume,
  };

  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<ShiftPreferences>;
    const displayMode: DisplayMode =
      parsed.displayMode === "fullscreen" ? "fullscreen" : "window";
    return {
      displayMode,
      textSpeed: clampPercent(parsed.textSpeed, fallback.textSpeed),
      autoAdvanceMs: clampAutoAdvance(
        parsed.autoAdvanceMs,
        fallback.autoAdvanceMs,
      ),
      musicVolume: clampPercent(parsed.musicVolume, fallback.musicVolume),
      sfxVolume: clampPercent(parsed.sfxVolume, fallback.sfxVolume),
      skipUnread: parsed.skipUnread === true,
      diagnostics: parsed.diagnostics === true,
    };
  } catch {
    return fallback;
  }
}

export function saveShiftPreferences(
  prefs: ShiftPreferences,
): ShiftPreferences {
  const normalized: ShiftPreferences = {
    displayMode: prefs.displayMode === "fullscreen" ? "fullscreen" : "window",
    textSpeed: clampPercent(prefs.textSpeed, DEFAULT_PREFERENCES.textSpeed),
    autoAdvanceMs: clampAutoAdvance(
      prefs.autoAdvanceMs,
      DEFAULT_PREFERENCES.autoAdvanceMs,
    ),
    musicVolume: clampPercent(
      prefs.musicVolume,
      DEFAULT_PREFERENCES.musicVolume,
    ),
    sfxVolume: clampPercent(prefs.sfxVolume, DEFAULT_PREFERENCES.sfxVolume),
    skipUnread: prefs.skipUnread === true,
    diagnostics: prefs.diagnostics === true,
  };

  saveAudioPrefs({
    musicEnabled: normalized.musicVolume > 0,
    sfxMuted: normalized.sfxVolume <= 0,
  });

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Almacenamiento opcional en modo privado
    }
  }

  return normalized;
}
