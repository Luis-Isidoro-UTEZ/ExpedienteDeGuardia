import type { Speaker } from "./campaign";

/**
 * Primeras palabras de quien llama o se acerca. Al cambiar de interlocutor,
 * esa persona habla antes que el protagonista: así la conversación empieza
 * como en la vida real. Se elige una variante fija por pregunta.
 */
export const greetings: Record<
  Speaker["id"],
  Record<"ventanilla" | "intercom", string[]>
> = {
  Mar: {
    intercom: [
      "Soporte, aquí Mar desde el piso de ventas. ¿Me escuchas? Necesito que veamos algo antes de que acabe el turno.",
      "¿Sigues en el escritorio? Tengo un caso que no quiero resolver por mi cuenta.",
    ],
    ventanilla: [
      "Perdona que te interrumpa. Esto no puede esperar al siguiente turno.",
      "¿Tienes un minuto? Traigo algo que necesito que revises conmigo.",
      "Hola. Se nos complicó la noche y necesito tu ayuda.",
    ],
  },
  Inés: {
    intercom: [
      "Soy Inés, desde el cuarto de TI. Encontré algo en los registros y quiero tu opinión antes de tocar nada.",
    ],
    ventanilla: [
      "¿Puedo pasar? Encontré algo en los registros y quiero tu opinión antes de tocar nada.",
      "Traigo la tableta. Mejor lo revisamos antes de que alguien más pregunte.",
    ],
  },
  Clienta: {
    intercom: [
      "¿Bueno? ¿Es soporte de la tienda? En caja me dijeron que llamara a este número.",
      "Buenas noches. Llamo por un cobro de esta tarde y en caja nadie me supo explicar.",
    ],
    ventanilla: ["Disculpe, ¿aquí es soporte? En caja me mandaron con usted."],
  },
  Vecina: {
    intercom: [
      "Buenas noches, soy vecina de la tienda. ¿Con quién hablo de soporte?",
      "Disculpe la hora. Vivo enfrente y tengo una duda sobre algo que vi.",
    ],
    ventanilla: ["Buenas noches, soy vecina. ¿Me atiende un momento?"],
  },
};

export function greetingFor(
  speaker: Speaker,
  channel: "ventanilla" | "intercom",
  questionId: string,
): string {
  const options = greetings[speaker.id][channel];
  let hash = 0;
  for (const char of questionId) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return options[hash % options.length];
}
