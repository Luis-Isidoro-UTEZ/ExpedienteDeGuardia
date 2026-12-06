import type { Question } from "./types";

export type Progress =
  | { step: "testimony" | "inspection" }
  | { step: "decision"; evidenceId?: string }
  | { step: "feedback"; evidenceId?: string; choiceId: string };
export type Action =
  | { type: "open" | "back" | "restart" }
  | { type: "inspect"; evidenceId: string }
  | { type: "answer"; choiceId: string };

export function advance(
  question: Question,
  state: Progress,
  action: Action,
): Progress {
  switch (action.type) {
    case "restart":
      return { step: "testimony" };
    case "open":
      if (state.step !== "testimony") return state;
      return { step: question.evidence ? "inspection" : "decision" };
    case "back":
      if (state.step !== "inspection") return state;
      return { step: "testimony" };
    case "inspect":
      if (
        state.step !== "inspection" ||
        question.evidence?.id !== action.evidenceId
      )
        return state;
      return { step: "decision", evidenceId: action.evidenceId };
    case "answer":
      if (
        state.step !== "decision" ||
        !question.choices.some((c) => c.id === action.choiceId)
      )
        return state;
      return { ...state, step: "feedback", choiceId: action.choiceId };
  }
}
