/**
 * Diagnóstico opcional para reportar fallos.
 *
 * Nada sale del navegador por sí solo: los errores recientes y el contexto
 * del turno se guardan en memoria mientras la pestaña está abierta. Solo al
 * pulsar «Reportar un fallo» se abre en GitHub un issue nuevo con ese texto
 * ya escrito; la persona lo revisa, lo edita y decide si lo publica.
 */

/** Commit compilado; lo define `astro.config.mjs`. */
declare const __BUILD_ID__: string;

export const ISSUES_URL =
  "https://github.com/Luis-Isidoro-UTEZ/ExpedienteDeGuardia/issues/new";

const MAX_ERRORS = 5;
const MAX_LENGTH = 300;

const errors: string[] = [];
const context = new Map<string, string>();
let listening = false;

function remember(message: string) {
  const line = `${new Date().toISOString().slice(11, 19)} ${message}`.slice(
    0,
    MAX_LENGTH,
  );
  errors.push(line);
  if (errors.length > MAX_ERRORS) errors.shift();
}

/** Empieza a anotar errores de la página. Se llama una vez al montar el juego. */
export function startErrorLog() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("error", (event) => {
    remember(
      `${event.message} (${event.filename?.split("/").pop() ?? "?"}:${event.lineno ?? 0})`,
    );
  });
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    remember(
      `Promesa rechazada: ${reason instanceof Error ? reason.message : String(reason)}`,
    );
  });
}

/** Guarda un dato del turno actual (capítulo, comando, métricas de la sala). */
export function setDiagnostic(key: string, value: string) {
  context.set(key, value);
}

function webglRenderer(): string {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "sin WebGL";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return String(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  } catch {
    return "desconocido";
  }
}

/** Texto del reporte: solo datos técnicos, sin partidas ni respuestas. */
export function diagnosticReport(): string {
  const lines = [
    `Versión: ${__BUILD_ID__}`,
    `Página: ${location.pathname}`,
    `Navegador: ${navigator.userAgent}`,
    `Pantalla: ${window.innerWidth}×${window.innerHeight} · DPR ${window.devicePixelRatio}`,
    `Gráficos: ${webglRenderer()}`,
    ...[...context].map(([key, value]) => `${key}: ${value}`),
  ];
  const log = errors.length ? errors.join("\n") : "Sin errores registrados.";
  return `${lines.join("\n")}\n\nErrores recientes:\n${log}`;
}

/** Enlace a un issue nuevo con el reporte ya escrito. */
export function issueUrl(): string {
  const body = [
    "## Qué pasó",
    "<!-- Describe qué hacías y qué esperabas que pasara. -->",
    "",
    "## Pasos para repetirlo",
    "1. ",
    "",
    "## Datos técnicos",
    "<!-- Generados por el juego. Revísalos antes de publicar. -->",
    "```",
    diagnosticReport(),
    "```",
  ].join("\n");
  const params = new URLSearchParams({
    title: "Fallo: ",
    labels: "bug",
    body,
  });
  return `${ISSUES_URL}?${params.toString()}`;
}
