import { useCallback, useEffect, useReducer, useRef } from "preact/hooks";
import { questionPath } from "../content/bank";
import { type Action, advance, type Progress } from "../game/reducer";
import type { Question } from "../game/types";
import InspectionRoom from "./InspectionRoom";

export default function GameApp({ question }: { question: Question }) {
  const [state, dispatch] = useReducer(
    (s: Progress, a: Action) => advance(question, s, a),
    { step: "testimony" },
  );
  const title = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(state.step);
  useEffect(() => {
    if (previousStep.current !== state.step) title.current?.focus();
    previousStep.current = state.step;
  }, [state.step]);
  const inspect = useCallback(() => {
    if (question.evidence)
      dispatch({ type: "inspect", evidenceId: question.evidence.id });
  }, [question]);
  const choice =
    state.step === "feedback"
      ? question.choices.find((c) => c.id === state.choiceId)
      : undefined;

  return (
    <section class="dossier">
      <h2 ref={title} tabIndex={-1}>
        {
          {
            testimony: "Testimonio de guardia",
            inspection: "Inspección de la terminal",
            decision: "Pista registrada",
            feedback: "Dictamen de guardia",
          }[state.step]
        }
      </h2>
      {state.step === "testimony" && (
        <>
          <p>{question.facts}</p>
          <blockquote>{question.testimony}</blockquote>
          <button type="button" onClick={() => dispatch({ type: "open" })}>
            {question.evidence
              ? "Inspeccionar la terminal"
              : "Resolver el caso"}
          </button>
        </>
      )}
      {state.step === "inspection" && <InspectionRoom onInspect={inspect} />}
      {state.step === "decision" && (
        <>
          <p>{question.evidence?.finding}</p>
          <h3>{question.prompt}</h3>
          <div class="options">
            {question.choices.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => dispatch({ type: "answer", choiceId: c.id })}
              >
                {c.action}
              </button>
            ))}
          </div>
        </>
      )}
      {choice && (
        <>
          <p>
            <strong>Tu decisión</strong> · {choice.action}
          </p>
          <blockquote>{choice.consequence}</blockquote>
          <p>{choice.rationale}</p>
          {question.sources.map((s) => (
            <p key={s.url}>
              <a href={s.url}>{s.title}</a> · {s.locator}
            </p>
          ))}
          <div class="options">
            <button type="button" onClick={() => dispatch({ type: "restart" })}>
              Reabrir el expediente
            </button>
            <a href={questionPath(question)}>Consultar la ficha docente</a>
          </div>
        </>
      )}
    </section>
  );
}
