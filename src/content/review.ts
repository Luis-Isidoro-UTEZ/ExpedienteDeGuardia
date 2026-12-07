import type { Question } from "../game/types";
import { questionPath } from "./bank";

/**
 * Revisión colaborativa del banco: cada ficha enlaza a un issue nuevo en
 * GitHub con la ficha ya identificada. Las páginas siguen sin JavaScript
 * porque el enlace se arma al compilar.
 */

const REPO = "https://github.com/Luis-Isidoro-UTEZ/ExpedienteDeGuardia";
const SITE = "https://expediente-de-guardia.vercel.app";

export function correctionUrl(question: Question): string {
  const body = [
    `Ficha: ${question.id} · ${question.title}`,
    `Enlace: ${SITE}${questionPath(question)}`,
    "",
    "## Qué parte revisas",
    "<!-- Hechos, diálogo, alternativas, consecuencia, fundamento o fuente. -->",
    "",
    "## Qué está mal o se puede mejorar",
    "",
    "## Propuesta",
    "",
    "## Fuente que lo respalda",
    "<!-- Ley, artículo y enlace oficial, si aplica. -->",
  ].join("\n");
  const params = new URLSearchParams({
    title: `Revisión de ${question.id}: `,
    labels: "revision-ficha",
    body,
  });
  return `${REPO}/issues/new?${params.toString()}`;
}
