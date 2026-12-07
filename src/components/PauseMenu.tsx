import { useEffect, useRef } from "preact/hooks";
import type { SoundEffect } from "../game/sound";

interface PauseMenuProps {
  open: boolean;
  demo: boolean;
  inRoom: boolean;
  musicEnabled: boolean;
  sfxMuted: boolean;
  canSwitchView: boolean;
  canOpenTextFallback: boolean;
  onClose: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onOpenPreferences: () => void;
  onOpenHistory: () => void;
  onToggleRoomView: () => void;
  onCenterCamera: () => void;
  onOpenTextFallback: () => void;
  onRestart: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function PauseMenu({
  open,
  demo,
  inRoom,
  musicEnabled,
  sfxMuted,
  canSwitchView,
  canOpenTextFallback,
  onClose,
  onToggleMusic,
  onToggleSfx,
  onOpenPreferences,
  onOpenHistory,
  onToggleRoomView,
  onCenterCamera,
  onOpenTextFallback,
  onRestart,
  onSound,
}: PauseMenuProps) {
  const resumeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      resumeRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      class="pause-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-menu-title"
    >
      <div class="pause-card">
        <div class="pause-header">
          <p class="section-kebab">
            {demo ? "Demostración en pausa" : "Turno en pausa"}
          </p>
          <h2 id="pause-menu-title">Menú de turno</h2>
        </div>

        <div class="pause-list">
          <button
            ref={resumeRef}
            type="button"
            class="pause-item pause-primary"
            onMouseEnter={() => onSound?.("hover")}
            onClick={onClose}
          >
            <span>Reanudar turno</span>
            <kbd>Esc</kbd>
          </button>

          <button
            type="button"
            class="pause-item"
            aria-pressed={musicEnabled}
            onMouseEnter={() => onSound?.("hover")}
            onClick={onToggleMusic}
          >
            <span>Música de fondo</span>
            <span class={`pause-pill ${musicEnabled ? "is-on" : ""}`}>
              {musicEnabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            class="pause-item"
            aria-pressed={!sfxMuted}
            onMouseEnter={() => onSound?.("hover")}
            onClick={onToggleSfx}
          >
            <span>Efectos de sonido</span>
            <span class={`pause-pill ${!sfxMuted ? "is-on" : ""}`}>
              {sfxMuted ? "OFF" : "ON"}
            </span>
          </button>

          <button
            type="button"
            class="pause-item"
            onMouseEnter={() => onSound?.("hover")}
            onClick={() => {
              onSound?.("click");
              onOpenPreferences();
            }}
          >
            <span>Ajustes de pantalla, texto y audio</span>
            <span class="pause-hint">Ajustes</span>
          </button>

          <button
            type="button"
            class="pause-item"
            onMouseEnter={() => onSound?.("hover")}
            onClick={() => {
              onSound?.("click");
              onOpenHistory();
            }}
          >
            <span>Historial de conversación</span>
            <span class="pause-hint">Log</span>
          </button>

          {canSwitchView && (
            <button
              type="button"
              class="pause-item"
              onMouseEnter={() => onSound?.("hover")}
              onClick={() => {
                onToggleRoomView();
                onClose();
              }}
            >
              <span>
                {inRoom ? "Volver a la conversación" : "Explorar sala 3D"}
              </span>
              <span class="pause-hint">3D ↔ 2D</span>
            </button>
          )}

          {inRoom && (
            <button
              type="button"
              class="pause-item"
              onMouseEnter={() => onSound?.("hover")}
              onClick={() => {
                onCenterCamera();
                onClose();
              }}
            >
              <span>Centrar cámara en el escritorio</span>
              <span class="pause-hint">Vista</span>
            </button>
          )}

          {canOpenTextFallback && (
            <button
              type="button"
              class="pause-item"
              onMouseEnter={() => onSound?.("hover")}
              onClick={() => {
                onOpenTextFallback();
                onClose();
              }}
            >
              <span>Leer evidencia en texto accesible</span>
              <span class="pause-hint">Accesible</span>
            </button>
          )}

          <button
            type="button"
            class="pause-item"
            onMouseEnter={() => onSound?.("hover")}
            onClick={() => {
              onRestart();
              onClose();
            }}
          >
            <span>
              {demo ? "Reiniciar demostración" : "Reiniciar turno completo"}
            </span>
            <span class="pause-hint">↺</span>
          </button>
        </div>

        <nav class="pause-links" aria-label="Enlaces del proyecto">
          <a href="/preguntas/" target="_blank" rel="noopener">
            Preguntas por unidad ↗
          </a>
          <a href="/reglas/" target="_blank" rel="noopener">
            Reglas ↗
          </a>
          <a href="/">Menú principal</a>
        </nav>
      </div>
    </div>
  );
}
