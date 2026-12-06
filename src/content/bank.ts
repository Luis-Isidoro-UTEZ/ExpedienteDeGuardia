import type { Question } from "../game/types";
import { unitOneQuestions } from "./questions/u1";
import { captureQuestion, otherUnitTwoQuestions } from "./questions/u2";
import { unitThreeQuestions } from "./questions/u3";
import { unitFourQuestions } from "./questions/u4";
export const questions: Question[] = [
  ...unitOneQuestions,
  captureQuestion,
  ...otherUnitTwoQuestions,
  ...unitThreeQuestions,
  ...unitFourQuestions,
].sort((a, b) => a.id.localeCompare(b.id));
export function questionPath(q: Question) {
  return `/preguntas/u${q.unit}/${q.id.toLowerCase()}/`;
}
