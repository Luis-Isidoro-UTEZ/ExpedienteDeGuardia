import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { Dossier } from "../content/campaign";
import {
  type BackgroundMusicController,
  createBackgroundMusic,
  type MusicMood,
} from "../game/music";
import {
  loadShiftPreferences,
  type ShiftPreferences,
  saveShiftPreferences,
} from "../game/preferences";
import {
  createGameSound,
  type GameSoundController,
  type SoundEffect,
} from "../game/sound";
import type { SaveData } from "../vn/storage";
import VnGame from "./vn/VnGame";

interface Props {
  dossiers: Dossier[];
  demo?: boolean;
  initialSave?: SaveData | null;
}

/**
 * Isla de juego. Prepara audio y preferencias y entrega el control al motor
 * de novela visual (`src/vn/` + `components/vn/`).
 */
export default function GameApp({
  dossiers,
  demo = false,
  initialSave,
}: Props) {
  const [preferences, setPreferences] = useState<ShiftPreferences>(() =>
    loadShiftPreferences(),
  );
  const soundRef = useRef<GameSoundController | null>(null);
  const musicRef = useRef<BackgroundMusicController | null>(null);
  const initialPrefsRef = useRef(preferences);

  useEffect(() => {
    const initial = initialPrefsRef.current;
    soundRef.current = createGameSound(
      initial.sfxVolume <= 0,
      initial.sfxVolume,
    );
    musicRef.current = createBackgroundMusic(
      initial.musicVolume > 0,
      initial.musicVolume,
    );
    musicRef.current.setMood("room");
    if (initial.musicVolume > 0) musicRef.current.start();
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
      musicRef.current?.dispose();
      musicRef.current = null;
    };
  }, []);

  useEffect(() => {
    saveShiftPreferences(preferences);
    soundRef.current?.setMuted(preferences.sfxVolume <= 0);
    soundRef.current?.setVolume(preferences.sfxVolume);
    musicRef.current?.setEnabled(preferences.musicVolume > 0);
    musicRef.current?.setVolume(preferences.musicVolume);
  }, [preferences]);

  const unlockAudio = useCallback(() => {
    soundRef.current?.unlock();
    musicRef.current?.unlock();
  }, []);

  const playSound = useCallback(
    (effect: SoundEffect) => {
      unlockAudio();
      soundRef.current?.play(effect);
    },
    [unlockAudio],
  );

  const setMood = useCallback((mood: MusicMood) => {
    musicRef.current?.setMood(mood);
  }, []);

  return (
    <VnGame
      dossiers={dossiers}
      demo={demo}
      initialSave={initialSave}
      preferences={preferences}
      onPreferencesChange={setPreferences}
      playSound={playSound}
      setMood={setMood}
      unlockAudio={unlockAudio}
    />
  );
}
