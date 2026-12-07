import "../../styles/vn.css";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import { channelFor, type Dossier, speakerFor } from "../../content/campaign";
import { curiosities } from "../../content/curiosities";
import { setDiagnostic, startErrorLog } from "../../game/diagnostics";
import type { MusicMood } from "../../game/music";
import type { ShiftPreferences } from "../../game/preferences";
import type { SoundEffect } from "../../game/sound";
import { backdrops } from "../../vn/cast";
import { compileScript } from "../../vn/compile";
import { endings, entriesFrom, pickEnding } from "../../vn/endings";
import {
  choose,
  current,
  initialState,
  inspect,
  proceed,
  restore,
  settle,
} from "../../vn/runner";
import { scoreOf } from "../../vn/score";
import {
  deleteSave,
  loadPersistent,
  loadSaves,
  SAVE_VERSION,
  type SaveData,
  type SaveTable,
  type SlotId,
  savePersistent,
  slotLabel,
  writeSave,
} from "../../vn/storage";
import type { Settled, VnState } from "../../vn/types";
import InspectionRoom from "../InspectionRoom";
import PreferencesModal from "../PreferencesModal";
import {
  BacklogScreen,
  GameMenu,
  type MenuItem,
  SaveLoadScreen,
} from "./Overlays";
import {
  ChapterCard,
  ChoiceMenu,
  EndingScreen,
  ExplainCard,
  VerdictScreen,
} from "./Screens";
import Stage from "./Stage";
import TextBox, { type QuickAction, useReveal } from "./TextBox";

type Overlay = "menu" | "save" | "load" | "log" | "prefs" | null;

export interface VnGameProps {
  dossiers: Dossier[];
  demo: boolean;
  initialSave?: SaveData | null;
  preferences: ShiftPreferences;
  onPreferencesChange: (next: ShiftPreferences) => void;
  playSound: (effect: SoundEffect) => void;
  setMood: (mood: MusicMood) => void;
  unlockAudio: () => void;
}

function isInteractive(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest("button, a, input, select, textarea, summary"))
  );
}

export default function VnGame({
  dossiers,
  demo,
  initialSave,
  preferences,
  onPreferencesChange,
  playSound,
  setMood,
  unlockAudio,
}: VnGameProps) {
  const script = useMemo(() => compileScript(dossiers, demo), [dossiers, demo]);
  const questions = useMemo(
    () => dossiers.flatMap((d) => d.questions),
    [dossiers],
  );
  const questionById = useMemo(
    () => new Map(questions.map((q) => [q.id as string, q])),
    [questions],
  );

  const [vn, setVn] = useState<VnState>(() =>
    initialSave
      ? restore(script, initialSave.state).state
      : settle(script, initialState()).state,
  );
  const [overlay, setOverlay] = useState<Overlay>(null);

  // Contexto para los reportes de fallos; se queda en memoria.
  useEffect(() => startErrorLog(), []);
  useEffect(() => {
    setDiagnostic("Comando", vn.cursor);
    setDiagnostic("Modo", demo ? "demostración" : "campaña");
  }, [vn.cursor, demo]);
  const [hideUi, setHideUi] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [saves, setSaves] = useState<SaveTable>(() =>
    demo ? {} : loadSaves(),
  );
  const persistent = useRef(loadPersistent());
  const seen = useRef(new Set(persistent.current.seen));
  const [unlocked, setUnlocked] = useState(persistent.current.endings);
  const [curioNote, setCurioNote] = useState<{
    key: number;
    noun: string;
    text: string;
    found: number;
    isNew: boolean;
  } | null>(null);
  const curioCursor = useRef(new Map<string, number>());

  const command = current(script, vn);
  const auto = preferences.autoAdvanceMs > 0;

  const notify = useCallback((message: string) => setToast(message), []);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const apply = useCallback(
    (settled: Settled) => {
      setVn(settled.state);
      for (const effect of settled.effects) playSound(effect);
    },
    [playSound],
  );

  // Música según el estado del guion.
  useEffect(() => {
    setMood(vn.mood);
  }, [vn.mood, setMood]);

  /* ----------------------------- Revelado ----------------------------- */
  const sayText = command.op === "say" ? command.text : "";
  const reveal = useReveal(
    command.id,
    sayText,
    preferences.textSpeed,
    skipping,
    () => playSound("typeBlip"),
  );

  const markSeen = useCallback((id: string) => {
    if (seen.current.has(id)) return;
    seen.current.add(id);
    persistent.current = { ...persistent.current, seen: [...seen.current] };
    savePersistent(persistent.current);
  }, []);

  const advance = useCallback(() => {
    unlockAudio();
    if (command.op === "say") {
      if (!reveal.done) {
        reveal.complete();
        return;
      }
      markSeen(command.id);
      apply(proceed(script, vn));
    } else if (command.op === "chapter") {
      markSeen(command.id);
      apply(proceed(script, vn));
    }
  }, [command, reveal, markSeen, apply, script, vn, unlockAudio]);

  /* ------------------------------ Guardado ---------------------------- */
  const makeSave = useCallback(
    (state: VnState): SaveData => {
      const dossier = dossiers.find((d) => `exp:${d.unit}` === state.chapter);
      const last = state.backlog.at(-1)?.text ?? "";
      return {
        version: SAVE_VERSION,
        savedAt: new Date().toISOString(),
        chapterTitle: dossier
          ? `Exp. ${dossiers.indexOf(dossier) + 1} · ${dossier.title}`
          : state.chapter === "final"
            ? "Cierre del turno"
            : "Prólogo",
        place: backdrops[state.bg].place,
        excerpt: last.length > 96 ? `${last.slice(0, 95)}…` : last,
        bg: state.bg,
        progress: `${state.answers.length}/${questions.length} decisiones`,
        state,
      };
    },
    [dossiers, questions.length],
  );

  const saveTo = useCallback(
    (slot: SlotId, quiet = false) => {
      if (demo) return;
      const ok = writeSave(slot, makeSave(vn));
      setSaves(loadSaves());
      if (!quiet)
        notify(
          ok
            ? `Guardado en ${slotLabel(slot)}`
            : "No se pudo guardar en este navegador",
        );
    },
    [demo, makeSave, vn, notify],
  );

  const loadFrom = useCallback(
    (data: SaveData) => {
      setSkipping(false);
      setOverlay(null);
      setTextMode(false);
      apply(restore(script, data.state));
      playSound("dossier");
      notify(`Partida cargada · ${data.chapterTitle}`);
    },
    [apply, script, playSound, notify],
  );

  // Autoguardado al abrir cada expediente y antes de cada decisión.
  useEffect(() => {
    if (demo) return;
    if (command.op === "chapter" || command.op === "choice") {
      writeSave("auto", makeSave(vn));
      setSaves(loadSaves());
    }
    // Solo al llegar a un comando nuevo.
    // eslint-disable-next-line
  }, [command.id]);

  /* ------------------------------ Saltar ------------------------------ */
  useEffect(() => {
    if (!skipping || overlay) return;
    if (command.op !== "say" && command.op !== "chapter") {
      setSkipping(false);
      return;
    }
    if (!seen.current.has(command.id) && !preferences.skipUnread) {
      setSkipping(false);
      notify("Saltar se detuvo: texto nuevo");
      return;
    }
    const timer = window.setTimeout(() => {
      markSeen(command.id);
      apply(proceed(script, vn));
    }, 45);
    return () => window.clearTimeout(timer);
  }, [
    skipping,
    overlay,
    command,
    vn,
    script,
    apply,
    markSeen,
    preferences.skipUnread,
    notify,
  ]);

  /* ------------------------------ Auto -------------------------------- */
  useEffect(() => {
    if (!auto || skipping || overlay || command.op !== "say" || !reveal.done)
      return;
    const delay = Math.max(
      preferences.autoAdvanceMs,
      600 + sayText.length * 32,
    );
    const timer = window.setTimeout(advance, delay);
    return () => window.clearTimeout(timer);
  }, [
    auto,
    skipping,
    overlay,
    command,
    reveal.done,
    preferences.autoAdvanceMs,
    sayText,
    advance,
  ]);

  /* ------------------------------ Finales ----------------------------- */
  const log = useMemo(
    () => entriesFrom(vn.answers, questions),
    [vn.answers, questions],
  );
  const ending = command.op === "ending" ? pickEnding(log, demo) : null;
  const score = useMemo(() => scoreOf(log), [log]);

  // Resultado de cada decisión: sonido de acierto o de riesgo y, si hay
  // racha, un remate.
  useEffect(() => {
    if (command.op !== "explain") return;
    const step = score.steps.find((s) => s.questionId === command.questionId);
    if (!step) return;
    playSound(step.defensible ? "resultGood" : "resultBad");
    if (step.streak < 2) return;
    const timer = window.setTimeout(() => playSound("streak"), 480);
    return () => window.clearTimeout(timer);
  }, [command.id]);
  useEffect(() => {
    if (!ending || demo || persistent.current.endings.includes(ending.id))
      return;
    persistent.current = {
      ...persistent.current,
      endings: [...persistent.current.endings, ending.id],
    };
    savePersistent(persistent.current);
    setUnlocked(persistent.current.endings);
  }, [ending, demo]);

  const restart = useCallback(() => {
    setOverlay(null);
    setSkipping(false);
    setTextMode(false);
    apply(settle(script, initialState()));
    playSound("dossier");
  }, [apply, script, playSound]);

  const toTitle = useCallback(() => {
    window.location.assign("/");
  }, []);

  const quickLoad = useCallback(() => {
    const data = loadSaves().rapida;
    if (data) loadFrom(data);
    else notify("No hay guardado rápido");
  }, [loadFrom, notify]);

  const openOverlay = useCallback(
    (next: Overlay) => {
      unlockAudio();
      playSound(next === "menu" ? "pause" : "click");
      setSkipping(false);
      if (next === "save" || next === "load") setSaves(loadSaves());
      setOverlay(next);
    },
    [playSound, unlockAudio],
  );

  /* ------------------------------ Teclado ----------------------------- */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (overlay) {
          playSound("click");
          setOverlay(null);
        } else if (hideUi) {
          setHideUi(false);
        } else if (command.op !== "inspect" && command.op !== "arrive") {
          openOverlay("menu");
        }
        return;
      }
      if (overlay || command.op === "inspect" || command.op === "arrive")
        return;
      if (event.key === "Control") {
        if (!event.repeat) setSkipping(true);
        return;
      }
      if (event.key === "F5" && !demo) {
        event.preventDefault();
        saveTo("rapida");
        return;
      }
      if (event.key === "F9" && !demo) {
        event.preventDefault();
        quickLoad();
        return;
      }
      if (
        isInteractive(event.target) &&
        (event.key === "Enter" || event.key === " ")
      )
        return;
      const key = event.key.toLowerCase();
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (hideUi) setHideUi(false);
        else advance();
      } else if (key === "h") {
        setHideUi((v) => !v);
      } else if (key === "a" && command.op === "say") {
        onPreferencesChange({
          ...preferences,
          autoAdvanceMs: auto ? 0 : preferences.autoAdvanceMs || 2500,
        });
      } else if ((key === "l" || event.key === "PageUp") && vn.backlog.length) {
        openOverlay("log");
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Control") setSkipping(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    overlay,
    hideUi,
    command,
    advance,
    openOverlay,
    playSound,
    demo,
    saveTo,
    quickLoad,
    onPreferencesChange,
    preferences,
    auto,
    vn.backlog.length,
  ]);

  /* --------------------------- Menú rápido ---------------------------- */
  const quickActions: QuickAction[] = [
    {
      id: "log",
      label: "Historial",
      hint: "L o rueda hacia arriba",
      onClick: () => openOverlay("log"),
    },
    {
      id: "skip",
      label: "Saltar",
      hint: "Mantén Ctrl",
      active: skipping,
      onClick: () => {
        playSound("click");
        setSkipping((v) => !v);
      },
    },
    {
      id: "auto",
      label: "Auto",
      hint: "A",
      active: auto,
      onClick: () => {
        playSound("click");
        onPreferencesChange({
          ...preferences,
          autoAdvanceMs: auto ? 0 : 2500,
        });
      },
    },
    {
      id: "save",
      label: "Guardar",
      disabled: demo,
      hint: demo ? "La demostración no guarda" : undefined,
      onClick: () => openOverlay("save"),
    },
    {
      id: "load",
      label: "Cargar",
      disabled: demo,
      onClick: () => openOverlay("load"),
    },
    {
      id: "qsave",
      label: "G. rápido",
      disabled: demo,
      hint: "F5",
      onClick: () => saveTo("rapida"),
    },
    {
      id: "qload",
      label: "C. rápido",
      disabled: demo || !saves.rapida,
      hint: "F9",
      onClick: quickLoad,
    },
    { id: "prefs", label: "Ajustes", onClick: () => openOverlay("prefs") },
    {
      id: "hide",
      label: "Ocultar",
      hint: "H o clic derecho",
      onClick: () => setHideUi(true),
    },
    {
      id: "menu",
      label: "Menú",
      hint: "Esc",
      onClick: () => openOverlay("menu"),
    },
  ];

  const menuItems: MenuItem[] = [
    { id: "resume", label: "Reanudar", onClick: () => setOverlay(null) },
    {
      id: "save",
      label: "Guardar partida",
      disabled: demo,
      onClick: () => openOverlay("save"),
    },
    {
      id: "load",
      label: "Cargar partida",
      disabled: demo,
      onClick: () => openOverlay("load"),
    },
    { id: "log", label: "Historial", onClick: () => openOverlay("log") },
    { id: "prefs", label: "Ajustes", onClick: () => openOverlay("prefs") },
    {
      id: "restart",
      label: demo ? "Reiniciar demostración" : "Reiniciar turno",
      onClick: restart,
    },
    { id: "title", label: "Volver al título", onClick: toTitle },
  ];

  /* ------------------------------ Escena ------------------------------ */
  // La sala 3D vive durante todo el expediente: se carga mientras corre la
  // apertura y solo se muestra en la llegada de cada personaje y en la
  // investigación. Oculta, deja de renderizar.
  const roomDossier = dossiers.find((d) => `exp:${d.unit}` === vn.chapter);
  const roomQuestion = roomDossier?.questions.find((q) => q.evidence);
  const inspectQuestion =
    command.op === "inspect" ? questionById.get(command.questionId) : undefined;
  const arriveQuestion =
    command.op === "arrive" ? questionById.get(command.questionId) : undefined;
  const roomVisible = command.op === "arrive" || command.op === "inspect";
  const roomFocus = inspectQuestion ?? arriveQuestion;
  const roomSpeaker = roomFocus ? speakerFor(roomFocus) : null;
  const roomChannel: "ventanilla" | "intercom" =
    command.op === "arrive"
      ? command.channel
      : roomFocus && roomDossier
        ? channelFor(
            roomDossier,
            speakerFor(roomFocus),
            roomDossier.questions.indexOf(roomFocus),
          )
        : "ventanilla";
  const arrivalCue =
    command.op !== "arrive" || !roomSpeaker
      ? undefined
      : command.channel === "intercom"
        ? `${roomSpeaker.name} llama por el intercom`
        : roomSpeaker.id === "Inés"
          ? "Inés toca la puerta"
          : `${roomSpeaker.name} toca la ventanilla`;
  const propNouns = useMemo(
    () => Object.fromEntries(curiosities.map((c) => [c.id, c.noun])),
    [],
  );
  const onProp = useCallback(
    (id: string) => {
      const curio = curiosities.find((c) => c.id === id);
      if (!curio) return;
      const index = curioCursor.current.get(id) ?? 0;
      curioCursor.current.set(id, index + 1);
      const isNew = !persistent.current.curios.includes(id);
      if (isNew) {
        persistent.current = {
          ...persistent.current,
          curios: [...persistent.current.curios, id],
        };
        savePersistent(persistent.current);
        playSound("clue");
      } else {
        playSound("emote");
      }
      setCurioNote({
        key: Date.now(),
        noun: curio.noun,
        text: curio.notes[index % curio.notes.length],
        found: persistent.current.curios.length,
        isNew,
      });
    },
    [playSound],
  );
  useEffect(() => {
    if (!curioNote) return;
    const timer = window.setTimeout(() => setCurioNote(null), 6500);
    return () => window.clearTimeout(timer);
  }, [curioNote]);
  useEffect(() => {
    if (!roomVisible) setCurioNote(null);
  }, [roomVisible]);

  const attend = useCallback(() => {
    if (current(script, vn).op !== "arrive") return;
    apply(proceed(script, vn));
  }, [script, vn, apply]);

  // Mientras nadie conteste, el canal vuelve a sonar y se impacienta.
  useEffect(() => {
    if (command.op !== "arrive" || overlay) return;
    let repeats = 0;
    const effect: SoundEffect =
      command.channel === "intercom" ? "ring" : "knock";
    const timer = window.setInterval(() => {
      repeats += 1;
      playSound(effect === "knock" && repeats >= 2 ? "knockInsistent" : effect);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [command, overlay, playSound]);

  const choiceQuestion =
    command.op === "choice" || command.op === "explain"
      ? questionById.get(command.questionId)
      : undefined;
  const explainChoice =
    command.op === "explain" && choiceQuestion
      ? choiceQuestion.choices.find(
          (c) =>
            c.id ===
            vn.answers.find((a) => a.questionId === choiceQuestion.id)
              ?.choiceId,
        )
      : undefined;
  const verdictDossier =
    command.op === "verdict"
      ? dossiers.find((d) => d.unit === command.unit)
      : undefined;

  const speaking =
    command.op === "say" && vn.cast !== null && command.who === vn.cast.who;
  const chapterLabel = (() => {
    const d = dossiers.find((x) => `exp:${x.unit}` === vn.chapter);
    if (!d) return vn.chapter === "final" ? "Cierre" : "Prólogo";
    return `${d.time} · ${d.title}`;
  })();
  const showHud = !hideUi && (command.op === "say" || command.op === "choice");

  return (
    <div class="vn-root">
      {roomDossier && roomQuestion?.evidence && (
        <div class={`vn-investigation ${roomVisible ? "" : "is-hidden"}`}>
          <InspectionRoom
            key={roomDossier.unit}
            evidence={roomQuestion.evidence}
            dossierCode={`EXP. ${roomQuestion.id}`}
            dossierTitle={roomDossier.title}
            time={roomDossier.time}
            terminal={roomDossier.terminal}
            active={roomVisible && !overlay}
            paused={Boolean(overlay)}
            roomMode={command.op === "arrive" ? "arrival" : "inspect"}
            objectiveHint={
              command.op === "arrive"
                ? `${arrivalCue ?? "Te buscan"} · Gira ${
                    command.channel === "intercom"
                      ? "a la derecha"
                      : "a la izquierda"
                  } y haz clic para atender`
                : `Investigación · Revisa la terminal: ${roomQuestion.evidence.label}`
            }
            attentionTarget={
              command.op === "arrive" ? command.channel : "terminal"
            }
            activeChannel={roomChannel}
            speakerName={roomSpeaker?.name ?? ""}
            arrivalCue={arrivalCue}
            muted={preferences.sfxVolume <= 0}
            sfxVolume={preferences.sfxVolume}
            textMode={textMode}
            centerRequest={0}
            onCloseTextMode={() => setTextMode(false)}
            onOpenPause={() => openOverlay("menu")}
            onInspect={(evidenceId) => {
              playSound("clue");
              setTextMode(false);
              notify(`Pista registrada · ${roomQuestion.evidence?.label}`);
              apply(inspect(script, vn, evidenceId, roomQuestion.evidence?.id));
            }}
            onAttendVentanilla={attend}
            onAttendIntercom={attend}
            onReturnToConversation={attend}
            onUserGesture={unlockAudio}
            propNouns={propNouns}
            onProp={onProp}
            diagnostics={preferences.diagnostics}
          />
          {curioNote && roomVisible && !overlay && (
            <aside key={curioNote.key} class="vn-curio" role="status">
              <span class="vn-curio-kicker">
                {curioNote.isNew ? "¡Curiosidad nueva! · " : ""}
                {curioNote.noun} · {curioNote.found}/{curiosities.length}
              </span>
              <p>{curioNote.text}</p>
            </aside>
          )}
          {command.op === "inspect" && !textMode && !overlay && (
            <button
              type="button"
              class="vn-investigation-text"
              onClick={() => {
                playSound("dossier");
                setTextMode(true);
              }}
            >
              Ver la evidencia como texto
            </button>
          )}
        </div>
      )}

      {!roomVisible && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: avanzar con clic es el gesto clásico; Espacio y Enter hacen lo mismo desde el teclado global.
        // biome-ignore lint/a11y/noStaticElementInteractions: el cuadro del escenario es la superficie de lectura.
        <div
          class={`vn-frame ${hideUi ? "is-ui-hidden" : ""}`}
          onClick={(event) => {
            if (overlay || isInteractive(event.target)) return;
            if (
              event.target instanceof HTMLElement &&
              event.target.closest(".vn-paper, .vn-quickmenu, .vn-choices")
            )
              return;
            if (hideUi) {
              setHideUi(false);
              return;
            }
            advance();
          }}
          onContextMenu={(event) => {
            if (overlay) return;
            event.preventDefault();
            setHideUi((v) => !v);
          }}
          onWheel={(event) => {
            if (overlay) return;
            if (event.deltaY < 0 && vn.backlog.length) openOverlay("log");
          }}
        >
          <Stage
            bg={vn.bg}
            actor={vn.cast}
            speaking={speaking}
            lineKey={command.id}
            listening={
              command.op === "say" && command.who === "tu" && vn.cast !== null
            }
            onEmote={() => playSound("emote")}
            dimmed={
              command.op === "choice" ||
              command.op === "explain" ||
              command.op === "verdict" ||
              command.op === "ending"
            }
          />

          {showHud && (
            <header class="vn-hud">
              <span class="vn-hud-chapter">{chapterLabel}</span>
              <span class="vn-hud-place">{backdrops[vn.bg].place}</span>
              {!demo && (
                <span class="vn-hud-progress">
                  {vn.answers.length}/{questions.length}
                </span>
              )}
              {score.steps.length > 0 && (
                <span
                  class="vn-hud-trust"
                  title="Confianza del equipo en tus decisiones"
                >
                  Confianza
                  <i aria-hidden="true">
                    <b style={{ width: `${score.trust}%` }} />
                  </i>
                  {score.trust} %
                </span>
              )}
              {score.streak >= 2 && (
                <span class="vn-hud-streak" key={score.streak}>
                  Racha ×{score.streak}
                </span>
              )}
              {score.steps.length > 0 && (
                <span class="vn-hud-points">{score.points} pts</span>
              )}
              {skipping && <span class="vn-hud-flag">Saltando ▸▸</span>}
              {auto && <span class="vn-hud-flag">Auto</span>}
            </header>
          )}

          {command.op === "say" && !hideUi && (
            <TextBox
              who={command.who}
              text={command.text}
              shown={reveal.shown}
              done={reveal.done}
              actions={quickActions}
            />
          )}

          {command.op === "choice" && choiceQuestion && !hideUi && (
            <ChoiceMenu
              question={choiceQuestion}
              hasClue={Boolean(
                choiceQuestion.evidence &&
                  vn.clues.includes(choiceQuestion.evidence.id),
              )}
              onHover={() => playSound("hover")}
              onChoose={(choiceId) => {
                playSound("click");
                apply(
                  choose(script, vn, choiceId, choiceQuestion.evidence?.id),
                );
              }}
            />
          )}

          {command.op === "chapter" && (
            <ChapterCard
              index={command.index}
              total={command.total}
              unit={command.unit}
              title={command.title}
              day={command.day}
              time={command.time}
              demo={demo}
              onContinue={advance}
            />
          )}

          {command.op === "explain" && choiceQuestion && explainChoice && (
            <ExplainCard
              question={choiceQuestion}
              choice={explainChoice}
              step={score.steps.find((x) => x.questionId === choiceQuestion.id)}
              onSound={playSound}
              onContinue={() => {
                playSound("dialogue");
                apply(proceed(script, vn));
              }}
            />
          )}

          {command.op === "verdict" && verdictDossier && (
            <VerdictScreen
              dossier={verdictDossier}
              log={log}
              score={score}
              onSound={playSound}
              demo={demo}
              onContinue={() => {
                playSound("dossier");
                apply(proceed(script, vn));
              }}
            />
          )}

          {ending && (
            <EndingScreen
              ending={ending}
              dossiers={dossiers}
              log={log}
              score={score}
              demo={demo}
              unlocked={unlocked.length}
              totalEndings={endings.length}
              onRestart={restart}
              onTitle={toTitle}
            />
          )}

          {hideUi && (
            <p class="vn-hidden-hint">Interfaz oculta · clic para mostrar</p>
          )}
        </div>
      )}

      {toast && (
        <p class="vn-toast" role="status">
          {toast}
        </p>
      )}

      {overlay === "menu" && (
        <GameMenu
          items={menuItems}
          onClose={() => setOverlay(null)}
          footer={
            <p class="vn-overlay-note">
              Atajos: Espacio o clic avanza · Ctrl salta · A automático · L
              historial · H oculta la interfaz
              {demo ? "" : " · F5/F9 guardado rápido"}
            </p>
          }
        />
      )}
      {(overlay === "save" || overlay === "load") && (
        <SaveLoadScreen
          mode={overlay}
          saves={saves}
          onSave={(slot) => {
            playSound("dossier");
            saveTo(slot);
          }}
          onLoad={loadFrom}
          onDelete={(slot) => {
            playSound("click");
            deleteSave(slot);
            setSaves(loadSaves());
          }}
          onClose={() => setOverlay(null)}
          onSound={playSound}
        />
      )}
      {overlay === "log" && (
        <BacklogScreen lines={vn.backlog} onClose={() => setOverlay(null)} />
      )}
      <PreferencesModal
        open={overlay === "prefs"}
        preferences={preferences}
        onChange={onPreferencesChange}
        onClose={() => setOverlay(null)}
        onSound={playSound}
        heading="Ajustes de lectura y audio"
        confirmLabel="Guardar y volver"
      />
    </div>
  );
}
