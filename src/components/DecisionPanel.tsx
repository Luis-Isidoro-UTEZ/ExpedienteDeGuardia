import { questionPath } from "../content/bank";
import type { SpeakerProfile } from "../game/demo";
import type { Choice, Question } from "../game/types";
import { SpeakerPortrait } from "./DialoguePanel";

interface DecisionPanelProps {
  question: Question;
  speaker: SpeakerProfile;
  closingReplies: Record<string, string>;
  selectedChoice?: Choice;
  onSelectChoice: (choiceId: string) => void;
  onRestart: () => void;
}

export default function DecisionPanel({
  question,
  speaker,
  closingReplies,
  selectedChoice,
  onSelectChoice,
  onRestart,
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
          {question.choices.map((choice) => (
            <button
              type="button"
              class="choice-button"
              key={choice.id}
              onClick={() => onSelectChoice(choice.id)}
            >
              {choice.action}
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
      </div>

      <div class="facts-box">
        <p class="section-kebab">Tu determinación</p>
        <p>{selectedChoice.action}</p>
      </div>

      {reply && (
        <div class="reply-card">
          <SpeakerPortrait speaker={speaker} />
          <blockquote class="dialogue-quote">
            <p>{reply}</p>
          </blockquote>
        </div>
      )}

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
        <button type="button" class="btn-primary" onClick={onRestart}>
          Probar la otra alternativa
        </button>
        <a class="btn-link" href={questionPath(question)}>
          Consultar la ficha docente
        </a>
        <a class="btn-ghost-link" href="/">
          Volver al menú
        </a>
      </div>
    </div>
  );
}
