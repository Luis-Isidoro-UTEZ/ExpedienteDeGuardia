import { useEffect, useState } from "preact/hooks";
import { questionPath } from "../content/bank";
import { reactionLineFor, type Speaker } from "../content/campaign";
import type { SoundEffect } from "../game/sound";
import type { Choice, Question } from "../game/types";
import { useTypewriter } from "./DialoguePanel";

interface DecisionPanelProps {
  speaker: Speaker;
  question: Question;
  closingReplies: Record<string, string>;
  selectedChoice?: Choice;
  onSelectChoice: (choiceId: string) => void;
  onContinue: () => void;
  continueLabel: string;
  onOpenRoom?: () => void;
  onOpenPause: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function DecisionPanel({
  speaker,
  question,
  closingReplies,
  selectedChoice,
  onSelectChoice,
  onContinue,
  continueLabel,
  onOpenRoom,
  onOpenPause,
  onSound,
}: DecisionPanelProps) {
  const [showSources, setShowSources] = useState(false);

  useEffect(() => {
    setShowSources(false);
  }, [question.id, selectedChoice?.id]);

  const reactionText = selectedChoice
    ? reactionLineFor(
        speaker,
        question.id,
        selectedChoice.defensible,
        closingReplies,
        selectedChoice.id,
      )
    : "";

  const { visibleText, done, finishNow } = useTypewriter(reactionText, onSound);

  if (!selectedChoice) {
    return (
      <div class="vn-decision-shell">
        <fieldset class="vn-choices-overlay">
          <legend class="sr-only">{question.prompt}</legend>
          {question.choices.map((choice, index) => (
            <button
              type="button"
              class="vn-choice-bar"
              key={choice.id}
              onMouseEnter={() => onSound?.("hover")}
              onFocus={() => onSound?.("hover")}
              onClick={() => onSelectChoice(choice.id)}
            >
              <span class="vn-choice-arrow" aria-hidden="true">
                →
              </span>
              <span class="vn-choice-num" aria-hidden="true">
                {index + 1}
              </span>
              <span class="vn-choice-text">{choice.action}</span>
            </button>
          ))}
        </fieldset>

        <div class={`vn-box is-compact accent-${speaker.accent}`}>
          <div class="vn-nameplate">
            <span class="vn-speaker-name">Tu respuesta</span>
            <span class="vn-speaker-role">
              {speaker.name} espera tu decisión · {question.id}
            </span>
          </div>

          {question.evidence && (
            <p class="vn-evidence-chip">
              <strong>Pista verificada:</strong> {question.evidence.finding}
            </p>
          )}

          <p class="vn-prompt-line">{question.prompt}</p>

          <div class="vn-box-footer">
            <div class="vn-utility-strip">
              {onOpenRoom && (
                <button
                  type="button"
                  class="vn-util-btn"
                  onClick={() => {
                    onSound?.("click");
                    onOpenRoom();
                  }}
                >
                  Mirar sala 3D
                </button>
              )}
              <button type="button" class="vn-util-btn" onClick={onOpenPause}>
                Pausa <kbd>Esc</kbd>
              </button>
            </div>
            <span class="vn-choose-hint">Elige una respuesta arriba</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div class="vn-dialogue-shell">
      {showSources && (
        <aside class="vn-drawer" aria-label="Fundamento oficial y fuentes">
          <div class="vn-drawer-head">
            <span class="mono-tag">{question.id}</span>
            <strong>Fundamento oficial</strong>
            <button
              type="button"
              class="vn-drawer-close"
              onClick={() => setShowSources(false)}
            >
              Cerrar ✕
            </button>
          </div>
          <ul class="source-list">
            {question.sources.map((source) => (
              <li key={`${source.url}-${source.locator}`}>
                <strong>{source.publisher}</strong> · {source.jurisdiction}.{" "}
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title}
                </a>
                . {source.locator} (Consulta: {source.consulted}).
              </li>
            ))}
          </ul>
        </aside>
      )}

      <div class={`vn-box is-feedback accent-${speaker.accent}`}>
        <div class="vn-feedback-top">
          <div class="vn-nameplate">
            <span class="vn-speaker-name">{speaker.name}</span>
            <span class="vn-speaker-role">{speaker.role}</span>
          </div>
          <span
            class={
              selectedChoice.defensible
                ? "verdict-badge verdict-ok"
                : "verdict-badge verdict-warn"
            }
          >
            {selectedChoice.defensible
              ? "Criterio justificado"
              : "Riesgo en el turno"}
          </span>
        </div>

        <button
          type="button"
          class="vn-spoken-btn"
          onClick={() => {
            if (!done) finishNow();
          }}
        >
          <span class="vn-spoken-line">
            {visibleText}
            {!done && <span class="vn-caret" aria-hidden="true" />}
          </span>
        </button>

        <div class="vn-outcome-grid">
          <div class="vn-outcome-cell">
            <span class="vn-cell-label">Qué ocurrió</span>
            <p class="vn-outcome-text">{selectedChoice.consequence}</p>
          </div>
          <div class="vn-outcome-cell is-legal">
            <span class="vn-cell-label">Criterio ético y legal</span>
            <p class="vn-outcome-text">{selectedChoice.rationale}</p>
          </div>
        </div>

        <div class="vn-box-footer">
          <div class="vn-utility-strip">
            <button
              type="button"
              class={`vn-util-btn ${showSources ? "is-active" : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                onSound?.("click");
                setShowSources((prev) => !prev);
              }}
            >
              {showSources
                ? "Ocultar fuentes"
                : `Fuentes (${question.sources.length})`}
            </button>
            <a
              class="vn-util-btn"
              href={questionPath(question)}
              target="_blank"
              rel="noopener"
              onClick={(event) => event.stopPropagation()}
            >
              Ficha docente ↗
            </a>
            <button
              type="button"
              class="vn-util-btn"
              onClick={(event) => {
                event.stopPropagation();
                onOpenPause();
              }}
            >
              Pausa <kbd>Esc</kbd>
            </button>
          </div>

          <button
            type="button"
            class="vn-continue-btn is-amber"
            onMouseEnter={() => onSound?.("hover")}
            onFocus={() => onSound?.("hover")}
            onClick={(event) => {
              event.stopPropagation();
              if (!done) {
                finishNow();
                return;
              }
              onContinue();
            }}
          >
            <span>{done ? continueLabel : "Completar texto"}</span>
            <span class="vn-chevron" aria-hidden="true">
              »
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
