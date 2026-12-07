import { useEffect, useRef, useState } from "preact/hooks";
import { charDelayMs } from "../../game/preferences";
import { colorOf, nameOf } from "../../vn/cast";
import type { Who } from "../../vn/types";

/**
 * Revelado por número de caracteres visibles. El texto completo se compone
 * desde el inicio (la parte pendiente queda transparente), así que las
 * palabras no saltan de renglón mientras aparecen.
 */
export function useReveal(
  key: string,
  text: string,
  textSpeed: number,
  instant: boolean,
  onBlip?: () => void,
) {
  const [shown, setShown] = useState(text.length);
  const blipRef = useRef(onBlip);
  blipRef.current = onBlip;

  useEffect(() => {
    const delay = charDelayMs(textSpeed);
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (instant || delay === 0 || reduced) {
      setShown(text.length);
      return;
    }
    setShown(0);
    let count = 0;
    const timer = window.setInterval(() => {
      count = Math.min(text.length, count + 1);
      setShown(count);
      if (count % 6 === 0 && count < text.length) blipRef.current?.();
      if (count >= text.length) window.clearInterval(timer);
    }, delay);
    return () => window.clearInterval(timer);
    // `key` distingue dos líneas con el mismo texto.
  }, [key, text, textSpeed, instant]);

  return {
    shown,
    done: shown >= text.length,
    complete: () => setShown(text.length),
  };
}

export interface QuickAction {
  id: string;
  label: string;
  hint?: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

interface TextBoxProps {
  who: Who;
  text: string;
  shown: number;
  done: boolean;
  actions: QuickAction[];
}

export default function TextBox({
  who,
  text,
  shown,
  done,
  actions,
}: TextBoxProps) {
  const name = nameOf(who);
  const narration = who === "narrador";
  return (
    <div
      class={`vn-textbox ${narration ? "is-narration" : ""} ${
        who === "tu" ? "is-player" : ""
      }`}
      style={{ "--speaker": colorOf(who) }}
    >
      {name && (
        <div class="vn-namebox">
          <span>{name}</span>
        </div>
      )}
      <p class="vn-line" aria-live="polite">
        <span class="sr-only">
          {name ? `${name}: ` : ""}
          {text}
        </span>
        <span aria-hidden="true">
          {text.slice(0, shown)}
          <span class="vn-line-rest">{text.slice(shown)}</span>
          {done && <span class="vn-next">▼</span>}
        </span>
      </p>
      <nav class="vn-quickmenu" aria-label="Menú rápido">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            class={action.active ? "is-active" : ""}
            aria-pressed={
              action.active === undefined ? undefined : action.active
            }
            disabled={action.disabled}
            aria-label={action.label}
            title={
              action.hint ? `${action.label} · ${action.hint}` : action.label
            }
            onClick={action.onClick}
          >
            {action.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
