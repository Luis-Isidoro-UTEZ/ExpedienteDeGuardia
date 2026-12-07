import { useEffect, useRef, useState } from "preact/hooks";
import type { Evidence } from "../game/types";
import type { FocusedTarget } from "../three/interaction";
import type {
  AttentionTarget,
  InspectionRoomController,
  SceneMetrics,
  TerminalScreenContent,
} from "../three/scenes/inspectionRoom";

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
  speakerName: string;
  muted: boolean;
  textMode: boolean;
  centerRequest: number;
  onCloseTextMode: () => void;
  onOpenPause: () => void;
  onInspect: (id: string) => void;
  onAttendVentanilla: () => void;
  onAttendIntercom: () => void;
  onReturnToConversation: () => void;
  onUserGesture?: () => void;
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
  speakerName,
  muted,
  textMode,
  centerRequest,
  onCloseTextMode,
  onOpenPause,
  onInspect,
  onAttendVentanilla,
  onAttendIntercom,
  onReturnToConversation,
  onUserGesture,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLHeadingElement>(null);
  const controller = useRef<InspectionRoomController | null>(null);
  const initialMute = useRef(muted);
  const activeRef = useRef(active && !paused);
  const callbacksRef = useRef({
    onAttendVentanilla,
    onAttendIntercom,
    onUserGesture,
  });
  callbacksRef.current = {
    onAttendVentanilla,
    onAttendIntercom,
    onUserGesture,
  };
  activeRef.current = active && !paused && !textMode;

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [found, setFound] = useState(false);
  const [dossierPeek, setDossierPeek] = useState(false);
  const [focused, setFocused] = useState<FocusedTarget | null>(null);
  const [metrics, setMetrics] = useState<SceneMetrics | null>(null);
  const [flashAmber, setFlashAmber] = useState(false);
  const [transitioningOut, setTransitioningOut] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let mounted = true;
    const fail = (event?: Event) => {
      event?.preventDefault();
      if (!mounted) return;
      controller.current?.dispose();
      controller.current = null;
      setFailed(true);
    };
    element.addEventListener("webglcontextlost", fail);
    import("../three/scenes/inspectionRoom")
      .then(({ mountInspectionRoom }) => {
        if (!mounted) return;
        const instance = mountInspectionRoom(element, {
          inspectionPoints: [evidence],
          initialMuted: initialMute.current,
          initialAttention: attentionTarget,
          terminalContent: terminal,
          dossierCode,
          dossierTitle,
          time,
          onSelect: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setDossierPeek(false);
            setFound(true);
            setFlashAmber(true);
          },
          onInspectDossier: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setDossierPeek(true);
          },
          onAttendVentanilla: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setDossierPeek(false);
            setTransitioningOut(true);
            window.setTimeout(() => {
              if (!mounted) return;
              setTransitioningOut(false);
              callbacksRef.current.onAttendVentanilla();
            }, 260);
          },
          onAttendIntercom: () => {
            if (!mounted) return;
            callbacksRef.current.onUserGesture?.();
            setDossierPeek(false);
            setTransitioningOut(true);
            window.setTimeout(() => {
              if (!mounted) return;
              setTransitioningOut(false);
              callbacksRef.current.onAttendIntercom();
            }, 260);
          },
          onFocusChange: (target) => {
            if (!mounted) return;
            setFocused(target);
          },
          onMetrics: (nextMetrics) => {
            if (!mounted) return;
            setMetrics(nextMetrics);
          },
        });
        instance.setActive(activeRef.current);
        controller.current = instance;
        setReady(true);
      })
      .catch(() => fail());

    return () => {
      mounted = false;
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
    if (ready) controller.current?.setMuted(muted);
  }, [muted, ready]);

  useEffect(() => {
    if (ready) controller.current?.setAttentionTarget(attentionTarget);
  }, [attentionTarget, ready]);

  useEffect(() => {
    if (ready) {
      controller.current?.setActive(
        active && !paused && !textMode && !failed && !transitioningOut,
      );
    }
  }, [active, paused, ready, textMode, failed, transitioningOut]);

  useEffect(() => {
    if (centerRequest > 0 && ready) {
      setFound(false);
      setDossierPeek(false);
      controller.current?.centerView();
    }
  }, [centerRequest, ready]);

  useEffect(() => {
    if (!active || paused) return;
    if (textMode || failed) fallback.current?.focus();
    else if (ready) canvas.current?.focus();
  }, [active, paused, ready, failed, textMode]);

  useEffect(() => {
    if (!active) {
      setFound(false);
      setDossierPeek(false);
      setFocused(null);
      setTransitioningOut(false);
      controller.current?.centerView();
    }
  }, [active]);

  const showExplorationLayer = active && !textMode && !failed;
  const showReticle =
    showExplorationLayer &&
    !paused &&
    !found &&
    !dossierPeek &&
    !transitioningOut;

  const isAmberTarget =
    focused && (focused.kind === "ventanilla" || focused.kind === "dossier");

  return (
    <>
      <canvas
        class="room-canvas"
        ref={canvas}
        tabIndex={showExplorationLayer && !paused && ready ? 0 : -1}
        aria-hidden={!active || failed}
        aria-label="Sala de guardia en 3D. Mueve el ratón o usa las flechas para mirar a la ventanilla, el escritorio o el intercomunicador; haz clic o pulsa Espacio para interactuar."
        onPointerDown={() => onUserGesture?.()}
      />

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
              {roomMode === "arrival" && (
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

              {roomMode === "free" && (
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
              <span class="tooltip-action">
                <kbd>{focused.keyHint}</kbd>
                <strong>{focused.verb}</strong>
              </span>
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
                  Contrasta las cifras en la terminal antes de dar tu respuesta.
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
                Mueve el ratón para mirar alrededor · Clic para interactuar
              </span>
              {metrics && (
                <span class="dock-metrics">
                  {metrics.triangles.toLocaleString("es-MX")} tris ·{" "}
                  {metrics.calls} calls
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {active && (textMode || failed) && (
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
