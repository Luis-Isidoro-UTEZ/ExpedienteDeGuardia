import { useEffect, useRef, useState } from "preact/hooks";
import type { Evidence } from "../game/types";
import type { FocusedTarget } from "../three/interaction";
import type {
  InspectionRoomController,
  SceneMetrics,
  TerminalScreenContent,
} from "../three/scenes/inspectionRoom";

interface Props {
  evidence: Evidence;
  dossierCode: string;
  dossierTitle: string;
  time: string;
  terminal: TerminalScreenContent;
  active: boolean;
  muted: boolean;
  onMute: () => void;
  onInspect: (id: string) => void;
  onBack: () => void;
}

export default function InspectionRoom({
  evidence,
  dossierCode,
  dossierTitle,
  time,
  terminal,
  active,
  muted,
  onMute,
  onInspect,
  onBack,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLHeadingElement>(null);
  const controller = useRef<InspectionRoomController | null>(null);
  const initialMute = useRef(muted);
  const activeRef = useRef(active);
  activeRef.current = active;

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [text, setText] = useState(false);
  const [found, setFound] = useState(false);
  const [dossierPeek, setDossierPeek] = useState(false);
  const [focused, setFocused] = useState<FocusedTarget | null>(null);
  const [metrics, setMetrics] = useState<SceneMetrics | null>(null);
  const [flashAmber, setFlashAmber] = useState(false);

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
          terminalContent: terminal,
          dossierCode,
          dossierTitle,
          time,
          onSelect: () => {
            if (!mounted) return;
            setDossierPeek(false);
            setFound(true);
            setFlashAmber(true);
          },
          onInspectDossier: () => {
            if (!mounted) return;
            setDossierPeek(true);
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
    if (ready) controller.current?.setActive(active && !text && !failed);
  }, [active, ready, text, failed]);

  useEffect(() => {
    if (!active) return;
    if (text || failed) fallback.current?.focus();
    else if (ready) canvas.current?.focus();
  }, [active, ready, failed, text]);

  useEffect(() => {
    if (!active) {
      setText(false);
      setFound(false);
      setDossierPeek(false);
      setFocused(null);
      controller.current?.centerView();
    }
  }, [active]);

  const showExplorationLayer = active && !text && !failed;
  const showReticle = showExplorationLayer && !found && !dossierPeek;

  return (
    <>
      <canvas
        class="room-canvas"
        ref={canvas}
        tabIndex={showExplorationLayer && ready ? 0 : -1}
        aria-hidden={!active || failed}
        aria-label="Sala de guardia en 3D. Arrastra o usa las flechas para mirar alrededor; pulsa Espacio o Enter para revisar la terminal."
      />

      {showExplorationLayer && (
        <div
          class={`inspection-stage ${flashAmber ? "is-evidence-flash" : ""}`}
        >
          {/* Retícula central reactiva (Ref. A) */}
          {showReticle && (
            <div
              class={`reticle ${focused ? "is-locked" : ""} ${
                focused && !focused.isEvidence ? "is-amber" : ""
              }`}
              aria-hidden="true"
            />
          )}

          {/* Tooltip contextual bicolor centrado sobre el objeto enfocado (Ref. B) */}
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

          {/* Notificación breve en esquina superior derecha al localizar evidencia */}
          {found && (
            <aside class="evidence-toast" role="status">
              <span class="toast-kicker">Evidencia localizada</span>
              <strong>{evidence.label}</strong>
              <span class="toast-code">{dossierCode}</span>
            </aside>
          )}

          {/* Confirmación compacta al ampliar terminal o abrir expediente físico */}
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
                <button
                  type="button"
                  class="btn-primary"
                  onClick={() => onInspect(evidence.id)}
                >
                  Registrar pista <span aria-hidden="true">→</span>
                </button>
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
                  <strong>{dossierTitle}.</strong> La carpeta resume el reporte
                  recibido. Contrasta los datos directamente en la terminal de
                  guardia.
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
                  Volver a vista
                </button>
              </div>
            </section>
          )}

          {/* Dock minimalista y accesible en el borde inferior sin tapar la sala */}
          <nav
            class="explore-dock"
            aria-label="Controles de exploración de la sala"
          >
            <div class="dock-group">
              <button
                type="button"
                class="dock-btn"
                onClick={onBack}
                aria-label="Volver al diálogo"
              >
                ‹ Diálogo
              </button>
              <button
                type="button"
                class="dock-btn"
                disabled={!ready}
                aria-label="Girar vista a la izquierda"
                onClick={() => controller.current?.rotateBy(0.22, 0)}
              >
                ←
              </button>
              <button
                type="button"
                class="dock-btn"
                disabled={!ready}
                onClick={() => {
                  setFound(false);
                  setDossierPeek(false);
                  controller.current?.centerView();
                }}
              >
                Centrar
              </button>
              <button
                type="button"
                class="dock-btn"
                disabled={!ready}
                aria-label="Girar vista a la derecha"
                onClick={() => controller.current?.rotateBy(-0.22, 0)}
              >
                →
              </button>
            </div>

            <div class="dock-group">
              {!found && (
                <button
                  type="button"
                  class="dock-btn dock-accent"
                  disabled={!ready}
                  onClick={() => controller.current?.focusTerminal()}
                >
                  <kbd>Espacio</kbd> Terminal
                </button>
              )}
              <button
                type="button"
                class="dock-btn"
                aria-pressed={muted}
                onClick={onMute}
              >
                {muted ? "Activar sonido" : "Silenciar"}
              </button>
              <button
                type="button"
                class="dock-btn"
                onClick={() => setText(true)}
              >
                Leer registro
              </button>
              {metrics && (
                <span class="dock-metrics">
                  {metrics.triangles.toLocaleString("es-MX")} tris ·{" "}
                  {metrics.calls} calls
                </span>
              )}
            </div>
          </nav>
        </div>
      )}

      {active && (text || failed) && (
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
            <button
              type="button"
              class="btn-primary"
              onClick={() => onInspect(evidence.id)}
            >
              Registrar pista <span aria-hidden="true">→</span>
            </button>
            {!failed && (
              <button
                type="button"
                class="btn-secondary"
                onClick={() => setText(false)}
              >
                Volver a la sala 3D
              </button>
            )}
            <button type="button" class="btn-ghost" onClick={onBack}>
              Volver al diálogo
            </button>
          </div>
        </section>
      )}
    </>
  );
}
