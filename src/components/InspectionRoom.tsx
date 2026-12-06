import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { Evidence } from "../game/types";
import type {
  InspectionRoomController,
  SceneMetrics,
  TerminalScreenContent,
} from "../three/scenes/inspectionRoom";
import EvidencePanel from "./EvidencePanel";

interface InspectionRoomProps {
  evidence: Evidence;
  dossierCode: string;
  dossierTitle: string;
  terminalScreen: TerminalScreenContent;
  onInspect: (evidenceId: string) => void;
  onBack: () => void;
}

export default function InspectionRoom({
  evidence,
  dossierCode,
  dossierTitle,
  terminalScreen,
  onInspect,
  onBack,
}: InspectionRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<InspectionRoomController | null>(null);
  const mutedRef = useRef(false);
  const submittedRef = useRef(false);

  const [status, setStatus] = useState("Cargando sala de guardia en 3D…");
  const [muted, setMuted] = useState(false);
  const [detectedId, setDetectedId] = useState<string | null>(null);
  const [showTextPanel, setShowTextPanel] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [metrics, setMetrics] = useState<SceneMetrics | null>(null);

  const confirmEvidence = useCallback(
    (evidenceId: string) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      onInspect(evidenceId);
    },
    [onInspect],
  );

  useEffect(() => {
    if (showTextPanel || webglFailed) return;
    const element = canvasRef.current;
    if (!element) return;

    let mounted = true;
    let controller: InspectionRoomController | null = null;

    import("../three/scenes/inspectionRoom")
      .then(({ mountInspectionRoom }) => {
        if (!mounted) return;
        controller = mountInspectionRoom(element, {
          inspectionPoints: [{ id: evidence.id, label: evidence.label }],
          initialMuted: mutedRef.current,
          terminalContent: terminalScreen,
          dossierCode,
          dossierTitle,
          onHover: (point) => {
            if (!mounted) return;
            if (point) {
              setStatus(
                `Objeto enfocado: ${point.label}. Haz clic para acercar la captura.`,
              );
            }
          },
          onSelect: (evidenceId) => {
            if (!mounted) return;
            setDetectedId(evidenceId);
            setStatus(
              "Captura ampliada. Revisa la notificación al pie de la pantalla y registra la pista.",
            );
          },
          onMetrics: (nextMetrics) => {
            if (mounted) setMetrics(nextMetrics);
          },
        });
        controllerRef.current = controller;
        setStatus(
          "Explora el escritorio (arrastra o usa las flechas / A y D) y selecciona la terminal de caja.",
        );
      })
      .catch(() => {
        if (!mounted) return;
        setWebglFailed(true);
        setShowTextPanel(true);
        setStatus(
          "La sala 3D no está disponible. Mostrando la ficha textual equivalente.",
        );
      });

    return () => {
      mounted = false;
      controllerRef.current = null;
      controller?.dispose();
    };
  }, [
    dossierCode,
    dossierTitle,
    evidence.id,
    evidence.label,
    showTextPanel,
    terminalScreen,
    webglFailed,
  ]);

  const toggleMute = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    controllerRef.current?.setMuted(nextMuted);
  };

  if (showTextPanel || webglFailed) {
    return (
      <EvidencePanel
        evidence={evidence}
        terminalScreen={terminalScreen}
        webglUnavailable={webglFailed}
        onConfirm={() => confirmEvidence(evidence.id)}
        onBackToRoom={
          webglFailed
            ? undefined
            : () => {
                setShowTextPanel(false);
              }
        }
        onBackToTestimony={onBack}
      />
    );
  }

  return (
    <div class="inspection">
      <p class="status-banner" role="status">
        {status}
      </p>

      <div
        class="inspection-toolbar"
        role="toolbar"
        aria-label="Controles de inspección 3D"
      >
        <div class="toolbar-group">
          <button
            type="button"
            class="btn-secondary"
            aria-label="Girar cámara a la izquierda"
            onClick={() => controllerRef.current?.rotateBy(0.2, 0)}
          >
            Izquierda
          </button>
          <button
            type="button"
            class="btn-secondary"
            aria-label="Centrar monitor"
            onClick={() => controllerRef.current?.centerView()}
          >
            Centrar
          </button>
          <button
            type="button"
            class="btn-secondary"
            aria-label="Girar cámara a la derecha"
            onClick={() => controllerRef.current?.rotateBy(-0.2, 0)}
          >
            Derecha
          </button>
        </div>

        <div class="toolbar-group">
          <button
            type="button"
            class="btn-secondary"
            aria-pressed={muted}
            onClick={toggleMute}
          >
            {muted ? "Activar sonido" : "Silenciar sonido"}
          </button>
          <button
            type="button"
            class="btn-secondary"
            onClick={() => setShowTextPanel(true)}
          >
            Ver ficha textual equivalente
          </button>
          <button type="button" class="btn-ghost" onClick={onBack}>
            Volver al testimonio
          </button>
        </div>
      </div>

      <div class="canvas-frame">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          tabIndex={0}
          aria-label="Sala de guardia en 3D. Arrastra o usa las flechas y las teclas A o D para mirar alrededor; selecciona el monitor de Caja 02 o pulsa Enter para inspeccionar."
        />
      </div>

      {detectedId ? (
        <section class="finding-callout" aria-label="Hallazgo detectado">
          <p class="section-kebab">Pista localizada en la terminal</p>
          <p>{evidence.finding}</p>
          <div class="action-bar">
            <button
              type="button"
              class="btn-primary"
              onClick={() => confirmEvidence(detectedId)}
            >
              Registrar pista y pasar a decidir
            </button>
          </div>
        </section>
      ) : (
        <p class="hint-text">
          Sugerencia: haz clic directamente sobre la pantalla de Caja 02 para
          acercar la captura o usa «Ver ficha textual equivalente» con teclado.
        </p>
      )}

      {metrics && (
        <p class="scene-metrics">
          Rendimiento 3D: {metrics.triangles.toLocaleString("es-MX")} triángulos
          activos · {metrics.calls} llamadas de dibujo
        </p>
      )}
    </div>
  );
}
