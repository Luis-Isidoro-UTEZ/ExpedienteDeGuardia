import { useEffect, useRef, useState } from "preact/hooks";
import { type AudioPrefs, loadAudioPrefs } from "../game/music";

export interface ShiftPreferences extends AudioPrefs {
  instantText: boolean;
}

interface Props {
  demo: boolean;
  time: string;
  onEnter: (preferences: ShiftPreferences) => void;
}

export default function ShiftOpening({ demo, time, onEnter }: Props) {
  const [page, setPage] = useState(0);
  const [audio, setAudio] = useState<AudioPrefs>({
    musicEnabled: true,
    sfxMuted: false,
  });
  const [instantText, setInstantText] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [displayMessage, setDisplayMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setAudio(loadAudioPrefs());
    setCanFullscreen(document.fullscreenEnabled);
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [page]);

  async function toggleDisplay() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setDisplayMessage("");
    } catch {
      setDisplayMessage(
        "El navegador ha mantenido la vista actual. Puedes seguir jugando.",
      );
    }
  }
  const enter = () => onEnter({ ...audio, instantText });
  const titles = [
    "Detrás de las cajas",
    demo ? "Dos cargos por una compra" : "Una llamada desde el piso de ventas",
    "Tu primera tarea",
  ];
  return (
    <div
      class="shift-opening"
      data-scene={
        page === 1 ? (demo ? "ventanilla" : "intercom") : "escritorio"
      }
    >
      <nav class="shift-nav" aria-label="Introducción">
        <a href="/">‹ Menú</a>
        {page < 2 && (
          <button type="button" class="btn-ghost" onClick={enter}>
            Saltar introducción
          </button>
        )}
      </nav>
      <section class="shift-card" aria-label="Inicio del turno">
        <p class="eyebrow">
          Tienda Centro · {time} · {page + 1} / 3
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {titles[page]}
        </h1>
        {page === 0 && (
          <>
            <p>
              Desde tu escritorio se oyen los lectores de las cajas. Trabajas
              como analista de soporte técnico. Si falla un cobro o alguien
              necesita recuperar un registro, la llamada llega aquí.
            </p>
            <p>
              Inés, tu compañera de soporte, revisa el software de las
              terminales. Al otro lado de la ventanilla, Mar coordina a quienes
              cobran y prepara el relevo de la tarde.
            </p>
            <details>
              <summary>Ajustes de lectura, sonido y pantalla</summary>
              <div class="shift-settings">
                <label>
                  <input
                    type="checkbox"
                    checked={instantText}
                    onChange={(e) => setInstantText(e.currentTarget.checked)}
                  />{" "}
                  Mostrar cada frase completa
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={audio.musicEnabled}
                    onChange={(e) =>
                      setAudio({
                        ...audio,
                        musicEnabled: e.currentTarget.checked,
                      })
                    }
                  />{" "}
                  Música
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={!audio.sfxMuted}
                    onChange={(e) =>
                      setAudio({ ...audio, sfxMuted: !e.currentTarget.checked })
                    }
                  />{" "}
                  Efectos de sonido
                </label>
                {canFullscreen && (
                  <button
                    type="button"
                    class="btn-secondary"
                    onClick={toggleDisplay}
                  >
                    {fullscreen ? "Volver a ventana" : "Usar pantalla completa"}
                  </button>
                )}
                {displayMessage && <p role="status">{displayMessage}</p>}
              </div>
            </details>
          </>
        )}
        {page === 1 &&
          (demo ? (
            <>
              <p>
                La clienta de la caja 02 ve dos cargos por la misma compra.
                Faltan diez minutos para el relevo. Mar viene a pedirte un
                comprobante para que la siguiente cajera pueda cotejar los
                importes.
              </p>
              <p>
                Tú puedes consultar el original. Al equipo de caja le bastan el
                folio y los dos cargos. Tendrás que decidir qué copia le
                entregas a Mar.
              </p>
            </>
          ) : (
            <>
              <p>
                Una cajera le enseñó a Mar el chat del turno. Hace días pidió
                que dejaran de llamarla por un apodo. Hoy volvió a aparecer.
              </p>
              <p>
                Mar quiere acompañarla a presentar el reporte. Recursos Humanos
                atenderá la denuncia. Te llama porque quiere adjuntar los
                mensajes sin ponerlos otra vez a la vista de todo el turno.
              </p>
            </>
          ))}
        {page === 2 && (
          <>
            <p>
              {demo
                ? "Mar espera en la ventanilla, a tu izquierda. Mira hacia ella y selecciónala para hablar."
                : "Suena el intercomunicador a tu derecha. Selecciónalo para escuchar a Mar."}{" "}
              Después examina la terminal del escritorio y elige qué le dirás.
              Verás su reacción y qué quedó registrado para el relevo.
            </p>
            <p class="shift-hint">
              Haz clic en la sala para mirar con el ratón. Con teclado, enfoca
              la sala con Tab, mira con las flechas y pulsa Enter para
              interactuar. Esc abre la pausa.
            </p>
          </>
        )}
        <div class="action-bar">
          {page > 0 && (
            <button
              type="button"
              class="btn-ghost"
              onClick={() => setPage(page - 1)}
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            class="btn-primary"
            onClick={page === 2 ? enter : () => setPage(page + 1)}
          >
            {page === 2 ? "Entrar a la sala" : "Continuar"} →
          </button>
        </div>
      </section>
      <noscript>
        <a href="/preguntas/">Consultar los expedientes sin JavaScript</a>
      </noscript>
    </div>
  );
}
