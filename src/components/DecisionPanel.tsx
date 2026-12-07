import { useEffect, useId, useState } from "preact/hooks";
import { questionPath } from "../content/bank";
import type { Speaker } from "../content/campaign";
import type { SoundEffect } from "../game/sound";
import type { Choice, Question } from "../game/types";
import { useTypewriter } from "./DialoguePanel";

interface DecisionPanelProps {
  textSpeed: number;
  autoAdvanceMs?: number;
  paused?: boolean;
  speaker: Speaker;
  question: Question;
  selectedChoice?: Choice;
  onSelectChoice: (choiceId: string) => void;
  onHoverChoice?: (choiceId: string | null) => void;
  onContinue: () => void;
  continueLabel: string;
  onOpenRoom?: () => void;
  onOpenPause: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function DecisionPanel({
  textSpeed,
  autoAdvanceMs = 0,
  paused = false,
  speaker,
  question,
  selectedChoice,
  onSelectChoice,
  onHoverChoice,
  onContinue,
  continueLabel,
  onOpenRoom,
  onOpenPause,
  onSound,
}: DecisionPanelProps) {
  const decisionTitleId = useId();
  const [showSources, setShowSources] = useState(false);

  useEffect(() => {
    setShowSources(false);
  }, [question.id, selectedChoice?.id]);

  const { visibleText, done, finishNow } = useTypewriter(
    selectedChoice?.reply ?? "",
    textSpeed,
    onSound,
  );

  useEffect(() => {
    if (!selectedChoice || paused || !done || autoAdvanceMs <= 0) return;
    const timer = window.setTimeout(() => {
      onSound?.("click");
      onContinue();
    }, autoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [selectedChoice, paused, done, autoAdvanceMs, onSound, onContinue]);

  useEffect(() => {
    if (selectedChoice || paused) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "1" && question.choices[0]) {
        onSound?.("click");
        onSelectChoice(question.choices[0].id);
      } else if (event.key === "2" && question.choices[1]) {
        onSound?.("click");
        onSelectChoice(question.choices[1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedChoice, paused, question.choices, onSound, onSelectChoice]);

  if (!selectedChoice) {
    return (
      <div class="vn-decision-shell">
        <section
          class={`vn-decision-sheet accent-${speaker.accent}`}
          aria-labelledby={decisionTitleId}
        >
          <header class="vn-decision-header">
            <div class="vn-decision-title-row">
              <span class="vn-decision-kebab">◆ DECISIÓN · {question.id}</span>
              {question.evidence && (
                <span class="vn-evidence-chip">
                  <strong>Pista verificada:</strong> {question.evidence.finding}
                </span>
              )}
            </div>
            <h2 id={decisionTitleId} class="vn-decision-prompt">
              {question.prompt}
            </h2>
          </header>

          <fieldset class="vn-decision-grid">
            <legend class="sr-only">{question.prompt}</legend>
            {question.choices.map((choice, index) => (
              <button
                type="button"
                class="vn-choice-bar"
                key={choice.id}
                onMouseEnter={() => {
                  onSound?.("hover");
                  onHoverChoice?.(choice.id);
                }}
                onMouseLeave={() => onHoverChoice?.(null)}
                onFocus={() => {
                  onSound?.("hover");
                  onHoverChoice?.(choice.id);
                }}
                onBlur={() => onHoverChoice?.(null)}
                onClick={() => {
                  onHoverChoice?.(null);
                  onSelectChoice(choice.id);
                }}
              >
                <span class="vn-choice-num" aria-hidden="true">
                  {index + 1}
                </span>
                <span class="vn-choice-copy">
                  <span class="vn-choice-text">«{choice.line}»</span>
                  <span class="vn-choice-action">{choice.action}</span>
                </span>
              </button>
            ))}
          </fieldset>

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
            <span class="vn-choose-hint">
              Teclas 1 o 2 · {speaker.name} espera
            </span>
          </div>
        </section>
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

      <div class={`vn-box is-dialogue is-feedback accent-${speaker.accent}`}>
        <div class="vn-bubble-tail" aria-hidden="true" />
        <p class="vn-context-whisper">
          <strong>Tú</strong> · {selectedChoice.line}
        </p>
        <div class="vn-feedback-top">
          <div class="vn-speaker-header">
            <img
              class="vn-speaker-avatar"
              src={speaker.portrait}
              alt={speaker.name}
              width="44"
              height="44"
            />
            <div class="vn-speaker-meta">
              <span class="vn-speaker-name">{speaker.name}</span>
              <span class="vn-speaker-role">{speaker.role}</span>
            </div>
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
