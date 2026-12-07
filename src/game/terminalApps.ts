/**
 * Aplicaciones que muestra la terminal de soporte. Cada expediente abre una
 * ventana distinta (chat del equipo, punto de venta, visor de bitácora o
 * panel del filtro). La escena 3D las dibuja en un lienzo y el modo texto
 * las presenta en HTML con la misma información.
 */

export interface ChatReaction {
  emoji: string;
  count: number;
}

export interface ChatMessage {
  author: string;
  color: string;
  time: string;
  text: string;
  /** Separador de día o turno que aparece antes del mensaje. */
  day?: string;
  reactions?: ChatReaction[];
  /** Mensaje que la evidencia pide notar. */
  highlight?: boolean;
}

export interface ChatApp {
  kind: "chat";
  workspace: string;
  channel: string;
  channels: string[];
  members: number;
  /** Aviso fijado en la parte superior del canal. */
  banner: string;
  messages: ChatMessage[];
}

export interface PosRow {
  time: string;
  concept: string;
  card: string;
  amount: string;
  status: string;
  flag?: boolean;
}

export interface PosApp {
  kind: "pos";
  store: string;
  register: string;
  folio: string;
  rows: PosRow[];
  summary: { label: string; value: string; flag?: boolean }[];
  notification: { app: string; title: string; body: string };
}

export interface LogLine {
  time: string;
  text: string;
  level: "info" | "warn" | "error";
  highlight?: boolean;
}

export interface LogPane {
  title: string;
  file: string;
  lines: LogLine[];
}

export interface LogApp {
  kind: "log";
  panes: [LogPane, LogPane];
  /** Etiqueta que une las dos líneas destacadas. */
  link: string;
  status: string;
}

export interface DashboardApp {
  kind: "dashboard";
  title: string;
  kpi: { value: string; label: string; caption: string };
  rows: { label: string; rejected: number; total: number }[];
  note: string;
}

export type TerminalApp = ChatApp | PosApp | LogApp | DashboardApp;
