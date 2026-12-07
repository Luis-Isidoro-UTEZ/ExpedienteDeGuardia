import { useEffect, useRef, useState } from "preact/hooks";
import { backdrops, cast } from "../../vn/cast";
import type { BackgroundId, CastOnStage, Expression } from "../../vn/types";

interface Layer<T> {
  key: number;
  value: T;
}

/** Conserva la capa anterior unos instantes para fundir entre valores. */
function useCrossfade<T>(value: T, same: (a: T, b: T) => boolean) {
  const [layers, setLayers] = useState<Layer<T>[]>([{ key: 0, value }]);
  const counter = useRef(0);
  useEffect(() => {
    setLayers((prev) => {
      const top = prev.at(-1);
      if (top && same(top.value, value)) return prev;
      counter.current += 1;
      return [...prev.slice(-1), { key: counter.current, value }];
    });
  }, [value, same]);
  useEffect(() => {
    if (layers.length < 2) return;
    const timer = window.setTimeout(() => setLayers((l) => l.slice(-1)), 700);
    return () => window.clearTimeout(timer);
  }, [layers]);
  return layers;
}

const sameBg = (a: BackgroundId, b: BackgroundId) => a === b;
const sameCast = (a: CastOnStage | null, b: CastOnStage | null) =>
  a?.who === b?.who && a?.expr === b?.expr && a?.call === b?.call;

interface StageProps {
  bg: BackgroundId;
  actor: CastOnStage | null;
  speaking: boolean;
  /** Identificador de la línea actual: cada línea propia produce un gesto. */
  lineKey: string;
  /** El protagonista habla: el personaje escucha. */
  listening: boolean;
  dimmed?: boolean;
  onEmote?: () => void;
}

const EMOTE: Record<Expression, string> = {
  neutral: "",
  relieved: "♪",
  worried: "!?",
};

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** Gestos breves que no reinician el sprite: salto, sacudida y asentir. */
const GESTURES: Record<"hop" | "shake" | "nod", Keyframe[]> = {
  hop: [
    { transform: "translateY(0)" },
    { transform: "translateY(-3.5%)", offset: 0.35 },
    { transform: "translateY(0)", offset: 0.7 },
    { transform: "translateY(-1%)", offset: 0.85 },
    { transform: "translateY(0)" },
  ],
  shake: [
    { transform: "translateX(0)" },
    { transform: "translateX(-1.4%) rotate(-0.6deg)", offset: 0.2 },
    { transform: "translateX(1.2%) rotate(0.5deg)", offset: 0.4 },
    { transform: "translateX(-0.8%)", offset: 0.6 },
    { transform: "translateX(0.4%)", offset: 0.8 },
    { transform: "translateX(0)" },
  ],
  nod: [
    { transform: "translateY(0)" },
    { transform: "translateY(0.8%)", offset: 0.4 },
    { transform: "translateY(0)" },
  ],
};

export default function Stage({
  bg,
  actor,
  speaking,
  lineKey,
  listening,
  dimmed,
  onEmote,
}: StageProps) {
  const bgLayers = useCrossfade(bg, sameBg);
  const castLayers = useCrossfade(actor, sameCast);
  const call = actor?.call ? cast[actor.who] : null;
  const actorRef = useRef<HTMLDivElement>(null);
  const callRef = useRef<HTMLDivElement>(null);
  const previous = useRef<CastOnStage | null>(actor);
  const [emote, setEmote] = useState<{ key: number; text: string } | null>(
    null,
  );
  const emoteRef = useRef(onEmote);
  emoteRef.current = onEmote;

  const gesture = (name: keyof typeof GESTURES, duration: number) => {
    if (prefersReducedMotion()) return;
    const el = previous.current?.call ? callRef.current : actorRef.current;
    el?.animate(GESTURES[name], { duration, easing: "ease-out" });
  };

  // Cambio de expresión del mismo personaje: reacción visible y audible.
  useEffect(() => {
    const before = previous.current;
    previous.current = actor;
    if (!actor || !before || before.who !== actor.who) return;
    if (before.expr === actor.expr || actor.expr === "neutral") return;
    gesture(actor.expr === "relieved" ? "hop" : "shake", 560);
    setEmote({ key: Date.now(), text: EMOTE[actor.expr] });
    emoteRef.current?.();
  }, [actor]);

  // Un gesto pequeño al empezar cada línea propia.
  useEffect(() => {
    if (speaking) gesture("nod", 380);
  }, [lineKey]);

  useEffect(() => {
    if (!emote) return;
    const timer = window.setTimeout(() => setEmote(null), 1500);
    return () => window.clearTimeout(timer);
  }, [emote]);

  return (
    <div class={`vn-stage ${dimmed ? "is-dimmed" : ""}`} aria-hidden="true">
      {bgLayers.map((layer, i) => (
        <img
          key={layer.key}
          class={`vn-bg ${i === bgLayers.length - 1 ? "is-in" : "is-out"}`}
          src={backdrops[layer.value].src}
          alt=""
          draggable={false}
        />
      ))}
      <div class="vn-vignette" />

      <div ref={actorRef} class={`vn-actor ${listening ? "is-listening" : ""}`}>
        {castLayers.map((layer, i) => {
          const member =
            layer.value && !layer.value.call ? cast[layer.value.who] : null;
          const src = member?.sprites?.[layer.value?.expr ?? "neutral"];
          if (!member || !src) return null;
          const isTop = i === castLayers.length - 1;
          const prev = castLayers[i - 1]?.value;
          const entering = isTop && prev?.who !== layer.value?.who;
          return (
            <img
              key={layer.key}
              class={`vn-sprite ${isTop ? "is-in" : "is-out"} ${
                entering ? "is-entering" : ""
              } ${speaking && isTop ? "is-speaking" : ""} sprite-${member.id}`}
              src={src}
              alt=""
              draggable={false}
            />
          );
        })}
      </div>

      {emote && (
        <span
          key={emote.key}
          class={`vn-emote ${call ? "is-call" : ""} ${
            actor?.expr === "worried" ? "is-worried" : "is-relieved"
          }`}
        >
          {emote.text}
        </span>
      )}

      {call && (
        <div
          ref={callRef}
          class={`vn-call ${speaking ? "is-speaking" : ""} ${
            listening ? "is-listening" : ""
          }`}
        >
          <img class="vn-call-portrait" src={call.portrait} alt="" />
          <div class="vn-call-meta">
            <span class="vn-call-kicker">Intercomunicador · {call.role}</span>
            <strong style={{ color: call.color }}>{call.name}</strong>
            <span class="vn-call-wave">
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <i key={n} style={{ animationDelay: `${n * 90}ms` }} />
              ))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
