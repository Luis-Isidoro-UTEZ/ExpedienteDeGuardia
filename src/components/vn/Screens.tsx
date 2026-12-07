import { useEffect, useRef, useState } from "preact/hooks";
import type { Dossier } from "../../content/campaign";
import {
  countSupported,
  dossierEntries,
  type Entry,
} from "../../game/campaign";
import type { SoundEffect } from "../../game/sound";
import type { Choice, Question } from "../../game/types";
import type { Ending } from "../../vn/endings";
import { rankOf, type Score, type ScoreStep } from "../../vn/score";

function fichaUrl(question: Question) {
  return `/preguntas/u${question.unit}/${question.id.toLowerCase()}/`;
}

/**
 * Evita que la misma pulsación que hizo aparecer una pantalla la active:
 * Espacio activa los botones al soltarse y el foco llega antes.
 */
/** Cuenta de 0 al valor final en ~0.9 s; sin animación si se pide movimiento reducido. */
function useCountUp(target: number, delayMs = 250) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now() + delayMs;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, delayMs]);
  return value;
}

function useArmed(delayMs = 350) {
  const since = useRef(0);
  useEffect(() => {
    since.current = performance.now();
  }, []);
  return () => performance.now() - since.current > delayMs;
}

/* ------------------------------------------------------------------ */

interface ChapterCardProps {
  index: number;
  total: number;
  unit: number;
  title: string;
  day: string;
  time: string;
  demo: boolean;
  onContinue: () => void;
}

export function ChapterCard(props: ChapterCardProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const armed = useArmed();
  useEffect(() => ref.current?.focus(), []);
  return (
    <section class="vn-chapter" aria-label={`Expediente ${props.index}`}>
      <p class="vn-chapter-kicker">
        {props.demo
          ? "Demostración"
          : `Expediente ${props.index} de ${props.total}`}{" "}
        <span aria-hidden="true">◆</span> Unidad {props.unit}
      </p>
      <h2 class="vn-chapter-title">{props.title}</h2>
      <span class="vn-chapter-rule" aria-hidden="true" />
      <p class="vn-chapter-time">
        {props.day} · {props.time} horas · La Jacaranda
      </p>
      <button
        ref={ref}
        type="button"
        class="vn-chapter-go"
        onClick={(event) => {
          event.stopPropagation();
          if (armed()) props.onContinue();
        }}
      >
        Abrir expediente
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */

interface ChoiceMenuProps {
  question: Question;
  hasClue: boolean;
  onChoose: (choiceId: string) => void;
  onHover: () => void;
}

export function ChoiceMenu({
  question,
  hasClue,
  onChoose,
  onHover,
}: ChoiceMenuProps) {
  const first = useRef<HTMLButtonElement>(null);
  const armed = useArmed();
  useEffect(() => first.current?.focus(), [question.id]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const n = Number(event.key);
      if (n >= 1 && n <= question.choices.length && armed()) {
        event.preventDefault();
        onChoose(question.choices[n - 1].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, onChoose, armed]);

  return (
    <section class="vn-choices" aria-labelledby={`prompt-${question.id}`}>
      <header class="vn-choices-head">
        <span class="vn-choices-kicker">
          ◆ Decisión · {question.id}
          {hasClue && question.evidence && (
            <span class="vn-clue-chip">Pista: {question.evidence.label}</span>
          )}
        </span>
        <h2 id={`prompt-${question.id}`}>{question.prompt}</h2>
      </header>
      <ol class="vn-choice-list">
        {question.choices.map((choice, i) => (
          <li key={choice.id}>
            <button
              ref={i === 0 ? first : undefined}
              type="button"
              class="vn-choice"
              onMouseEnter={onHover}
              onFocus={onHover}
              onClick={(event) => {
                event.stopPropagation();
                if (armed()) onChoose(choice.id);
              }}
            >
              <span class="vn-choice-key">{i + 1}</span>
              <span class="vn-choice-text">
                <span class="vn-choice-line">«{choice.line}»</span>
                <span class="vn-choice-action">{choice.action}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------------ */

interface ExplainCardProps {
  question: Question;
  choice: Choice;
  step?: ScoreStep;
  onContinue: () => void;
  onSound: (effect: SoundEffect) => void;
}

export function ExplainCard({
  question,
  choice,
  step,
  onContinue,
  onSound,
}: ExplainCardProps) {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const armed = useArmed();
  useEffect(() => ref.current?.focus(), [question.id]);
  const other = question.choices.find((c) => c.id !== choice.id);
  return (
    <section
      class={`vn-explain ${choice.defensible ? "is-ok" : "is-risk"}`}
      aria-labelledby={`explain-${question.id}`}
    >
      <div class="vn-result-flash" aria-hidden="true" />
      {step && (
        <ul class="vn-result-chips" aria-label="Resultado de la decisión">
          <li class={step.defensible ? "is-ok" : "is-risk"}>
            {step.defensible ? `+${step.points} pts` : "0 pts"}
          </li>
          {step.clueBonus > 0 && (
            <li class="is-clue">Pista usada +{step.clueBonus}</li>
          )}
          {step.streakBonus > 0 && (
            <li class="is-streak">
              Racha ×{step.streak} +{step.streakBonus}
            </li>
          )}
          <li class={step.trustDelta >= 0 ? "is-ok" : "is-risk"}>
            Confianza {step.trustDelta >= 0 ? "+" : ""}
            {step.trustDelta} %
          </li>
        </ul>
      )}
      <article class={`vn-paper ${choice.defensible ? "is-ok" : "is-risk"}`}>
        <span class="vn-stamp" aria-hidden="true">
          {choice.defensible ? "Defendible" : "Con riesgo"}
        </span>
        <p class="vn-paper-kicker">
          Nota de guardia · {question.id} · {question.topics.join(" · ")}
        </p>
        <h2 id={`explain-${question.id}`}>{question.title}</h2>
        <p class="sr-only">
          {choice.defensible
            ? "Tu decisión es defendible."
            : "Tu decisión tiene riesgos."}
        </p>
        <h3>Lo que pasó</h3>
        <p>{choice.consequence}</p>
        <h3>Por qué</h3>
        <p>{choice.rationale}</p>
        {other && (
          <details class="vn-paper-other">
            <summary>¿Y la otra alternativa?</summary>
            <p>
              <strong>{other.action}</strong> {other.consequence}
            </p>
          </details>
        )}
        <div class="vn-paper-sources">
          <button
            type="button"
            class="vn-link-btn"
            aria-expanded={sourcesOpen}
            onClick={() => {
              onSound("click");
              setSourcesOpen((v) => !v);
            }}
          >
            {sourcesOpen
              ? "Ocultar fuentes"
              : `Fuentes (${question.sources.length})`}
          </button>
          <a href={fichaUrl(question)} target="_blank" rel="noopener">
            Ficha completa ↗
          </a>
        </div>
        {sourcesOpen && (
          <ul class="vn-paper-source-list">
            {question.sources.map((source) => (
              <li key={source.url + source.locator}>
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title}
                </a>{" "}
                · {source.publisher} · {source.locator} · {source.jurisdiction}
              </li>
            ))}
          </ul>
        )}
      </article>
      <button
        ref={ref}
        type="button"
        class="vn-primary"
        onClick={() => armed() && onContinue()}
      >
        Continuar <span aria-hidden="true">▸</span>
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */

interface VerdictProps {
  dossier: Dossier;
  log: Entry[];
  score: Score;
  demo: boolean;
  onContinue: () => void;
  onSound: (effect: SoundEffect) => void;
}

export function VerdictScreen({
  dossier,
  log,
  score,
  demo,
  onContinue,
  onSound,
}: VerdictProps) {
  const entries = dossierEntries(dossier, log);
  const supported = countSupported(entries);
  const ids = new Set<string>(entries.map((e) => e.question.id));
  const dossierPoints = score.steps
    .filter((step) => ids.has(step.questionId))
    .reduce((sum, step) => sum + step.points, 0);
  const shown = useCountUp(dossierPoints);
  const rank = rankOf(supported, entries.length);
  useEffect(() => {
    const timer = window.setTimeout(() => onSound("verdictStamp"), 1250);
    return () => window.clearTimeout(timer);
  }, [onSound]);
  const decisive = entries.find((e) => e.evidenceId);
  const ref = useRef<HTMLButtonElement>(null);
  const armed = useArmed();
  useEffect(() => ref.current?.focus(), [dossier.unit]);
  return (
    <section class="vn-verdict">
      <article class="vn-paper is-wide">
        <p class="vn-paper-kicker">
          Dictamen del expediente · Unidad {dossier.unit}
        </p>
        <h2>{dossier.title}</h2>
        <div class="vn-verdict-score">
          <strong>
            {supported}
            <small>/{entries.length}</small>
          </strong>
          <span>decisiones defendibles</span>
          <span class="vn-verdict-points">
            <b>{shown}</b> pts
          </span>
          <span class={`vn-rank is-${rank.letter.toLowerCase()}`}>
            <b>{rank.letter}</b>
            {rank.title}
          </span>
        </div>
        {decisive && (
          <div class="vn-verdict-clue">
            <h3>Pista aplicada · {decisive.question.evidence?.label}</h3>
            <p>{decisive.choice.consequence}</p>
          </div>
        )}
        <ol class="vn-verdict-list">
          {entries.map((entry) => (
            <li
              key={entry.question.id}
              class={entry.choice.defensible ? "is-ok" : "is-risk"}
            >
              <span aria-hidden="true">
                {entry.choice.defensible ? "✓" : "✕"}
              </span>
              <span>
                <strong>{entry.question.id}</strong> {entry.question.title}
              </span>
              <span class="sr-only">
                {entry.choice.defensible ? "defendible" : "con riesgo"}
              </span>
            </li>
          ))}
        </ol>
      </article>
      <button
        ref={ref}
        type="button"
        class="vn-primary"
        onClick={() => armed() && onContinue()}
      >
        {demo ? "Ver cierre" : "Archivar y continuar"}{" "}
        <span aria-hidden="true">▸</span>
      </button>
    </section>
  );
}

/* ------------------------------------------------------------------ */

interface EndingProps {
  ending: Ending;
  dossiers: Dossier[];
  log: Entry[];
  score: Score;
  unlocked: number;
  totalEndings: number;
  demo: boolean;
  onRestart: () => void;
  onTitle: () => void;
}

export function EndingScreen(props: EndingProps) {
  const { ending, dossiers, log, demo, score } = props;
  const supported = countSupported(log);
  const rank = rankOf(supported, log.length);
  const shown = useCountUp(score.points, 600);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <section class="vn-ending">
      <p class="vn-chapter-kicker">{ending.kicker}</p>
      <h2 ref={ref} tabIndex={-1} class="vn-chapter-title">
        {ending.title}
      </h2>
      <span class="vn-chapter-rule" aria-hidden="true" />
      <p class="vn-ending-summary">{ending.summary}</p>
      <p class="vn-ending-score">
        <strong>{supported}</strong> de {log.length} decisiones defendibles
      </p>
      <dl class="vn-ending-stats">
        <div>
          <dt>Puntos</dt>
          <dd>{shown}</dd>
        </div>
        <div>
          <dt>Mejor racha</dt>
          <dd>×{score.bestStreak}</dd>
        </div>
        <div>
          <dt>Confianza</dt>
          <dd>{score.trust} %</dd>
        </div>
        <div class={`is-rank is-${rank.letter.toLowerCase()}`}>
          <dt>Rango</dt>
          <dd>
            {rank.letter} · {rank.title}
          </dd>
        </div>
      </dl>
      {!demo && (
        <ul class="vn-ending-list">
          {dossiers.map((dossier) => {
            const entries = dossierEntries(dossier, log);
            return (
              <li key={dossier.unit}>
                <span>{dossier.title}</span>
                <strong>
                  {countSupported(entries)}/{entries.length}
                </strong>
              </li>
            );
          })}
        </ul>
      )}
      {!demo && (
        <p class="vn-ending-unlock">
          Finales descubiertos: {props.unlocked} de {props.totalEndings}
        </p>
      )}
      <div class="vn-ending-actions">
        <button type="button" class="vn-primary" onClick={props.onRestart}>
          {demo ? "Repetir demostración" : "Nuevo turno"}
        </button>
        {demo && (
          <a class="vn-secondary" href="/jugar/">
            Jugar la campaña
          </a>
        )}
        <a class="vn-secondary" href="/preguntas/">
          Preguntas por unidad
        </a>
        <button type="button" class="vn-secondary" onClick={props.onTitle}>
          Pantalla de título
        </button>
      </div>
    </section>
  );
}
