import type { BackgroundId, VnState } from "./types";

/**
 * Guardado local en el navegador. Nada sale del dispositivo: las ranuras y el
 * registro de lectura viven en `localStorage` y el jugador puede borrarlos
 * desde la pantalla de Cargar. La demostración no guarda partidas.
 */

export const SAVE_KEY = "atencion_vn_saves_v1";
export const PERSIST_KEY = "atencion_vn_persistent_v1";
export const SAVE_VERSION = 1;

export type SlotId = "auto" | "rapida" | `${1 | 2 | 3 | 4 | 5 | 6}`;
export const MANUAL_SLOTS: SlotId[] = ["1", "2", "3", "4", "5", "6"];

export interface SaveData {
  version: number;
  savedAt: string;
  chapterTitle: string;
  place: string;
  excerpt: string;
  bg: BackgroundId;
  progress: string;
  state: VnState;
}

export type SaveTable = Partial<Record<SlotId, SaveData>>;

export interface Persistent {
  seen: string[];
  endings: string[];
  /** Objetos curiosos de la sala 3D ya descubiertos. */
  curios: string[];
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadSaves(): SaveTable {
  const table = read<SaveTable>(SAVE_KEY, {});
  const valid: SaveTable = {};
  for (const [slot, data] of Object.entries(table) as [SlotId, SaveData][]) {
    if (data?.version === SAVE_VERSION && data.state) valid[slot] = data;
  }
  return valid;
}

export function writeSave(slot: SlotId, data: SaveData): boolean {
  return write(SAVE_KEY, { ...loadSaves(), [slot]: data });
}

export function deleteSave(slot: SlotId): void {
  const table = loadSaves();
  delete table[slot];
  write(SAVE_KEY, table);
}

export function latestSave(): { slot: SlotId; data: SaveData } | null {
  const entries = Object.entries(loadSaves()) as [SlotId, SaveData][];
  if (!entries.length) return null;
  entries.sort((a, b) => b[1].savedAt.localeCompare(a[1].savedAt));
  return { slot: entries[0][0], data: entries[0][1] };
}

export function loadPersistent(): Persistent {
  const data = read<Partial<Persistent>>(PERSIST_KEY, {});
  return {
    seen: Array.isArray(data.seen) ? data.seen : [],
    endings: Array.isArray(data.endings) ? data.endings : [],
    curios: Array.isArray(data.curios) ? data.curios : [],
  };
}

export function savePersistent(data: Persistent): void {
  write(PERSIST_KEY, data);
}

export function slotLabel(slot: SlotId): string {
  if (slot === "auto") return "Automática";
  if (slot === "rapida") return "Rápida";
  return `Ranura ${slot}`;
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
