import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { SoundEffect } from "../../game/sound";
import { backdrops, colorOf, nameOf } from "../../vn/cast";
import type { Ending } from "../../vn/endings";
import {
  formatDate,
  MANUAL_SLOTS,
  type SaveData,
  type SaveTable,
  type SlotId,
  slotLabel,
} from "../../vn/storage";
import type { BacklogLine } from "../../vn/types";

interface ShellProps {
  title: string;
  kicker?: string;
  onClose: () => void;
  children: ComponentChildren;
  wide?: boolean;
}

export function OverlayShell({
  title,
  kicker,
  onClose,
  children,
  wide,
}: ShellProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  return (
    <div class="vn-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div class={`vn-overlay-panel ${wide ? "is-wide" : ""}`}>
        <header class="vn-overlay-head">
          <div>
            {kicker && <p class="vn-overlay-kicker">{kicker}</p>}
            <h2>{title}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            class="vn-close"
            onClick={onClose}
          >
            Volver <kbd>Esc</kbd>
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface SaveLoadProps {
  mode: "save" | "load";
  saves: SaveTable;
  onSave?: (slot: SlotId) => void;
  onLoad: (data: SaveData) => void;
  onDelete: (slot: SlotId) => void;
  onClose: () => void;
  onSound: (effect: SoundEffect) => void;
}

export function SaveLoadScreen(props: SaveLoadProps) {
  const { mode, saves } = props;
  const [armed, setArmed] = useState<SlotId | null>(null);
  const slots: SlotId[] =
    mode === "save" ? MANUAL_SLOTS : ["auto", "rapida", ...MANUAL_SLOTS];
  return (
    <OverlayShell
      title={mode === "save" ? "Guardar partida" : "Cargar partida"}
      kicker="Bitácora del turno"
      onClose={props.onClose}
      wide
    >
      <p class="vn-overlay-note">
        {mode === "save"
          ? "Las partidas se guardan solo en este navegador. Elige una ranura."
          : "La ranura automática se actualiza al abrir cada expediente y antes de cada decisión."}
      </p>
      <ul class="vn-slots">
        {slots.map((slot) => {
          const data = saves[slot];
          const disabled = mode === "load" && !data;
          return (
            <li key={slot} class="vn-slot">
              <button
                type="button"
                class={`vn-slot-card ${data ? "" : "is-empty"}`}
                disabled={disabled}
                onMouseEnter={() => props.onSound("hover")}
                onClick={() => {
                  if (mode === "save") {
                    if (data && armed !== slot) {
                      props.onSound("click");
                      setArmed(slot);
                      return;
                    }
                    setArmed(null);
                    props.onSave?.(slot);
                  } else if (data) {
                    props.onLoad(data);
                  }
                }}
              >
                <span
                  class="vn-slot-thumb"
                  style={
                    data
                      ? { backgroundImage: `url(${backdrops[data.bg].src})` }
                      : undefined
                  }
                >
                  <span class="vn-slot-label">{slotLabel(slot)}</span>
                </span>
                <span class="vn-slot-body">
                  {data ? (
                    <>
                      <strong>{data.chapterTitle}</strong>
                      <span class="vn-slot-meta">
                        {data.progress} · {formatDate(data.savedAt)}
                      </span>
                      <span class="vn-slot-excerpt">{data.excerpt}</span>
                    </>
                  ) : (
                    <span class="vn-slot-meta">Vacía</span>
                  )}
                  {armed === slot && (
                    <span class="vn-slot-warn">
                      Clic otra vez para sobrescribir
                    </span>
                  )}
                </span>
              </button>
              {mode === "load" && data && (
                <button
                  type="button"
                  class="vn-slot-delete"
                  aria-label={`Borrar ${slotLabel(slot)}`}
                  onClick={() => props.onDelete(slot)}
                >
                  Borrar
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </OverlayShell>
  );
}

/* ------------------------------------------------------------------ */

export function BacklogScreen({
  lines,
  onClose,
}: {
  lines: BacklogLine[];
  onClose: () => void;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);
  return (
    <OverlayShell
      title="Historial"
      kicker="Lo que se ha dicho en el turno"
      onClose={onClose}
    >
      <ol class="vn-backlog" ref={listRef}>
        {lines.map((line) => (
          <li
            key={line.id}
            class={line.who === "narrador" ? "is-narration" : ""}
          >
            {nameOf(line.who) && (
              <span
                class="vn-backlog-name"
                style={{ color: colorOf(line.who) }}
              >
                {nameOf(line.who)}
              </span>
            )}
            <p>{line.text}</p>
          </li>
        ))}
      </ol>
    </OverlayShell>
  );
}

/* ------------------------------------------------------------------ */

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

export function GameMenu({
  items,
  onClose,
  footer,
}: {
  items: MenuItem[];
  onClose: () => void;
  footer?: ComponentChildren;
}) {
  return (
    <OverlayShell title="Menú" kicker="Turno en pausa" onClose={onClose}>
      <nav class="vn-game-menu" aria-label="Menú del juego">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            onClick={item.onClick}
          >
            {item.label}
          </button>
        ))}
      </nav>
      {footer}
    </OverlayShell>
  );
}

/* ------------------------------------------------------------------ */

export function EndingGallery({
  all,
  unlocked,
  onClose,
}: {
  all: Ending[];
  unlocked: string[];
  onClose: () => void;
}) {
  return (
    <OverlayShell title="Finales" kicker="Galería" onClose={onClose}>
      <ul class="vn-gallery">
        {all.map((ending) => {
          const open = unlocked.includes(ending.id);
          return (
            <li key={ending.id} class={open ? "is-open" : "is-locked"}>
              <span class="vn-gallery-kicker">{ending.kicker}</span>
              <strong>{open ? ending.title : "Final sin descubrir"}</strong>
              <p>
                {open
                  ? ending.summary
                  : "Termina una campaña con otro balance de decisiones para descubrirlo."}
              </p>
            </li>
          );
        })}
      </ul>
    </OverlayShell>
  );
}
