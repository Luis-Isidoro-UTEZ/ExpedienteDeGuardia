import type { Speaker } from "../content/campaign";
import type { BackgroundId, CastId, Expression, Who } from "./types";

export interface CastMember {
  id: CastId;
  name: string;
  role: string;
  /** Color del nombre en la caja de texto. */
  color: string;
  portrait: string;
  sprites?: Record<Expression, string>;
}

export const cast: Record<CastId, CastMember> = {
  mar: {
    id: "mar",
    name: "Mar",
    role: "Supervisora de tienda",
    color: "#fb923c",
    portrait: "/art/mar.webp",
    sprites: {
      neutral: "/art/mar-neutral.webp",
      worried: "/art/mar-worried.webp",
      relieved: "/art/mar-relieved.webp",
    },
  },
  ines: {
    id: "ines",
    name: "Inés",
    role: "Desarrolladora de sistemas",
    color: "#22d3ee",
    portrait: "/art/ines.webp",
    sprites: {
      neutral: "/art/ines-neutral.webp",
      worried: "/art/ines-focused.webp",
      relieved: "/art/ines-neutral.webp",
    },
  },
  clienta: {
    id: "clienta",
    name: "Rocío",
    role: "Línea externa · Clienta del folio 4821",
    color: "#f472b6",
    portrait: "/art/llamada.webp",
  },
  vecina: {
    id: "vecina",
    name: "Doña Chela",
    role: "Línea externa · Mercado municipal",
    color: "#a3e635",
    portrait: "/art/llamada.webp",
  },
  sofia: {
    id: "sofia",
    name: "Sofía",
    role: "Línea externa · Pedidos a domicilio",
    color: "#c084fc",
    portrait: "/art/llamada.webp",
  },
};

export const castBySpeaker: Record<Speaker["id"], CastId> = {
  Mar: "mar",
  Inés: "ines",
  Clienta: "clienta",
  Vecina: "vecina",
  Sofía: "sofia",
};

export function nameOf(who: Who): string {
  if (who === "narrador") return "";
  if (who === "tu") return "Tú";
  return cast[who].name;
}

export function colorOf(who: Who): string {
  if (who === "tu") return "#fcd34d";
  if (who === "narrador") return "#cbd5e1";
  return cast[who].color;
}

export interface Backdrop {
  src: string;
  alt: string;
  place: string;
}

export const backdrops: Record<BackgroundId, Backdrop> = {
  sala: {
    src: "/art/guardia.webp",
    alt: "Escritorio de soporte técnico con lámpara encendida, terminal y bitácora abierta.",
    place: "Sala de soporte",
  },
  ventanilla: {
    src: "/art/bg-ventanilla.webp",
    alt: "Vista desde la ventanilla de guardia hacia los pasillos iluminados de la tienda.",
    place: "Ventanilla de guardia",
  },
  puerta: {
    src: "/art/bg-puerta.webp",
    alt: "Puerta entreabierta del cuarto de soporte hacia el pasillo técnico con rack iluminado.",
    place: "Puerta del cuarto de TI",
  },
  intercom: {
    src: "/art/bg-intercom.webp",
    alt: "Intercomunicador sobre el escritorio junto a la ventana al anochecer.",
    place: "Intercomunicador",
  },
  exterior: {
    src: "/art/bg-exterior.webp",
    alt: "Fachada del Mini Súper La Jacaranda al atardecer, con el letrero encendido y una jacaranda en flor junto a la banqueta.",
    place: "Mini Súper La Jacaranda",
  },
  caja: {
    src: "/art/bg-caja.webp",
    alt: "Mostrador de Caja 02 con terminal de pago, monitor del punto de venta y exhibidor de dulces.",
    place: "Caja 02",
  },
  personal: {
    src: "/art/bg-personal.webp",
    alt: "Cuarto de personal con casilleros, mesa con tazas de café y pizarrón de turnos.",
    place: "Cuarto de personal",
  },
};

export const allArt = [
  ...Object.values(backdrops).map((b) => b.src),
  ...Object.values(cast).flatMap((c) => [
    c.portrait,
    ...Object.values(c.sprites ?? {}),
  ]),
];
