import { useEffect, useId, useRef, useState } from "preact/hooks";
import { issueUrl } from "../game/diagnostics";
import { charDelayMs, type ShiftPreferences } from "../game/preferences";
import type { SoundEffect } from "../game/sound";

interface PreferencesModalProps {
  open: boolean;
  preferences: ShiftPreferences;
  onChange: (next: ShiftPreferences) => void;
  onClose: () => void;
  onSound?: (effect: SoundEffect) => void;
  confirmLabel?: string;
  heading?: string;
  inline?: boolean;
}

const PREVIEW_SAMPLE =
  "Caja 02 registró un cargo doble. Revisa la pantalla antes de responder.";

function speedLabel(textSpeed: number): string {
  if (textSpeed >= 98) return "Instantánea";
  if (textSpeed >= 68) return "Ágil";
  if (textSpeed >= 36) return "Media";
  return "Pausada";
}

function autoLabel(autoAdvanceMs: number): string {
  if (autoAdvanceMs <= 0) return "Manual";
  return `${(autoAdvanceMs / 1000).toFixed(1)} s`;
}

export default function PreferencesModal({
  open,
  preferences,
  onChange,
  onClose,
  onSound,
  confirmLabel = "Continuar",
  heading = "Preferencias de lectura y audio",
  inline = false,
}: PreferencesModalProps) {
  const titleId = useId();
  const [previewCount, setPreviewCount] = useState(PREVIEW_SAMPLE.length);
  const [note, setNote] = useState(
    "Ajusta el ritmo del texto y los niveles de sonido. Puedes volver a esta ventana desde Pausa (Esc) en cualquier turno.",
  );
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || inline) return;
    confirmRef.current?.focus();
  }, [open, inline]);

  useEffect(() => {
    if (!open) return;
    const delay = charDelayMs(preferences.textSpeed);
    if (delay === 0) {
      setPreviewCount(PREVIEW_SAMPLE.length);
      return;
    }
    setPreviewCount(1);
    let current = 1;
    const timer = window.setInterval(() => {
      current += 1;
      if (current > PREVIEW_SAMPLE.length) {
        current = 1;
      }
      setPreviewCount(current);
    }, delay);
    return () => window.clearInterval(timer);
  }, [open, preferences.textSpeed]);

  if (!open) return null;

  const setDisplayMode = (displayMode: "window" | "fullscreen") => {
    onSound?.("click");
    onChange({ ...preferences, displayMode });
    if (typeof document === "undefined") return;
    if (displayMode === "fullscreen") {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } else if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const panel = (
    <section
      class={`prefs-card ${inline ? "is-inline" : ""}`}
      aria-labelledby={titleId}
    >
      <header class="prefs-head">
        <p class="prefs-kebab">Atención al dilema · Ajustes</p>
        <h2 id={titleId} class="prefs-title">
          {heading}
        </h2>
      </header>

      <div class="prefs-grid">
        <div class="prefs-controls">
          <div class="prefs-row">
            <span class="prefs-label">Modo de pantalla</span>
            <fieldset class="prefs-segmented">
              <legend class="sr-only">Modo de pantalla</legend>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.displayMode === "window" ? "is-active" : ""}`}
                aria-pressed={preferences.displayMode === "window"}
                onMouseEnter={() =>
                  setNote(
                    "Alterna entre vista dentro del navegador y pantalla completa sin barras externas.",
                  )
                }
                onFocus={() =>
                  setNote(
                    "Alterna entre vista dentro del navegador y pantalla completa sin barras externas.",
                  )
                }
                onClick={() => setDisplayMode("window")}
              >
                Ventana
              </button>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.displayMode === "fullscreen" ? "is-active" : ""}`}
                aria-pressed={preferences.displayMode === "fullscreen"}
                onMouseEnter={() =>
                  setNote(
                    "Alterna entre vista dentro del navegador y pantalla completa sin barras externas.",
                  )
                }
                onFocus={() =>
                  setNote(
                    "Alterna entre vista dentro del navegador y pantalla completa sin barras externas.",
                  )
                }
                onClick={() => setDisplayMode("fullscreen")}
              >
                Pantalla completa
              </button>
            </fieldset>
          </div>

          <div class="prefs-row">
            <label class="prefs-label" for="pref-text-speed">
              <span>Velocidad de texto</span>
              <strong class="prefs-val">
                {speedLabel(preferences.textSpeed)}
              </strong>
            </label>
            <input
              id="pref-text-speed"
              class="prefs-slider"
              type="range"
              min={0}
              max={100}
              step={4}
              value={preferences.textSpeed}
              onMouseEnter={() =>
                setNote(
                  "Controla qué tan rápido aparecen los diálogos línea por línea. En 100 % se muestran de golpe.",
                )
              }
              onFocus={() =>
                setNote(
                  "Controla qué tan rápido aparecen los diálogos línea por línea. En 100 % se muestran de golpe.",
                )
              }
              onInput={(e) => {
                const value = Number(
                  (e.currentTarget as HTMLInputElement).value,
                );
                onChange({ ...preferences, textSpeed: value });
              }}
            />
            <div class="prefs-preview-box" aria-live="off">
              <p class="prefs-preview-text">
                {PREVIEW_SAMPLE.slice(0, previewCount)}
                {previewCount < PREVIEW_SAMPLE.length && (
                  <span class="vn-caret" aria-hidden="true" />
                )}
              </p>
            </div>
          </div>

          <div class="prefs-row">
            <label class="prefs-label" for="pref-auto-advance">
              <span>Avance automático</span>
              <strong class="prefs-val">
                {autoLabel(preferences.autoAdvanceMs)}
              </strong>
            </label>
            <input
              id="pref-auto-advance"
              class="prefs-slider"
              type="range"
              min={0}
              max={4500}
              step={500}
              value={preferences.autoAdvanceMs}
              onMouseEnter={() =>
                setNote(
                  "Si eliges un tiempo distinto de Manual, la narración avanza sola al terminar cada frase.",
                )
              }
              onFocus={() =>
                setNote(
                  "Si eliges un tiempo distinto de Manual, la narración avanza sola al terminar cada frase.",
                )
              }
              onInput={(e) => {
                const value = Number(
                  (e.currentTarget as HTMLInputElement).value,
                );
                onChange({ ...preferences, autoAdvanceMs: value });
              }}
            />
          </div>

          <div class="prefs-row">
            <label class="prefs-label" for="pref-music-vol">
              <span>Volumen de música</span>
              <strong class="prefs-val">{preferences.musicVolume}%</strong>
            </label>
            <input
              id="pref-music-vol"
              class="prefs-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={preferences.musicVolume}
              onMouseEnter={() =>
                setNote(
                  "Regula la música ambiental vespertina durante la guardia.",
                )
              }
              onFocus={() =>
                setNote(
                  "Regula la música ambiental vespertina durante la guardia.",
                )
              }
              onInput={(e) => {
                const value = Number(
                  (e.currentTarget as HTMLInputElement).value,
                );
                onChange({ ...preferences, musicVolume: value });
              }}
            />
          </div>

          <div class="prefs-row">
            <label class="prefs-label" for="pref-sfx-vol">
              <span>Volumen de efectos</span>
              <strong class="prefs-val">{preferences.sfxVolume}%</strong>
            </label>
            <input
              id="pref-sfx-vol"
              class="prefs-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={preferences.sfxVolume}
              onMouseEnter={() =>
                setNote(
                  "Ajusta el timbre del intercomunicador, golpes en ventanilla y clics de la terminal.",
                )
              }
              onFocus={() =>
                setNote(
                  "Ajusta el timbre del intercomunicador, golpes en ventanilla y clics de la terminal.",
                )
              }
              onInput={(e) => {
                const value = Number(
                  (e.currentTarget as HTMLInputElement).value,
                );
                onChange({ ...preferences, sfxVolume: value });
              }}
              onChange={() => onSound?.("click")}
            />
          </div>
          <div class="prefs-row">
            <span class="prefs-label">Saltar (Ctrl)</span>
            <fieldset class="prefs-segmented">
              <legend class="sr-only">Qué texto se salta</legend>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.skipUnread ? "" : "is-active"}`}
                aria-pressed={!preferences.skipUnread}
                onFocus={() =>
                  setNote(
                    "Saltar avanza rápido por el texto ya leído y se detiene en lo nuevo, en las decisiones y en las explicaciones.",
                  )
                }
                onClick={() => {
                  onSound?.("click");
                  onChange({ ...preferences, skipUnread: false });
                }}
              >
                Solo leído
              </button>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.skipUnread ? "is-active" : ""}`}
                aria-pressed={preferences.skipUnread}
                onFocus={() =>
                  setNote(
                    "Útil para una presentación: Saltar avanza también por texto nuevo, pero siempre se detiene en decisiones y explicaciones.",
                  )
                }
                onClick={() => {
                  onSound?.("click");
                  onChange({ ...preferences, skipUnread: true });
                }}
              >
                Todo
              </button>
            </fieldset>
          </div>
          <div class="prefs-row">
            <span class="prefs-label">Diagnóstico</span>
            <fieldset class="prefs-segmented">
              <legend class="sr-only">Modo diagnóstico</legend>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.diagnostics ? "" : "is-active"}`}
                aria-pressed={!preferences.diagnostics}
                onFocus={() =>
                  setNote(
                    "Sin diagnóstico la pantalla solo muestra lo que necesitas para jugar.",
                  )
                }
                onClick={() => {
                  onSound?.("click");
                  onChange({ ...preferences, diagnostics: false });
                }}
              >
                Apagado
              </button>
              <button
                type="button"
                class={`prefs-seg-btn ${preferences.diagnostics ? "is-active" : ""}`}
                aria-pressed={preferences.diagnostics}
                onFocus={() =>
                  setNote(
                    "Muestra el rendimiento de la sala 3D y permite reportar un fallo en GitHub. El reporte solo se publica si tú lo envías.",
                  )
                }
                onClick={() => {
                  onSound?.("click");
                  onChange({ ...preferences, diagnostics: true });
                }}
              >
                Encendido
              </button>
            </fieldset>
          </div>
          {preferences.diagnostics && (
            <div class="prefs-row">
              <span class="prefs-label">Reportar</span>
              <button
                type="button"
                class="prefs-seg-btn prefs-report"
                onFocus={() =>
                  setNote(
                    "Abre un issue nuevo en GitHub con datos técnicos (versión, navegador, pantalla, gráficos y errores recientes). No incluye tus partidas ni tus respuestas. Revisa el texto antes de enviarlo.",
                  )
                }
                onClick={() => {
                  onSound?.("click");
                  window.open(issueUrl(), "_blank", "noopener,noreferrer");
                }}
              >
                Reportar un fallo ↗
              </button>
            </div>
          )}
        </div>

        <aside class="prefs-aside">
          <div class="prefs-note-card">
            <p class="prefs-note-kebab">Nota de guardia</p>
            <p class="prefs-note-text">{note}</p>
          </div>
          <div class="prefs-actions">
            <button
              ref={confirmRef}
              type="button"
              class="prefs-confirm-btn"
              onMouseEnter={() => onSound?.("hover")}
              onClick={() => {
                onSound?.("click");
                onClose();
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );

  if (inline) {
    return panel;
  }

  return (
    <div
      class="prefs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {panel}
    </div>
  );
}
