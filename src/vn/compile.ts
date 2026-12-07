import { channelFor, type Dossier, speakerFor } from "../content/campaign";
import { openers } from "../content/openers";
import type { Question } from "../game/types";
import { castBySpeaker } from "./cast";
import type { BackgroundId, Command, Script } from "./types";

/**
 * Convierte los expedientes de `src/content/` en un guion de novela visual
 * con estructura de ramificar y reunir: cada decisión abre dos ramas con la
 * réplica del protagonista, la reacción del personaje y la explicación
 * inmediata, y ambas vuelven al recorrido común para que las 40 preguntas
 * sigan siendo alcanzables.
 */

type Draft = Command extends infer C
  ? C extends Command
    ? Omit<C, "id">
    : never
  : never;

function quoteOf(testimony: string): string {
  const [quote] = testimony.split(" — ");
  return quote.replace(/^«/, "").replace(/»$/, "").trim();
}

const PROLOGUE_CAMPAIGN: string[] = [
  "Mini Súper La Jacaranda, Cuernavaca. Lunes, 19:00 horas. Entra la gente que sale del trabajo y las cuatro cajas tienen fila.",
  "Detrás de la ventanilla de guardia está el área de sistemas de la tienda: Inés y tú. Entre las dos mantienen Caja Jacaranda, el programa de cobro que la tienda hizo para sí misma.",
  "La tienda también lo renta. Lo usan el módulo de cobro del mercado municipal y una tienda de productos mexicanos en Valencia, España. Por eso el teléfono de este escritorio viene en sus calcomanías.",
  "Esta semana te toca la guardia de la tarde. Lo que falle en una caja, en el chat del equipo, en la página de pedidos o en esos sistemas llega aquí, por la ventanilla o por el intercomunicador. Son cuatro turnos y cada uno deja un expediente.",
];

const PROLOGUE_DEMO: string[] = [
  "Mini Súper La Jacaranda, martes, 19:20 horas. Eres la analista de guardia del área de sistemas, detrás de la ventanilla.",
  "En esta demostración atenderás un solo expediente: un cobro duplicado en Caja 02 y una captura que muestra más de lo necesario.",
];

/** Escenario donde arranca cada expediente, según dónde ocurre el incidente. */
const OPENING_BACKGROUND: Record<Dossier["unit"], BackgroundId> = {
  1: "personal",
  2: "caja",
  3: "personal",
  4: "sala",
};

export function compileScript(dossiers: Dossier[], demo = false): Script {
  const commands: Command[] = [];
  let seq = 0;
  const emit = (id: string | null, draft: Draft) => {
    seq += 1;
    commands.push({ ...draft, id: id ?? `c${seq}` } as Command);
  };

  emit("inicio", { op: "label" });
  emit(null, { op: "music", mood: "intro" });
  emit(null, { op: "bg", bg: "exterior" });
  (demo ? PROLOGUE_DEMO : PROLOGUE_CAMPAIGN).forEach((text, i) => {
    // La primera línea presenta la tienda desde fuera; el resto ocurre en la sala.
    if (i === 1) emit(null, { op: "bg", bg: "sala" });
    emit(`prologo:${i + 1}`, { op: "say", who: "narrador", text });
  });

  dossiers.forEach((dossier, dossierIndex) => {
    const chapterId = `exp:${dossier.unit}`;
    emit(chapterId, { op: "label" });
    emit(null, { op: "hide" });
    emit(null, { op: "music", mood: "room" });
    emit(null, { op: "sfx", effect: "chapterStart" });
    emit(`${chapterId}:titulo`, {
      op: "chapter",
      unit: dossier.unit,
      index: dossierIndex + 1,
      total: dossiers.length,
      title: dossier.title,
      day: dossier.day,
      time: dossier.time,
    });
    emit(null, { op: "bg", bg: OPENING_BACKGROUND[dossier.unit] });
    emit(`${chapterId}:apertura`, {
      op: "say",
      who: "narrador",
      text: dossier.opening,
    });

    let previousStage = "";
    dossier.questions.forEach((question, questionIndex) => {
      compileQuestion(emit, dossier, question, questionIndex, previousStage);
      previousStage = stageKey(dossier, question, questionIndex);
    });

    emit(null, { op: "hide" });
    emit(null, { op: "bg", bg: "sala" });
    emit(null, { op: "music", mood: "verdict" });
    emit(null, { op: "sfx", effect: "verdictStamp" });
    emit(`${chapterId}:dictamen`, { op: "verdict", unit: dossier.unit });
    if (!demo) {
      emit(null, { op: "music", mood: "room" });
      emit(`${chapterId}:relevo`, {
        op: "say",
        who: "narrador",
        text: dossier.handoff,
      });
    }
  });

  emit("final", { op: "label" });
  emit(null, { op: "hide" });
  emit(null, { op: "bg", bg: "exterior" });
  emit(null, { op: "music", mood: "intro" });
  emit(null, { op: "sfx", effect: "endingFanfare" });
  emit("final:cierre", { op: "ending" });

  const index = new Map<string, number>();
  commands.forEach((command, i) => {
    if (index.has(command.id))
      throw new Error(`Identificador de guion repetido: ${command.id}`);
    index.set(command.id, i);
  });
  return { commands, index };
}

function backgroundFor(
  dossier: Dossier,
  question: Question,
  questionIndex: number,
): BackgroundId {
  const speaker = speakerFor(question);
  const channel = channelFor(dossier, speaker, questionIndex);
  if (channel === "intercom") return "intercom";
  return speaker.id === "Inés" ? "puerta" : "ventanilla";
}

function stageKey(dossier: Dossier, question: Question, questionIndex: number) {
  return `${speakerFor(question).id}@${backgroundFor(dossier, question, questionIndex)}`;
}

function compileQuestion(
  emit: (id: string | null, draft: Draft) => void,
  dossier: Dossier,
  question: Question,
  questionIndex: number,
  previousStage: string,
) {
  const speaker = speakerFor(question);
  const who = castBySpeaker[speaker.id];
  const bg = backgroundFor(dossier, question, questionIndex);
  const call = bg === "intercom";
  const qid = question.id;
  const channel = channelFor(dossier, speaker, questionIndex);

  emit(qid, { op: "label" });
  const stageChanged =
    stageKey(dossier, question, questionIndex) !== previousStage;
  if (stageChanged) {
    emit(null, { op: "hide" });
    // La llegada se juega en la sala 3D: suena el canal y el jugador tiene
    // que girar y atenderlo. La narración llega después de contestar.
    emit(null, { op: "bg", bg: "sala" });
    emit(null, { op: "music", mood: "arrival" });
    emit(null, { op: "sfx", effect: call ? "ring" : "knock" });
    emit(`${qid}:llegada`, {
      op: "arrive",
      questionId: qid,
      channel,
      who,
    });
    emit(null, { op: "sfx", effect: "sceneEnter" });
    emit(null, { op: "bg", bg });
    emit(null, { op: "music", mood: "dialogue" });
    emit(`${qid}:aviso`, {
      op: "say",
      who: "narrador",
      text: call
        ? `Descuelgas el intercomunicador. En la pantalla aparece: ${speaker.name}, ${speaker.role.toLowerCase()}.`
        : speaker.id === "Inés"
          ? "Inés toca el vidrio y entra por la puerta del cuarto de TI, con la tableta bajo el brazo."
          : `Abres la ventanilla. ${speaker.name} se acerca al vidrio.`,
    });
  }
  emit(null, { op: "show", who, expr: "neutral", call });
  // Quien llama o se acerca habla primero y plantea el caso.
  const opener = openers[qid];
  if (!opener) throw new Error(`Falta la línea de apertura de ${qid}`);
  emit(`${qid}:saludo`, { op: "say", who, text: opener });
  emit(`${qid}:pregunta`, { op: "say", who: "tu", text: question.leadIn });
  emit(`${qid}:testimonio`, {
    op: "say",
    who,
    text: quoteOf(question.testimony),
  });
  emit(`${qid}:hechos`, { op: "say", who: "narrador", text: question.facts });

  if (question.evidence) {
    emit(`${qid}:antes-de-revisar`, {
      op: "say",
      who: "narrador",
      text: "Antes de responder, revisa lo que muestra la terminal.",
    });
    emit(null, { op: "music", mood: "inspect" });
    emit(`${qid}:investigar`, { op: "inspect", questionId: qid });
    emit(null, { op: "music", mood: "dialogue" });
    emit(null, { op: "bg", bg });
    emit(null, { op: "show", who, expr: "neutral", call });
    emit(`${qid}:hallazgo`, {
      op: "say",
      who: "narrador",
      text: question.evidence.finding,
    });
  }

  emit(`${qid}:decision`, {
    op: "choice",
    questionId: qid,
    options: question.choices.map((choice) => ({
      choiceId: choice.id,
      to: `${qid}:${choice.id}`,
    })),
  });

  for (const choice of question.choices) {
    const branch = `${qid}:${choice.id}`;
    emit(branch, { op: "label" });
    emit(`${branch}:replica`, { op: "say", who: "tu", text: choice.line });
    emit(null, {
      op: "show",
      who,
      expr: choice.defensible ? "relieved" : "worried",
      call,
    });
    emit(`${branch}:reaccion`, { op: "say", who, text: choice.reply });
    emit(`${branch}:explicacion`, { op: "explain", questionId: qid });
    emit(null, { op: "jump", to: `${qid}:fin` });
  }
  emit(`${qid}:fin`, { op: "label" });
}

/**
 * Comprobación estructural que corre en cada build: destinos de salto
 * existentes, una decisión con todas sus ramas por pregunta y un final
 * alcanzable desde el inicio.
 */
export function validateScript(script: Script, questions: Question[]): void {
  const { commands, index } = script;
  for (const command of commands) {
    if (command.op === "jump" && !index.has(command.to))
      throw new Error(`Salto sin destino: ${command.to}`);
    if (command.op === "choice")
      for (const option of command.options)
        if (!index.has(option.to))
          throw new Error(`Rama sin destino: ${option.to}`);
  }
  for (const question of questions) {
    const choice = commands.find(
      (c) => c.op === "choice" && c.questionId === question.id,
    );
    if (choice?.op !== "choice")
      throw new Error(
        `La pregunta ${question.id} no tiene decisión en el guion`,
      );
    if (choice.options.length !== question.choices.length)
      throw new Error(`Faltan ramas en ${question.id}`);
  }
  // Recorrido en anchura sobre el grafo de comandos.
  const seen = new Set<number>();
  const queue = [0];
  let reachesEnding = false;
  while (queue.length) {
    const pc = queue.shift() as number;
    if (seen.has(pc) || pc >= commands.length) continue;
    seen.add(pc);
    const command = commands[pc];
    if (command.op === "ending") {
      reachesEnding = true;
      continue;
    }
    if (command.op === "jump") {
      queue.push(index.get(command.to) as number);
    } else if (command.op === "choice") {
      for (const option of command.options)
        queue.push(index.get(option.to) as number);
    } else {
      queue.push(pc + 1);
    }
  }
  if (!reachesEnding) throw new Error("El guion no alcanza el final");
  for (const question of questions) {
    for (const choice of question.choices) {
      const at = index.get(`${question.id}:${choice.id}`);
      if (at === undefined || !seen.has(at))
        throw new Error(`Rama inalcanzable: ${question.id}:${choice.id}`);
    }
  }
}
