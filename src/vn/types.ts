import type { MusicMood } from "../game/music";
import type { SoundEffect } from "../game/sound";
import type { Unit } from "../game/types";

/**
 * Motor de novela visual · Modelo del guion.
 *
 * El guion es una lista plana de comandos con identificadores estables. Los
 * comandos de puesta en escena (fondo, personaje, música, efectos, saltos) se
 * resuelven solos; los comandos bloqueantes (línea, tarjeta de capítulo,
 * investigación, decisión, explicación, dictamen y final) esperan al jugador.
 * El contenido sigue viviendo en `src/content/`; `compile.ts` lo convierte en
 * este guion para que campaña, demo y banco compartan los mismos objetos.
 */

export type CastId = "mar" | "ines" | "clienta" | "vecina" | "sofia";
export type Who = CastId | "narrador" | "tu";
export type Expression = "neutral" | "worried" | "relieved";
export type BackgroundId =
  | "sala"
  | "ventanilla"
  | "puerta"
  | "intercom"
  | "exterior"
  | "caja"
  | "personal";

interface Base {
  id: string;
}

export type Command = Base &
  (
    | { op: "label" }
    | { op: "jump"; to: string }
    | { op: "bg"; bg: BackgroundId }
    | { op: "show"; who: CastId; expr: Expression; call: boolean }
    | { op: "hide" }
    | { op: "music"; mood: MusicMood }
    | { op: "sfx"; effect: SoundEffect }
    | { op: "say"; who: Who; text: string }
    | {
        op: "chapter";
        unit: Unit;
        index: number;
        total: number;
        title: string;
        day: string;
        time: string;
      }
    | {
        /** Llegada en la sala 3D: el jugador debe mirar y atender el canal. */
        op: "arrive";
        questionId: string;
        channel: "ventanilla" | "intercom";
        who: CastId;
      }
    | { op: "inspect"; questionId: string }
    | {
        op: "choice";
        questionId: string;
        options: { choiceId: string; to: string }[];
      }
    | { op: "explain"; questionId: string }
    | { op: "verdict"; unit: Unit }
    | { op: "ending" }
  );

export type BlockingOp =
  | "say"
  | "chapter"
  | "arrive"
  | "inspect"
  | "choice"
  | "explain"
  | "verdict"
  | "ending";

export interface Script {
  commands: Command[];
  index: Map<string, number>;
}

export interface CastOnStage {
  who: CastId;
  expr: Expression;
  /** Llamada por intercomunicador: se muestra la tarjeta de llamada, no el sprite. */
  call: boolean;
}

export interface Answer {
  questionId: string;
  choiceId: string;
  evidenceId?: string;
}

export interface BacklogLine {
  id: string;
  who: Who;
  text: string;
}

export interface VnState {
  pc: number;
  /** Identificador estable del comando actual; las partidas guardadas lo usan para reanudar. */
  cursor: string;
  /** Último capítulo visitado; sirve de respaldo si el guion cambió. */
  chapter: string;
  bg: BackgroundId;
  cast: CastOnStage | null;
  mood: MusicMood;
  answers: Answer[];
  clues: string[];
  backlog: BacklogLine[];
}

export interface Settled {
  state: VnState;
  effects: SoundEffect[];
}
