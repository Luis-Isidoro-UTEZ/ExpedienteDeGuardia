import { captureQuestion } from "../content/questions/u2";
import type { TerminalScreenContent } from "../three/scenes/inspectionRoom";

export const demoQuestion = captureQuestion;

export interface SpeakerProfile {
  name: string;
  role: string;
}

export interface DemoMetadata {
  turno: string;
  speaker: SpeakerProfile;
  terminalScreen: TerminalScreenContent;
  closingReplies: Record<string, string>;
}

export const demoMeta: DemoMetadata = {
  turno: "19:20 · Turno vespertino · Caja 02",
  speaker: {
    name: "Mar",
    role: "Supervisora de tienda",
  },
  terminalScreen: {
    header: "CAJA 02 · CORTE DE GUARDIA · FOLIO #4821",
    subheader: "TURNO VESPERTINO · REVISIÓN DE OPERACIÓN",
    charges: [
      "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
      "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
    ],
    thirdPartyAlert:
      "AVISO ENTRADA: Sofía M. · Tel. 777-019-4821 · Pedido #4815 (sin relación)",
  },
  closingReplies: {
    original:
      "«Caja ya alcanzó el relevo sin fila, pero el teléfono de esa clienta quedó anotado en la bitácora del turno. Tendré que levantar el reporte de exposición.» — Mar",
    copia:
      "«Con el folio y los dos cargos bastó para cerrar Caja 02 a tiempo. El relevo salió sin retrasos y el teléfono ajeno quedó fuera de la bitácora.» — Mar",
  },
};
