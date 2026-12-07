import type { Entry } from "../game/campaign";

/**
 * Capa de juego derivada de las respuestas: no se guarda aparte, se
 * recalcula siempre desde la bitácora, así que cargar una partida o cambiar
 * el guion no la desincroniza.
 *
 * - Puntos: 100 por decisión defendible, 50 extra si usaste la pista de la
 *   terminal y 25 por cada decisión seguida en racha (desde la segunda).
 * - Confianza del equipo: empieza en 50 %, sube 8 con cada decisión
 *   defendible y baja 12 con cada decisión con riesgo.
 */

export const TRUST_START = 50;
const TRUST_UP = 8;
const TRUST_DOWN = 12;
const BASE_POINTS = 100;
const CLUE_BONUS = 50;
const STREAK_BONUS = 25;

export interface ScoreStep {
  questionId: string;
  defensible: boolean;
  points: number;
  clueBonus: number;
  streakBonus: number;
  streak: number;
  trustDelta: number;
  trust: number;
}

export interface Score {
  points: number;
  streak: number;
  bestStreak: number;
  trust: number;
  steps: ScoreStep[];
}

export function scoreOf(entries: Entry[]): Score {
  let points = 0;
  let streak = 0;
  let bestStreak = 0;
  let trust = TRUST_START;
  const steps: ScoreStep[] = [];
  for (const { question, choice, evidenceId } of entries) {
    const defensible = choice.defensible;
    streak = defensible ? streak + 1 : 0;
    bestStreak = Math.max(bestStreak, streak);
    const clueBonus = defensible && evidenceId ? CLUE_BONUS : 0;
    const streakBonus = streak >= 2 ? STREAK_BONUS * (streak - 1) : 0;
    const gained = defensible ? BASE_POINTS + clueBonus + streakBonus : 0;
    const before = trust;
    trust = Math.max(
      0,
      Math.min(100, trust + (defensible ? TRUST_UP : -TRUST_DOWN)),
    );
    points += gained;
    steps.push({
      questionId: question.id,
      defensible,
      points: gained,
      clueBonus,
      streakBonus,
      streak,
      trustDelta: trust - before,
      trust,
    });
  }
  return { points, streak, bestStreak, trust, steps };
}

export interface Rank {
  letter: "S" | "A" | "B" | "C";
  title: string;
}

/** Rango según la proporción de decisiones defendibles de un tramo. */
export function rankOf(supported: number, total: number): Rank {
  const ratio = total ? supported / total : 0;
  if (ratio >= 0.9) return { letter: "S", title: "Analista de confianza" };
  if (ratio >= 0.7) return { letter: "A", title: "Analista sólido" };
  if (ratio >= 0.5) return { letter: "B", title: "Analista en formación" };
  return { letter: "C", title: "Turno en revisión" };
}
