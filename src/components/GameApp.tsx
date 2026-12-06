import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "preact/hooks";
import { type Dossier, speakerFor } from "../content/campaign";
import {
  advanceTurn,
  countSupported,
  dossierEntries,
  initialTurn,
  type TurnAction,
} from "../game/campaign";
import { demoMeta } from "../game/demo";
import {
  createGameSound,
  type GameSoundController,
  type SoundEffect,
} from "../game/sound";
import DecisionPanel from "./DecisionPanel";
import DialoguePanel, { SpeakerPortrait } from "./DialoguePanel";
import InspectionRoom from "./InspectionRoom";

interface Props {
  dossiers: Dossier[];
  demo?: boolean;
}

export default function GameApp({ dossiers, demo = false }: Props) {
  const [turn, dispatch] = useReducer(
    (state, action: TurnAction) => advanceTurn(dossiers, state, action),
    initialTurn,
  );
  const [muted, setMuted] = useState(false);
  const soundRef = useRef<GameSoundController | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    soundRef.current = createGameSound(false);
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  useEffect(() => {
    soundRef.current?.setMuted(muted);
  }, [muted]);

  const playSound = useCallback((effect: SoundEffect) => {
    soundRef.current?.unlock();
    soundRef.current?.play(effect);
  }, []);

  const inspecting =
    turn.stage === "question" && turn.progress.step === "inspection";
  const stageKey = `${turn.dossierIndex}:${turn.questionIndex}:${turn.stage}:${turn.progress.step}`;
  const previousKey = useRef(stageKey);
  useEffect(() => {
    if (!inspecting && previousKey.current !== stageKey)
      titleRef.current?.focus();
    previousKey.current = stageKey;
  }, [inspecting, stageKey]);

  const dossier = dossiers[turn.dossierIndex];
  const question = dossier.questions[turn.questionIndex];
  const anchor = dossier.questions[0];
  const speaker = speakerFor(question);
  const entries = dossierEntries(dossier, turn.log);
  const decisive = entries.find((entry) => entry.evidenceId);
  const selectedChoice =
    turn.progress.step === "feedback" ? turn.log.at(-1)?.choice : undefined;
  const heading =
    turn.stage === "complete"
      ? "Fin del turno"
      : turn.stage === "verdict"
        ? "Dictamen del expediente"
        : inspecting
          ? "Terminal de guardia"
          : turn.progress.step === "feedback"
            ? "Consecuencia"
            : turn.progress.step === "decision"
              ? "Tu decisión"
              : question.title;

  const handleOpen = () => {
    playSound(question.evidence ? "click" : "dialogue");
    dispatch({ type: "open" });
  };

  const handleInspect = (evidenceId: string) => {
    playSound("evidence");
    dispatch({ type: "inspect", evidenceId });
  };

  const handleAnswer = (choiceId: string) => {
    const choice = question.choices.find((c) => c.id === choiceId);
    playSound(choice?.defensible ? "decisionOk" : "decisionWarn");
    dispatch({ type: "answer", choiceId });
  };

  const handleContinue = () => {
    const isEndingDossier =
      turn.stage === "verdict" ||
      turn.questionIndex + 1 === dossier.questions.length;
    playSound(isEndingDossier ? "dossier" : "dialogue");
    dispatch({ type: "next" });
  };

  const handleRestart = () => {
    playSound("dossier");
    dispatch({ type: "restart" });
  };

  const showAsymmetricDialogue =
    turn.stage === "question" &&
    (turn.progress.step === "testimony" ||
      turn.progress.step === "decision" ||
      turn.progress.step === "feedback");

  return (
    <div class={`game-shell ${inspecting ? "is-inspecting" : "is-dialog"}`}>
      {anchor.evidence && (
        <InspectionRoom
          key={dossier.unit}
          evidence={anchor.evidence}
          dossierCode={`EXP. ${anchor.id}`}
          dossierTitle={dossier.title}
          time={dossier.time}
          terminal={dossier.terminal}
          active={inspecting}
          muted={muted}
          onMute={() => setMuted((prev) => !prev)}
          onInspect={handleInspect}
          onBack={() => {
            playSound("click");
            dispatch({ type: "back" });
          }}
        />
      )}

      {!inspecting && (
        <header class="game-top">
          <a class="top-nav-link" href="/">
            ‹ Menú
          </a>
          <div class="game-location">
            <span>
              {demo
                ? "Demostración"
                : `Expediente ${turn.dossierIndex + 1} de ${dossiers.length}`}{" "}
              · {dossier.time}
            </span>
            <strong>{dossier.title}</strong>
          </div>
          <div class="top-right">
            <span class="game-counter">
              {turn.stage === "question"
                ? `${turn.questionIndex + 1} / ${dossier.questions.length}`
                : "Bitácora"}
            </span>
            <button
              type="button"
              class="mute-chip"
              aria-pressed={muted}
              onClick={() => setMuted((prev) => !prev)}
            >
              {muted ? "Sonido: OFF" : "Sonido: ON"}
            </button>
          </div>
        </header>
      )}

      <section
        class={`game-overlay stage-${turn.stage} step-${turn.progress.step}`}
        key={stageKey}
        aria-label={heading}
      >
        {showAsymmetricDialogue ? (
          <div class="asymmetric-stage">
            <div class="stage-portrait">
              <SpeakerPortrait speaker={speaker} />
            </div>
            <div class="stage-panel">
              <h1 ref={titleRef} tabIndex={-1} class="stage-title">
                {heading}
              </h1>
              {turn.progress.step === "testimony" && (
                <DialoguePanel
                  question={question}
                  opening={
                    turn.questionIndex === 0 ? dossier.opening : undefined
                  }
                  onStart={handleOpen}
                  onSound={playSound}
                />
              )}
              {(turn.progress.step === "decision" ||
                turn.progress.step === "feedback") && (
                <DecisionPanel
                  question={question}
                  selectedChoice={selectedChoice}
                  closingReplies={
                    question.id === "U2-05" ? demoMeta.closingReplies : {}
                  }
                  onSelectChoice={handleAnswer}
                  onContinue={handleContinue}
                  continueLabel={
                    turn.questionIndex + 1 === dossier.questions.length
                      ? "Ver dictamen"
                      : "Siguiente decisión"
                  }
                  onSound={playSound}
                />
              )}
            </div>
          </div>
        ) : (
          !inspecting && (
            <div class="stage-panel stage-summary">
              <h1 ref={titleRef} tabIndex={-1} class="stage-title">
                {heading}
              </h1>
              {turn.stage === "verdict" && (
                <div class="panel-stack">
                  <p class="summary-metric">
                    <strong>{countSupported(entries)}</strong> de{" "}
                    {entries.length} decisiones justificadas en este expediente.
                  </p>
                  {decisive && (
                    <div class="finding-box">
                      <p class="section-kebab">
                        Evidencia aplicada · {decisive.question.evidence?.label}
                      </p>
                      <p>{decisive.choice.consequence}</p>
                    </div>
                  )}
                  <p class="scene-facts">
                    {demo
                      ? "Con la pista y tu decisión, termina la demostración."
                      : dossier.handoff}
                  </p>
                  <div class="action-bar">
                    <button
                      type="button"
                      class="btn-primary btn-amber"
                      onMouseEnter={() => playSound("hover")}
                      onFocus={() => playSound("hover")}
                      onClick={handleContinue}
                    >
                      <span>
                        {turn.dossierIndex + 1 === dossiers.length
                          ? "Cerrar el turno"
                          : "Abrir siguiente expediente"}
                      </span>
                      <span class="btn-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                  </div>
                </div>
              )}
              {turn.stage === "complete" && (
                <div class="panel-stack">
                  <p class="summary-metric">
                    <strong>{countSupported(turn.log)}</strong> de{" "}
                    {turn.log.length} decisiones justificadas en la guardia.
                  </p>
                  <ul class="shift-log">
                    {dossiers.map((item) => {
                      const results = dossierEntries(item, turn.log);
                      const evidence = results.find(
                        (entry) => entry.evidenceId,
                      );
                      return (
                        <li key={item.unit}>
                          <strong>
                            {item.title} · {countSupported(results)}/
                            {results.length}
                          </strong>
                          <p>{evidence?.choice.consequence}</p>
                        </li>
                      );
                    })}
                  </ul>
                  <div class="action-bar">
                    <button
                      type="button"
                      class="btn-primary btn-amber"
                      onMouseEnter={() => playSound("hover")}
                      onFocus={() => playSound("hover")}
                      onClick={handleRestart}
                    >
                      <span>
                        {demo ? "Repetir demostración" : "Iniciar otro turno"}
                      </span>
                      <span class="btn-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>
                    {demo && (
                      <a class="btn-link" href="/jugar/">
                        Jugar la campaña →
                      </a>
                    )}
                    <a class="btn-ghost-link" href="/preguntas/">
                      Preguntas por unidad
                    </a>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </section>

      <noscript>
        <div class="game-overlay">
          <div class="stage-panel stage-summary">
            Activa JavaScript para jugar o abre{" "}
            <a href="/preguntas/">las preguntas por unidad</a>.
          </div>
        </div>
      </noscript>
    </div>
  );
}
