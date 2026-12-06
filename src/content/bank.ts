import type { Question } from "../game/types";
import { captureQuestion } from "./questions/u2";
export const questions: Question[] = [captureQuestion];
export function questionPath(q: Question) {
  return `/preguntas/u${q.unit}/${q.id.toLowerCase()}/`;
}
