import { useEffect, useId, useRef } from "preact/hooks";
import type { SoundEffect } from "../game/sound";

export interface HistoryEntryView {
  id: string;
  unitLabel: string;
  speakerName: string;
  leadIn: string;
  testimony: string;
  choiceLine: string;
  reply: string;
  consequence: string;
  defensible: boolean;
}

export interface HistoryCurrentView {
  id: string;
  unitLabel: string;
  speakerName: string;
  leadIn: string;
  testimony: string;
  asked: boolean;
}

interface HistoryModalProps {
  open: boolean;
  entries: HistoryEntryView[];
  current?: HistoryCurrentView | null;
  onClose: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function HistoryModal({
  open,
  entries,
  current,
  onClose,
  onSound,
}: HistoryModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      closeRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      class="history-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <section class="history-card">
        <header class="history-head">
          <div>
            <p class="history-kebab">Registro del turno · Bitácora</p>
            <h2 id={titleId} class="history-title">
              Historial de conversación
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            class="history-close-btn"
            onMouseEnter={() => onSound?.("hover")}
            onClick={() => {
              onSound?.("click");
              onClose();
            }}
          >
            Cerrar
          </button>
        </header>

        <div class="history-scroll">
          {entries.length === 0 && !current && (
            <p class="history-empty">
              Aún no hay intercambios registrados en este turno.
            </p>
          )}

          {entries.map((entry) => (
            <article class="history-item" key={entry.id}>
              <div class="history-item-meta">
                <span class="history-id">{entry.id}</span>
                <span class="history-unit">{entry.unitLabel}</span>
                <span
                  class={`history-badge ${entry.defensible ? "is-ok" : "is-warn"}`}
                >
                  {entry.defensible ? "Resguardo" : "Riesgo"}
                </span>
              </div>
              <p class="history-line is-you">
                <strong>Tú:</strong> «{entry.leadIn}»
              </p>
              <p class="history-line is-speaker">
                <strong>{entry.speakerName}:</strong> «{entry.testimony}»
              </p>
              <p class="history-line is-you">
                <strong>Tu respuesta:</strong> «{entry.choiceLine}»
              </p>
              <p class="history-line is-speaker">
                <strong>{entry.speakerName}:</strong> «{entry.reply}»
              </p>
              <p class="history-note">{entry.consequence}</p>
            </article>
          ))}

          {current && (
            <article class="history-item is-current">
              <div class="history-item-meta">
                <span class="history-id">{current.id}</span>
                <span class="history-unit">{current.unitLabel}</span>
                <span class="history-badge">En curso</span>
              </div>
              <p class="history-line is-you">
                <strong>Tú:</strong> «{current.leadIn}»
              </p>
              {current.asked && (
                <p class="history-line is-speaker">
                  <strong>{current.speakerName}:</strong> «{current.testimony}»
                </p>
              )}
            </article>
          )}
        </div>
      </section>
    </div>
  );
}
