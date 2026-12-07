import type { Entry } from "../game/campaign";
import { countSupported } from "../game/campaign";
import type { Question } from "../game/types";
import type { Answer } from "./types";

export interface Ending {
  id: string;
  title: string;
  kicker: string;
  summary: string;
}

/**
 * Finales de la campaña. Se eligen por la proporción de decisiones
 * defendibles; cada pregunta tiene una alternativa defendible, así que los
 * tres umbrales son alcanzables con 40 preguntas (máximo 40/40).
 */
export const endings: Ending[] = [
  {
    id: "guardia-confiable",
    kicker: "Final A",
    title: "Guardia confiable",
    summary:
      "El relevo recibe una bitácora clara: cada prueba quedó resguardada y cada persona supo a quién acudir. Mar firma el cierre sin pedir aclaraciones.",
  },
  {
    id: "guardia-con-observaciones",
    kicker: "Final B",
    title: "Guardia con observaciones",
    summary:
      "La mayoría de los incidentes se resolvieron, pero algunas decisiones dejaron datos expuestos o pasos sin documentar. Mar agenda una revisión con el equipo.",
  },
  {
    id: "turno-en-revision",
    kicker: "Final C",
    title: "Turno en revisión",
    summary:
      "Varias respuestas resolvieron la prisa del momento a costa de terceros. Recursos Humanos y el área legal revisarán la bitácora antes del siguiente turno.",
  },
];

export const demoEnding: Ending = {
  id: "demo",
  kicker: "Demostración",
  title: "Fin de la demostración",
  summary:
    "Atendiste un expediente completo: escuchaste a Mar, revisaste la terminal, decidiste qué compartir y viste la consecuencia.",
};

export function pickEnding(entries: Entry[], demo: boolean): Ending {
  if (demo) return demoEnding;
  const total = entries.length || 1;
  const ratio = countSupported(entries) / total;
  if (ratio >= 0.85) return endings[0];
  if (ratio >= 0.6) return endings[1];
  return endings[2];
}

export function entriesFrom(answers: Answer[], questions: Question[]): Entry[] {
  const byId = new Map<string, Question>(questions.map((q) => [q.id, q]));
  const result: Entry[] = [];
  for (const answer of answers) {
    const question = byId.get(answer.questionId);
    const choice = question?.choices.find((c) => c.id === answer.choiceId);
    if (question && choice)
      result.push({ question, choice, evidenceId: answer.evidenceId });
  }
  return result;
}
