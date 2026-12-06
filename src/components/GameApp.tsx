import { useEffect, useReducer, useRef, useState } from "preact/hooks";
import { type Dossier, speakerFor } from "../content/campaign";
import {
  advanceTurn,
  countSupported,
  dossierEntries,
  initialTurn,
  type TurnAction,
} from "../game/campaign";
import { demoMeta } from "../game/demo";
import DecisionPanel from "./DecisionPanel";
import DialoguePanel, { SpeakerPortrait } from "./DialoguePanel";
import InspectionRoom from "./InspectionRoom";

interface Props {
  dossiers: Dossier[];
  demo?: boolean;
}

export default function GameApp({ dossiers, demo = false }: Props) {
  const [turn, dispatch] = useReducer(
    (state, action: TurnAction) => advanceTurn(dossiers, state, action),
    initialTurn,
  );
  const [muted, setMuted] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inspecting =
    turn.stage === "question" && turn.progress.step === "inspection";
  const stageKey = `${turn.dossierIndex}:${turn.questionIndex}:${turn.stage}:${turn.progress.step}`;
  const previousKey = useRef(stageKey);
  useEffect(() => {
    if (!inspecting && previousKey.current !== stageKey)
      titleRef.current?.focus();
    previousKey.current = stageKey;
  }, [inspecting, stageKey]);

  const dossier = dossiers[turn.dossierIndex];
  const question = dossier.questions[turn.questionIndex];
  const anchor = dossier.questions[0];
  const speaker = speakerFor(question);
  const entries = dossierEntries(dossier, turn.log);
  const decisive = entries.find((entry) => entry.evidenceId);
  const selectedChoice =
    turn.progress.step === "feedback" ? turn.log.at(-1)?.choice : undefined;
  const heading =
    turn.stage === "complete"
      ? "Fin del turno"
      : turn.stage === "verdict"
        ? "Dictamen del expediente"
        : inspecting
          ? "Terminal de guardia"
          : turn.progress.step === "feedback"
            ? "Consecuencia"
            : turn.progress.step === "decision"
              ? "Tu decisión"
              : question.title;

  return (
    <div class={`game-shell ${inspecting ? "is-inspecting" : ""}`}>
      {anchor.evidence && (
        <InspectionRoom
          key={dossier.unit}
          evidence={anchor.evidence}
          dossierCode={`EXP. ${anchor.id}`}
          dossierTitle={dossier.title}
          time={dossier.time}
          terminal={dossier.terminal}
          active={inspecting}
          muted={muted}
          onMute={() => setMuted(!muted)}
          onInspect={(evidenceId) => dispatch({ type: "inspect", evidenceId })}
          onBack={() => dispatch({ type: "back" })}
        />
      )}
      <header class="game-top">
        <a href="/">‹ Menú</a>
        <div class="game-location">
          <span>
            {demo
              ? "Demostración"
              : `Expediente ${turn.dossierIndex + 1} de ${dossiers.length}`}{" "}
            · {dossier.time}
          </span>
          <strong>{dossier.title}</strong>
        </div>
        <span class="game-counter">
          {turn.stage === "question"
            ? `${turn.questionIndex + 1} / ${dossier.questions.length}`
            : "Bitácora"}
        </span>
      </header>
      <section
        class={`game-overlay stage-${turn.stage} step-${turn.progress.step}`}
        key={stageKey}
        aria-label={heading}
      >
        <h1
          ref={titleRef}
          tabIndex={-1}
          class={inspecting ? "visually-hidden" : ""}
        >
          {heading}
        </h1>
        {turn.stage === "question" && turn.progress.step === "testimony" && (
          <div class="visual-dialogue">
            <SpeakerPortrait speaker={speaker} />
            <div>
              <DialoguePanel
                question={question}
                opening={turn.questionIndex === 0 ? dossier.opening : undefined}
                onStart={() => dispatch({ type: "open" })}
              />
            </div>
          </div>
        )}
        {turn.stage === "question" &&
          (turn.progress.step === "decision" ||
            turn.progress.step === "feedback") && (
            <DecisionPanel
              question={question}
              selectedChoice={selectedChoice}
              closingReplies={
                question.id === "U2-05" ? demoMeta.closingReplies : {}
              }
              onSelectChoice={(choiceId) =>
                dispatch({ type: "answer", choiceId })
              }
              onContinue={() => dispatch({ type: "next" })}
              continueLabel={
                turn.questionIndex + 1 === dossier.questions.length
                  ? "Ver dictamen"
                  : "Siguiente decisión"
              }
            />
          )}
        {turn.stage === "verdict" && (
          <>
            <p>
              {countSupported(entries)} de {entries.length} decisiones
              justificadas.
            </p>
            {decisive && (
              <p class="finding-box">
                <strong>{decisive.question.evidence?.label}.</strong>{" "}
                {decisive.choice.consequence}
              </p>
            )}
            <p>
              {demo
                ? "Con la pista y tu decisión, termina la demostración."
                : dossier.handoff}
            </p>
            <button
              type="button"
              class="btn-primary"
              onClick={() => dispatch({ type: "next" })}
            >
              {turn.dossierIndex + 1 === dossiers.length
                ? "Cerrar el turno"
                : "Abrir siguiente expediente"}
            </button>
          </>
        )}
        {turn.stage === "complete" && (
          <>
            <p>
              {countSupported(turn.log)} de {turn.log.length} decisiones
              justificadas.
            </p>
            <ul class="shift-log">
              {dossiers.map((item) => {
                const results = dossierEntries(item, turn.log);
                const evidence = results.find((entry) => entry.evidenceId);
                return (
                  <li key={item.unit}>
                    <strong>
                      {item.title} · {countSupported(results)}/{results.length}
                    </strong>
                    <p>{evidence?.choice.consequence}</p>
                  </li>
                );
              })}
            </ul>
            <div class="action-bar">
              <button
                type="button"
                class="btn-primary"
                onClick={() => dispatch({ type: "restart" })}
              >
                {demo ? "Repetir demostración" : "Iniciar otro turno"}
              </button>
              {demo && (
                <a class="btn-link" href="/jugar/">
                  Jugar la campaña
                </a>
              )}
              <a class="btn-ghost-link" href="/preguntas/">
                Preguntas por unidad
              </a>
            </div>
          </>
        )}
      </section>
      <noscript>
        <div class="game-overlay">
          Activa JavaScript para jugar o abre{" "}
          <a href="/preguntas/">las preguntas por unidad</a>.
        </div>
      </noscript>
    </div>
  );
}
