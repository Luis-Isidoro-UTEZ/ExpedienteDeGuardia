import { useEffect, useRef, useState } from "preact/hooks";
import { setDiagnostic } from "../game/diagnostics";
import type { Evidence } from "../game/types";
import type { FocusedTarget } from "../three/interaction";
import type {
  AttentionTarget,
  InspectionRoomController,
  SceneMetrics,
  TerminalScreenContent,
} from "../three/scenes/inspectionRoom";
import LoadingScreen from "./LoadingScreen";
import TerminalAppView from "./TerminalAppView";

export type RoomMode = "arrival" | "inspect" | "free";

interface Props {
  evidence: Evidence;
  dossierCode: string;
  dossierTitle: string;
  time: string;
  terminal: TerminalScreenContent;
  active: boolean;
  paused: boolean;
  roomMode: RoomMode;
  objectiveHint: string;
  attentionTarget: AttentionTarget;
  activeChannel: "ventanilla" | "intercom";
  speakerName: string;
  /** Texto del aviso lateral durante la llegada; por defecto, el canal. */
  arrivalCue?: string;
  muted: boolean;
  sfxVolume?: number;
  textMode: boolean;
  centerRequest: number;
  onRegisterLock?: (fn: (() => void) | null) => void;
  onRegisterCenter?: (fn: (() => void) | null) => void;
  onCloseTextMode: () => void;
  onOpenPause: () => void;
  onInspect: (id: string) => void;
  onAttendVentanilla: () => void;
  onAttendIntercom: () => void;
  onReturnToConversation: () => void;
  onSceneReadyChange?: (ready: boolean) => void;
  onUserGesture?: () => void;
  propNouns?: Record<string, string>;
  onProp?: (id: string) => void;
  /** Modo diagnóstico de Ajustes: muestra triángulos y llamadas de dibujo. */
  diagnostics?: boolean;
}

export default function InspectionRoom({
  evidence,
  dossierCode,
  dossierTitle,
  time,
  terminal,
  active,
  paused,
  roomMode,
  objectiveHint,
  attentionTarget,
  activeChannel,
  speakerName,
  arrivalCue,
  muted,
  sfxVolume = 85,
  textMode,
  centerRequest,
  onRegisterLock,
  onRegisterCenter,
  onCloseTextMode,
  onOpenPause,
  onInspect,
  onAttendVentanilla,
  onAttendIntercom,
  onReturnToConversation,
  onSceneReadyChange,
  onUserGesture,
  diagnostics = false,
  propNouns,
  onProp,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLHeadingElement>(null);
  const controller = useRef<InspectionRoomController | null>(null);
  const initialMute = useRef(muted);
  const initialSfxVol = useRef(sfxVolume);
  const activeRef = useRef(active && !paused && !textMode);
  const attentionRef = useRef<AttentionTarget>(attentionTarget);
  attentionRef.current = attentionTarget;
  const activeChannelRef = useRef<"ventanilla" | "intercom">(activeChannel);
  activeChannelRef.current = activeChannel;
  const propRef = useRef({ propNouns, onProp });
  propRef.current = { propNouns, onProp };
  const speakerRef = useRef(speakerName);
  speakerRef.current = speakerName;
  const callbacksRef = useRef({
    onAttendVentanilla,
    onAttendIntercom,
    onOpenPause,
    onSceneReadyChange,
    onUserGesture,
    onRegisterLock,
    onRegisterCenter,
  });
  callbacksRef.current = {
    onAttendVentanilla,
    onAttendIntercom,
    onOpenPause,
    onSceneReadyChange,
    onUserGesture,
    onRegisterLock,
    onRegisterCenter,
  };
  activeRef.current = active && !paused && !textMode;

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [sceneLoaded, setSceneLoaded] = useState(false);
  const [loadPercent, setLoadPercent] = useState(12);
  const [loadLabel, setLoadLabel] = useState("CARGANDO MODELOS 3D...");
  const [pointerLocked, setPointerLocked] = useState(false);
  const [found, setFound] = useState(false);
  const [dossierPeek, setDossierPeek] = useState(false);
  const [wrongChannelMsg, setWrongChannelMsg] = useState<string | null>(null);
  const [focused, setFocused] = useState<FocusedTarget | null>(null);
  const [metrics, setMetrics] = useState<SceneMetrics | null>(null);
  const [flashAmber, setFlashAmber] = useState(false);
  const [transitioningOut, setTransitioningOut] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let mounted = true;
    setSceneLoaded(false);
    setLoadPercent(12);
    setLoadLabel("CARGANDO MODELOS 3D...");
    callbacksRef.current.onSceneReadyChange?.(false);

    const fail = (event?: Event) => {
      event?.preventDefault();
      if (!mounted) return;
      controller.current?.dispose();
      controller.current = null;
      setFailed(true);
      setSceneLoaded(true);
      callbacksRef.current.onSceneReadyChange?.(true);
    };
    element.addEventListener("webglcontextlost", fail);
    import("../three/scenes/inspectionRoom")
      .then(({ mountInspectionRoom }) => {
        if (!mounted) return;
        const instance = mountInspectionRoom(element, {
          inspectionPoints: [evidence],
          initialMuted: initialMute.current,
          initialSfxVolume: initialSfxVol.current,
          initialAttention: attentionRef.current,
          initialActiveChannel: activeChannelRef.current,
          terminalContent: terminal,
          propNouns: propRef.current.propNouns,
          onProp: (id) => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            propRef.current.onProp?.(id);
          },
          dossierCode,
          dossierTitle,
          time,
          onLoadProgress: (pct, lbl) => {
            if (!mounted) return;
            setLoadPercent(pct);
            setLoadLabel(lbl);
          },
          onReady: () => {
            if (!mounted) return;
            setLoadPercent(100);
            setSceneLoaded(true);
            callbacksRef.current.onSceneReadyChange?.(true);
          },
          onPointerLockChange: (locked) => {
            if (!mounted) return;
            setPointerLocked(locked);
          },
          onPointerLockEscape: () => {
            if (!mounted) return;
            callbacksRef.current.onOpenPause();
          },
          onSelect: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setDossierPeek(false);
            setWrongChannelMsg(null);
            setFound(true);
            setFlashAmber(true);
          },
          onInspectDossier: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setWrongChannelMsg(null);
            setDossierPeek(true);
          },
          onAttendVentanilla: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            if (activeChannelRef.current !== "ventanilla") {
              setWrongChannelMsg(
                "Nadie espera en la ventanilla · Contesta el intercomunicador a tu derecha.",
              );
              return;
            }
            setDossierPeek(false);
            setWrongChannelMsg(null);
            setTransitioningOut(true);
            window.setTimeout(() => {
              if (!mounted) return;
              setTransitioningOut(false);
              callbacksRef.current.onAttendVentanilla();
            }, 240);
          },
          onAttendIntercom: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            if (activeChannelRef.current !== "intercom") {
              setWrongChannelMsg(
                "La línea del intercom está libre · Atiende la ventanilla a tu izquierda.",
              );
              return;
            }
            setDossierPeek(false);
            setWrongChannelMsg(null);
            setTransitioningOut(true);
            window.setTimeout(() => {
              if (!mounted) return;
              setTransitioningOut(false);
              callbacksRef.current.onAttendIntercom();
            }, 240);
          },
          onBlocked: (kind) => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            const channel = activeChannelRef.current;
            const waiting = attentionRef.current;
            const who = speakerRef.current;
            const channelName =
              channel === "intercom" ? "el intercomunicador" : "la ventanilla";
            if (kind === "evidence" || kind === "dossier") {
              setWrongChannelMsg(
                `${who} está esperando · Primero atiende ${channelName}.`,
              );
            } else if (waiting === "terminal" && kind === channel) {
              setWrongChannelMsg(
                `${who} espera tu respuesta · Antes revisa la terminal.`,
              );
            } else if (kind === "ventanilla") {
              setWrongChannelMsg(
                "Nadie espera en la ventanilla · Contesta el intercomunicador a tu derecha.",
              );
            } else {
              setWrongChannelMsg(
                "La línea del intercom está libre · Atiende la ventanilla a tu izquierda.",
              );
            }
          },
          onFocusChange: (target) => {
            if (!mounted) return;
            setFocused(target);
          },
          onMetrics: (nextMetrics) => {
            if (!mounted) return;
            setMetrics(nextMetrics);
            setDiagnostic(
              "Sala 3D",
              `${nextMetrics.triangles} triángulos · ${nextMetrics.calls} llamadas de dibujo`,
            );
          },
        });
        instance.setActive(activeRef.current, !sceneLoaded);
        controller.current = instance;
        callbacksRef.current.onRegisterLock?.(() =>
          instance.requestPointerLock(),
        );
        callbacksRef.current.onRegisterCenter?.(() => {
          setFound(false);
          setDossierPeek(false);
          setTransitioningOut(false);
          setWrongChannelMsg(null);
          instance.centerView();
        });
        if (activeRef.current) {
          instance.requestPointerLock();
        }
        setReady(true);
      })
      .catch(() => fail());

    return () => {
      mounted = false;
      callbacksRef.current.onRegisterLock?.(null);
      callbacksRef.current.onRegisterCenter?.(null);
      element.removeEventListener("webglcontextlost", fail);
      controller.current?.dispose();
      controller.current = null;
    };
  }, [dossierCode, dossierTitle, time, evidence, terminal]);

  useEffect(() => {
    if (!flashAmber) return;
    const timer = window.setTimeout(() => setFlashAmber(false), 750);
    return () => window.clearTimeout(timer);
  }, [flashAmber]);

  useEffect(() => {
    if (!wrongChannelMsg) return;
    const timer = window.setTimeout(() => setWrongChannelMsg(null), 3200);
    return () => window.clearTimeout(timer);
  }, [wrongChannelMsg]);

  useEffect(() => {
    if (ready) controller.current?.setMuted(muted);
  }, [muted, ready]);

  useEffect(() => {
    if (ready) controller.current?.setSfxVolume(sfxVolume);
  }, [sfxVolume, ready]);

  useEffect(() => {
    if (ready) controller.current?.setRendering(active);
  }, [active, ready]);

  useEffect(() => {
    if (ready) controller.current?.setAttentionTarget(attentionTarget);
  }, [attentionTarget, ready]);

  useEffect(() => {
    if (ready) controller.current?.setActiveChannel(activeChannel);
  }, [activeChannel, ready]);

  useEffect(() => {
    if (ready) {
      const canControl =
        active &&
        sceneLoaded &&
        !paused &&
        !textMode &&
        !failed &&
        !transitioningOut &&
        !found &&
        !dossierPeek;
      const keepLockWhileLoading =
        active && !sceneLoaded && !paused && !textMode && !failed;
      controller.current?.setActive(canControl, keepLockWhileLoading);
    }
  }, [
    active,
    sceneLoaded,
    paused,
    ready,
    textMode,
    failed,
    transitioningOut,
    found,
    dossierPeek,
  ]);

  useEffect(() => {
    if (centerRequest > 0 && ready) {
      setFound(false);
      setDossierPeek(false);
      setTransitioningOut(false);
      setWrongChannelMsg(null);
      controller.current?.centerView();
    }
  }, [centerRequest, ready]);

  useEffect(() => {
    if (roomMode === "arrival" && ready) {
      setFound(false);
      setDossierPeek(false);
      setTransitioningOut(false);
      controller.current?.centerView();
    }
  }, [roomMode, ready]);

  useEffect(() => {
    if (!active || paused || !sceneLoaded) return;
    if (textMode || failed) {
      fallback.current?.focus();
    } else if (ready) {
      canvas.current?.focus();
      if (!found && !dossierPeek) {
        controller.current?.requestPointerLock();
      }
    }
  }, [
    active,
    paused,
    sceneLoaded,
    ready,
    failed,
    textMode,
    found,
    dossierPeek,
  ]);

  useEffect(() => {
    if (!active) {
      setFound(false);
      setDossierPeek(false);
      setFocused(null);
      setWrongChannelMsg(null);
      setTransitioningOut(false);
      controller.current?.exitPointerLock();
      controller.current?.centerView();
    }
  }, [active]);

  const showExplorationLayer = active && sceneLoaded && !textMode && !failed;
  const showReticle =
    showExplorationLayer &&
    !paused &&
    !found &&
    !dossierPeek &&
    !transitioningOut;

  // Etiqueta honesta cuando el objeto apuntado no responde en este momento.
  const blockedVerb = !focused
    ? null
    : roomMode === "arrival" &&
        (focused.kind === "evidence" || focused.kind === "dossier")
      ? `Primero atiende a ${speakerName}`
      : roomMode === "arrival" &&
          (focused.kind === "ventanilla" || focused.kind === "intercom") &&
          focused.kind !== attentionTarget
        ? "Nadie espera aquí"
        : roomMode === "inspect" &&
            (focused.kind === "ventanilla" || focused.kind === "intercom")
          ? focused.kind === activeChannel
            ? "Primero revisa la terminal"
            : "Nadie espera aquí"
          : null;

  const isAmberTarget =
    focused && (focused.kind === "ventanilla" || focused.kind === "dossier");

  return (
    <>
      <canvas
        class={`room-canvas ${showReticle && pointerLocked ? "is-fps-active" : ""}`}
        ref={canvas}
        tabIndex={showExplorationLayer && !paused && ready ? 0 : -1}
        aria-hidden={!active || failed}
        aria-label="Sala de guardia en 3D. Mueve el ratón para mirar la ventanilla, la terminal o el intercomunicador; pulsa Escape para pausar."
        onPointerDown={() => onUserGesture?.()}
      />

      {active && !sceneLoaded && !failed && !textMode && (
        <LoadingScreen percent={loadPercent} label={loadLabel} />
      )}

      {showExplorationLayer && (
        <div
          class={`inspection-stage ${flashAmber ? "is-evidence-flash" : ""} ${
            transitioningOut ? "is-dolly-fade" : ""
          }`}
        >
          {/* Barra superior minimalista y no invasiva */}
          <div class="room-top-bar">
            {!found && !dossierPeek ? (
              <div class="room-objective-pill" role="status">
                <span class="objective-dot" aria-hidden="true" />
                <span class="objective-time">{time}</span>
                <span class="objective-text">{objectiveHint}</span>
              </div>
            ) : (
              <span />
            )}

            <div class="room-top-actions">
              {roomMode === "arrival" && !pointerLocked && (
                <button
                  type="button"
                  class="room-pill-btn is-amber"
                  disabled={!ready}
                  onClick={() => {
                    onUserGesture?.();
                    if (attentionTarget === "intercom") {
                      controller.current?.focusIntercom();
                    } else {
                      controller.current?.focusVentanilla();
                    }
                  }}
                >
                  {attentionTarget === "intercom"
                    ? "Contestar intercom →"
                    : "Atender ventanilla →"}
                </button>
              )}

              {roomMode === "free" && !pointerLocked && (
                <button
                  type="button"
                  class="room-pill-btn"
                  onClick={() => {
                    onUserGesture?.();
                    onReturnToConversation();
                  }}
                >
                  Volver con {speakerName} →
                </button>
              )}

              <button
                type="button"
                class="room-pill-btn"
                onClick={() => {
                  onUserGesture?.();
                  onOpenPause();
                }}
              >
                Pausa <kbd>Esc</kbd>
              </button>
            </div>
          </div>

          {/* Indicador direccional discreto de hacia dónde mirar (ventanilla izquierda / intercom derecha) */}
          {showReticle &&
            roomMode === "arrival" &&
            attentionTarget === "ventanilla" &&
            focused?.kind !== "ventanilla" && (
              <div class="edge-cue is-left" aria-hidden="true">
                <span class="edge-arrow">‹</span>
                <span>{arrivalCue ?? "Tocan la ventanilla"}</span>
              </div>
            )}

          {showReticle &&
            roomMode === "arrival" &&
            attentionTarget === "intercom" &&
            focused?.kind !== "intercom" && (
              <div class="edge-cue is-right" aria-hidden="true">
                <span>{arrivalCue ?? "Suena el intercom"}</span>
                <span class="edge-arrow">›</span>
              </div>
            )}

          {/* Aviso breve si se intenta atender el canal inactivo */}
          {wrongChannelMsg && (
            <aside class="channel-toast" role="status">
              {wrongChannelMsg}
            </aside>
          )}

          {/* Retícula central mínima reactiva (Ref. A) */}
          {showReticle && (
            <div
              class={`reticle ${focused ? "is-locked" : ""} ${
                isAmberTarget ? "is-amber" : ""
              }`}
              aria-hidden="true"
            />
          )}

          {/* Tooltip contextual bicolor flotante sobre el objeto enfocado (Ref. B) */}
          {showReticle && focused && (
            <div
              class="inspect-tooltip"
              style={{
                left: `${focused.screenX}%`,
                top: `${focused.screenY}%`,
              }}
              aria-hidden="true"
            >
              <span class="tooltip-noun">{focused.noun}</span>
              {blockedVerb ? (
                <span class="tooltip-action is-blocked">
                  <strong>{blockedVerb}</strong>
                </span>
              ) : (
                <span class="tooltip-action">
                  <kbd>{focused.keyHint}</kbd>
                  <strong>{focused.verb}</strong>
                </span>
              )}
            </div>
          )}

          {/* Notificación breve al localizar evidencia en la terminal */}
          {found && (
            <aside class="evidence-toast" role="status">
              <span class="toast-kicker">Evidencia localizada</span>
              <strong>{evidence.label}</strong>
              <span class="toast-code">{dossierCode}</span>
            </aside>
          )}

          {/* Confirmación limpia al ampliar terminal */}
          {found && (
            <section
              class="inspection-confirm"
              aria-label="Hallazgo de evidencia"
            >
              <div class="confirm-body">
                <p class="section-kebab">Pista verificada · {evidence.label}</p>
                <p class="confirm-text">{evidence.finding}</p>
              </div>
              <div class="confirm-actions">
                {roomMode === "inspect" ? (
                  <button
                    type="button"
                    class="btn-primary btn-amber"
                    onClick={() => onInspect(evidence.id)}
                  >
                    Responder a {speakerName} <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    class="btn-primary btn-amber"
                    onClick={() => {
                      setFound(false);
                      onReturnToConversation();
                    }}
                  >
                    Volver a la conversación <span aria-hidden="true">→</span>
                  </button>
                )}
                <button
                  type="button"
                  class="btn-secondary"
                  onClick={() => {
                    setFound(false);
                    controller.current?.centerView();
                    controller.current?.requestPointerLock();
                  }}
                >
                  Seguir mirando
                </button>
              </div>
            </section>
          )}

          {/* Nota breve al consultar el expediente físico */}
          {!found && dossierPeek && (
            <section
              class="inspection-confirm is-dossier-note"
              aria-label="Resumen del expediente físico"
            >
              <div class="confirm-body">
                <p class="section-kebab">
                  {dossierCode} · {time}
                </p>
                <p class="confirm-text">
                  <strong>{dossierTitle}.</strong> Carpeta del turno actual.
                  Busca en la terminal el registro «{evidence.label}» antes de
                  responder.
                </p>
              </div>
              <div class="confirm-actions">
                <button
                  type="button"
                  class="btn-primary"
                  onClick={() => controller.current?.focusTerminal()}
                >
                  Revisar terminal <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  onClick={() => {
                    setDossierPeek(false);
                    controller.current?.centerView();
                    controller.current?.requestPointerLock();
                  }}
                >
                  Seguir mirando
                </button>
              </div>
            </section>
          )}

          {/* Pie ultra-discreto sin botones invasivos */}
          {!found && !dossierPeek && (
            <div class="room-micro-footer">
              <span class="room-hint-whisper">
                {pointerLocked
                  ? "Mueve el ratón para mirar · Clic para interactuar · Esc para pausar"
                  : "Clic para mover la cámara · Esc para pausar"}
              </span>
              {diagnostics && metrics && (
                <span class="dock-metrics">
                  {metrics.triangles.toLocaleString("es-MX")} triángulos ·{" "}
                  {metrics.calls} llamadas de dibujo
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {active && (textMode || failed) && roomMode === "arrival" && (
        <section class="inspection-hud" aria-label="Llegada">
          <div class="terminal-card">
            <p class="section-kebab">
              {time} · {dossierTitle}
            </p>
            <h2 ref={fallback} tabIndex={-1}>
              {arrivalCue ?? speakerName}
            </h2>
            {failed && (
              <p class="status-banner">
                La sala 3D no está disponible en este dispositivo.
              </p>
            )}
          </div>
          <div class="hud-controls">
            <button
              type="button"
              class="btn-primary btn-amber"
              onClick={() => {
                onCloseTextMode();
                onReturnToConversation();
              }}
            >
              {activeChannel === "intercom"
                ? "Contestar el intercomunicador"
                : "Atender"}{" "}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      )}

      {active && (textMode || failed) && roomMode !== "arrival" && (
        <section
          class="inspection-hud"
          aria-label="Ficha textual equivalente de evidencia"
        >
          <div class="terminal-card">
            <p class="section-kebab">
              {dossierCode} · Registro accesible equivalente
            </p>
            <h2 ref={fallback} tabIndex={-1}>
              {evidence.label}
            </h2>
            {failed && (
              <p class="status-banner">
                La sala 3D no está disponible en este dispositivo. Esta ficha
                contiene exactamente la misma evidencia.
              </p>
            )}
            {terminal.app ? (
              <TerminalAppView
                app={terminal.app}
                title={terminal.window ?? terminal.header}
              />
            ) : (
              <>
                <p class="terminal-header">{terminal.header}</p>
                <p class="terminal-subheader">{terminal.subheader}</p>
                <ul class="terminal-charges">
                  {terminal.charges.map((line) => (
                    <li key={line}>
                      <code>{line}</code>
                    </li>
                  ))}
                </ul>
                <div class="terminal-alert" role="note">
                  <p class="alert-label">Dato relevante del registro</p>
                  <p class="alert-text">{terminal.thirdPartyAlert}</p>
                </div>
              </>
            )}
            <p class="confirm-text">{evidence.finding}</p>
          </div>
          <div class="hud-controls">
            {roomMode === "inspect" ? (
              <button
                type="button"
                class="btn-primary btn-amber"
                onClick={() => {
                  onCloseTextMode();
                  onInspect(evidence.id);
                }}
              >
                Registrar pista y responder <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                type="button"
                class="btn-primary btn-amber"
                onClick={() => {
                  onCloseTextMode();
                  onReturnToConversation();
                }}
              >
                Ir a la conversación <span aria-hidden="true">→</span>
              </button>
            )}
            {!failed && (
              <button
                type="button"
                class="btn-secondary"
                onClick={onCloseTextMode}
              >
                Volver a la sala 3D
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
