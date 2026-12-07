import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { TerminalApp } from "../../game/terminalApps";
import {
  type CameraController,
  createCameraController,
  createSoundCue,
  type FocusedTarget,
  type InteractableMetadata,
  type SoundCue,
} from "../interaction";
import { drawTerminalApp } from "../terminalScreens";

export interface InspectionPoint {
  id: string;
  label: string;
}

export interface SceneMetrics {
  triangles: number;
  calls: number;
}

declare global {
  interface Window {
    __expedienteMetrics?: SceneMetrics;
  }
}

export interface TerminalScreenContent {
  header: string;
  subheader: string;
  charges: string[];
  thirdPartyAlert: string;
  /** Título de la ventana de la aplicación. */
  window?: string;
  /** Aplicación realista que ocupa la pantalla; sin ella se usa el registro simple. */
  app?: TerminalApp;
}

export type AttentionTarget = "ventanilla" | "intercom" | "terminal" | null;

export interface MountInspectionRoomOptions {
  inspectionPoints: InspectionPoint[];
  initialMuted?: boolean;
  initialSfxVolume?: number;
  initialAttention?: AttentionTarget;
  initialActiveChannel?: "ventanilla" | "intercom";
  terminalContent?: TerminalScreenContent;
  dossierCode?: string;
  dossierTitle?: string;
  time?: string;
  onSelect: (evidenceId: string) => void;
  onInspectDossier?: () => void;
  onAttendVentanilla?: () => void;
  onAttendIntercom?: () => void;
  onFocusChange?: (target: FocusedTarget | null) => void;
  onMetrics?: (metrics: SceneMetrics) => void;
  onLoadProgress?: (percent: number, label: string) => void;
  onReady?: () => void;
  onPointerLockChange?: (locked: boolean) => void;
  onPointerLockEscape?: () => void;
  /**
   * El jugador eligió un objeto que no corresponde al momento: la terminal
   * mientras alguien espera en un canal, o un canal mientras falta revisar
   * la terminal. La cámara no se mueve; la interfaz explica qué hacer.
   */
  onBlocked?: (
    kind: "evidence" | "dossier" | "ventanilla" | "intercom",
  ) => void;
  /** Nombre visible de cada objeto curioso, por identificador. */
  propNouns?: Record<string, string>;
  /** El jugador curioseó un objeto de la sala. */
  onProp?: (id: string) => void;
}

export interface InspectionRoomController {
  rotateBy: (deltaYaw: number, deltaPitch?: number) => void;
  centerView: () => void;
  focusTerminal: () => void;
  focusDossier: () => void;
  focusVentanilla: () => void;
  focusIntercom: () => void;
  setAttentionTarget: (target: AttentionTarget) => void;
  setActiveChannel: (channel: "ventanilla" | "intercom") => void;
  setActive: (active: boolean, keepPointerLock?: boolean) => void;
  /** Detiene el bucle de render mientras la sala está oculta tras la novela. */
  setRendering: (enabled: boolean) => void;
  requestPointerLock: () => void;
  exitPointerLock: () => void;
  setMuted: (muted: boolean) => void;
  setSfxVolume: (volumePercent: number) => void;
  isMuted: () => boolean;
  dispose: () => void;
}

const DEFAULT_TERMINAL_CONTENT: TerminalScreenContent = {
  header: "CAJA 02 · CORTE DE CAJA · FOLIO #4821",
  subheader: "TURNO VESPERTINO · REVISIÓN DE OPERACIÓN",
  charges: [
    "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
    "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
  ],
  thirdPartyAlert:
    "AVISO: Sofía M. · Tel. 777-019-4821 · Pedido #4815 (sin relación)",
};

function createBulletinTexture(
  dossierCode: string,
  time: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Corcho cálido texturizado
    ctx.fillStyle = "#8a5a36";
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = "rgba(38, 22, 10, 0.18)";
    for (let i = 0; i < 360; i++) {
      const x = (i * 73) % 508;
      const y = (i * 47) % 316;
      ctx.fillRect(x, y, 3, 2);
    }
    ctx.fillStyle = "rgba(254, 243, 199, 0.14)";
    for (let i = 0; i < 180; i++) {
      const x = (i * 97) % 506;
      const y = (i * 61) % 314;
      ctx.fillRect(x, y, 2, 2);
    }

    // Hoja 1: Rol de guardia
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(26, 26, 206, 134);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText("SOPORTE TÉCNICO", 40, 56);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("Turno: 14:00 - 22:00", 40, 84);
    ctx.fillText(`Registro actual: ${time}`, 40, 108);
    ctx.fillText("La Jacaranda · Caja 02", 40, 132);
    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.arc(129, 34, 6, 0, Math.PI * 2);
    ctx.fill();

    // Hoja 2: Nota turquesa de protocolo
    ctx.fillStyle = "#E0F2FE";
    ctx.fillRect(256, 36, 228, 148);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText("MESA DE SOPORTE", 272, 66);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("1. Contrasta el registro", 272, 94);
    ctx.fillText("2. Resguarda datos ajenos", 272, 118);
    ctx.fillText("3. Documenta tu dictamen", 272, 142);
    ctx.fillText("Ética y Legislación en TI", 272, 168);
    ctx.fillStyle = "#06B6D4";
    ctx.beginPath();
    ctx.arc(370, 44, 6, 0, Math.PI * 2);
    ctx.fill();

    // Nota inferior ámbar
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(60, 184, 224, 104);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(`EXPEDIENTE ACTIVO`, 76, 212);
    ctx.font = "bold 15px ui-monospace, monospace";
    ctx.fillText(dossierCode, 76, 238);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("Revisar la terminal de soporte", 76, 264);
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(172, 192, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createClockTexture(time: string): THREE.CanvasTexture {
  const [hour = 19, minute = 20] = time.split(":").map(Number);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 9;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(128, 128);
      ctx.rotate(angle);
      ctx.fillStyle = i % 3 === 0 ? "#0F172A" : "#475569";
      ctx.fillRect(-3, -106, 6, i % 3 === 0 ? 18 : 10);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((((hour % 12) + minute / 60) / 12) * Math.PI * 2);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-4, -64, 8, 70);
    ctx.restore();

    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((minute / 60) * Math.PI * 2);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-3, -92, 6, 98);
    ctx.restore();

    ctx.fillStyle = "#F97316";
    ctx.beginPath();
    ctx.arc(128, 128, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.arc(128, 128, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createDossierTexture(
  code: string,
  title: string,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e6c387";
    ctx.fillRect(0, 0, 512, 360);
    ctx.strokeStyle = "#9a6c31";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 340);

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(34, 40, 248, 56);
    ctx.fillStyle = "#FEF3C7";
    ctx.font = "bold 32px ui-monospace, monospace";
    ctx.fillText(code, 52, 79);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText(title.toUpperCase(), 36, 144, 440);

    ctx.fillStyle = "#1E293B";
    ctx.font = "19px system-ui, sans-serif";
    ctx.fillText("La Jacaranda · Soporte técnico", 36, 188);
    ctx.fillText("Cotejo de testimonio y evidencia", 36, 220);
    ctx.fillText("Revisa la terminal antes de decidir", 36, 252);

    ctx.strokeStyle = "#EA580C";
    ctx.lineWidth = 5;
    ctx.strokeRect(306, 242, 168, 62);
    ctx.fillStyle = "#C2410C";
    ctx.font = "bold 20px ui-monospace, monospace";
    ctx.fillText("EN REVISIÓN", 322, 280);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createReceiptTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FFFBEB";
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 18px ui-monospace, monospace";
    ctx.fillText("LA JACARANDA #02", 24, 42);
    ctx.font = "15px ui-monospace, monospace";
    ctx.fillText("CAJA 02  TURNO VESP.", 24, 76);
    ctx.fillText("CORTE DE CAJA", 24, 102);
    ctx.fillText("--------------------", 24, 128);
    ctx.fillText("COTEJO DE REGISTROS", 24, 158);
    ctx.fillText("CONSERVAR ORIGINAL", 24, 186);
    ctx.fillText("RESGUARDAR DATOS", 24, 214);
    ctx.fillText("--------------------", 24, 242);
    ctx.fillStyle = "#C2410C";
    ctx.font = "bold 16px ui-monospace, monospace";
    ctx.fillText("REVISION ACTIVA", 24, 276);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createStoreAisleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Atardecer cálido-azul vibrante de tienda mexicana (sin terror)
    const grad = ctx.createLinearGradient(0, 0, 0, 320);
    grad.addColorStop(0, "#1E3A5F");
    grad.addColorStop(0.55, "#334E68");
    grad.addColorStop(1, "#7C4D3A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Luminarias cálidas del pasillo comercial
    ctx.fillStyle = "rgba(254, 243, 199, 0.85)";
    ctx.fillRect(52, 26, 138, 14);
    ctx.fillRect(306, 26, 138, 14);

    // Bokeh cálido de calle y mostrador
    const bokeh: [number, number, number, string][] = [
      [110, 175, 22, "rgba(245, 158, 11, 0.42)"],
      [175, 160, 14, "rgba(249, 115, 22, 0.35)"],
      [355, 168, 26, "rgba(254, 243, 199, 0.36)"],
      [420, 184, 18, "rgba(6, 182, 212, 0.38)"],
    ];
    for (const [bx, by, br, col] of bokeh) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Siluetas de anaqueles en azul pizarra (no negro puro)
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(24, 138, 108, 182);
    ctx.fillRect(198, 126, 126, 194);
    ctx.fillRect(378, 142, 108, 178);

    // Brillo de caja lejana
    ctx.fillStyle = "rgba(6, 182, 212, 0.55)";
    ctx.fillRect(228, 164, 58, 30);

    // Persianas horizontales suaves
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    for (let y = 0; y < 90; y += 16) {
      ctx.fillRect(0, y, 512, 6);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createPrivacyPosterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(0, 0, 384, 512);
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, 384, 88);
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(0, 88, 384, 8);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("LA JACARANDA · TI", 28, 54);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 21px system-ui, sans-serif";
    ctx.fillText("GUÍA DEL TURNO", 28, 140);
    ctx.font = "17px system-ui, sans-serif";
    ctx.fillStyle = "#1E293B";
    const lines = [
      "• Atiende ventanilla e intercom.",
      "• Contrasta evidencia en terminal.",
      "• Resguarda datos de terceros.",
      "• Documenta cada incidente.",
      "",
      "LFPDPPP · LFDA · Código Penal",
      "Turno vespertino 14:00 - 22:00",
    ];
    lines.forEach((line, index) => {
      ctx.fillText(line, 28, 188 + index * 34);
    });
    ctx.fillStyle = "#06B6D4";
    ctx.fillRect(28, 438, 328, 44);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 17px ui-monospace, monospace";
    ctx.fillText("ATENCIÓN AL DILEMA", 58, 466);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawTerminalScreen(
  canvas: HTMLCanvasElement,
  content: TerminalScreenContent,
  state: { hovered: boolean; inspected: boolean },
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (content.app) {
    drawTerminalApp(ctx, canvas.width, canvas.height, content, state);
    return;
  }

  const width = canvas.width;
  const height = canvas.height;

  // Base azul marino profundo de la guía de estilo (#0F172A)
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, width, height);

  // Trama sutil digital cian
  ctx.fillStyle = "rgba(6, 182, 212, 0.05)";
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 2);
  }

  // Marco geométrico reactivo (#F59E0B al descubrir, #06B6D4 al apuntar)
  ctx.strokeStyle = state.inspected
    ? "#F59E0B"
    : state.hovered
      ? "#06B6D4"
      : "#1E3A5F";
  ctx.lineWidth = state.inspected || state.hovered ? 8 : 4;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Cabecera vibrante azul/turquesa
  ctx.fillStyle = "#162A44";
  ctx.fillRect(24, 24, width - 48, 74);
  ctx.fillStyle = "#06B6D4";
  ctx.fillRect(24, 24, 10, 74);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(content.header, 52, 70, width - 96);

  // Subcabecera monoespaciada
  ctx.fillStyle = "#38BDF8";
  ctx.font = "bold 19px ui-monospace, monospace";
  ctx.fillText(content.subheader, 44, 130, width - 88);

  // Filas del registro
  content.charges.forEach((line, index) => {
    const y = 158 + index * 96;
    const isHighlight = index === 1;
    ctx.fillStyle = isHighlight ? "#1E293B" : "#132033";
    ctx.fillRect(36, y, width - 72, 78);
    ctx.strokeStyle = isHighlight ? "#F59E0B" : "#0E7490";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, y, width - 72, 78);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "bold 26px ui-monospace, monospace";
    ctx.fillText(line, 56, y + 48, width - 112);
  });

  // Indicador de estado interactivo
  ctx.fillStyle = state.inspected
    ? "#F59E0B"
    : state.hovered
      ? "#22D3EE"
      : "#94A3B8";
  ctx.font = "bold 18px ui-monospace, monospace";
  ctx.fillText(
    state.inspected
      ? "● EVIDENCIA AMPLIADA · REGISTRO VERIFICADO"
      : state.hovered
        ? "▸ [CLIC / ESPACIO] REVISAR REGISTRO COMPLETO"
        : "▸ TERMINAL ACTIVA · APUNTA PARA INSPECCIONAR",
    44,
    394,
  );

  // Pie de pantalla: alerta destacada ámbar/naranja (#F59E0B / #F97316)
  const alertY = 422;
  const alertHeight = 168;
  ctx.fillStyle = state.inspected
    ? "#3B220B"
    : state.hovered
      ? "#241E14"
      : "#172030";
  ctx.fillRect(32, alertY, width - 64, alertHeight);

  ctx.strokeStyle = state.inspected
    ? "#F59E0B"
    : state.hovered
      ? "#F97316"
      : "#B45309";
  ctx.lineWidth = state.inspected ? 7 : 3;
  ctx.strokeRect(32, alertY, width - 64, alertHeight);

  ctx.fillStyle = state.inspected ? "#FDE68A" : "#F59E0B";
  ctx.font = "bold 20px ui-monospace, monospace";
  ctx.fillText(
    state.inspected ? "★ DATO RELEVANTE DEL EXPEDIENTE" : "NOTA DEL REGISTRO",
    54,
    alertY + 48,
  );

  ctx.fillStyle = "#F8FAFC";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(content.thirdPartyAlert, 54, alertY + 108, width - 108);
}

function disposeMaterial(material: THREE.Material): void {
  const mat = material as unknown as Record<string, unknown>;
  for (const value of Object.values(mat)) {
    if (value instanceof THREE.Texture) {
      value.dispose();
    }
  }
  material.dispose();
}

export function mountInspectionRoom(
  canvas: HTMLCanvasElement,
  options: MountInspectionRoomOptions,
): InspectionRoomController {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(
    canvas.clientWidth || 960,
    canvas.clientHeight || 540,
    false,
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  // Fondo azul pizarra cálido-crepuscular (sin negro puro ni verde tétrico)
  scene.background = new THREE.Color("#162233");
  scene.fog = new THREE.FogExp2("#162233", 0.055);

  const camera = new THREE.PerspectiveCamera(
    44,
    (canvas.clientWidth || 960) / (canvas.clientHeight || 540),
    0.1,
    25,
  );

  const texturesToDispose: THREE.Texture[] = [];
  const registerTexture = <T extends THREE.Texture>(tex: T): T => {
    texturesToDispose.push(tex);
    return tex;
  };

  let disposed = false;
  let readyNotified = false;
  const loadingManager = new THREE.LoadingManager();
  loadingManager.onProgress = (_url, loaded, total) => {
    if (disposed || readyNotified) return;
    const ratio = total > 0 ? loaded / total : 0.5;
    const pct = Math.min(88, Math.max(12, Math.round(ratio * 88)));
    const label =
      pct < 45 ? "CARGANDO TEXTURAS PBR..." : "CARGANDO MODELOS 3D...";
    options.onLoadProgress?.(pct, label);
  };

  const textureLoader = new THREE.TextureLoader(loadingManager);
  const loadPbrTexture = (
    url: string,
    repeatX: number,
    repeatY: number,
    isColor: boolean,
  ): THREE.Texture => {
    const tex = textureLoader.load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return registerTexture(tex);
  };

  // Iluminación cálida comercial (#F59E0B / #FEF3C7) contrastada con azul pizarra (#1E293B) y rim-light cian (#06B6D4)
  const hemiLight = new THREE.HemisphereLight("#FEF3C7", "#1E293B", 1.25);

  // Luz de ventana vespertina + rim-light turquesa
  const windowLight = new THREE.DirectionalLight("#7DD3FC", 0.72);
  windowLight.position.set(-2.6, 2.5, 1.5);

  // Rim-light sutil trasera para separar siluetas del mobiliario respecto al muro
  const rimLight = new THREE.DirectionalLight("#38BDF8", 0.48);
  rimLight.position.set(1.8, 2.2, -1.6);

  // Lámpara de escritorio ámbar cálida (#F59E0B) sobre escritorio y expediente
  const deskSpot = new THREE.SpotLight(
    "#F59E0B",
    6.4,
    6.5,
    Math.PI / 3.1,
    0.78,
    1.25,
  );
  deskSpot.position.set(-0.68, 1.38, 0.14);
  deskSpot.target.position.set(-0.24, 0.77, 0.14);

  const lampFill = new THREE.PointLight("#F97316", 1.15, 3.4, 1.35);
  lampFill.position.set(-0.62, 1.22, 0.16);

  // Brillo frío cian (#06B6D4) del monitor hacia teclado y escritorio
  const screenGlow = new THREE.PointLight("#06B6D4", 0.95, 2.4, 1.35);
  screenGlow.position.set(0.06, 0.96, 0.24);

  scene.add(
    hemiLight,
    windowLight,
    rimLight,
    deskSpot,
    deskSpot.target,
    lampFill,
    screenGlow,
  );

  // Texturas PBR CC0 de Poly Haven (WebP)
  const floorDiff = loadPbrTexture(
    "/textures/floor-wood-diff.webp",
    3.5,
    3.5,
    true,
  );
  const floorRough = loadPbrTexture(
    "/textures/floor-wood-rough.webp",
    3.5,
    3.5,
    false,
  );
  const deskDiff = loadPbrTexture(
    "/textures/desk-wood-diff.webp",
    1.8,
    1.1,
    true,
  );
  const deskRough = loadPbrTexture(
    "/textures/desk-wood-rough.webp",
    1.8,
    1.1,
    false,
  );
  const wallDiff = loadPbrTexture(
    "/textures/wall-plaster-diff.webp",
    2.6,
    1.6,
    true,
  );
  const wallRough = loadPbrTexture(
    "/textures/wall-plaster-rough.webp",
    2.6,
    1.6,
    false,
  );

  // Cuarto cálido (piso parquet madera + muros de yeso cálido #FEF3C7 + zoclo azul pizarra #1E293B)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 7.2),
    new THREE.MeshStandardMaterial({
      color: "#d9b99b",
      map: floorDiff,
      roughnessMap: floorRough,
      roughness: 0.78,
      metalness: 0.04,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: "#E8D7BC",
    map: wallDiff,
    roughnessMap: wallRough,
    roughness: 0.92,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.65,
  });

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 3.2, 0.12),
    wallMat,
  );
  backWall.position.set(0.1, 1.6, -0.92);
  const backTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.15, 0.15),
    trimMat,
  );
  backTrim.position.set(0.1, 0.075, -0.91);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.2, 4.8),
    wallMat,
  );
  leftWall.position.set(-1.68, 1.6, 0.8);
  const leftTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 4.8),
    trimMat,
  );
  leftTrim.position.set(-1.67, 0.075, 0.8);

  // Pared derecha completa, pared trasera detrás de la cámara y techo (0 vacíos al girar 360°)
  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.2, 4.8),
    wallMat,
  );
  rightWall.position.set(1.76, 1.6, 0.8);
  const rightTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 4.8),
    trimMat,
  );
  rightTrim.position.set(1.75, 0.075, 0.8);

  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 3.2, 0.12),
    wallMat,
  );
  frontWall.position.set(0.1, 1.6, 2.55);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 4.8),
    new THREE.MeshStandardMaterial({
      color: "#d8c7ab",
      roughness: 0.94,
    }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0.05, 3.16, 0.8);

  const ceilingFixture = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.05, 0.34),
    new THREE.MeshStandardMaterial({
      color: "#FEF3C7",
      emissive: new THREE.Color("#FDE68A"),
      emissiveIntensity: 0.75,
      roughness: 0.4,
    }),
  );
  ceilingFixture.position.set(0.05, 3.12, 0.25);

  scene.add(
    backWall,
    backTrim,
    leftWall,
    leftTrim,
    rightWall,
    rightTrim,
    frontWall,
    ceiling,
    ceilingFixture,
  );

  // Ventanilla interactuable hacia el pasillo vespertino de la tienda (acceso a escena 2D)
  const ventanillaMeta: InteractableMetadata = {
    id: "ventanilla",
    noun: "Ventanilla",
    verb: "Atender",
    keyHint: "Clic",
    kind: "ventanilla",
    isEvidence: false,
    focusOffset: new THREE.Vector3(0.12, 0.04, 0),
  };
  const ventanillaGroup = new THREE.Group();
  ventanillaGroup.position.set(-1.6, 1.5, -0.02);
  ventanillaGroup.userData.interactable = ventanillaMeta;

  const aisleTex = registerTexture(createStoreAisleTexture());
  const windowFrameMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    emissive: new THREE.Color("#F59E0B"),
    emissiveIntensity: 0.08,
    roughness: 0.55,
  });
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.04, 1.56),
    windowFrameMat,
  );
  const windowSill = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 1.62),
    new THREE.MeshStandardMaterial({ color: "#7c5230", roughness: 0.68 }),
  );
  windowSill.position.set(0.07, -0.52, 0);
  const windowPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.88),
    new THREE.MeshBasicMaterial({ map: aisleTex }),
  );
  windowPane.rotation.y = Math.PI / 2;
  windowPane.position.set(0.056, 0, 0);

  // Indicador cálido cuando alguien espera en la ventanilla
  const windowBeaconMat = new THREE.MeshStandardMaterial({
    color: "#F59E0B",
    emissive: new THREE.Color("#F59E0B"),
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const windowBeacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.045, 0.34),
    windowBeaconMat,
  );
  windowBeacon.position.set(0.09, 0.54, 0);

  ventanillaGroup.add(windowFrame, windowSill, windowPane, windowBeacon);
  scene.add(ventanillaGroup);

  // Lado derecho amueblado: cartel de guardia (separado 23 cm de Shelf_01), estante CC0, carpetas y rack TI
  const posterTex = registerTexture(createPrivacyPosterTexture());
  const posterFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.84, 0.64),
    trimMat,
  );
  posterFrame.position.set(1.68, 1.66, 0.74);
  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.78),
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.88 }),
  );
  posterFace.rotation.y = -Math.PI / 2;
  posterFace.position.set(1.658, 1.66, 0.74);
  scene.add(posterFrame, posterFace);

  // Estante respaldo procedimental (solo se añade si falla la carga de Poly Haven `Shelf_01`)
  const shelfPlaceholder = new THREE.Group();
  const shelfWoodMat = new THREE.MeshStandardMaterial({
    color: "#7c5230",
    roughness: 0.76,
  });
  const shelfBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 2.08, 1.0),
    shelfWoodMat,
  );
  shelfBody.position.y = 1.04;
  shelfPlaceholder.add(shelfBody);
  shelfPlaceholder.position.set(1.56, 0, -0.32);

  // Carpetas de archivo apoyadas con precisión sobre las repisas 4 (y=1.248) y 3 (y=0.961) de Shelf_01
  const binderColors = ["#F59E0B", "#06B6D4", "#EA580C", "#334155", "#FEF3C7"];
  binderColors.forEach((hex, idx) => {
    const binder = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.23, 0.068),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 }),
    );
    binder.position.set(1.56, 1.365, -0.62 + idx * 0.105);
    scene.add(binder);
  });
  const archiveBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.34),
    new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.82 }),
  );
  archiveBox.position.set(1.56, 1.062, -0.42);
  scene.add(archiveBox);

  // Gabinete / torre de respaldo TI en la esquina derecha-frontal con LEDs de estado
  const rackGroup = new THREE.Group();
  const rackBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.92, 0.56),
    new THREE.MeshStandardMaterial({
      color: "#1E293B",
      roughness: 0.5,
      metalness: 0.35,
    }),
  );
  rackBody.position.y = 0.46;
  const rackFrontPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.82, 0.48),
    new THREE.MeshStandardMaterial({ color: "#0F172A", roughness: 0.6 }),
  );
  rackFrontPanel.position.set(-0.232, 0.46, 0);
  const rackLedCyan = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.025, 0.12),
    new THREE.MeshStandardMaterial({
      color: "#06B6D4",
      emissive: new THREE.Color("#06B6D4"),
      emissiveIntensity: 1.9,
    }),
  );
  rackLedCyan.position.set(-0.242, 0.74, -0.1);
  const rackLedAmber = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.025, 0.08),
    new THREE.MeshStandardMaterial({
      color: "#F59E0B",
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 1.6,
    }),
  );
  rackLedAmber.position.set(-0.242, 0.66, -0.12);
  rackGroup.add(rackBody, rackFrontPanel, rackLedCyan, rackLedAmber);
  rackGroup.position.set(1.42, 0, 0.66);
  scene.add(rackGroup);

  // Luz cálida suave en el rincón derecho para que nunca se sienta vacío ni oscuro
  const rightCornerFill = new THREE.PointLight("#FDE68A", 0.95, 4.2, 1.4);
  rightCornerFill.position.set(1.05, 2.05, 0.3);
  scene.add(rightCornerFill);

  // Tablero de avisos en pared trasera
  const bulletinTex = registerTexture(
    createBulletinTexture(
      options.dossierCode ?? "EXP. U2-05",
      options.time ?? "19:20",
    ),
  );
  const bulletinFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.76, 0.05),
    new THREE.MeshStandardMaterial({ color: "#5c3b22", roughness: 0.72 }),
  );
  bulletinFrame.position.set(-0.68, 1.58, -0.84);
  const bulletinSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.66),
    new THREE.MeshStandardMaterial({ map: bulletinTex, roughness: 0.9 }),
  );
  bulletinSurface.position.set(-0.68, 1.58, -0.81);
  scene.add(bulletinFrame, bulletinSurface);

  // Reloj de pared marcando la hora exacta del expediente
  const clockTex = registerTexture(createClockTexture(options.time ?? "19:20"));
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.05, 24),
    new THREE.MeshStandardMaterial({
      color: "#1E293B",
      roughness: 0.45,
      metalness: 0.35,
    }),
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0.84, 1.66, -0.84);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.185, 24),
    new THREE.MeshStandardMaterial({
      map: clockTex,
      emissive: new THREE.Color("#FEF3C7"),
      emissiveMap: clockTex,
      emissiveIntensity: 0.28,
    }),
  );
  clockFace.position.set(0.84, 1.66, -0.812);
  scene.add(clockRim, clockFace);

  // Escritorio de guardia con madera PBR CC0
  const deskGroup = new THREE.Group();
  const deskTopMat = new THREE.MeshStandardMaterial({
    color: "#e2b88b",
    map: deskDiff,
    roughnessMap: deskRough,
    roughness: 0.74,
    metalness: 0.05,
  });
  const deskMetalMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.48,
    metalness: 0.45,
  });
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.18, 0.064, 1.04),
    deskTopMat,
  );
  deskTop.position.set(0, 0.73, 0);
  deskGroup.add(deskTop);

  const legOffsets: [number, number][] = [
    [-0.99, -0.44],
    [0.99, -0.44],
    [-0.99, 0.44],
    [0.99, 0.44],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.7, 0.06),
      deskMetalMat,
    );
    leg.position.set(lx, 0.35, lz);
    deskGroup.add(leg);
  }

  // Tapete azul pizarra con filete turquesa sutil
  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.008, 0.48),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.92 }),
  );
  deskMat.position.set(0.05, 0.766, 0.14);
  deskGroup.add(deskMat);
  scene.add(deskGroup);

  // Silla lateral: modelo 3D CC0 de Poly Haven (`GreenChair_01`), ubicado en la esquina delantera izquierda libre de la ventanilla
  const chairPlaceholder = new THREE.Group();
  const chairSeatMat = new THREE.MeshStandardMaterial({
    color: "#2b5b52",
    roughness: 0.8,
  });
  const chairSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.06, 0.46),
    chairSeatMat,
  );
  chairSeat.position.y = 0.46;
  const chairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.44, 0.06),
    chairSeatMat,
  );
  chairBack.position.set(0, 0.72, -0.2);
  chairPlaceholder.add(chairSeat, chairBack);
  chairPlaceholder.position.set(-1.04, 0, 1.22);
  chairPlaceholder.rotation.y = 2.45;

  // Lámpara de escritorio cálida estilo arquitecto (acento dorado #F59E0B)
  const lampGroup = new THREE.Group();
  const lampBodyMat = new THREE.MeshStandardMaterial({
    color: "#D97706",
    roughness: 0.36,
    metalness: 0.55,
  });
  const lampJointMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.45,
    metalness: 0.6,
  });
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.03, 18),
    lampBodyMat,
  );
  lampBase.position.y = 0.015;
  const lampArmLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.38, 10),
    lampJointMat,
  );
  lampArmLower.position.set(-0.02, 0.2, -0.02);
  lampArmLower.rotation.z = -0.18;
  const lampArmUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10),
    lampJointMat,
  );
  lampArmUpper.position.set(0.08, 0.45, 0.02);
  lampArmUpper.rotation.z = -0.82;
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.115, 0.145, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#F59E0B",
      roughness: 0.34,
      metalness: 0.42,
      side: THREE.DoubleSide,
    }),
  );
  lampShade.position.set(0.22, 0.51, 0.05);
  lampShade.rotation.z = 0.55;
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10),
    new THREE.MeshStandardMaterial({
      color: "#FEF3C7",
      emissive: new THREE.Color("#F59E0B"),
      emissiveIntensity: 2.2,
    }),
  );
  lampBulb.position.set(0.24, 0.47, 0.05);
  lampGroup.add(lampBase, lampArmLower, lampArmUpper, lampShade, lampBulb);
  lampGroup.position.set(-0.88, 0.762, 0.06);
  scene.add(lampGroup);

  // Expediente físico interactuable sobre el escritorio (+ portapapeles CC0 de Poly Haven)
  const dossierMeta: InteractableMetadata = {
    id: "expediente-fisico",
    noun: "Expediente",
    verb: "Consultar",
    keyHint: "Clic",
    kind: "dossier",
    isEvidence: false,
    focusOffset: new THREE.Vector3(0, 0.08, 0),
  };
  const dossierTex = registerTexture(
    createDossierTexture(
      options.dossierCode ?? "EXP. U2-05",
      options.dossierTitle ?? "La captura completa",
    ),
  );
  const dossierGroup = new THREE.Group();
  dossierGroup.userData.interactable = dossierMeta;
  const folderRimMat = new THREE.MeshStandardMaterial({
    color: "#c79a59",
    emissive: new THREE.Color("#F59E0B"),
    emissiveIntensity: 0.04,
    roughness: 0.88,
  });
  const folderBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.012, 0.24),
    folderRimMat,
  );
  const folderPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.29, 0.008, 0.22),
    new THREE.MeshStandardMaterial({ color: "#FEF3C7", roughness: 0.9 }),
  );
  folderPaper.position.set(0.01, 0.009, 0.01);
  const folderCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.008, 0.24),
    new THREE.MeshStandardMaterial({
      map: dossierTex,
      roughness: 0.94,
      metalness: 0,
    }),
  );
  folderCover.position.set(0, 0.016, 0);
  dossierGroup.add(folderBack, folderPaper, folderCover);
  dossierGroup.position.set(-0.56, 0.768, 0.2);
  dossierGroup.rotation.y = 0.22;
  scene.add(dossierGroup);

  // Teclado y mouse
  const keyboardMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.62,
  });
  const keyboardBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.018, 0.15),
    keyboardMat,
  );
  keyboardBase.position.set(0.02, 0.779, 0.14);
  keyboardBase.rotation.x = 0.06;
  const keyCluster = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.01, 0.115),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.58 }),
  );
  keyCluster.position.set(0.02, 0.79, 0.14);
  keyCluster.rotation.x = 0.06;
  const mouseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.024, 0.105),
    keyboardMat,
  );
  mouseBody.position.set(0.33, 0.782, 0.15);
  scene.add(keyboardBase, keyCluster, mouseBody);

  // Impresora térmica y recibo
  const printerGroup = new THREE.Group();
  const printerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, 0.24),
    new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.55 }),
  );
  printerBody.position.y = 0.07;
  const printerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.01, 0.01),
    new THREE.MeshStandardMaterial({
      color: "#06B6D4",
      emissive: new THREE.Color("#06B6D4"),
      emissiveIntensity: 1.8,
    }),
  );
  printerLed.position.set(0.07, 0.11, 0.122);
  const receiptTex = registerTexture(createReceiptTexture());
  const receiptStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.18),
    new THREE.MeshStandardMaterial({
      map: receiptTex,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
  );
  receiptStrip.position.set(0, 0.145, 0.1);
  receiptStrip.rotation.x = 0.42;
  printerGroup.add(printerBody, printerLed, receiptStrip);
  printerGroup.position.set(0.68, 0.762, 0.06);
  printerGroup.rotation.y = -0.25;
  scene.add(printerGroup);

  // Taza cerámica terracota del turno vespertino
  const mugGroup = new THREE.Group();
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.044, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: "#EA580C", roughness: 0.42 }),
  );
  mugBody.position.y = 0.055;
  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 16),
    new THREE.MeshStandardMaterial({ color: "#3b1f10", roughness: 0.25 }),
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 0.106;
  mugGroup.add(mugBody, coffeeSurface);
  mugGroup.position.set(0.56, 0.762, -0.2);
  scene.add(mugGroup);

  // Intercomunicador interactuable de escritorio (para atender llamadas entrantes en 2D)
  const intercomMeta: InteractableMetadata = {
    id: "intercom",
    noun: "Intercom",
    verb: "Contestar",
    keyHint: "Clic",
    kind: "intercom",
    isEvidence: false,
    focusOffset: new THREE.Vector3(0, 0.14, 0),
  };
  const intercomGroup = new THREE.Group();
  intercomGroup.position.set(0.84, 0.762, 0.26);
  intercomGroup.rotation.y = -0.52;
  intercomGroup.userData.interactable = intercomMeta;

  const intercomBodyMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    emissive: new THREE.Color("#06B6D4"),
    emissiveIntensity: 0.06,
    roughness: 0.45,
    metalness: 0.32,
  });
  const intercomBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.16),
    intercomBodyMat,
  );
  intercomBase.position.y = 0.04;
  const intercomSpeaker = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.015, 0.09),
    new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.8 }),
  );
  intercomSpeaker.position.set(-0.035, 0.084, 0);
  const intercomLedMat = new THREE.MeshStandardMaterial({
    color: "#06B6D4",
    emissive: new THREE.Color("#06B6D4"),
    emissiveIntensity: 1.5,
  });
  const intercomLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 12, 10),
    intercomLedMat,
  );
  intercomLed.position.set(0.065, 0.086, 0.03);
  const intercomBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, 0.016, 0.035),
    new THREE.MeshStandardMaterial({ color: "#F59E0B", roughness: 0.4 }),
  );
  intercomBtn.position.set(0.065, 0.085, -0.03);
  intercomGroup.add(intercomBase, intercomSpeaker, intercomLed, intercomBtn);
  scene.add(intercomGroup);

  // Monitor interactivo principal (Terminal de guardia)
  const primaryEvidence = options.inspectionPoints[0] ?? {
    id: "captura-terminal",
    label: "Captura de la terminal",
  };
  const terminalMeta: InteractableMetadata = {
    id: primaryEvidence.id,
    noun: "Terminal",
    verb: "Revisar",
    keyHint: "Espacio",
    kind: "evidence",
    isEvidence: true,
    focusOffset: new THREE.Vector3(0, 0.36, 0.03),
  };

  const terminalCanvas = document.createElement("canvas");
  terminalCanvas.width = 1024;
  terminalCanvas.height = 640;
  const terminalContent = options.terminalContent ?? DEFAULT_TERMINAL_CONTENT;
  const terminalState = { hovered: false, inspected: false };
  drawTerminalScreen(terminalCanvas, terminalContent, terminalState);

  const terminalTexture = registerTexture(
    new THREE.CanvasTexture(terminalCanvas),
  );
  terminalTexture.colorSpace = THREE.SRGBColorSpace;
  terminalTexture.anisotropy = Math.min(
    4,
    renderer.capabilities.getMaxAnisotropy(),
  );

  const terminalGroup = new THREE.Group();
  terminalGroup.position.set(0.06, 0.762, -0.2);
  terminalGroup.rotation.y = -0.04;
  terminalGroup.userData.interactable = terminalMeta;

  const standMat = new THREE.MeshStandardMaterial({
    color: "#0F172A",
    roughness: 0.45,
    metalness: 0.4,
  });
  const standBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.024, 0.2),
    standMat,
  );
  standBase.position.y = 0.012;
  const standNeck = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.24, 0.06),
    standMat,
  );
  standNeck.position.set(0, 0.13, -0.04);

  const bezelMat = new THREE.MeshStandardMaterial({
    color: "#1E293B",
    roughness: 0.4,
    metalness: 0.25,
    emissive: new THREE.Color("#06B6D4"),
    emissiveIntensity: 0.16,
  });
  const monitorHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.46, 0.048),
    bezelMat,
  );
  monitorHousing.position.set(0, 0.35, 0);

  // MeshBasicMaterial elimina 100% cualquier reflejo especular sobre el texto POS
  const screenMat = new THREE.MeshBasicMaterial({
    map: terminalTexture,
  });
  const monitorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.4),
    screenMat,
  );
  monitorScreen.position.set(0, 0.35, 0.026);

  const cardReader = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.22, 0.056),
    standMat,
  );
  cardReader.position.set(0.365, 0.34, 0.005);

  terminalGroup.add(
    standBase,
    standNeck,
    monitorHousing,
    monitorScreen,
    cardReader,
  );
  scene.add(terminalGroup);

  // Carga coordinada de los 3 modelos 3D CC0 de Poly Haven antes de levantar la cortina de carga
  const gltfLoader = new GLTFLoader(loadingManager);

  const loadModel = (
    url: string,
    onLoaded: (root: THREE.Group) => void,
    onFallback?: () => void,
  ): Promise<void> =>
    new Promise((resolve) => {
      gltfLoader.load(
        url,
        (gltf) => {
          if (!disposed) {
            onLoaded(gltf.scene);
          }
          resolve();
        },
        undefined,
        () => {
          if (!disposed) {
            onFallback?.();
          }
          resolve();
        },
      );
    });

  const modelsReady = Promise.all([
    loadModel(
      "/models/chair/GreenChair_01_1k.gltf",
      (model) => {
        model.position.set(-1.04, 0, 1.22);
        model.rotation.y = 2.45;
        model.scale.setScalar(0.94);
        scene.add(model);
      },
      () => {
        scene.add(chairPlaceholder);
      },
    ),
    loadModel("/models/clipboard/clipboard_1k.gltf", (clip) => {
      clip.position.set(0.24, 0.024, 0.04);
      clip.rotation.y = -0.28;
      clip.scale.setScalar(0.78);
      dossierGroup.add(clip);
    }),
    loadModel(
      "/models/shelf/Shelf_01_1k.gltf",
      (shelf) => {
        shelf.position.set(1.69, 0, -0.32);
        shelf.rotation.y = -Math.PI / 2;
        shelf.scale.setScalar(1.02);
        scene.add(shelf);
      },
      () => {
        scene.add(shelfPlaceholder);
      },
    ),
  ]);

  const finishLoading = (): void => {
    if (disposed || readyNotified) return;
    readyNotified = true;
    options.onLoadProgress?.(96, "COMPILANDO SHADERS...");
    try {
      renderer.compile(scene, camera);
    } catch {
      // Continuar aunque el controlador no soporte precompilación explícita.
    }
    renderer.render(scene, camera);
    syncMetrics();
    options.onLoadProgress?.(100, "SALA LISTA");
    options.onReady?.();
  };

  void modelsReady.then(() => {
    if (disposed) return;
    // Esperar un frame tras tener los 3 glTF en escena para compilar shaders sin saltos.
    window.requestAnimationFrame(() => finishLoading());
  });

  // Respaldo de seguridad por si alguna textura tarda demasiado en red lenta.
  const readyFallbackTimer = window.setTimeout(() => {
    finishLoading();
  }, 5500);

  const refreshTerminalVisuals = (): void => {
    drawTerminalScreen(terminalCanvas, terminalContent, terminalState);
    terminalTexture.needsUpdate = true;
    bezelMat.emissiveIntensity = terminalState.inspected
      ? 0.42
      : terminalState.hovered
        ? 0.32
        : 0.14;
    bezelMat.emissive.set(terminalState.inspected ? "#F59E0B" : "#06B6D4");
  };

  const soundCue: SoundCue = createSoundCue({
    initialMuted: options.initialMuted,
  });

  const terminalZoomPosition = new THREE.Vector3(0.06, 1.12, 0.72);
  const dossierZoomPosition = new THREE.Vector3(-0.36, 1.18, 0.62);
  const ventanillaZoomPosition = new THREE.Vector3(-0.62, 1.38, 0.34);
  const intercomZoomPosition = new THREE.Vector3(0.48, 1.08, 0.72);

  let attentionTarget: AttentionTarget = options.initialAttention ?? null;
  let activeChannel: "ventanilla" | "intercom" =
    options.initialActiveChannel ?? "ventanilla";
  let lastFocusedId: string | null = null;
  let pulseClock = 0;

  // Objetos curiosos: no hacen zoom ni bloquean la historia.
  const propTargets: [string, THREE.Object3D[]][] = [
    ["taza", [mugGroup]],
    ["impresora", [printerGroup]],
    ["lampara", [lampGroup]],
    ["reloj", [clockRim, clockFace]],
    ["tablero", [bulletinFrame, bulletinSurface]],
    ["poster", [posterFrame, posterFace]],
    ["rack", [rackGroup]],
    ["teclado", [keyboardBase, keyCluster]],
  ];
  const propObjects: THREE.Object3D[] = [];
  for (const [id, objects] of propTargets) {
    const noun = options.propNouns?.[id];
    if (!noun) continue;
    const meta: InteractableMetadata = {
      id: `prop:${id}`,
      noun,
      verb: "Curiosear",
      keyHint: "Clic",
      kind: "prop",
      isEvidence: false,
    };
    for (const object of objects) {
      object.userData.interactable = meta;
      propObjects.push(object);
    }
  }

  /** Qué objetos responden según lo que reclama la atención ahora. */
  const isBlocked = (kind: string): boolean => {
    const waitingChannel =
      attentionTarget === "ventanilla" || attentionTarget === "intercom";
    if (kind === "ventanilla" || kind === "intercom")
      return attentionTarget !== kind || activeChannel !== kind;
    if (kind === "evidence" || kind === "dossier") return waitingChannel;
    return false;
  };

  const cameraController: CameraController = createCameraController({
    canvas,
    camera,
    basePosition: new THREE.Vector3(0, 1.24, 1.24),
    defaultYaw: 0,
    defaultPitch: -0.09,
    zoomTargets: {
      [primaryEvidence.id]: {
        position: terminalZoomPosition,
        yaw: -0.015,
        pitch: -0.025,
      },
      [dossierMeta.id]: {
        position: dossierZoomPosition,
        yaw: 0.32,
        pitch: -0.28,
      },
      [ventanillaMeta.id]: {
        position: ventanillaZoomPosition,
        yaw: 0.96,
        pitch: 0.04,
      },
      [intercomMeta.id]: {
        position: intercomZoomPosition,
        yaw: -0.58,
        pitch: -0.22,
      },
    },
    interactables: [
      terminalGroup,
      dossierGroup,
      ventanillaGroup,
      intercomGroup,
      ...propObjects,
    ],
    onUserGesture: () => {
      soundCue.unlock();
    },
    onPointerLockChange: (locked) => {
      options.onPointerLockChange?.(locked);
    },
    onPointerLockEscape: () => {
      options.onPointerLockEscape?.();
    },
    shouldZoom: (meta) => meta.kind !== "prop" && !isBlocked(meta.kind),
    onFocusChange: (target) => {
      const nextId = target?.id ?? null;
      const terminalHovered = nextId === primaryEvidence.id;
      const dossierHovered = nextId === dossierMeta.id;
      const ventanillaHovered = nextId === ventanillaMeta.id;
      const intercomHovered = nextId === intercomMeta.id;

      if (terminalState.hovered !== terminalHovered) {
        terminalState.hovered = terminalHovered;
        refreshTerminalVisuals();
      }
      folderRimMat.emissiveIntensity = dossierHovered ? 0.34 : 0.04;
      windowFrameMat.emissiveIntensity = ventanillaHovered ? 0.42 : 0.08;
      intercomBodyMat.emissiveIntensity = intercomHovered ? 0.42 : 0.06;

      if (nextId && nextId !== lastFocusedId) {
        soundCue.play("tooltip");
      }
      lastFocusedId = nextId;
      options.onFocusChange?.(target);
    },
    onSelect: (meta) => {
      if (meta.kind === "prop") {
        soundCue.play("tooltip");
        options.onProp?.(meta.id.replace(/^prop:/, ""));
        return;
      }
      if (isBlocked(meta.kind)) {
        soundCue.play("click");
        options.onBlocked?.(
          meta.kind as "evidence" | "dossier" | "ventanilla" | "intercom",
        );
        return;
      }
      if (meta.kind === "evidence") {
        terminalState.inspected = true;
        refreshTerminalVisuals();
        soundCue.play("evidence");
        options.onSelect(meta.id);
      } else if (meta.kind === "ventanilla") {
        soundCue.play(activeChannel === "ventanilla" ? "dialogue" : "click");
        options.onAttendVentanilla?.();
      } else if (meta.kind === "intercom") {
        soundCue.play(
          activeChannel === "intercom" ? "intercomAnswer" : "click",
        );
        options.onAttendIntercom?.();
      } else {
        soundCue.play("dossier");
        options.onInspectDossier?.();
      }
    },
  });

  let animationFrameId = 0;
  let lastTimestamp = performance.now();
  let lastReportedTriangles = -1;
  let lastReportedCalls = -1;

  const syncMetrics = (): void => {
    const metrics: SceneMetrics = {
      triangles: renderer.info.render.triangles,
      calls: renderer.info.render.calls,
    };
    if (
      metrics.triangles !== lastReportedTriangles ||
      metrics.calls !== lastReportedCalls
    ) {
      lastReportedTriangles = metrics.triangles;
      lastReportedCalls = metrics.calls;
      canvas.dataset.triangles = String(metrics.triangles);
      canvas.dataset.calls = String(metrics.calls);
      window.__expedienteMetrics = metrics;
      options.onMetrics?.(metrics);
    }
  };

  let renderingEnabled = true;
  const renderFrame = (now: number): void => {
    if (disposed || !renderingEnabled) return;
    const deltaSeconds = (now - lastTimestamp) / 1000;
    lastTimestamp = now;
    pulseClock += Math.min(Math.max(deltaSeconds, 0), 0.1);
    const pulse = 0.5 + 0.5 * Math.sin(pulseClock * 4.2);

    // Pulso diegético suave en el objeto que requiere atención actual
    windowBeaconMat.emissiveIntensity =
      attentionTarget === "ventanilla" ? 0.9 + pulse * 1.9 : 0.22;
    intercomLedMat.emissive.set(
      attentionTarget === "intercom" ? "#F97316" : "#06B6D4",
    );
    intercomLedMat.emissiveIntensity =
      attentionTarget === "intercom" ? 0.9 + pulse * 2.2 : 0.7;
    if (
      attentionTarget === "terminal" &&
      !terminalState.hovered &&
      !terminalState.inspected
    ) {
      bezelMat.emissiveIntensity = 0.16 + pulse * 0.24;
    }

    cameraController.update(deltaSeconds);
    renderer.render(scene, camera);
    syncMetrics();

    animationFrameId = window.requestAnimationFrame(renderFrame);
  };

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const narrow = THREE.MathUtils.clamp((0.9 - camera.aspect) / 0.45, 0, 1);
    camera.fov = 44 + 21 * narrow;
    terminalZoomPosition.z = 0.72 + 0.18 * narrow;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  cameraController.update(0);
  renderer.render(scene, camera);
  syncMetrics();
  animationFrameId = window.requestAnimationFrame(renderFrame);

  return {
    rotateBy: (deltaYaw: number, deltaPitch = 0) => {
      soundCue.unlock();
      cameraController.rotateBy(deltaYaw, deltaPitch);
    },
    centerView: () => {
      soundCue.unlock();
      cameraController.centerView();
    },
    focusTerminal: () => {
      soundCue.unlock();
      terminalState.inspected = true;
      refreshTerminalVisuals();
      cameraController.zoomToTarget(primaryEvidence.id);
      soundCue.play("evidence");
      options.onSelect(primaryEvidence.id);
    },
    focusDossier: () => {
      soundCue.unlock();
      cameraController.zoomToTarget(dossierMeta.id);
      soundCue.play("dossier");
      options.onInspectDossier?.();
    },
    focusVentanilla: () => {
      soundCue.unlock();
      cameraController.zoomToTarget(ventanillaMeta.id);
      soundCue.play("dialogue");
      options.onAttendVentanilla?.();
    },
    focusIntercom: () => {
      soundCue.unlock();
      cameraController.zoomToTarget(intercomMeta.id);
      soundCue.play("intercomAnswer");
      options.onAttendIntercom?.();
    },
    setAttentionTarget: (target: AttentionTarget) => {
      attentionTarget = target;
      if (target !== "terminal") {
        refreshTerminalVisuals();
      }
    },
    setActiveChannel: (channel: "ventanilla" | "intercom") => {
      activeChannel = channel;
    },
    setActive: (active: boolean, keepPointerLock = false) => {
      cameraController.setActive(active, keepPointerLock);
    },
    setRendering: (enabled: boolean) => {
      if (disposed || enabled === renderingEnabled) return;
      renderingEnabled = enabled;
      window.cancelAnimationFrame(animationFrameId);
      if (enabled) {
        lastTimestamp = performance.now();
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    },
    requestPointerLock: () => {
      cameraController.requestPointerLock();
    },
    exitPointerLock: () => {
      cameraController.exitPointerLock();
    },
    setMuted: (muted: boolean) => {
      soundCue.setMuted(muted);
    },
    setSfxVolume: (volumePercent: number) => {
      soundCue.setVolume(volumePercent);
    },
    isMuted: () => soundCue.isMuted(),
    dispose: () => {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(readyFallbackTimer);
      observer.disconnect();
      window.cancelAnimationFrame(animationFrameId);
      cameraController.dispose();
      soundCue.dispose();

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry);
          if (Array.isArray(object.material)) {
            for (const mat of object.material) {
              materials.add(mat);
            }
          } else {
            materials.add(object.material);
          }
        }
      });

      for (const geometry of geometries) {
        geometry.dispose();
      }
      for (const material of materials) {
        disposeMaterial(material);
      }
      for (const tex of texturesToDispose) {
        tex.dispose();
      }

      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
