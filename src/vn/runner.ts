import type { SoundEffect } from "../game/sound";
import type { Command, Script, Settled, VnState } from "./types";

/**
 * Intérprete puro del guion. Cada función recibe un estado y devuelve otro;
 * los efectos de sonido se devuelven aparte para que la interfaz los
 * reproduzca. Repetir una acción sobre un estado que ya avanzó no cambia nada.
 */

const BACKLOG_LIMIT = 200;

export function initialState(): VnState {
  return {
    pc: 0,
    cursor: "inicio",
    chapter: "inicio",
    bg: "sala",
    cast: null,
    mood: "room",
    answers: [],
    clues: [],
    backlog: [],
  };
}

export function current(script: Script, state: VnState): Command {
  return script.commands[Math.min(state.pc, script.commands.length - 1)];
}

/** Ejecuta los comandos de puesta en escena hasta el siguiente comando bloqueante. */
export function settle(script: Script, start: VnState): Settled {
  const effects: SoundEffect[] = [];
  let state = start;
  let guard = 0;
  while (state.pc < script.commands.length) {
    guard += 1;
    if (guard > 10_000) throw new Error("Bucle en el guion");
    const command = script.commands[state.pc];
    switch (command.op) {
      case "label":
        state = {
          ...state,
          pc: state.pc + 1,
          chapter: command.id.startsWith("exp:")
            ? command.id
            : command.id === "final"
              ? "final"
              : state.chapter,
        };
        continue;
      case "jump": {
        const to = script.index.get(command.to);
        if (to === undefined)
          throw new Error(`Salto sin destino: ${command.to}`);
        state = { ...state, pc: to };
        continue;
      }
      case "bg":
        state = { ...state, pc: state.pc + 1, bg: command.bg };
        continue;
      case "show":
        state = {
          ...state,
          pc: state.pc + 1,
          cast: { who: command.who, expr: command.expr, call: command.call },
        };
        continue;
      case "hide":
        state = { ...state, pc: state.pc + 1, cast: null };
        continue;
      case "music":
        state = { ...state, pc: state.pc + 1, mood: command.mood };
        continue;
      case "sfx":
        effects.push(command.effect);
        state = { ...state, pc: state.pc + 1 };
        continue;
      case "say": {
        const backlog =
          state.backlog.at(-1)?.id === command.id
            ? state.backlog
            : [
                ...state.backlog,
                { id: command.id, who: command.who, text: command.text },
              ].slice(-BACKLOG_LIMIT);
        return { state: { ...state, cursor: command.id, backlog }, effects };
      }
      default:
        return { state: { ...state, cursor: command.id }, effects };
    }
  }
  return { state, effects };
}

/** Avanza tras una línea, una tarjeta, una llegada atendida, una explicación o un dictamen. */
export function proceed(script: Script, state: VnState): Settled {
  const command = current(script, state);
  if (
    command.op !== "say" &&
    command.op !== "chapter" &&
    command.op !== "arrive" &&
    command.op !== "explain" &&
    command.op !== "verdict"
  )
    return { state, effects: [] };
  return settle(script, { ...state, pc: state.pc + 1 });
}

/** Registra el hallazgo de la investigación una sola vez. */
export function inspect(
  script: Script,
  state: VnState,
  evidenceId: string,
  expectedEvidenceId: string | undefined,
): Settled {
  const command = current(script, state);
  if (command.op !== "inspect" || expectedEvidenceId !== evidenceId)
    return { state, effects: [] };
  const clues = state.clues.includes(evidenceId)
    ? state.clues
    : [...state.clues, evidenceId];
  return settle(script, { ...state, clues, pc: state.pc + 1 });
}

/** Confirma una alternativa. Una segunda confirmación conserva el primer resultado. */
export function choose(
  script: Script,
  state: VnState,
  choiceId: string,
  evidenceId?: string,
): Settled {
  const command = current(script, state);
  if (command.op !== "choice") return { state, effects: [] };
  const option = command.options.find((o) => o.choiceId === choiceId);
  if (!option) return { state, effects: [] };
  const to = script.index.get(option.to);
  if (to === undefined) return { state, effects: [] };
  const answered = state.answers.some(
    (a) => a.questionId === command.questionId,
  );
  const answers = answered
    ? state.answers
    : [
        ...state.answers,
        {
          questionId: command.questionId,
          choiceId,
          ...(evidenceId && state.clues.includes(evidenceId)
            ? { evidenceId }
            : {}),
        },
      ];
  return settle(script, { ...state, answers, pc: to });
}

/**
 * Reanuda una partida guardada. Si el guion cambió y el comando ya no existe,
 * vuelve al inicio del último capítulo con las decisiones conservadas.
 */
export function restore(script: Script, saved: VnState): Settled {
  const at = script.index.get(saved.cursor);
  if (at !== undefined) return { state: { ...saved, pc: at }, effects: [] };
  const chapterAt = script.index.get(saved.chapter) ?? 0;
  return settle(script, { ...saved, pc: chapterAt });
}
