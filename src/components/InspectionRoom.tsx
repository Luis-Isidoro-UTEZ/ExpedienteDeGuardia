import { useEffect, useRef, useState } from "preact/hooks";
import type { Evidence } from "../game/types";
import type {
  InspectionRoomController,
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
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [text, setText] = useState(false);
  const [found, setFound] = useState(false);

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
        controller.current = mountInspectionRoom(element, {
          inspectionPoints: [evidence],
          initialMuted: initialMute.current,
          terminalContent: terminal,
          dossierCode,
          dossierTitle,
          time,
          onSelect: () => setFound(true),
        });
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
    if (ready) controller.current?.setMuted(muted);
  }, [muted, ready]);

  useEffect(() => {
    if (!active) return;
    if (text || failed) fallback.current?.focus();
    else if (ready) canvas.current?.focus();
  }, [active, ready, failed, text]);

  useEffect(() => {
    if (!active) {
      setText(false);
      setFound(false);
      controller.current?.centerView();
    }
  }, [active]);

  return (
    <>
      <canvas
        class="room-canvas"
        ref={canvas}
        tabIndex={active && ready && !failed ? 0 : -1}
        aria-hidden={!active || failed}
        aria-label="Sala de guardia. Arrastra o usa las flechas para mirar y Enter para acercar la terminal."
      />
      {active && (
        <section class="inspection-hud" aria-label="Inspección">
          {text || failed ? (
            <div class="terminal-card">
              <h2 ref={fallback} tabIndex={-1}>
                {evidence.label}
              </h2>
              {failed && (
                <p>
                  La sala 3D no está disponible. Puedes consultar el mismo
                  registro aquí.
                </p>
              )}
              <p class="terminal-header">{terminal.header}</p>
              <ul>
                {terminal.charges.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p>{terminal.thirdPartyAlert}</p>
              <p>{evidence.finding}</p>
            </div>
          ) : (
            <div class="inspection-readout" role="status">
              <strong>
                {found ? evidence.label : "Inspecciona la terminal"}
              </strong>
              <p>
                {found
                  ? evidence.finding
                  : "Arrastra para mirar alrededor. Selecciona la pantalla para acercarla."}
              </p>
            </div>
          )}
          <div class="hud-controls">
            {!failed && !text && (
              <>
                <button
                  type="button"
                  class="btn-secondary"
                  disabled={!ready}
                  aria-label="Girar a la izquierda"
                  onClick={() => controller.current?.rotateBy(0.2, 0)}
                >
                  ←
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  disabled={!ready}
                  onClick={() => controller.current?.centerView()}
                >
                  Centrar
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  disabled={!ready}
                  aria-label="Girar a la derecha"
                  onClick={() => controller.current?.rotateBy(-0.2, 0)}
                >
                  →
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  aria-pressed={muted}
                  onClick={onMute}
                >
                  {muted ? "Activar sonido" : "Silenciar"}
                </button>
              </>
            )}
            {!failed && (
              <button
                type="button"
                class="btn-secondary"
                onClick={() => setText(!text)}
              >
                {text ? "Volver a la sala" : "Leer registro"}
              </button>
            )}
            <button type="button" class="btn-ghost" onClick={onBack}>
              Volver al diálogo
            </button>
            {(found || text || failed) && (
              <button
                type="button"
                class="btn-primary"
                onClick={() => onInspect(evidence.id)}
              >
                Registrar pista
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
