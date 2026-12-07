/**
 * Objetos curiosos de la sala de soporte. No cambian la historia: dan
 * consejos útiles, guiños y alguna broma del turno. Cada clic muestra la
 * siguiente nota del objeto.
 */

export interface Curiosity {
  id: string;
  noun: string;
  notes: string[];
}

export const curiosities: Curiosity[] = [
  {
    id: "taza",
    noun: "Taza de café",
    notes: [
      "Café de las cuatro. Ya está frío, pero sigue siendo café.",
      "La taza dice «Mejor guardia del mes». Nadie recuerda quién te la regaló.",
      "Consejo: antes de compartir una captura, revisa qué más aparece en la pantalla. Igual que revisar si la taza está vacía antes de darle un trago.",
    ],
  },
  {
    id: "impresora",
    noun: "Impresora de tickets",
    notes: [
      "Imprimió una hoja que solo dice «PRUEBA». Lleva así desde el lunes.",
      "Consejo: un papel impreso con datos personales también hay que resguardarlo. No lo dejes en la bandeja.",
      "Tiene una nota pegada: «Si hace ruido raro, háblale bonito.» — Inés",
    ],
  },
  {
    id: "lampara",
    noun: "Lámpara de escritorio",
    notes: [
      "Parpadea cada vez que alguien abre el refrigerador de lácteos. Nadie sabe por qué.",
      "Consejo: si la sala 3D va lenta, usa «Ver la evidencia como texto». La información es la misma.",
    ],
  },
  {
    id: "reloj",
    noun: "Reloj de pared",
    notes: [
      "Este reloj va bien. El de la Caja 02 es otra historia.",
      "Consejo: cuando dos registros no cuadran, compara las horas. Un reloj atrasado puede inventar un «hueco».",
    ],
  },
  {
    id: "tablero",
    noun: "Tablero de avisos",
    notes: [
      "Aviso: «Se busca dueño de un tóper azul. Lleva tres semanas en el refri.»",
      "Aviso: «La jacaranda florece en marzo. Favor de no estacionarse debajo: las flores manchan.»",
      "El procedimiento del turno: contrasta el registro, resguarda los datos ajenos y documenta tu dictamen.",
    ],
  },
  {
    id: "poster",
    noun: "Póster de privacidad",
    notes: [
      "«Comparte solo lo necesario, solo con quien lo necesita.»",
      "Alguien escribió a lápiz: «Las contraseñas no van en notas adhesivas». Justo debajo hay una nota adhesiva con una contraseña.",
    ],
  },
  {
    id: "rack",
    noun: "Rack de servidores",
    notes: [
      "Una etiqueta dice «NO DESCONECTAR». Debajo, más pequeño: «en serio».",
      "Consejo: el control de acceso protege la información y además deja registro de quién entró. Úsalo a tu favor.",
      "El rack zumba en si bemol. Inés dice que es en la.",
    ],
  },
  {
    id: "teclado",
    noun: "Teclado",
    notes: [
      "A la tecla Ñ alguien le pintó la tilde con corrector.",
      "Atajos: mantén Ctrl para saltar lo ya leído, F5 guarda y F9 carga la partida rápida.",
    ],
  },
];
