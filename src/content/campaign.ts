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
      "Mar llama desde el piso de ventas. Tiene el reporte abierto y el historial del chat en otra ventana. Antes de adjuntarlo, quiere saber quién podrá leerlo.",
    handoff:
      "Mar se encarga de dar seguimiento al reporte con Recursos Humanos. Desde la caja 02 llega otro aviso: una misma compra aparece dos veces.",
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
      window: "Chat del equipo · #caja-turnos",
      app: {
        kind: "chat",
        workspace: "Equipo Jacaranda",
        channel: "caja-turnos",
        channels: ["avisos", "caja-turnos", "almacen", "cambios-de-turno"],
        members: 14,
        banner: "Extracto para Recursos Humanos · acceso restringido",
        messages: [
          {
            day: "Turno 1 · lunes",
            author: "Beto · Caja 03",
            color: "#38bdf8",
            time: "08:42",
            text: "Ya llegó la Tortuga 🐢 abran otra caja jaja",
            reactions: [
              { emoji: "😂", count: 4 },
              { emoji: "🐢", count: 2 },
            ],
          },
          {
            author: "Dani · Almacén",
            color: "#a3e635",
            time: "08:43",
            text: "jajaja la fila llega hasta refrigerados",
            reactions: [{ emoji: "💀", count: 3 }],
          },
          {
            author: "Lupita · Caja 02",
            color: "#f472b6",
            time: "08:51",
            text: "Les pedí que ya no me digan así. Por favor, ya no.",
            highlight: true,
          },
          {
            day: "Turno 2 · miércoles",
            author: "Rafa · Caja 01",
            color: "#fb923c",
            time: "14:05",
            text: "¿Quién cubre a la Tortuga en la comida? Así cerramos mañana 🐢",
            reactions: [{ emoji: "😂", count: 5 }],
          },
          {
            day: "Turno 3 · hoy",
            author: "Beto · Caja 03",
            color: "#38bdf8",
            time: "18:51",
            text: "La Tortuga otra vez en la 02 🐢🐢🐢 reenvíenlo",
            reactions: [
              { emoji: "😂", count: 6 },
              { emoji: "🔁", count: 2 },
            ],
          },
        ],
      },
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
      header: "CAJA 02 · CORTE DE CAJA · FOLIO #4821",
      subheader: "CAPTURA DE LA TERMINAL",
      charges: [
        "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
        "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
      ],
      thirdPartyAlert:
        "AVISO: Sofía M. · Tel. 777-019-4821 · Pedido #4815 (sin relación)",
      window: "PuntoVenta · Caja 02 · Corte del turno",
      app: {
        kind: "pos",
        store: "Mini Súper La Jacaranda",
        register: "Caja 02 · Turno vespertino",
        folio: "Folio #4821",
        rows: [
          {
            time: "19:13",
            concept: "Venta · 14 artículos",
            card: "—",
            amount: "$840.00",
            status: "Registrada",
          },
          {
            time: "19:14",
            concept: "Cargo con tarjeta",
            card: "**** 3910",
            amount: "$840.00",
            status: "Aprobado",
          },
          {
            time: "19:14",
            concept: "Cargo con tarjeta",
            card: "**** 3910",
            amount: "$840.00",
            status: "Aprobado · repetido",
            flag: true,
          },
        ],
        summary: [
          { label: "Total de la venta", value: "$840.00" },
          { label: "Total cobrado", value: "$1,680.00", flag: true },
        ],
        notification: {
          app: "Pedidos a domicilio",
          title: "Sofía M. · Tel. 777-019-4821",
          body: "Pedido #4815: ¿ya salió mi pedido? (sin relación con esta venta)",
        },
      },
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
      window: "Visor de bitácoras · Caja 02",
      app: {
        kind: "log",
        panes: [
          {
            title: "Copia de respaldo",
            file: "respaldo_caja02.log",
            lines: [
              {
                time: "18:12:04",
                level: "info",
                text: "Sesión iniciada · ines.s",
              },
              { time: "18:16:40", level: "info", text: "Venta · folio #4819" },
              {
                time: "18:20:11",
                level: "info",
                text: "Venta · folio #4821",
                highlight: true,
              },
              {
                time: "18:20:13",
                level: "error",
                text: "Corte de energía · la copia se detiene",
              },
            ],
          },
          {
            title: "Reloj local de la caja",
            file: "caja02_local.log",
            lines: [
              {
                time: "19:12:04",
                level: "info",
                text: "Sesión iniciada · ines.s",
              },
              { time: "19:16:40", level: "info", text: "Venta · folio #4819" },
              {
                time: "19:20:11",
                level: "warn",
                text: "Venta · folio #4821",
                highlight: true,
              },
              {
                time: "19:20:13",
                level: "error",
                text: "Pérdida de corriente · reinicio",
              },
            ],
          },
        ],
        link: "Mismo folio · +60 min",
        status:
          "Desfase observado: 60 min entre la copia y el reloj de la caja. Se registró una pérdida de corriente.",
      },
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
      window: "Panel del filtro de reembolsos",
      app: {
        kind: "dashboard",
        title: "Filtro de reembolsos · Validación",
        kpi: {
          value: "90 %",
          label: "Aciertos globales",
          caption: "Lo que verá el siguiente turno",
        },
        rows: [
          { label: "Comprobantes impresos válidos", rejected: 2, total: 100 },
          { label: "Comprobantes manuscritos válidos", rejected: 8, total: 20 },
        ],
        note: "El promedio agrupa dos tipos de recibos con resultados distintos.",
      },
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
