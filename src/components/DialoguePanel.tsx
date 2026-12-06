import type { Speaker } from "../content/campaign";
import type { SoundEffect } from "../game/sound";
import type { Question } from "../game/types";

export function SpeakerPortrait({ speaker }: { speaker: Speaker }) {
  return (
    <figure class={`speaker-card accent-${speaker.accent}`}>
      <div class="portrait-frame">
        <img
          class="speaker-badge"
          src={speaker.portrait}
          alt={`Retrato de ${speaker.name}, ${speaker.role}`}
          width={280}
          height={280}
        />
      </div>
      <figcaption class="speaker-caption">
        <span class="speaker-name">{speaker.name}</span>
        <span class="speaker-role">{speaker.role}</span>
      </figcaption>
    </figure>
  );
}

interface Props {
  question: Question;
  opening?: string;
  onStart: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function DialoguePanel({
  question,
  opening,
  onStart,
  onSound,
}: Props) {
  return (
    <div class="dialogue-stack">
      <div class="dossier-meta-line">
        <span class="mono-tag">{question.id}</span>
        {question.topics.slice(0, 3).map((topic) => (
          <span class="topic-tag" key={topic}>
            {topic}
          </span>
        ))}
      </div>
      {opening && <p class="scene-opening">{opening}</p>}
      <p class="scene-facts">{question.facts}</p>
      <blockquote class="scene-dialogue">
        {question.testimony.split(" — ")[0]}
      </blockquote>
      <div class="action-bar">
        <button
          type="button"
          class={question.evidence ? "btn-primary btn-amber" : "btn-primary"}
          onMouseEnter={() => onSound?.("hover")}
          onFocus={() => onSound?.("hover")}
          onClick={onStart}
        >
          <span>
            {question.evidence
              ? "Inspeccionar la terminal"
              : "Tomar una decisión"}
          </span>
          <span class="btn-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </div>
  );
}
