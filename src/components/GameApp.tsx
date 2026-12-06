import { useCallback, useEffect, useReducer, useRef } from "preact/hooks";
import { type DemoMetadata, demoMeta } from "../game/demo";
import { type Action, advance, type Progress } from "../game/reducer";
import type { Question } from "../game/types";
import DecisionPanel from "./DecisionPanel";
import DialoguePanel from "./DialoguePanel";
import InspectionRoom from "./InspectionRoom";

const STEP_LABELS: { key: Progress["step"]; label: string }[] = [
  { key: "testimony", label: "1. Testimonio" },
  { key: "inspection", label: "2. Inspección" },
  { key: "decision", label: "3. Decisión" },
  { key: "feedback", label: "4. Dictamen" },
];

const STEP_TITLES: Record<Progress["step"], string> = {
  testimony: "Testimonio de guardia",
  inspection: "Inspección en sala 3D",
  decision: "Decisión con evidencia",
  feedback: "Dictamen de guardia",
};

interface GameAppProps {
  question: Question;
  meta?: DemoMetadata;
}

export default function GameApp({ question, meta = demoMeta }: GameAppProps) {
  const [state, dispatch] = useReducer(
    (s: Progress, a: Action) => advance(question, s, a),
    { step: "testimony" },
  );
  const titleRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(state.step);

  useEffect(() => {
    if (previousStep.current !== state.step) {
      titleRef.current?.focus();
    }
    previousStep.current = state.step;
  }, [state.step]);

  const handleOpen = useCallback(() => {
    dispatch({ type: "open" });
  }, []);

  const handleBack = useCallback(() => {
    dispatch({ type: "back" });
  }, []);

  const handleInspect = useCallback((evidenceId: string) => {
    dispatch({ type: "inspect", evidenceId });
  }, []);

  const handleAnswer = useCallback((choiceId: string) => {
    dispatch({ type: "answer", choiceId });
  }, []);

  const handleRestart = useCallback(() => {
    dispatch({ type: "restart" });
  }, []);

  const selectedChoice =
    state.step === "feedback"
      ? question.choices.find((c) => c.id === state.choiceId)
      : undefined;

  return (
    <section class="dossier" aria-label="Desarrollo del expediente">
      <ol class="step-track" aria-label="Etapas del expediente">
        {STEP_LABELS.map((item) => {
          const isCurrent = item.key === state.step;
          return (
            <li
              key={item.key}
              class={isCurrent ? "step-item step-current" : "step-item"}
              aria-current={isCurrent ? "step" : undefined}
            >
              {item.label}
            </li>
          );
        })}
      </ol>

      <h2 ref={titleRef} tabIndex={-1} class="step-heading">
        {STEP_TITLES[state.step]}
      </h2>

      {state.step === "testimony" && (
        <DialoguePanel
          question={question}
          turno={meta.turno}
          speaker={meta.speaker}
          onStart={handleOpen}
        />
      )}

      {state.step === "inspection" && question.evidence && (
        <InspectionRoom
          evidence={question.evidence}
          dossierCode={`EXP. ${question.id}`}
          dossierTitle={question.title}
          terminalScreen={meta.terminalScreen}
          onInspect={handleInspect}
          onBack={handleBack}
        />
      )}

      {(state.step === "decision" || state.step === "feedback") && (
        <DecisionPanel
          question={question}
          speaker={meta.speaker}
          closingReplies={meta.closingReplies}
          selectedChoice={selectedChoice}
          onSelectChoice={handleAnswer}
          onRestart={handleRestart}
        />
      )}
    </section>
  );
}
