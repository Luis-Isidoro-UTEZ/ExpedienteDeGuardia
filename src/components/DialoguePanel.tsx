import type { Speaker } from "../content/campaign";
import type { Question } from "../game/types";

export function SpeakerPortrait({ speaker }: { speaker: Speaker }) {
  return (
    <div class="speaker-card">
      <img
        class="speaker-badge"
        src={speaker.portrait}
        alt=""
        width={112}
        height={112}
      />
      <div>
        <p class="speaker-name">{speaker.name}</p>
        <p class="speaker-role">{speaker.role}</p>
      </div>
    </div>
  );
}

interface Props {
  question: Question;
  opening?: string;
  onStart: () => void;
}

export default function DialoguePanel({ question, opening, onStart }: Props) {
  return (
    <>
      {opening && <p class="scene-opening">{opening}</p>}
      <p class="scene-facts">{question.facts}</p>
      <blockquote class="scene-dialogue">
        {question.testimony.split(" — ")[0]}
      </blockquote>
      <button type="button" class="btn-primary" onClick={onStart}>
        {question.evidence ? "Inspeccionar la terminal" : "Tomar una decisión"}{" "}
        <span aria-hidden="true">→</span>
      </button>
    </>
  );
}
