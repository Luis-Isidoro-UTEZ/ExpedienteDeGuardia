import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import {
  type BackgroundMusicController,
  createBackgroundMusic,
  loadAudioPrefs,
  saveAudioPrefs,
} from "../game/music";
import LoadingScreen from "./LoadingScreen";

const PRELOAD_GROUPS: { label: string; urls: string[] }[] = [
  {
    label: "CARGANDO TEXTURAS PBR...",
    urls: [
      "/textures/desk-wood-diff.webp",
      "/textures/desk-wood-rough.webp",
      "/textures/floor-wood-diff.webp",
      "/textures/floor-wood-rough.webp",
      "/textures/wall-plaster-diff.webp",
      "/textures/wall-plaster-rough.webp",
    ],
  },
  {
    label: "CARGANDO MODELOS 3D...",
    urls: [
      "/models/chair/GreenChair_01_1k.gltf",
      "/models/chair/GreenChair_01.bin",
      "/models/clipboard/clipboard_1k.gltf",
      "/models/clipboard/clipboard.bin",
      "/models/shelf/Shelf_01_1k.gltf",
      "/models/shelf/Shelf_01.bin",
    ],
  },
  {
    label: "PRECARGANDO ESCENARIOS 2D...",
    urls: [
      "/art/bg-ventanilla.webp",
      "/art/bg-puerta.webp",
      "/art/bg-intercom.webp",
      "/art/mar-neutral.webp",
      "/art/mar-worried.webp",
      "/art/mar-relieved.webp",
      "/art/ines-neutral.webp",
      "/art/ines-focused.webp",
      "/art/llamada.webp",
    ],
  },
  {
    label: "PREPARANDO AUDIO DEL TURNO...",
    urls: [
      "/audio/ui-click.wav",
      "/audio/ui-hover.wav",
      "/audio/terminal-switch.wav",
      "/audio/dossier-flip.ogg",
      "/audio/dossier-open.ogg",
    ],
  },
];

export default function TitleShell() {
  const [percent, setPercent] = useState(6);
  const [label, setLabel] = useState("INICIANDO SALA DE GUARDIA...");
  const [fading, setFading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(
    () => loadAudioPrefs().musicEnabled,
  );
  const musicRef = useRef<BackgroundMusicController | null>(null);

  useEffect(() => {
    const prefs = loadAudioPrefs();
    setMusicEnabled(prefs.musicEnabled);
    const music = createBackgroundMusic(prefs.musicEnabled);
    music.setMood("menu");
    if (prefs.musicEnabled) {
      music.start();
    }
    musicRef.current = music;
    return () => {
      music.dispose();
      musicRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const allItems = PRELOAD_GROUPS.flatMap((group) =>
      group.urls.map((url) => ({ label: group.label, url })),
    );
    const total = allItems.length;
    let doneCount = 0;

    const preloadOne = async (item: { label: string; url: string }) => {
      if (cancelled) return;
      setLabel(item.label);
      try {
        await fetch(item.url, { cache: "force-cache" });
      } catch {
        // Ignorar fallos individuales para no bloquear el acceso al menú.
      } finally {
        doneCount += 1;
        if (!cancelled) {
          const pct = Math.min(
            96,
            Math.max(8, Math.round((doneCount / total) * 96)),
          );
          setPercent(pct);
        }
      }
    };

    const startedAt = performance.now();

    void (async () => {
      // Precarga por lotes pequeños para mostrar avance fluido sin saturar el hilo principal.
      const batchSize = 4;
      for (let i = 0; i < allItems.length; i += batchSize) {
        if (cancelled) return;
        const batch = allItems.slice(i, i + batchSize);
        await Promise.all(batch.map(preloadOne));
      }

      if (cancelled) return;
      setLabel("COMPILANDO RECURSOS...");
      setPercent(98);

      const elapsed = performance.now() - startedAt;
      const minShowMs = 650;
      const waitMs = Math.max(120, minShowMs - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        setPercent(100);
        setLabel("LISTO PARA EL TURNO");
        setFading(true);
        window.setTimeout(() => {
          if (!cancelled) setLoaded(true);
        }, 320);
      }, waitMs);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleMusic = useCallback(() => {
    const prefs = loadAudioPrefs();
    const next = !musicEnabled;
    setMusicEnabled(next);
    saveAudioPrefs({ ...prefs, musicEnabled: next });
    musicRef.current?.setEnabled(next);
  }, [musicEnabled]);

  const toggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <div class="title-screen">
      {!loaded && (
        <LoadingScreen
          percent={percent}
          label={label}
          fadingOut={fading}
          musicEnabled={musicEnabled}
          onToggleMusic={toggleMusic}
          onToggleFullscreen={toggleFullscreen}
        />
      )}

      <div class="title-top-actions">
        <button
          type="button"
          class="icon-pill-btn"
          aria-label="Pantalla completa"
          onClick={toggleFullscreen}
        >
          ⛶
        </button>
        <button
          type="button"
          class="icon-pill-btn"
          aria-pressed={musicEnabled}
          aria-label={
            musicEnabled ? "Silenciar música" : "Activar música ambiental"
          }
          onClick={toggleMusic}
        >
          {musicEnabled ? "♫ Música ON" : "♫ Música OFF"}
        </button>
      </div>

      <div class={`title-content ${loaded ? "is-revealed" : ""}`}>
        <p class="title-eyebrow">
          Sala de guardia <span aria-hidden="true">◆</span> Turno vespertino
        </p>
        <h1>
          Expediente
          <br />
          <em>de guardia</em>
        </h1>
        <p class="title-premise">
          Cuatro expedientes. Atiende la ventanilla y el intercomunicador,
          contrasta la evidencia y deja por escrito tu dictamen.
        </p>
        <nav aria-label="Menú principal" class="game-menu">
          <a class="menu-primary" href="/jugar/">
            Iniciar turno <span aria-hidden="true">→</span>
          </a>
          <a href="/demo/">
            Demostración <span aria-hidden="true">→</span>
          </a>
          <a href="/preguntas/">
            Preguntas por unidad <span aria-hidden="true">→</span>
          </a>
        </nav>
        <nav aria-label="Información del juego" class="menu-info">
          <a href="/reglas/">Reglas</a>
          <a href="/creditos/">Créditos</a>
          <a href="/privacidad/">Privacidad y uso</a>
        </nav>
      </div>
    </div>
  );
}
