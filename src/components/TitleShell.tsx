import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { Dossier } from "../content/campaign";
import {
  type BackgroundMusicController,
  createBackgroundMusic,
  loadAudioPrefs,
  saveAudioPrefs,
} from "../game/music";
import { endings } from "../vn/endings";
import {
  deleteSave,
  latestSave,
  loadPersistent,
  loadSaves,
  type SaveData,
  type SaveTable,
} from "../vn/storage";
import type GameAppType from "./GameApp";
import LoadingScreen from "./LoadingScreen";
import { EndingGallery, SaveLoadScreen } from "./vn/Overlays";
import "../styles/vn.css";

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
      "/art/bg-exterior.webp",
      "/art/bg-caja.webp",
      "/art/bg-personal.webp",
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
      "/audio/intercom-ring.mp3",
      "/audio/intercom-answer.mp3",
      "/audio/window-knock.mp3",
      "/audio/window-knock-insistent.mp3",
    ],
  },
];

interface ActiveGameState {
  Component: typeof GameAppType;
  dossiers: Dossier[];
  demo: boolean;
  initialSave: SaveData | null;
}

export default function TitleShell() {
  const [percent, setPercent] = useState(6);
  const [label, setLabel] = useState("ABRIENDO LA SALA DE SOPORTE...");
  const [fading, setFading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(
    () => loadAudioPrefs().musicEnabled,
  );
  const [activeGame, setActiveGame] = useState<ActiveGameState | null>(null);
  const musicRef = useRef<BackgroundMusicController | null>(null);
  const [overlay, setOverlay] = useState<"load" | "gallery" | null>(null);
  const [saves, setSaves] = useState<SaveTable>({});
  const [latest, setLatest] = useState<SaveData | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  useEffect(() => {
    setSaves(loadSaves());
    setLatest(latestSave()?.data ?? null);
    setUnlocked(loadPersistent().endings);
  }, []);
  useEffect(() => {
    if (!overlay) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOverlay(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay]);
  const warmBundlesRef = useRef<{
    GameApp?: typeof GameAppType;
    campaign?: Dossier[];
    demoDossier?: Dossier;
  }>({});

  const mountMenuMusic = useCallback(() => {
    const prefs = loadAudioPrefs();
    setMusicEnabled(prefs.musicEnabled);
    if (musicRef.current) return;
    const music = createBackgroundMusic(prefs.musicEnabled);
    music.setMood("menu");
    if (prefs.musicEnabled) {
      music.start();
    }
    musicRef.current = music;
  }, []);

  useEffect(() => {
    if (activeGame) {
      // Evita doble banda sonora cuando GameApp toma el control en el mismo documento.
      musicRef.current?.dispose();
      musicRef.current = null;
      return;
    }
    mountMenuMusic();
    return () => {
      musicRef.current?.dispose();
      musicRef.current = null;
    };
  }, [activeGame, mountMenuMusic]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === "/") {
        document.title = "Atención al dilema";
        setActiveGame(null);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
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
      const batchSize = 4;
      for (let i = 0; i < allItems.length; i += batchSize) {
        if (cancelled) return;
        const batch = allItems.slice(i, i + batchSize);
        await Promise.all(batch.map(preloadOne));
      }

      if (cancelled) return;
      setLabel("COMPILANDO RECURSOS...");
      setPercent(98);

      // Precalienta módulos del juego durante la carga para transición instantánea con activación de usuario intacta.
      void Promise.all([
        import("./GameApp"),
        import("../content/campaign"),
        import("../three/scenes/inspectionRoom"),
      ])
        .then(([gameMod, campaignMod]) => {
          if (cancelled) return;
          warmBundlesRef.current = {
            GameApp: gameMod.default,
            campaign: campaignMod.campaign,
            demoDossier: campaignMod.demoDossier,
          };
        })
        .catch(() => {});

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

  const launchInPlace = useCallback(
    async (
      event: MouseEvent | null,
      demoMode: boolean,
      href: string,
      save: SaveData | null = null,
    ) => {
      if (
        event &&
        (event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0)
      ) {
        return;
      }
      event?.preventDefault();
      setOverlay(null);

      // Descarta la música del menú antes de montar GameApp para no duplicar audio.
      musicRef.current?.dispose();
      musicRef.current = null;

      window.history.pushState({ mode: demoMode ? "demo" : "jugar" }, "", href);
      document.title = demoMode
        ? "Demostración · Atención al dilema"
        : "Iniciar turno · Atención al dilema";

      const cached = warmBundlesRef.current;
      if (cached.GameApp && cached.campaign && cached.demoDossier) {
        setActiveGame({
          Component: cached.GameApp,
          dossiers: demoMode ? [cached.demoDossier] : cached.campaign,
          demo: demoMode,
          initialSave: save,
        });
        return;
      }

      const [gameMod, campaignMod] = await Promise.all([
        import("./GameApp"),
        import("../content/campaign"),
      ]);
      setActiveGame({
        Component: gameMod.default,
        dossiers: demoMode ? [campaignMod.demoDossier] : campaignMod.campaign,
        demo: demoMode,
        initialSave: save,
      });
    },
    [],
  );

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

  if (activeGame) {
    const ActiveGame = activeGame.Component;
    return (
      <ActiveGame
        dossiers={activeGame.dossiers}
        demo={activeGame.demo}
        initialSave={activeGame.initialSave}
      />
    );
  }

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
          Mini Súper La Jacaranda <span aria-hidden="true">◆</span> Turno
          vespertino
        </p>
        <h1>
          Atención
          <br />
          <em>al dilema</em>
        </h1>
        <p class="title-premise">
          Una cajera pide discreción. Un cobro aparece dos veces. Desde el
          escritorio de soporte de Mini Súper La Jacaranda, tú decides qué
          investigar y quién puede ver las pruebas.
        </p>
        <nav aria-label="Menú principal" class="game-menu">
          {latest && (
            <a
              class="menu-primary"
              href="/jugar/"
              onClick={(event) =>
                void launchInPlace(event, false, "/jugar/", latest)
              }
            >
              Continuar
              <small class="menu-sub">{latest.chapterTitle}</small>
              <span aria-hidden="true">→</span>
            </a>
          )}
          <a
            class={latest ? "" : "menu-primary"}
            href="/jugar/"
            onClick={(event) => void launchInPlace(event, false, "/jugar/")}
          >
            Nueva partida <span aria-hidden="true">→</span>
          </a>
          <button
            type="button"
            disabled={!Object.keys(saves).length}
            onClick={() => {
              setSaves(loadSaves());
              setOverlay("load");
            }}
          >
            Cargar partida <span aria-hidden="true">→</span>
          </button>
          <a
            href="/demo/"
            onClick={(event) => void launchInPlace(event, true, "/demo/")}
          >
            Demostración <span aria-hidden="true">→</span>
          </a>
          <button type="button" onClick={() => setOverlay("gallery")}>
            Finales{" "}
            <small class="menu-sub">
              {unlocked.filter((id) => endings.some((e) => e.id === id)).length}
              /{endings.length}
            </small>
            <span aria-hidden="true">→</span>
          </button>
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

      {overlay === "load" && (
        <SaveLoadScreen
          mode="load"
          saves={saves}
          onLoad={(data) => void launchInPlace(null, false, "/jugar/", data)}
          onDelete={(slot) => {
            deleteSave(slot);
            setSaves(loadSaves());
            setLatest(latestSave()?.data ?? null);
          }}
          onClose={() => setOverlay(null)}
          onSound={() => {}}
        />
      )}
      {overlay === "gallery" && (
        <EndingGallery
          all={endings}
          unlocked={unlocked}
          onClose={() => setOverlay(null)}
        />
      )}
    </div>
  );
}
