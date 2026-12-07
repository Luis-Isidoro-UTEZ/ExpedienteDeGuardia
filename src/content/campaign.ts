import type { Question, Unit } from "../game/types";
import type { TerminalScreenContent } from "../three/scenes/inspectionRoom";
import { questions } from "./bank";

export type SpeakerPose = "neutral" | "worried" | "relieved";

export interface Speaker {
  id: "Mar" | "Inés" | "Clienta" | "Vecina";
  name: string;
  role: string;
  locationLabel: string;
  channel: "ventanilla" | "intercom";
  backdrop: string;
  backdropAlt: string;
  portrait: string;
  sprites?: Record<SpeakerPose, string>;
  accent: "warm" | "cyan" | "signal";
  arrivalCue: string;
}

export const speakers: Record<Speaker["id"], Speaker> = {
  Mar: {
    id: "Mar",
    name: "Mar",
    role: "Supervisora de tienda",
    locationLabel: "Ventanilla de guardia",
    channel: "ventanilla",
    backdrop: "/art/bg-ventanilla.webp",
    backdropAlt:
      "Vista desde la ventanilla de guardia hacia los pasillos iluminados de la tienda al atardecer.",
    portrait: "/art/mar.webp",
    sprites: {
      neutral: "/art/mar-neutral.webp",
      worried: "/art/mar-worried.webp",
      relieved: "/art/mar-relieved.webp",
    },
    accent: "warm",
    arrivalCue: "Mar toca la ventanilla · Mira a la izquierda para atenderla",
  },
  Inés: {
    id: "Inés",
    name: "Inés",
    role: "Soporte técnico",
    locationLabel: "Puerta del cuarto de TI",
    channel: "ventanilla",
    backdrop: "/art/bg-puerta.webp",
    backdropAlt:
      "Puerta entreabierta del cuarto de guardia hacia el pasillo técnico con rack iluminado.",
    portrait: "/art/ines.webp",
    sprites: {
      neutral: "/art/ines-neutral.webp",
      worried: "/art/ines-focused.webp",
      relieved: "/art/ines-neutral.webp",
    },
    accent: "cyan",
    arrivalCue:
      "Inés toca en la ventanilla · Mira a la izquierda para recibirla",
  },
  Clienta: {
    id: "Clienta",
    name: "Clienta",
    role: "Llamada entrante",
    locationLabel: "Intercomunicador · Línea 1",
    channel: "intercom",
    backdrop: "/art/bg-intercom.webp",
    backdropAlt:
      "Consola del intercomunicador sobre el escritorio junto a la ventana al atardecer.",
    portrait: "/art/llamada.webp",
    accent: "signal",
    arrivalCue: "Suena el intercomunicador · Mira a la derecha para contestar",
  },
  Vecina: {
    id: "Vecina",
    name: "Vecina",
    role: "Llamada entrante",
    locationLabel: "Intercomunicador · Línea 2",
    channel: "intercom",
    backdrop: "/art/bg-intercom.webp",
    backdropAlt:
      "Consola del intercomunicador sobre el escritorio junto a la ventana al atardecer.",
    portrait: "/art/llamada.webp",
    accent: "signal",
    arrivalCue: "Suena el intercomunicador · Mira a la derecha para contestar",
  },
};

export function speakerFor(question: Question): Speaker {
  const name = question.testimony.split(" — ").at(-1)?.split(",")[0];
  return speakers[name as keyof typeof speakers] ?? speakers.Mar;
}

const OK_REACTIONS: Record<Speaker["id"], string[]> = {
  Mar: [
    "«Gracias por frenarlo a tiempo. Así resolvemos en caja sin meter en problemas a nadie.»",
    "«Tienes razón, vale más hacerlo bien aunque nos tome un minuto extra. Lo anoto en el relevo.»",
    "«Me deja mucho más tranquila. Paso tu instrucción tal cual al piso de ventas.»",
  ],
  Inés: [
    "«Buen criterio. Dejo constancia técnica y cerramos el ticket con trazabilidad limpia.»",
    "«Exacto, eso evita comprometer el sistema y sostiene la auditoría si la revisan mañana.»",
    "«Anotado. Aplico el cambio con el resguardo mínimo necesario.»",
  ],
  Clienta: [
    "«Se lo agradezco mucho. Qué alivio que aquí sí cuiden cómo manejan la información.»",
    "«Perfecto, así me quedo tranquila. Quedo pendiente de la confirmación.»",
  ],
  Vecina: [
    "«Muchas gracias por escucharlo con seriedad y dar seguimiento como corresponde.»",
    "«Qué bueno que lo atiendan con cuidado; así sí da confianza reportar.»",
  ],
};

const WARN_REACTIONS: Record<Speaker["id"], string[]> = {
  Mar: [
    "«Híjole… sale rápido del paso, pero me preocupa que esto nos rebote en el corte de mañana.»",
    "«Bueno, si tú das la autorización así lo paso… aunque siento que dejamos cabos sueltos.»",
    "«Hecho, pero te aviso que en caja ya empezaron a hacer preguntas sobre esto.»",
  ],
  Inés: [
    "«Lo ejecuto bajo tu folio, pero te advierto que esto deja un riesgo abierto en la bitácora.»",
    "«No me convence exponer así el proceso; cuando revisen el registro nos van a pedir cuentas.»",
    "«Queda registrado como indicaste, aunque técnicamente no era la vía más segura.»",
  ],
  Clienta: [
    "«¿De verdad esa es la respuesta? Siento que no están protegiendo mis derechos.»",
    "«No me parece justo cómo lo resolvieron; voy a escalar mi queja por escrito.»",
  ],
  Vecina: [
    "«Esperaba un trato más responsable con algo tan delicado. Lo voy a reportar.»",
    "«Qué decepción… pensé que el área de sistemas cuidaba mejor estos casos.»",
  ],
};

export function reactionLineFor(
  speaker: Speaker,
  questionId: string,
  defensible: boolean,
  explicitReplies?: Record<string, string>,
  choiceId?: string,
): string {
  if (choiceId && explicitReplies?.[choiceId]) {
    return explicitReplies[choiceId];
  }
  const pool = defensible
    ? OK_REACTIONS[speaker.id]
    : WARN_REACTIONS[speaker.id];
  const hash = questionId
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return pool[hash % pool.length];
}

export interface Dossier {
  unit: Unit;
  title: string;
  time: string;
  entryChannel: "ventanilla" | "intercom";
  opening: string;
  handoff: string;
  evidenceId: Question["id"];
  terminal: TerminalScreenContent;
  questions: Question[];
}

export function channelFor(
  dossier: Dossier,
  speaker: Speaker,
  questionIndex: number,
): "ventanilla" | "intercom" {
  if (speaker.channel === "intercom") return "intercom";
  if (questionIndex === 0) return dossier.entryChannel;
  return "ventanilla";
}

export function arrivalCueFor(
  speaker: Speaker,
  channel: "ventanilla" | "intercom",
): string {
  if (channel === "intercom") {
    return `${speaker.name} llama por el intercomunicador · Mira a la derecha para contestar`;
  }
  return `${speaker.name} toca la ventanilla · Mira a la izquierda para atender`;
}

const briefs: Omit<Dossier, "questions">[] = [
  {
    unit: 1,
    title: "El reporte silenciado",
    time: "19:12",
    entryChannel: "intercom",
    opening:
      "La primera llamada del turno llega desde el piso de ventas. Mar te pide revisar el historial antes del relevo.",
    handoff:
      "La bitácora de moderación queda bajo resguardo. Caja 02 llama por un cargo repetido.",
    evidenceId: "U1-05",
    terminal: {
      header: "BITÁCORA DE MODERACIÓN",
      subheader: "CANAL INTERNO · EXTRACTO DEL INCIDENTE",
      charges: [
        "TURNO 1 · APODO EN EL CHAT DEL EQUIPO",
        "TURNOS 2 Y 3 · EL APODO SE REPITE",
      ],
      thirdPartyAlert:
        "SOLICITUD REGISTRADA: La cajera pidió que dejaran de usarlo.",
    },
  },
  {
    unit: 2,
    title: "La captura completa",
    time: "19:20",
    entryChannel: "ventanilla",
    opening:
      "Mar necesita comprobar el cargo antes de liberar Caja 02. Hay una captura lista para enviar.",
    handoff:
      "Caja conserva su comprobante. Inés advierte que las horas del respaldo y la terminal no coinciden.",
    evidenceId: "U2-05",
    terminal: {
      header: "CAJA 02 · CORTE DE GUARDIA · FOLIO #4821",
      subheader: "CAPTURA DE LA TERMINAL",
      charges: [
        "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
        "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
      ],
      thirdPartyAlert:
        "AVISO: Sofía M. · Tel. 777-019-4821 · Pedido #4815 (sin relación)",
    },
  },
  {
    unit: 3,
    title: "El cobro duplicado",
    time: "19:37",
    entryChannel: "intercom",
    opening:
      "En el respaldo hay un hueco. Antes de atribuirlo a quien estaba de turno, Inés te pide comparar los registros.",
    handoff:
      "La diferencia de horas queda documentada. Falta saber qué sucedió con los reclamos que pasaron por el filtro.",
    evidenceId: "U3-05",
    terminal: {
      header: "RECONSTRUCCIÓN DEL HISTORIAL",
      subheader: "CAJA 02 · MISMO FOLIO",
      charges: ["18:20 · COPIA DE RESPALDO", "19:20 · RELOJ LOCAL DE CAJA"],
      thirdPartyAlert:
        "DESFASE OBSERVADO: 60 MIN. Se registró una pérdida de corriente.",
    },
  },
  {
    unit: 4,
    title: "El filtro de reembolsos",
    time: "20:04",
    entryChannel: "ventanilla",
    opening:
      "Mar trae el resultado del filtro: 90 % de aciertos. La terminal guarda el desglose que verá el siguiente turno.",
    handoff:
      "El próximo turno recibe tu bitácora con las pruebas y las decisiones de los cuatro expedientes.",
    evidenceId: "U4-08",
    terminal: {
      header: "VALIDACIÓN DEL FILTRO DE REEMBOLSOS",
      subheader: "MUESTRA · COMPROBANTES VÁLIDOS",
      charges: [
        "IMPRESOS · 2 RECHAZOS DE 100",
        "MANUSCRITOS · 8 RECHAZOS DE 20",
      ],
      thirdPartyAlert:
        "El promedio agrupa dos tipos de recibos con resultados distintos.",
    },
  },
];

export const campaign = briefs.map((brief): Dossier => {
  const unitQuestions = questions.filter(
    (question) => question.unit === brief.unit,
  );
  const anchor = unitQuestions.find(
    (question) => question.id === brief.evidenceId,
  );
  if (!anchor?.evidence)
    throw new Error(`Falta la pista de ${brief.evidenceId}`);
  return {
    ...brief,
    questions: [
      anchor,
      ...unitQuestions.filter((question) => question !== anchor),
    ],
  };
});

export const demoDossier: Dossier = {
  ...campaign[1],
  questions: [campaign[1].questions[0]],
};
