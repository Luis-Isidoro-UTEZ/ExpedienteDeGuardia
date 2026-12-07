import { useEffect, useRef, useState } from "preact/hooks";
import { backdrops, cast } from "../../vn/cast";
import type { BackgroundId, CastOnStage } from "../../vn/types";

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
  dimmed?: boolean;
}

export default function Stage({ bg, actor, speaking, dimmed }: StageProps) {
  const bgLayers = useCrossfade(bg, sameBg);
  const castLayers = useCrossfade(actor, sameCast);
  const call = actor?.call ? cast[actor.who] : null;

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

      {call && (
        <div class={`vn-call ${speaking ? "is-speaking" : ""}`}>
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
