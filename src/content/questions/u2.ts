import type { Question } from "../../game/types";
import { privateDataLaw } from "../sources";
export const captureQuestion = {
  id: "U2-05",
  unit: 2,
  title: "La captura completa",
  topics: ["Privacidad", "Protección de datos personales", "Control de acceso"],
  facts:
    "Una tienda mexicana investiga un cobro duplicado. La encargada de guardia tiene autorización para conservar el comprobante en el expediente mientras se aclara el incidente. El equipo de caja solo necesita el folio y los dos cargos para cotejar la operación.",
  testimony:
    "«Caja cambia de turno en diez minutos. ¿Me pasas la captura para que puedan revisar los cargos?» — Mar, supervisora",
  evidence: {
    id: "captura-terminal",
    label: "Captura de la terminal",
    finding:
      "Al pie de la captura aparece una notificación con el nombre y el teléfono de otra clienta. No intervino en la compra.",
  },
  prompt:
    "¿Qué versión de la captura pondrás a disposición del equipo de caja?",
  choices: [
    {
      id: "original",
      action:
        "Dar acceso al original en el canal de caja durante el cambio de turno.",
      defensible: false,
      consequence:
        "Caja confirma el cobro duplicado. Durante el relevo, una cajera copia en su bitácora el teléfono de la otra clienta.",
      rationale:
        "El acceso temporal también expone datos. Personal que solo necesita el folio puede leer y copiar el teléfono. Restringir la copia y sus destinatarios ayuda a cumplir los deberes de seguridad y confidencialidad de los artículos 18 y 20.",
    },
    {
      id: "copia",
      action:
        "Resguardar el original y entregar a caja una copia con solo el folio y los cargos.",
      defensible: true,
      consequence:
        "Caja coteja ambos cargos. El original queda disponible para el personal autorizado que investiga el incidente y el teléfono queda fuera de la bitácora del turno.",
      rationale:
        "La copia permite el cotejo con los datos necesarios. Limitar el acceso al original y retirar los datos ajenos de la copia son controles adecuados al riesgo en este caso. Los artículos 18 y 20 sustentan los deberes de seguridad y confidencialidad.",
    },
  ],
  sources: [privateDataLaw],
  review: { status: "pending" },
} satisfies Question;
