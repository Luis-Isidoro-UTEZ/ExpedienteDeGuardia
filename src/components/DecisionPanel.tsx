import { questionPath } from "../content/bank";
import type { SoundEffect } from "../game/sound";
import type { Choice, Question } from "../game/types";

interface DecisionPanelProps {
  question: Question;
  closingReplies: Record<string, string>;
  selectedChoice?: Choice;
  onSelectChoice: (choiceId: string) => void;
  onContinue: () => void;
  continueLabel: string;
  onSound?: (effect: SoundEffect) => void;
}

export default function DecisionPanel({
  question,
  closingReplies,
  selectedChoice,
  onSelectChoice,
  onContinue,
  continueLabel,
  onSound,
}: DecisionPanelProps) {
  if (!selectedChoice) {
    return (
      <div class="panel-stack">
        {question.evidence && (
          <div class="finding-box">
            <p class="section-kebab">
              Pista registrada · {question.evidence.label}
            </p>
            <p>{question.evidence.finding}</p>
          </div>
        )}

        <fieldset class="options choice-fieldset">
          <legend class="prompt-heading">{question.prompt}</legend>
          {question.choices.map((choice, index) => (
            <button
              type="button"
              class="choice-button"
              key={choice.id}
              onMouseEnter={() => onSound?.("hover")}
              onFocus={() => onSound?.("hover")}
              onClick={() => onSelectChoice(choice.id)}
            >
              <span class="choice-key" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span class="choice-label">{choice.action}</span>
            </button>
          ))}
        </fieldset>
      </div>
    );
  }

  const reply = closingReplies[selectedChoice.id];

  return (
    <div class="panel-stack">
      <div class="verdict-row">
        <span
          class={
            selectedChoice.defensible
              ? "verdict-badge verdict-ok"
              : "verdict-badge verdict-warn"
          }
        >
          {selectedChoice.defensible
            ? "Decisión justificada"
            : "Decisión con consecuencias adversas"}
        </span>
        <span class="mono-tag">{question.id}</span>
      </div>

      <div class="facts-box">
        <p class="section-kebab">Tu determinación</p>
        <p>{selectedChoice.action}</p>
      </div>

      {reply && <blockquote class="scene-dialogue">{reply}</blockquote>}

      <div class="feedback-grid">
        <section class="feedback-card">
          <h3>Consecuencia operativa</h3>
          <p>{selectedChoice.consequence}</p>
        </section>

        <section class="feedback-card">
          <h3>Explicación jurídica y ética</h3>
          <p>{selectedChoice.rationale}</p>
        </section>
      </div>

      <section class="sources-card">
        <h3>Fundamento oficial</h3>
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
      </section>

      <div class="action-bar">
        <button
          type="button"
          class="btn-primary"
          onMouseEnter={() => onSound?.("hover")}
          onFocus={() => onSound?.("hover")}
          onClick={onContinue}
        >
          <span>{continueLabel}</span>
          <span class="btn-arrow" aria-hidden="true">
            →
          </span>
        </button>
        <a
          class="btn-link"
          href={questionPath(question)}
          target="_blank"
          rel="noopener"
        >
          Ficha docente (otra pestaña)
        </a>
      </div>
    </div>
  );
}
