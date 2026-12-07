interface LoadingScreenProps {
  percent: number;
  label: string;
  fadingOut?: boolean;
  musicEnabled?: boolean;
  onToggleMusic?: () => void;
  onToggleFullscreen?: () => void;
}

export default function LoadingScreen({
  percent,
  label,
  fadingOut = false,
  musicEnabled,
  onToggleMusic,
  onToggleFullscreen,
}: LoadingScreenProps) {
  const safePercent = Math.min(100, Math.max(0, Math.round(percent)));

  return (
    <div
      class={`loading-screen ${fadingOut ? "is-fading" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`Cargando Expediente de guardia: ${safePercent}%`}
    >
      {(onToggleFullscreen || onToggleMusic) && (
        <div class="loading-top-actions">
          {onToggleFullscreen && (
            <button
              type="button"
              class="icon-pill-btn"
              aria-label="Pantalla completa"
              onClick={onToggleFullscreen}
            >
              ⛶
            </button>
          )}
          {onToggleMusic && (
            <button
              type="button"
              class="icon-pill-btn"
              aria-pressed={Boolean(musicEnabled)}
              aria-label={
                musicEnabled ? "Silenciar música" : "Activar música ambiental"
              }
              onClick={onToggleMusic}
            >
              {musicEnabled ? "♫ ON" : "♫ OFF"}
            </button>
          )}
        </div>
      )}

      <div class="loading-brand">
        <p class="loading-eyebrow">expediente de</p>
        <p class="loading-title">
          guardia
          <span class="loading-cursor" aria-hidden="true" />
        </p>

        <div class="loading-progress-wrap">
          <div class="loading-meta">
            <span class="loading-label">{label}</span>
            <span class="loading-pct">{safePercent}%</span>
          </div>
          <div class="loading-track" aria-hidden="true">
            <div class="loading-fill" style={{ width: `${safePercent}%` }} />
          </div>
        </div>
      </div>

      <p class="loading-footnote">
        Usa audífonos para escuchar la ventanilla y el intercomunicador.
        <br />
        Turno vespertino · Ética y Legislación en TI
      </p>
    </div>
  );
}
