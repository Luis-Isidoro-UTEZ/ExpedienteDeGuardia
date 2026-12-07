import type { Question } from "./types";

export function validateBank(bank: Question[], finalRelease: boolean) {
  const ids = new Set<string>();
  for (const q of bank) {
    if (ids.has(q.id) || !new RegExp(`^U${q.unit}-[0-9]{2}$`).test(q.id))
      throw new Error(`ID inválido o repetido: ${q.id}`);
    ids.add(q.id);
    if (
      !q.sources.length ||
      q.sources.some((s) => !s.locator.trim() || !s.url.startsWith("https://"))
    )
      throw new Error(`Falta el fundamento de ${q.id}`);
    if (
      !q.leadIn.trim() ||
      q.choices.length < 2 ||
      !q.choices.some((c) => c.defensible) ||
      new Set(q.choices.map((c) => c.id)).size !== q.choices.length ||
      q.choices.some(
        (c) =>
          !c.line.trim() ||
          !c.reply.trim() ||
          !c.action.trim() ||
          !c.rationale.trim() ||
          !c.consequence.trim(),
      )
    )
      throw new Error(`Revisa las alternativas de ${q.id}`);
    if (
      finalRelease &&
      (q.review.status !== "reviewed" ||
        !q.review.reviewer.trim() ||
        !q.review.date.trim())
    )
      throw new Error(`Falta revisión humana de ${q.id}`);
  }
  if (finalRelease) {
    for (const unit of [1, 2, 3, 4]) {
      if (bank.filter((q) => q.unit === unit).length < 10)
        throw new Error(`La unidad ${unit} requiere diez preguntas`);
    }
  }
}
