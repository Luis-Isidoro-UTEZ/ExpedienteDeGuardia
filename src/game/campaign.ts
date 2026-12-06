import type { Dossier } from "../content/campaign";
import { type Action, advance, type Progress } from "./reducer";
import type { Choice, Question } from "./types";

export interface Entry {
  question: Question;
  choice: Choice;
  evidenceId?: string;
}

export function countSupported(entries: Entry[]) {
  return entries.filter(({ choice }) => choice.defensible).length;
}

export function dossierEntries(dossier: Dossier, entries: Entry[]) {
  return entries.filter(({ question }) => question.unit === dossier.unit);
}

type Stage = "question" | "verdict" | "complete";

type Turn = {
  dossierIndex: number;
  questionIndex: number;
  stage: Stage;
  progress: Progress;
  log: Entry[];
};

export type TurnAction = Action | { type: "next" };

export const initialTurn: Turn = {
  dossierIndex: 0,
  questionIndex: 0,
  stage: "question",
  progress: { step: "testimony" },
  log: [],
};

export function advanceTurn(
  dossiers: Dossier[],
  turn: Turn,
  action: TurnAction,
): Turn {
  if (action.type === "restart") return initialTurn;
  const dossier = dossiers[turn.dossierIndex];
  const question = dossier.questions[turn.questionIndex];

  if (action.type === "next") {
    if (turn.stage === "verdict") {
      return turn.dossierIndex + 1 === dossiers.length
        ? { ...turn, stage: "complete" }
        : {
            ...turn,
            dossierIndex: turn.dossierIndex + 1,
            questionIndex: 0,
            stage: "question",
            progress: { step: "testimony" },
          };
    }
    if (turn.stage !== "question" || turn.progress.step !== "feedback")
      return turn;
    return turn.questionIndex + 1 === dossier.questions.length
      ? { ...turn, stage: "verdict" }
      : {
          ...turn,
          questionIndex: turn.questionIndex + 1,
          progress: { step: "testimony" },
        };
  }
  if (turn.stage !== "question") return turn;
  const progress = advance(question, turn.progress, action);
  if (progress === turn.progress) return turn;
  if (progress.step !== "feedback") return { ...turn, progress };
  const choice = question.choices.find(({ id }) => id === progress.choiceId);
  return choice
    ? {
        ...turn,
        progress,
        log: [
          ...turn.log,
          { question, choice, evidenceId: progress.evidenceId },
        ],
      }
    : turn;
}
