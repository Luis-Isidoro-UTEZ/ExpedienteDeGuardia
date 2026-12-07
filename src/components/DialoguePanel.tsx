import { useEffect, useRef, useState } from "preact/hooks";
import type { Speaker, SpeakerPose } from "../content/campaign";
import type { SoundEffect } from "../game/sound";
import type { Question } from "../game/types";

export function useTypewriter(
  text: string,
  instantText: boolean,
  onSound?: (effect: SoundEffect) => void,
) {
  const timerRef = useRef<number | undefined>(undefined);
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (typeof window === "undefined") {
      setShown(text.length);
      return;
    }
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (instantText || reduced) {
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

    timerRef.current = timer;
    return () => window.clearInterval(timer);
  }, [text, instantText, onSound]);

  return {
    visibleText: text.slice(0, shown),
    done: shown >= text.length,
    finishNow: () => {
      window.clearInterval(timerRef.current);
      setShown(text.length);
    },
  };
}

interface VnBackdropStageProps {
  speaker: Speaker;
  pose: SpeakerPose;
  channel: "ventanilla" | "intercom";
  speaking: boolean;
}

function HandheldPhoneOverlay() {
  return (
    <svg
      class="vn-phone-hand"
      viewBox="0 0 260 320"
      fill="none"
      aria-hidden="true"
    >
      {/* Cable espiral del auricular */}
      <path
        d="M190 250 C215 268, 175 284, 206 298 C225 308, 195 316, 212 320"
        stroke="#1E293B"
        stroke-width="8"
        stroke-linecap="round"
      />
      <path
        d="M190 250 C215 268, 175 284, 206 298 C225 308, 195 316, 212 320"
        stroke="#06B6D4"
        stroke-width="2"
        stroke-opacity="0.45"
        stroke-linecap="round"
      />
      {/* Auricular inalámbrico / teléfono de guardia */}
      <g transform="rotate(-14 148 168)">
        <rect
          x="104"
          y="46"
          width="74"
          height="198"
          rx="22"
          fill="#0F172A"
          stroke="#334155"
          stroke-width="4"
        />
        <rect x="116" y="64" width="50" height="10" rx="5" fill="#475569" />
        <rect
          x="116"
          y="86"
          width="50"
          height="42"
          rx="6"
          fill="#162A44"
          stroke="#06B6D4"
          stroke-width="2"
        />
        <circle cx="128" cy="100" r="4" fill="#22D3EE" />
        <rect x="138" y="97" width="20" height="5" rx="2.5" fill="#F8FAFC" />
        <rect x="124" y="111" width="34" height="5" rx="2.5" fill="#F59E0B" />
        {/* Teclado numérico */}
        <circle cx="126" cy="148" r="5" fill="#334155" />
        <circle cx="141" cy="148" r="5" fill="#334155" />
        <circle cx="156" cy="148" r="5" fill="#334155" />
        <circle cx="126" cy="166" r="5" fill="#334155" />
        <circle cx="141" cy="166" r="5" fill="#334155" />
        <circle cx="156" cy="166" r="5" fill="#334155" />
        <circle cx="126" cy="184" r="5" fill="#334155" />
        <circle cx="141" cy="184" r="5" fill="#334155" />
        <circle cx="156" cy="184" r="5" fill="#334155" />
        <rect x="120" y="204" width="42" height="14" rx="7" fill="#F59E0B" />
      </g>
      {/* Mano sujetando el auricular (silueta estilizada cálida) */}
      <path
        d="M94 212 C86 196, 102 182, 118 190 L132 198 C138 184, 158 184, 166 196 L184 216 C198 232, 198 266, 186 294 L112 294 C98 272, 92 238, 94 212 Z"
        fill="#D99B72"
        stroke="#7C4D3A"
        stroke-width="3.5"
      />
      <path
        d="M110 218 L150 210 M112 238 L156 230 M116 258 L158 250"
        stroke="#8F573D"
        stroke-width="3"
        stroke-linecap="round"
      />
      {/* Manga azul marino de guardia */}
      <path
        d="M98 282 L198 272 L210 320 L84 320 Z"
        fill="#1E293B"
        stroke="#0F172A"
        stroke-width="3"
      />
      {/* Ondas de audio cian */}
      <path
        d="M72 96 C62 110, 62 132, 72 146"
        stroke="#22D3EE"
        stroke-width="3.5"
        stroke-linecap="round"
      />
      <path
        d="M54 84 C38 106, 38 136, 54 158"
        stroke="#22D3EE"
        stroke-width="3"
        stroke-opacity="0.65"
        stroke-linecap="round"
      />
    </svg>
  );
}

export function VnBackdropStage({
  speaker,
  pose,
  channel,
  speaking,
}: VnBackdropStageProps) {
  const isIntercomCall = channel === "intercom";
  const backdropUrl = isIntercomCall
    ? "/art/bg-intercom.webp"
    : speaker.backdrop;
  const backdropAlt = isIntercomCall
    ? "Consola del intercomunicador sobre el escritorio junto a la ventana al atardecer."
    : speaker.backdropAlt;
  const spriteUrl = speaker.sprites?.[pose];
  const isCloseCutout =
    speaker.id === "Inés" && pose === "worried" && Boolean(spriteUrl);

  return (
    <div
      class={`vn-backdrop-stage accent-${speaker.accent} ${
        isIntercomCall ? "is-intercom-call" : "is-in-person"
      }`}
      aria-hidden="true"
    >
      <img
        key={backdropUrl}
        class="vn-bg-image"
        src={backdropUrl}
        alt={backdropAlt}
      />
      <div class="vn-bg-vignette" />

      {isIntercomCall ? (
        <div class="vn-call-layout">
          <div class="vn-caller-card">
            <div class="call-chip">
              <span class="call-dot" />
              <span>EN LÍNEA · INTERCOM</span>
            </div>
            {spriteUrl ? (
              <div
                key={`${speaker.id}-${pose}-call`}
                class={`vn-caller-sprite-box pose-${pose}`}
              >
                <img
                  class="vn-caller-sprite"
                  src={spriteUrl}
                  alt={`${speaker.name} al teléfono`}
                />
              </div>
            ) : (
              <div class="vn-caller-avatar-box">
                <img
                  class="vn-caller-avatar"
                  src={speaker.portrait}
                  alt={`Llamada entrante de ${speaker.name}`}
                />
              </div>
            )}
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

          <HandheldPhoneOverlay />
        </div>
      ) : spriteUrl ? (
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
      ) : null}
    </div>
  );
}

interface DialoguePanelProps {
  onIntercom: boolean;
  instantText: boolean;
  speaker: Speaker;
  question: Question;
  opening?: string;
  onStart: () => void;
  onOpenRoom?: () => void;
  onOpenPause: () => void;
  onSound?: (effect: SoundEffect) => void;
}

export default function DialoguePanel({
  onIntercom,
  instantText,
  speaker,
  question,
  opening,
  onStart,
  onOpenRoom,
  onOpenPause,
  onSound,
}: DialoguePanelProps) {
  const [asked, setAsked] = useState(false);
  const spokenLine = asked
    ? question.testimony.split(" — ")[0]
    : question.leadIn;
  const [showContext, setShowContext] = useState(false);
  const { visibleText, done, finishNow } = useTypewriter(
    spokenLine,
    instantText,
    onSound,
  );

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
          {asked && onIntercom && (
            <img
              class="call-portrait"
              src={speaker.portrait}
              alt=""
              width="40"
              height="40"
            />
          )}
          <span class="vn-speaker-name">{asked ? speaker.name : "Tú"}</span>
          <span class="vn-speaker-role">
            {asked ? speaker.role : "Analista de soporte técnico"}
          </span>
        </div>

        {(!asked || opening) && (
          <p class="vn-context-whisper">
            {asked ? question.facts : (opening ?? question.facts)}
          </p>
        )}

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
              if (!asked) setAsked(true);
              else onStart();
            }}
          >
            <span>
              {!done
                ? "Completar texto"
                : !asked
                  ? "Escuchar respuesta"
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
