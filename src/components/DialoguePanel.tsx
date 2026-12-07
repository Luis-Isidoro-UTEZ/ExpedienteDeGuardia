import { useEffect, useState } from "preact/hooks";
import type { Speaker, SpeakerPose } from "../content/campaign";
import type { SoundEffect } from "../game/sound";
import type { Question } from "../game/types";

export function useTypewriter(
  text: string,
  onSound?: (effect: SoundEffect) => void,
) {
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (typeof window === "undefined") {
      setShown(text.length);
      return;
    }
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      setShown(text.length);
      return;
    }

    setShown(0);
    let index = 0;
    const stepSize = text.length > 140 ? 2 : 1;
    const timer = window.setInterval(() => {
      index = Math.min(text.length, index + stepSize);
      setShown(index);
      if (index % 5 === 0 && index < text.length) {
        onSound?.("typeBlip");
      }
      if (index >= text.length) {
        window.clearInterval(timer);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [text, onSound]);

  return {
    visibleText: text.slice(0, shown),
    done: shown >= text.length,
    finishNow: () => setShown(text.length),
  };
}

interface VnBackdropStageProps {
  speaker: Speaker;
  pose: SpeakerPose;
  speaking: boolean;
}

export function VnBackdropStage({
  speaker,
  pose,
  speaking,
}: VnBackdropStageProps) {
  const spriteUrl = speaker.sprites?.[pose];
  const isCloseCutout =
    speaker.id === "Inés" && pose === "worried" && Boolean(spriteUrl);

  return (
    <div
      class={`vn-backdrop-stage accent-${speaker.accent}`}
      aria-hidden="true"
    >
      <img
        key={speaker.backdrop}
        class="vn-bg-image"
        src={speaker.backdrop}
        alt={speaker.backdropAlt}
      />
      <div class="vn-bg-vignette" />

      {spriteUrl ? (
        <div
          key={`${speaker.id}-${pose}`}
          class={`vn-sprite-wrap pose-${pose} ${
            speaking ? "is-speaking" : ""
          } ${isCloseCutout ? "is-close-cutout" : ""}`}
        >
          <img
            class="vn-character-sprite"
            src={spriteUrl}
            alt={`${speaker.name}, ${speaker.role}`}
          />
        </div>
      ) : (
        <div class="vn-call-signal">
          <div class="call-chip">
            <span class="call-dot" />
            <span>{speaker.locationLabel}</span>
          </div>
          <div class="call-bars">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      )}
    </div>
  );
}

interface DialoguePanelProps {
  speaker: Speaker;
  question: Question;
  opening?: string;
  onStart: () => void;
  onOpenRoom?: () => void;
  onOpenPause: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function DialoguePanel({
  speaker,
  question,
  opening,
  onStart,
  onOpenRoom,
  onOpenPause,
  onSound,
}: DialoguePanelProps) {
  const spokenLine = question.testimony.split(" — ")[0];
  const [showContext, setShowContext] = useState(false);
  const { visibleText, done, finishNow } = useTypewriter(spokenLine, onSound);

  const handleBoxClick = () => {
    if (!done) {
      finishNow();
    }
  };

  return (
    <div class="vn-dialogue-shell">
      {showContext && (
        <aside class="vn-drawer" aria-label="Contexto del expediente">
          <div class="vn-drawer-head">
            <span class="mono-tag">{question.id}</span>
            <strong>{question.title}</strong>
            <button
              type="button"
              class="vn-drawer-close"
              onClick={() => setShowContext(false)}
            >
              Cerrar ✕
            </button>
          </div>
          {opening && <p class="vn-drawer-opening">{opening}</p>}
          <p class="vn-drawer-text">{question.facts}</p>
          <div class="dossier-meta-line">
            {question.topics.map((topic) => (
              <span class="topic-tag" key={topic}>
                {topic}
              </span>
            ))}
          </div>
        </aside>
      )}

      <div class={`vn-box accent-${speaker.accent}`}>
        <div class="vn-nameplate">
          <span class="vn-speaker-name">{speaker.name}</span>
          <span class="vn-speaker-role">{speaker.role}</span>
        </div>

        <p class="vn-context-whisper">
          {opening ? `${opening} ` : ""}
          {question.facts}
        </p>

        <button type="button" class="vn-spoken-btn" onClick={handleBoxClick}>
          <span class="vn-spoken-line">
            {visibleText}
            {!done && <span class="vn-caret" aria-hidden="true" />}
          </span>
        </button>

        <div class="vn-box-footer">
          <div class="vn-utility-strip">
            <button
              type="button"
              class="vn-util-btn"
              onClick={(event) => {
                event.stopPropagation();
                onSound?.("click");
                setShowContext((prev) => !prev);
              }}
            >
              {showContext ? "Ocultar ficha" : "Ficha del caso"}
            </button>
            {onOpenRoom && (
              <button
                type="button"
                class="vn-util-btn"
                onClick={(event) => {
                  event.stopPropagation();
                  onSound?.("click");
                  onOpenRoom();
                }}
              >
                Mirar sala 3D
              </button>
            )}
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
            class={
              question.evidence ? "vn-continue-btn is-amber" : "vn-continue-btn"
            }
            onMouseEnter={() => onSound?.("hover")}
            onFocus={() => onSound?.("hover")}
            onClick={(event) => {
              event.stopPropagation();
              if (!done) {
                finishNow();
                return;
              }
              onStart();
            }}
          >
            <span>
              {!done
                ? "Completar texto"
                : question.evidence
                  ? "Revisar en la terminal"
                  : "Responder"}
            </span>
            <span class="vn-chevron" aria-hidden="true">
              »
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
