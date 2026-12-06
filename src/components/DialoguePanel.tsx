import type { SpeakerProfile } from "../game/demo";
import type { Question } from "../game/types";

export function SpeakerPortrait({ speaker }: { speaker: SpeakerProfile }) {
  return (
    <div class="speaker-card">
      <svg
        class="speaker-badge"
        viewBox="0 0 64 64"
        width="52"
        height="52"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill="#1b2e26"
          stroke="#ffbe55"
          strokeWidth="2.5"
        />
        <circle cx="32" cy="24" r="10.5" fill="#d9c6a3" />
        <path
          d="M21 24c0-7.5 5-12.5 11-12.5s11 5 11 12.5c-2.5-3.2-6-4.6-11-4.6S23.5 20.8 21 24Z"
          fill="#1f2824"
        />
        <path
          d="M15 54c1.5-10 7.8-15.5 17-15.5S47.5 44 49 54Z"
          fill="#2d634d"
        />
        <rect x="35" y="44" width="9" height="6" rx="1.5" fill="#ffbe55" />
        <path
          d="M19 25v4c0 2 1.8 3.2 4 3.2"
          fill="none"
          stroke="#80e3ad"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div>
        <p class="speaker-name">{speaker.name}</p>
        <p class="speaker-role">{speaker.role}</p>
      </div>
    </div>
  );
}

interface DialoguePanelProps {
  question: Question;
  turno: string;
  speaker: SpeakerProfile;
  onStart: () => void;
}

export default function DialoguePanel({
  question,
  turno,
  speaker,
  onStart,
}: DialoguePanelProps) {
  return (
    <div class="panel-stack">
      <div class="meta-row">
        <span class="pill pill-amber">{turno}</span>
        <span class="pill">Expediente {question.id}</span>
        {question.topics.map((topic) => (
          <span class="pill pill-muted" key={topic}>
            {topic}
          </span>
        ))}
      </div>

      <SpeakerPortrait speaker={speaker} />

      <div class="facts-box">
        <p class="section-kebab">Situación registrada</p>
        <p>{question.facts}</p>
      </div>

      <blockquote class="dialogue-quote">
        <p>{question.testimony}</p>
      </blockquote>

      <div class="action-bar">
        <button type="button" class="btn-primary" onClick={onStart}>
          {question.evidence
            ? "Inspeccionar la terminal en 3D"
            : "Pasar a la decisión"}
        </button>
      </div>
    </div>
  );
}
