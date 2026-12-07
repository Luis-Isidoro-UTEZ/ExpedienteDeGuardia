import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from "preact/hooks";
import {
  arrivalCueFor,
  channelFor,
  type Dossier,
  type SpeakerPose,
  speakerFor,
} from "../content/campaign";
import {
  advanceTurn,
  countSupported,
  dossierEntries,
  initialTurn,
  type TurnAction,
} from "../game/campaign";
import {
  type BackgroundMusicController,
  createBackgroundMusic,
} from "../game/music";
import {
  loadShiftPreferences,
  type ShiftPreferences,
  saveShiftPreferences,
} from "../game/preferences";
import {
  createGameSound,
  type GameSoundController,
  type SoundEffect,
} from "../game/sound";
import type { AttentionTarget } from "../three/scenes/inspectionRoom";
import DecisionPanel from "./DecisionPanel";
import DialoguePanel, { VnBackdropStage } from "./DialoguePanel";
import HistoryModal, { type HistoryEntryView } from "./HistoryModal";
import InspectionRoom, { type RoomMode } from "./InspectionRoom";
import PauseMenu from "./PauseMenu";
import PreferencesModal from "./PreferencesModal";
import ShiftOpening from "./ShiftOpening";

interface Props {
  dossiers: Dossier[];
  demo?: boolean;
}

export default function GameApp(props: Props) {
  const [preferences, setPreferences] = useState<ShiftPreferences>(() =>
    loadShiftPreferences(),
  );
  const [openingDone, setOpeningDone] = useState(false);

  const soundRef = useRef<GameSoundController | null>(null);
  const musicRef = useRef<BackgroundMusicController | null>(null);
  const initialPrefsRef = useRef(preferences);

  useEffect(() => {
    const initial = initialPrefsRef.current;
    soundRef.current = createGameSound(
      initial.sfxVolume <= 0,
      initial.sfxVolume,
    );
    musicRef.current = createBackgroundMusic(
      initial.musicVolume > 0,
      initial.musicVolume,
    );
    musicRef.current.setMood("menu");
    if (initial.musicVolume > 0) {
      musicRef.current.start();
    }
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
      musicRef.current?.dispose();
      musicRef.current = null;
    };
  }, []);

  useEffect(() => {
    saveShiftPreferences(preferences);
    soundRef.current?.setMuted(preferences.sfxVolume <= 0);
    soundRef.current?.setVolume(preferences.sfxVolume);
    musicRef.current?.setEnabled(preferences.musicVolume > 0);
    musicRef.current?.setVolume(preferences.musicVolume);
  }, [preferences]);

  const unlockAudio = useCallback(() => {
    soundRef.current?.unlock();
    musicRef.current?.unlock();
  }, []);

  const playSound = useCallback(
    (effect: SoundEffect) => {
      unlockAudio();
      soundRef.current?.play(effect);
    },
    [unlockAudio],
  );

  if (!openingDone) {
    const firstDossier = props.dossiers[0];
    const firstSpeaker = speakerFor(firstDossier.questions[0]);
    const initialChannel = channelFor(firstDossier, firstSpeaker, 0);
    return (
      <ShiftOpening
        demo={Boolean(props.demo)}
        initialChannel={initialChannel}
        initialPreferences={preferences}
        onPreferencesChange={setPreferences}
        onSound={playSound}
        onComplete={(finalPrefs) => {
          setPreferences(finalPrefs);
          setOpeningDone(true);
        }}
      />
    );
  }

  return (
    <ShiftGame
      {...props}
      preferences={preferences}
      onPreferencesChange={setPreferences}
      soundRef={soundRef}
      musicRef={musicRef}
      unlockAudio={unlockAudio}
      playSound={playSound}
    />
  );
}

interface ShiftGameProps extends Props {
  preferences: ShiftPreferences;
  onPreferencesChange: (next: ShiftPreferences) => void;
  soundRef: { current: GameSoundController | null };
  musicRef: { current: BackgroundMusicController | null };
  unlockAudio: () => void;
  playSound: (effect: SoundEffect) => void;
}

function ShiftGame({
  dossiers,
  demo = false,
  preferences,
  onPreferencesChange,
  soundRef,
  musicRef,
  unlockAudio,
  playSound,
}: ShiftGameProps) {
  const [turn, dispatch] = useReducer(
    (state, action: TurnAction) => advanceTurn(dossiers, state, action),
    initialTurn,
  );
  const [pauseOpen, setPauseOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [hoveredChoiceId, setHoveredChoiceId] = useState<string | null>(null);
  const [textMode, setTextMode] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [centerRequest, setCenterRequest] = useState(0);
  const lockRoomRef = useRef<(() => void) | null>(null);
  const centerRoomRef = useRef<(() => void) | null>(null);
  const lastNonZeroMusicRef = useRef(
    preferences.musicVolume > 0 ? preferences.musicVolume : 75,
  );
  const lastNonZeroSfxRef = useRef(
    preferences.sfxVolume > 0 ? preferences.sfxVolume : 85,
  );

  useEffect(() => {
    if (preferences.musicVolume > 0) {
      lastNonZeroMusicRef.current = preferences.musicVolume;
    }
    if (preferences.sfxVolume > 0) {
      lastNonZeroSfxRef.current = preferences.sfxVolume;
    }
  }, [preferences.musicVolume, preferences.sfxVolume]);

  // Control diegético 3D ↔ 2D: al iniciar cada expediente el jugador está en la sala 3D
  // y atiende la ventanilla o el intercomunicador según la escena para pasar al escenario 2D.
  const [arrivedUnits, setArrivedUnits] = useState<Record<number, boolean>>({});
  const [freeRoamRoom, setFreeRoamRoom] = useState(false);

  const titleRef = useRef<HTMLHeadingElement>(null);
  const lastLockEscapeAt = useRef(0);

  const anyModalOpen = pauseOpen || prefsOpen || historyOpen;

  // Tecla Esc global para cerrar submenús o pausar/reanudar el turno en cualquier pantalla
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (Date.now() - lastLockEscapeAt.current < 250) return;
      event.preventDefault();
      unlockAudio();
      if (historyOpen) {
        soundRef.current?.play("click");
        setHistoryOpen(false);
        return;
      }
      if (prefsOpen) {
        soundRef.current?.play("click");
        setPrefsOpen(false);
        return;
      }
      setPauseOpen((prev) => {
        const next = !prev;
        soundRef.current?.play("pause");
        return next;
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [unlockAudio, historyOpen, prefsOpen, soundRef]);

  const dossier = dossiers[turn.dossierIndex];
  const question = dossier.questions[turn.questionIndex];
  const anchor = dossier.questions[0];
  const speaker = speakerFor(question);
  const activeChannel = channelFor(dossier, speaker, turn.questionIndex);
  const entries = dossierEntries(dossier, turn.log);
  const decisive = entries.find((entry) => entry.evidenceId);
  const selectedChoice =
    turn.progress.step === "feedback" ? turn.log.at(-1)?.choice : undefined;

  const isArrivalRoom =
    turn.stage === "question" &&
    turn.questionIndex === 0 &&
    turn.progress.step === "testimony" &&
    !arrivedUnits[dossier.unit];

  const isInspecting =
    turn.stage === "question" && turn.progress.step === "inspection";

  const showRoom3D =
    isArrivalRoom ||
    isInspecting ||
    (freeRoamRoom && turn.stage === "question");

  const roomMode: RoomMode = isArrivalRoom
    ? "arrival"
    : isInspecting
      ? "inspect"
      : "free";

  const attentionTarget: AttentionTarget = isArrivalRoom
    ? activeChannel
    : isInspecting
      ? "terminal"
      : freeRoamRoom
        ? activeChannel
        : null;

  const objectiveHint = isArrivalRoom
    ? arrivalCueFor(speaker, activeChannel)
    : isInspecting
      ? `Revisa la terminal · ${anchor.evidence?.label ?? "Evidencia"}`
      : `Sala de soporte · Haz clic en ${
          activeChannel === "intercom" ? "el intercom" : "la ventanilla"
        } para volver con ${speaker.name}`;

  // Música adaptativa según el contexto (sala 3D, diálogo 2D o inspección)
  useEffect(() => {
    musicRef.current?.setMood(
      isInspecting ? "inspect" : showRoom3D ? "room" : "dialogue",
    );
  }, [isInspecting, showRoom3D]);

  // Señal sonora diegética (toque en ventanilla o timbre de intercom) al abrir escena o cambiar canal
  const lastCueKey = useRef("");
  useEffect(() => {
    if (!sceneReady) return;
    const key = `${dossier.unit}:${turn.questionIndex}:${activeChannel}:${isArrivalRoom}`;
    if (lastCueKey.current !== key) {
      lastCueKey.current = key;
      if (isArrivalRoom || activeChannel === "intercom") {
        soundRef.current?.play(activeChannel === "intercom" ? "ring" : "knock");
      }
    }
  }, [
    sceneReady,
    dossier.unit,
    turn.questionIndex,
    activeChannel,
    isArrivalRoom,
  ]);

  // Recordatorios si pasa tiempo ignorando el canal activo:
  // - Intercom: vuelve a sonar el timbre cada 8 s.
  // - Ventanilla: tras 8 s sin interactuar con un diálogo de ventanilla, suena el toque insistente (109203).
  useEffect(() => {
    if (!sceneReady || !isArrivalRoom || anyModalOpen) return;
    if (activeChannel === "intercom") {
      const ringReminder = window.setInterval(() => {
        soundRef.current?.play("ring");
      }, 8000);
      return () => window.clearInterval(ringReminder);
    }

    let insistentLoop: number | null = null;
    const firstInsistent = window.setTimeout(() => {
      soundRef.current?.play("knockInsistent");
      insistentLoop = window.setInterval(() => {
        soundRef.current?.play("knockInsistent");
      }, 9500);
    }, 8000);

    return () => {
      window.clearTimeout(firstInsistent);
      if (insistentLoop !== null) {
        window.clearInterval(insistentLoop);
      }
    };
  }, [sceneReady, isArrivalRoom, anyModalOpen, activeChannel, soundRef]);

  const stageKey = `${turn.dossierIndex}:${turn.questionIndex}:${turn.stage}:${turn.progress.step}:${showRoom3D}`;
  const previousKey = useRef(stageKey);
  useEffect(() => {
    if (!showRoom3D && !anyModalOpen && previousKey.current !== stageKey) {
      titleRef.current?.focus();
    }
    previousKey.current = stageKey;
  }, [showRoom3D, anyModalOpen, stageKey]);

  useEffect(() => {
    setHoveredChoiceId(null);
  }, [stageKey]);

  const speakerPose: SpeakerPose = selectedChoice
    ? selectedChoice.defensible
      ? "relieved"
      : "worried"
    : "neutral";

  const supportedCount = countSupported(turn.log);
  const riskCount = turn.log.length - supportedCount;

  const heading =
    turn.stage === "complete"
      ? "Fin del turno"
      : turn.stage === "verdict"
        ? "Dictamen del expediente"
        : question.title;

  const enterConversationFromRoom = useCallback(() => {
    unlockAudio();
    if (isInspecting) {
      dispatch({ type: "back" });
    }
    setArrivedUnits((prev) => ({ ...prev, [dossier.unit]: true }));
    setFreeRoamRoom(false);
    setTextMode(false);
  }, [dossier.unit, isInspecting, unlockAudio]);

  const handleOpen = () => {
    playSound(question.evidence ? "click" : "dialogue");
    if (question.evidence) {
      lockRoomRef.current?.();
    }
    dispatch({ type: "open" });
  };

  const handleInspect = (evidenceId: string) => {
    playSound("evidence");
    setFreeRoamRoom(false);
    setTextMode(false);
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
    setFreeRoamRoom(false);
    dispatch({ type: "next" });
  };

  const handleRestart = () => {
    playSound("dossier");
    lastCueKey.current = "";
    centerRoomRef.current?.();
    setCenterRequest((n) => n + 1);
    setArrivedUnits({});
    setFreeRoamRoom(false);
    setTextMode(false);
    dispatch({ type: "restart" });
  };

  const showVnScene = !showRoom3D && turn.stage === "question";
  const showSummary = !showRoom3D && turn.stage !== "question";

  const placeLabel =
    activeChannel === "intercom"
      ? `Intercom · ${speaker.name}`
      : speaker.locationLabel;

  const musicEnabled = preferences.musicVolume > 0;
  const sfxMuted = preferences.sfxVolume <= 0;
  const autoEnabled = preferences.autoAdvanceMs > 0;

  const historyEntries: HistoryEntryView[] = turn.log.map((entry) => ({
    id: entry.question.id,
    unitLabel: `Unidad ${entry.question.unit}`,
    speakerName: speakerFor(entry.question).name,
    leadIn: entry.question.leadIn,
    testimony: entry.question.testimony.split(" — ")[0],
    choiceLine: entry.choice.line,
    reply: entry.choice.reply,
    consequence: entry.choice.consequence,
    defensible: entry.choice.defensible,
  }));

  const currentHistory =
    turn.stage === "question" && turn.progress.step !== "feedback"
      ? {
          id: question.id,
          unitLabel: `Unidad ${question.unit}`,
          speakerName: speaker.name,
          leadIn: question.leadIn,
          testimony: question.testimony.split(" — ")[0],
          asked: turn.progress.step !== "testimony",
        }
      : null;

  return (
    <div
      class={`game-shell ${
        showRoom3D ? "is-inspecting" : showVnScene ? "is-vn" : "is-summary"
      }`}
    >
      {anchor.evidence && (
        <InspectionRoom
          key={dossier.unit}
          evidence={anchor.evidence}
          dossierCode={`EXP. ${anchor.id}`}
          dossierTitle={dossier.title}
          time={dossier.time}
          terminal={dossier.terminal}
          active={showRoom3D}
          paused={anyModalOpen}
          roomMode={roomMode}
          objectiveHint={objectiveHint}
          attentionTarget={attentionTarget}
          activeChannel={activeChannel}
          speakerName={speaker.name}
          muted={sfxMuted}
          sfxVolume={preferences.sfxVolume}
          textMode={textMode}
          centerRequest={centerRequest}
          onRegisterLock={(fn) => {
            lockRoomRef.current = fn;
          }}
          onRegisterCenter={(fn) => {
            centerRoomRef.current = fn;
          }}
          onCloseTextMode={() => setTextMode(false)}
          onOpenPause={() => {
            lastLockEscapeAt.current = Date.now();
            playSound("pause");
            setPauseOpen(true);
          }}
          onInspect={handleInspect}
          onAttendVentanilla={enterConversationFromRoom}
          onAttendIntercom={enterConversationFromRoom}
          onReturnToConversation={enterConversationFromRoom}
          onSceneReadyChange={setSceneReady}
          onUserGesture={unlockAudio}
        />
      )}

      {/* Escenario 2D ilustrado a pantalla completa (cursor libre y visible) */}
      {showVnScene && (
        <>
          <VnBackdropStage
            speaker={speaker}
            pose={speakerPose}
            channel={activeChannel}
            speaking={turn.progress.step !== "decision"}
            moodHint={hoveredChoiceId ? "attentive" : "neutral"}
            isDecision={turn.progress.step === "decision"}
          />

          <header class="vn-top-hud">
            <div class="vn-scene-pill">
              <span class="vn-pill-time">{dossier.time}</span>
              <span class="vn-pill-place">{placeLabel}</span>
              <span class="vn-pill-progress">
                {demo
                  ? "Demo"
                  : `Exp. ${turn.dossierIndex + 1}/${dossiers.length}`}{" "}
                · {turn.questionIndex + 1}/{dossier.questions.length}
              </span>
            </div>

            <div class="vn-top-right">
              <output
                class="shift-meters"
                aria-label={`Resguardo: ${supportedCount}. Riesgo: ${riskCount}.`}
              >
                <span class="meter-chip is-ok">
                  Resguardo <strong>{supportedCount}</strong>
                </span>
                <span class="meter-chip is-warn">
                  Riesgo <strong>{riskCount}</strong>
                </span>
              </output>

              <button
                type="button"
                class="room-pill-btn"
                onClick={() => {
                  playSound("pause");
                  setPauseOpen(true);
                }}
              >
                <kbd>Esc</kbd> Pausa
              </button>
            </div>
          </header>

          <nav
            class="vn-side-tabs is-left"
            aria-label="Accesos de sala y ajustes"
          >
            <button
              type="button"
              class="vn-side-tab"
              onMouseEnter={() => playSound("hover")}
              onClick={() => {
                playSound("click");
                lockRoomRef.current?.();
                setFreeRoamRoom(true);
              }}
            >
              SALA
            </button>
            <button
              type="button"
              class="vn-side-tab"
              onMouseEnter={() => playSound("hover")}
              onClick={() => {
                playSound("click");
                setPrefsOpen(true);
              }}
            >
              AJUSTES
            </button>
            <button
              type="button"
              class="vn-side-tab"
              onMouseEnter={() => playSound("hover")}
              onClick={() => {
                playSound("pause");
                setPauseOpen(true);
              }}
            >
              PAUSA
            </button>
          </nav>

          <nav class="vn-side-tabs is-right" aria-label="Bitácora y lectura">
            <button
              type="button"
              class="vn-side-tab"
              onMouseEnter={() => playSound("hover")}
              onClick={() => {
                playSound("click");
                setHistoryOpen(true);
              }}
            >
              LOG
            </button>
            <button
              type="button"
              class={`vn-side-tab ${autoEnabled ? "is-active" : ""}`}
              aria-pressed={autoEnabled}
              onMouseEnter={() => playSound("hover")}
              onClick={() => {
                playSound("click");
                onPreferencesChange({
                  ...preferences,
                  autoAdvanceMs: autoEnabled ? 0 : 2500,
                });
              }}
            >
              AUTO
            </button>
            {turn.progress.step === "testimony" && (
              <button
                type="button"
                class="vn-side-tab"
                onMouseEnter={() => playSound("hover")}
                onClick={() => {
                  playSound("click");
                  handleOpen();
                }}
              >
                SALTAR
              </button>
            )}
          </nav>

          <section
            class={`vn-foreground step-${turn.progress.step}`}
            key={stageKey}
            aria-label={heading}
          >
            <h1 ref={titleRef} tabIndex={-1} class="sr-only">
              {heading}
            </h1>

            {turn.progress.step === "testimony" && (
              <DialoguePanel
                onIntercom={activeChannel === "intercom"}
                textSpeed={preferences.textSpeed}
                autoAdvanceMs={preferences.autoAdvanceMs}
                paused={anyModalOpen}
                speaker={speaker}
                question={question}
                opening={turn.questionIndex === 0 ? dossier.opening : undefined}
                onStart={handleOpen}
                onOpenRoom={() => {
                  lockRoomRef.current?.();
                  setFreeRoamRoom(true);
                }}
                onOpenPause={() => {
                  playSound("pause");
                  setPauseOpen(true);
                }}
                onSound={playSound}
              />
            )}

            {(turn.progress.step === "decision" ||
              turn.progress.step === "feedback") && (
              <DecisionPanel
                textSpeed={preferences.textSpeed}
                autoAdvanceMs={preferences.autoAdvanceMs}
                paused={anyModalOpen}
                speaker={speaker}
                question={question}
                selectedChoice={selectedChoice}
                onSelectChoice={handleAnswer}
                onHoverChoice={setHoveredChoiceId}
                onContinue={handleContinue}
                continueLabel={
                  turn.questionIndex + 1 === dossier.questions.length
                    ? "Ver dictamen"
                    : "Siguiente"
                }
                onOpenRoom={
                  turn.progress.step === "decision"
                    ? () => {
                        lockRoomRef.current?.();
                        setFreeRoamRoom(true);
                      }
                    : undefined
                }
                onOpenPause={() => {
                  playSound("pause");
                  setPauseOpen(true);
                }}
                onSound={playSound}
              />
            )}
          </section>
        </>
      )}

      {/* Dictamen por expediente y cierre del turno */}
      {showSummary && (
        <>
          <header class="vn-top-hud">
            <div class="vn-scene-pill">
              <span class="vn-pill-time">{dossier.time}</span>
              <span class="vn-pill-place">{dossier.title}</span>
              <span class="vn-pill-progress">Bitácora del turno</span>
            </div>
            <div class="vn-top-right">
              <output
                class="shift-meters"
                aria-label={`Resguardo: ${supportedCount}. Riesgo: ${riskCount}.`}
              >
                <span class="meter-chip is-ok">
                  Resguardo <strong>{supportedCount}</strong>
                </span>
                <span class="meter-chip is-warn">
                  Riesgo <strong>{riskCount}</strong>
                </span>
              </output>

              <button
                type="button"
                class="room-pill-btn"
                onClick={() => {
                  playSound("pause");
                  setPauseOpen(true);
                }}
              >
                <kbd>Esc</kbd> Pausa
              </button>
            </div>
          </header>

          <section class="game-overlay is-summary-overlay" aria-label={heading}>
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
                    {turn.log.length} decisiones justificadas durante el turno.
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
          </section>
        </>
      )}

      <PauseMenu
        open={pauseOpen}
        demo={demo}
        inRoom={showRoom3D}
        musicEnabled={musicEnabled}
        sfxMuted={sfxMuted}
        canSwitchView={turn.stage === "question" && !isInspecting}
        canOpenTextFallback={Boolean(anchor.evidence)}
        onClose={() => {
          playSound("click");
          setPauseOpen(false);
          if (showRoom3D && !textMode) {
            lockRoomRef.current?.();
          }
        }}
        onToggleMusic={() => {
          playSound("click");
          onPreferencesChange({
            ...preferences,
            musicVolume: musicEnabled ? 0 : lastNonZeroMusicRef.current,
          });
        }}
        onToggleSfx={() => {
          onPreferencesChange({
            ...preferences,
            sfxVolume: sfxMuted ? lastNonZeroSfxRef.current : 0,
          });
        }}
        onOpenPreferences={() => {
          setPauseOpen(false);
          setPrefsOpen(true);
        }}
        onOpenHistory={() => {
          setPauseOpen(false);
          setHistoryOpen(true);
        }}
        onToggleRoomView={() => {
          playSound("click");
          if (showRoom3D) {
            enterConversationFromRoom();
          } else {
            lockRoomRef.current?.();
            setFreeRoamRoom(true);
          }
        }}
        onCenterCamera={() => {
          playSound("click");
          setCenterRequest((n) => n + 1);
        }}
        onOpenTextFallback={() => {
          playSound("dossier");
          setFreeRoamRoom(true);
          setTextMode(true);
        }}
        onRestart={handleRestart}
        onSound={playSound}
      />

      <PreferencesModal
        open={prefsOpen}
        preferences={preferences}
        onChange={onPreferencesChange}
        onClose={() => setPrefsOpen(false)}
        onSound={playSound}
        confirmLabel="Guardar y volver"
      />

      <HistoryModal
        open={historyOpen}
        entries={historyEntries}
        current={currentHistory}
        onClose={() => setHistoryOpen(false)}
        onSound={playSound}
      />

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
