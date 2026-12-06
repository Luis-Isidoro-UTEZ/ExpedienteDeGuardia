import type { Evidence } from "../game/types";
import type { TerminalScreenContent } from "../three/scenes/inspectionRoom";

interface EvidencePanelProps {
  evidence: Evidence;
  terminalScreen: TerminalScreenContent;
  webglUnavailable: boolean;
  onConfirm: () => void;
  onBackToRoom?: () => void;
  onBackToTestimony: () => void;
}

export default function EvidencePanel({
  evidence,
  terminalScreen,
  webglUnavailable,
  onConfirm,
  onBackToRoom,
  onBackToTestimony,
}: EvidencePanelProps) {
  return (
    <section
      class="panel-stack"
      aria-label="Ficha textual equivalente de evidencia"
    >
      <p class="status-banner" role="status">
        {webglUnavailable
          ? "La vista 3D no está disponible en este navegador o dispositivo. Esta ficha textual presenta exactamente la misma evidencia."
          : "Ficha textual equivalente de la terminal en Caja 02."}
      </p>

      <div class="terminal-card">
        <p class="terminal-header">{terminalScreen.header}</p>
        <p class="terminal-subheader">{terminalScreen.subheader}</p>

        <ul class="terminal-charges">
          {terminalScreen.charges.map((charge, index) => (
            <li key={`${charge}-${index}`}>
              <code>{charge}</code>
              <span
                class={index === 1 ? "badge badge-amber" : "badge badge-mint"}
              >
                {index === 1 ? "DUPLICADO" : "AUTORIZADO"}
              </span>
            </li>
          ))}
        </ul>

        <div class="terminal-alert" role="note">
          <p class="alert-label">
            Pie de pantalla · Notificación ajena detectada
          </p>
          <p class="alert-text">{terminalScreen.thirdPartyAlert}</p>
        </div>
      </div>

      <div class="finding-box">
        <p class="section-kebab">{evidence.label}</p>
        <p>{evidence.finding}</p>
      </div>

      <div class="action-bar">
        <button type="button" class="btn-primary" onClick={onConfirm}>
          Registrar pista y pasar a decidir
        </button>
        {!webglUnavailable && onBackToRoom && (
          <button type="button" class="btn-secondary" onClick={onBackToRoom}>
            Volver a la vista 3D
          </button>
        )}
        <button type="button" class="btn-ghost" onClick={onBackToTestimony}>
          Volver al testimonio
        </button>
      </div>
    </section>
  );
}
