import { useEffect, useState } from "preact/hooks";
import {
  charDelayMs,
  type ShiftPreferences,
  saveShiftPreferences,
} from "../game/preferences";
import type { SoundEffect } from "../game/sound";
import PreferencesModal from "./PreferencesModal";

export type { ShiftPreferences };

type OpeningStage = "prefs" | "tutorial" | "intro";

interface ShiftOpeningProps {
  demo?: boolean;
  initialChannel?: "ventanilla" | "intercom";
  initialPreferences: ShiftPreferences;
  onPreferencesChange?: (prefs: ShiftPreferences) => void;
  onSound?: (effect: SoundEffect) => void;
  onComplete: (prefs: ShiftPreferences) => void;
}

const TUTORIAL_PAGES = [
  {
    kicker: "Guía 1 de 3 · Sala de guardia",
    title: "Mira la sala y apunta con el cursor",
    body: "En las escenas 3D el puntero se centra como retícula. Desliza el ratón para revisar la ventanilla a la izquierda, la terminal de Caja 02 al frente y el intercomunicador a la derecha.",
    keys: "Ratón / A-D · Clic o Espacio para interactuar · Esc para pausar",
  },
  {
    kicker: "Guía 2 de 3 · Dos canales de atención",
    title: "Atiende a quien llama por su canal",
    body: "Mar o un cliente tocan el vidrio de ventanilla cuando el asunto es presencial; Inés y los reportes internos suenan por el intercomunicador. Responde primero antes de emitir dictamen.",
    keys: "Aviso superior izquierdo · Sonido direccional",
  },
  {
    kicker: "Guía 3 de 3 · Pista y criterio",
    title: "Contrasta la pantalla antes de decidir",
    body: "Algunas peticiones parecen simples, pero involucran datos de terceros o bloqueos técnicos. Inspecciona Caja 02 o la carpeta física y revisa los fundamentos jurídicos al final de cada caso.",
    keys: "Teclas 1 y 2 para elegir · Log para releer intercambios",
  },
] as const;

const DEMO_INTRO_BEATS = [
  {
    id: "beat-1",
    kind: "narrator" as const,
    text: "19:15 horas en Tienda Centro. La cortina principal ya bajó y la caseta de soporte queda a tu cargo hasta el relevo nocturno.",
  },
  {
    id: "beat-2",
    kind: "narrator" as const,
    text: "Sobre el escritorio parpadea el monitor de Caja 02 con un corte pendiente. Antes de que puedas firmarlo, alguien toca en la ventanilla.",
  },
  {
    id: "beat-3",
    kind: "call" as const,
    speaker: "Mar",
    avatar: "/art/mar.webp",
    text: "¿Sigues en turno? Traigo un doble cargo en Caja 02 y la clienta espera respuesta. Asómate a la ventanilla.",
  },
] as const;

const CAMPAIGN_INTRO_BEATS = [
  {
    id: "beat-1",
    kind: "narrator" as const,
    text: "19:00 horas en Tienda Centro. La cortina principal ya bajó y la caseta de soporte queda a tu cargo hasta el relevo nocturno.",
  },
  {
    id: "beat-2",
    kind: "narrator" as const,
    text: "Sobre el escritorio parpadea la terminal de guardia. Antes de revisar el registro vespertino, el intercomunicador suena desde piso.",
  },
  {
    id: "beat-3",
    kind: "call" as const,
    speaker: "Mar",
    avatar: "/art/mar.webp",
    text: "¿Me escuchas en soporte? Necesito revisar un reporte del chat interno antes del cierre. Contesta el intercomunicador.",
  },
] as const;

export default function ShiftOpening({
  demo = false,
  initialChannel = "intercom",
  initialPreferences,
  onPreferencesChange,
  onSound,
  onComplete,
}: ShiftOpeningProps) {
  const [stage, setStage] = useState<OpeningStage>("prefs");
  const [draft, setDraft] = useState<ShiftPreferences>(initialPreferences);
  const [tutorialIndex, setTutorialIndex] = useState(0);
  const [introIndex, setIntroIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);

  const updateDraft = (next: ShiftPreferences) => {
    setDraft(next);
    onPreferencesChange?.(next);
  };

  const finishIntro = () => {
    onSound?.("click");
    const saved = saveShiftPreferences(draft);
    onComplete(saved);
  };

  const introBeats = demo ? DEMO_INTRO_BEATS : CAMPAIGN_INTRO_BEATS;
  const activeBeat = introBeats[introIndex];
  const fullIntroText = activeBeat ? activeBeat.text : "";
  const isTypingDone = typedCount >= fullIntroText.length;

  useEffect(() => {
    if (stage !== "intro" || !activeBeat) return;
    if (activeBeat.kind === "call") {
      onSound?.(initialChannel === "intercom" ? "ring" : "knock");
    }
    const delay = charDelayMs(draft.textSpeed);
    if (delay === 0) {
      setTypedCount(activeBeat.text.length);
      return;
    }
    setTypedCount(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current % 4 === 1 && current < activeBeat.text.length) {
        onSound?.("typeBlip");
      }
      if (current >= activeBeat.text.length) {
        window.clearInterval(timer);
      }
    }, delay);
    return () => window.clearInterval(timer);
  }, [stage, introIndex, activeBeat, draft.textSpeed, initialChannel, onSound]);

  useEffect(() => {
    if (stage !== "intro" || !isTypingDone || draft.autoAdvanceMs <= 0) return;
    const timer = window.setTimeout(() => {
      if (introIndex + 1 < introBeats.length) {
        setIntroIndex((prev) => prev + 1);
      } else {
        const saved = saveShiftPreferences(draft);
        onComplete(saved);
      }
    }, draft.autoAdvanceMs);
    return () => window.clearTimeout(timer);
  }, [stage, isTypingDone, draft, introIndex, introBeats.length, onComplete]);

  const currentTutorial = TUTORIAL_PAGES[tutorialIndex];

  return (
    <div class="shift-opening" data-opening-stage={stage}>
      <div class="shift-opening-backdrop" aria-hidden="true" />

      <div class="shift-opening-topbar">
        <span class="shift-opening-badge">
          {demo
            ? "Demostración · Atención al dilema"
            : "Atención al dilema · Inicio de turno"}
        </span>
        <button
          type="button"
          class="shift-skip-btn"
          onMouseEnter={() => onSound?.("hover")}
          onClick={finishIntro}
        >
          Saltar introducción
        </button>
      </div>

      {stage === "prefs" && (
        <div class="shift-opening-center">
          <PreferencesModal
            open
            inline
            preferences={draft}
            onChange={updateDraft}
            onClose={() => setStage("tutorial")}
            onSound={onSound}
            heading={
              demo
                ? "Ajustes previos a la demostración"
                : "Ajustes previos al turno"
            }
            confirmLabel="Continuar a la guía"
          />
        </div>
      )}

      {stage === "tutorial" && (
        <div class="shift-opening-center">
          <section class="tutorial-card" aria-labelledby="tutorial-card-title">
            <header class="tutorial-head">
              <p class="tutorial-kicker">{currentTutorial.kicker}</p>
              <h2 id="tutorial-card-title" class="tutorial-title">
                {currentTutorial.title}
              </h2>
            </header>

            <p class="tutorial-body">{currentTutorial.body}</p>
            <p class="tutorial-keys">{currentTutorial.keys}</p>

            <div class="tutorial-dots" aria-hidden="true">
              {TUTORIAL_PAGES.map((page, idx) => (
                <span
                  key={page.kicker}
                  class={`tutorial-dot ${idx === tutorialIndex ? "is-active" : ""}`}
                />
              ))}
            </div>

            <footer class="tutorial-footer">
              <button
                type="button"
                class="tutorial-btn is-secondary"
                disabled={tutorialIndex === 0}
                onMouseEnter={() => onSound?.("hover")}
                onClick={() => {
                  onSound?.("click");
                  setTutorialIndex((prev) => Math.max(0, prev - 1));
                }}
              >
                Anterior
              </button>
              <span class="tutorial-counter">
                {tutorialIndex + 1} / {TUTORIAL_PAGES.length}
              </span>
              {tutorialIndex + 1 < TUTORIAL_PAGES.length ? (
                <button
                  type="button"
                  class="tutorial-btn is-primary"
                  onMouseEnter={() => onSound?.("hover")}
                  onClick={() => {
                    onSound?.("click");
                    setTutorialIndex((prev) => prev + 1);
                  }}
                >
                  Siguiente
                </button>
              ) : (
                <button
                  type="button"
                  class="tutorial-btn is-primary"
                  onMouseEnter={() => onSound?.("hover")}
                  onClick={() => {
                    onSound?.("click");
                    setStage("intro");
                  }}
                >
                  Abrir caseta
                </button>
              )}
            </footer>
          </section>
        </div>
      )}

      {stage === "intro" && activeBeat && (
        <div class="shift-intro-stage">
          <div class="vn-backdrop-stage" aria-hidden="true">
            <img
              class="vn-bg-image"
              src="/art/bg-puerta.webp"
              alt=""
              loading="eager"
            />
            <div class="vn-bg-vignette" />
          </div>

          <div class="shift-intro-dialogue">
            <div
              class={`vn-box ${activeBeat.kind === "call" ? "is-dialogue" : "is-narrator"}`}
            >
              {activeBeat.kind === "call" && (
                <>
                  <div class="vn-bubble-tail" aria-hidden="true" />
                  <div class="vn-speaker-header">
                    <img
                      class="vn-speaker-avatar"
                      src={activeBeat.avatar}
                      alt={activeBeat.speaker}
                    />
                    <div class="vn-speaker-meta">
                      <span class="vn-speaker-name">{activeBeat.speaker}</span>
                      <span class="vn-speaker-role">
                        {initialChannel === "intercom"
                          ? "Llamada entrante · Intercom"
                          : "Pasillo · Ventanilla"}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <button
                type="button"
                class="vn-spoken-btn"
                aria-label="Completar texto de introducción"
                onClick={() => {
                  if (!isTypingDone) {
                    setTypedCount(fullIntroText.length);
                  } else if (introIndex + 1 < introBeats.length) {
                    onSound?.("dialogue");
                    setIntroIndex((prev) => prev + 1);
                  } else {
                    finishIntro();
                  }
                }}
              >
                <span class="vn-spoken-line">
                  {fullIntroText.slice(0, typedCount)}
                  {!isTypingDone && (
                    <span class="vn-caret" aria-hidden="true" />
                  )}
                </span>
              </button>

              <div class="vn-box-footer">
                <span class="vn-intro-step">
                  Escena {introIndex + 1} / {introBeats.length}
                </span>
                <button
                  type="button"
                  class="vn-continue-btn is-amber"
                  onMouseEnter={() => onSound?.("hover")}
                  onClick={() => {
                    if (!isTypingDone) {
                      setTypedCount(fullIntroText.length);
                      return;
                    }
                    if (introIndex + 1 < introBeats.length) {
                      onSound?.("dialogue");
                      setIntroIndex((prev) => prev + 1);
                    } else {
                      finishIntro();
                    }
                  }}
                >
                  {!isTypingDone
                    ? "Mostrar texto"
                    : introIndex + 1 < introBeats.length
                      ? "Continuar ▸"
                      : "Entrar a la sala 3D ▸"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
