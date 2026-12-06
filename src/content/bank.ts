import type { Question } from "../game/types";
import { unitOneQuestions } from "./questions/u1";
import { captureQuestion, otherUnitTwoQuestions } from "./questions/u2";
export const questions: Question[] = [
  ...unitOneQuestions,
  captureQuestion,
  ...otherUnitTwoQuestions,
].sort((a, b) => a.id.localeCompare(b.id));
export function questionPath(q: Question) {
  return `/preguntas/u${q.unit}/${q.id.toLowerCase()}/`;
}
