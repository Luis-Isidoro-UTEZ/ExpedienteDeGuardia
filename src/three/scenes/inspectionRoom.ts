import * as THREE from "three";
import {
  type CameraController,
  createCameraController,
  createSoundCue,
  type SoundCue,
} from "../interaction";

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
}

export interface MountInspectionRoomOptions {
  inspectionPoints: InspectionPoint[];
  initialMuted?: boolean;
  audioSrc?: string;
  terminalContent?: TerminalScreenContent;
  dossierCode?: string;
  dossierTitle?: string;
  onSelect: (evidenceId: string) => void;
  onHover?: (point: InspectionPoint | null) => void;
  onMetrics?: (metrics: SceneMetrics) => void;
}

export interface InspectionRoomController {
  rotateBy: (deltaYaw: number, deltaPitch?: number) => void;
  centerView: () => void;
  focusTerminal: () => void;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
  dispose: () => void;
}

const DEFAULT_TERMINAL_CONTENT: TerminalScreenContent = {
  header: "CAJA 02 · CORTE DE GUARDIA · FOLIO #4821",
  subheader: "TURNO VESPERTINO · REVISIÓN DE OPERACIÓN",
  charges: [
    "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
    "19:14  CARGO TARJETA **** 3910  $840.00 MXN",
  ],
  thirdPartyAlert:
    "AVISO ENTRADA: Sofía M. · Tel. 777-019-4821 · Pedido #4815 (sin relación)",
};

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#17201d";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#101715";
    ctx.lineWidth = 3;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.02)";
    for (let x = 0; x < 512; x += step) {
      for (let y = 0; y < 512; y += step) {
        if (((x + y) / step) % 2 === 0) {
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBulletinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3c3024";
    ctx.fillRect(0, 0, 512, 320);

    // Textura sutil de corcho
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    for (let i = 0; i < 240; i++) {
      const x = (i * 73) % 508;
      const y = (i * 47) % 316;
      ctx.fillRect(x, y, 3, 2);
    }

    // Hoja 1: Horario de relevo
    ctx.fillStyle = "#ece6d6";
    ctx.fillRect(28, 28, 200, 130);
    ctx.fillStyle = "#1a2420";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillText("ROL DE GUARDIA TI", 42, 56);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("Turno: 14:00 - 22:00", 42, 84);
    ctx.fillText("Relevo caja: 19:30", 42, 108);
    ctx.fillText("Sucursal Centro #02", 42, 132);
    ctx.fillStyle = "#b84336";
    ctx.beginPath();
    ctx.arc(128, 36, 6, 0, Math.PI * 2);
    ctx.fill();

    // Hoja 2: Recordatorio de datos
    ctx.fillStyle = "#f2dd96";
    ctx.fillRect(256, 42, 224, 148);
    ctx.fillStyle = "#2b2109";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText("AVISO DE PRIVACIDAD", 272, 72);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("No difundir capturas", 272, 100);
    ctx.fillText("con teléfonos ajenos", 272, 122);
    ctx.fillText("en el chat de caja.", 272, 144);
    ctx.fillText("LFPDPPP Arts. 18 y 20", 272, 170);
    ctx.fillStyle = "#2d7c59";
    ctx.beginPath();
    ctx.arc(368, 50, 6, 0, Math.PI * 2);
    ctx.fill();

    // Nota inferior
    ctx.fillStyle = "#dce9e2";
    ctx.fillRect(58, 186, 210, 96);
    ctx.fillStyle = "#162620";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText("INCIDENTE ACTIVO", 74, 214);
    ctx.font = "14px system-ui, sans-serif";
    ctx.fillText("Folio #4821 · Caja 02", 74, 240);
    ctx.fillText("Solicita: Mar (Sup.)", 74, 262);
    ctx.fillStyle = "#d9923b";
    ctx.beginPath();
    ctx.arc(163, 194, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#eceee8";
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1c2a24";
    ctx.lineWidth = 8;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(128, 128);
      ctx.rotate(angle);
      ctx.fillStyle = "#1c2a24";
      ctx.fillRect(-3, -106, 6, i % 3 === 0 ? 18 : 10);
      ctx.restore();
    }

    // 19:20 -> hora entre 7 y 8, minuto en 4
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(((7 + 20 / 60) / 12) * Math.PI * 2);
    ctx.fillStyle = "#15201b";
    ctx.fillRect(-4, -64, 8, 70);
    ctx.restore();

    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((20 / 60) * Math.PI * 2);
    ctx.fillStyle = "#15201b";
    ctx.fillRect(-3, -92, 6, 98);
    ctx.restore();

    ctx.fillStyle = "#b97328";
    ctx.beginPath();
    ctx.arc(128, 128, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b3b34";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("19:20", 128, 178);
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
    ctx.fillStyle = "#c9a56b";
    ctx.fillRect(0, 0, 512, 360);
    ctx.strokeStyle = "#8a6d3e";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 340);

    ctx.fillStyle = "#18241e";
    ctx.fillRect(36, 44, 240, 54);
    ctx.fillStyle = "#f4e8c9";
    ctx.font = "bold 34px system-ui, sans-serif";
    ctx.fillText(code, 54, 83);

    ctx.fillStyle = "#231a10";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText(title.toUpperCase(), 38, 146);

    ctx.font = "19px system-ui, sans-serif";
    ctx.fillText("Caja 02 · Turno vespertino", 38, 188);
    ctx.fillText("Responsable: Guardia de TI", 38, 220);
    ctx.fillText("Estado: Cotejo de captura", 38, 252);

    ctx.strokeStyle = "#912f28";
    ctx.lineWidth = 4;
    ctx.strokeRect(320, 242, 152, 62);
    ctx.fillStyle = "#912f28";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText("CONFIDENCIAL", 328, 280);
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
    ctx.fillStyle = "#f0ede2";
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = "#202422";
    ctx.font = "bold 18px monospace";
    ctx.fillText("TIENDA CENTRO #02", 28, 42);
    ctx.font = "15px monospace";
    ctx.fillText("CAJA 02  19:14 HRS", 28, 76);
    ctx.fillText("FOLIO: #4821", 28, 102);
    ctx.fillText("--------------------", 28, 128);
    ctx.fillText("CARGO 1  $840.00 MXN", 28, 158);
    ctx.fillText("CARGO 2  $840.00 MXN", 28, 186);
    ctx.fillText("TARJETA  **** 3910", 28, 214);
    ctx.fillText("--------------------", 28, 242);
    ctx.font = "bold 16px monospace";
    ctx.fillText("ACLARACIÓN PENDIENTE", 28, 276);
    ctx.font = "14px monospace";
    ctx.fillText("Solo folio y montos", 28, 308);
    ctx.fillText("requeridos en caja.", 28, 332);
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
    const grad = ctx.createLinearGradient(0, 0, 0, 320);
    grad.addColorStop(0, "#10212b");
    grad.addColorStop(1, "#0b1418");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Siluetas de pasillo y luminaria nocturna de tienda
    ctx.fillStyle = "rgba(146, 206, 224, 0.25)";
    ctx.fillRect(54, 24, 140, 16);
    ctx.fillRect(300, 24, 140, 16);

    ctx.fillStyle = "#080f12";
    ctx.fillRect(28, 110, 118, 190);
    ctx.fillRect(198, 92, 128, 208);
    ctx.fillRect(374, 120, 110, 180);

    // Brillo de caja lejana
    ctx.fillStyle = "rgba(128, 227, 173, 0.22)";
    ctx.fillRect(224, 144, 52, 30);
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

  const width = canvas.width;
  const height = canvas.height;

  // Fondo principal POS
  ctx.fillStyle = "#091512";
  ctx.fillRect(0, 0, width, height);

  // Líneas tenues tipo monitor de punto de venta
  ctx.fillStyle = "rgba(128, 227, 173, 0.035)";
  for (let y = 0; y < height; y += 6) {
    ctx.fillRect(0, y, width, 2);
  }

  // Marco exterior de estado
  ctx.strokeStyle = state.inspected
    ? "#ffbe55"
    : state.hovered
      ? "#80e3ad"
      : "#295443";
  ctx.lineWidth = state.inspected || state.hovered ? 6 : 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Cabecera requerida
  ctx.fillStyle = "#133529";
  ctx.fillRect(24, 24, width - 48, 72);
  ctx.fillStyle = "#e8fff3";
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(content.header, 44, 69, width - 88);

  // Subcabecera
  ctx.fillStyle = "#8fd8b2";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.fillText(content.subheader, 44, 128);

  ctx.fillStyle = "#1c4033";
  ctx.fillRect(width - 260, 108, 216, 30);
  ctx.fillStyle = "#a5e6be";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText("2 CARGOS DETECTADOS", width - 246, 129);

  // Filas de cargos duplicados
  content.charges.forEach((line, index) => {
    const y = 158 + index * 96;
    const isDuplicate = index === 1;
    ctx.fillStyle = isDuplicate ? "#19261f" : "#10231c";
    ctx.fillRect(36, y, width - 72, 78);
    ctx.strokeStyle = isDuplicate ? "#d49c42" : "#2b5745";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, y, width - 72, 78);

    ctx.fillStyle = "#f2f7f3";
    ctx.font = "bold 25px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(line, 56, y + 48, width - 290);

    // Etiqueta de estado
    const badgeX = width - 208;
    const badgeY = y + 21;
    ctx.fillStyle = isDuplicate ? "#ffcb6b" : "#80e3ad";
    ctx.fillRect(badgeX, badgeY, 152, 36);
    ctx.fillStyle = "#141d17";
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillText(
      isDuplicate ? "DUPLICADO" : "AUTORIZADO",
      badgeX + (isDuplicate ? 24 : 18),
      badgeY + 24,
    );
  });

  // Indicador central de interacción
  ctx.fillStyle = state.inspected
    ? "#ffce77"
    : state.hovered
      ? "#a5e6be"
      : "#7bb597";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText(
    state.inspected
      ? "● CAPTURA AMPLIADA · DATO AJENO DETECTADO AL PIE DE PANTALLA"
      : state.hovered
        ? "▸ CLIC PARA ACERCAR Y REVISAR LA CAPTURA COMPLETA"
        : "▸ SELECCIONA LA TERMINAL PARA INSPECCIONAR LA CAPTURA",
    44,
    394,
  );

  // Pie de pantalla: notificación ajena claramente legible y resaltada al inspeccionar
  const alertY = 422;
  const alertHeight = 166;
  ctx.fillStyle = state.inspected
    ? "#38270d"
    : state.hovered
      ? "#241d11"
      : "#181d1a";
  ctx.fillRect(32, alertY, width - 64, alertHeight);

  ctx.strokeStyle = state.inspected
    ? "#ffbe55"
    : state.hovered
      ? "#e0a94f"
      : "#7b6233";
  ctx.lineWidth = state.inspected ? 6 : 3;
  ctx.strokeRect(32, alertY, width - 64, alertHeight);

  ctx.fillStyle = state.inspected ? "#ffd98e" : "#f0c975";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillText(
    state.inspected
      ? "⚠ NOTIFICACIÓN AJENA EN LA CAPTURA (TERCERO NO RELACIONADO)"
      : "NOTIFICACIÓN EMERGENTE DEL SISTEMA",
    54,
    alertY + 46,
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 21px system-ui, sans-serif";
  ctx.fillText(content.thirdPartyAlert, 54, alertY + 104, width - 108);

  ctx.fillStyle = state.inspected ? "#ffe5ad" : "#b8cabf";
  ctx.font = "17px system-ui, sans-serif";
  ctx.fillText(
    "Si difundes esta pantalla completa en caja, expones datos personales ajenos al folio #4821.",
    54,
    alertY + 140,
    width - 108,
  );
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
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0c1311");
  scene.fog = new THREE.FogExp2("#0c1311", 0.08);

  const camera = new THREE.PerspectiveCamera(
    44,
    canvas.width / canvas.height,
    0.1,
    25,
  );

  const texturesToDispose: THREE.Texture[] = [];
  const registerTexture = <T extends THREE.Texture>(tex: T): T => {
    texturesToDispose.push(tex);
    return tex;
  };

  // Iluminación ambiental de tienda nocturna y lámpara de escritorio cálida
  const hemiLight = new THREE.HemisphereLight("#8dc2af", "#1a1511", 0.8);
  const aisleLight = new THREE.DirectionalLight("#a8cadc", 0.55);
  aisleLight.position.set(-2.5, 2.8, 1.8);

  const deskSpot = new THREE.SpotLight(
    "#ffbe6b",
    9.5,
    6.5,
    Math.PI / 3.4,
    0.6,
    1.3,
  );
  deskSpot.position.set(-0.62, 1.38, 0.05);
  deskSpot.target.position.set(-0.08, 0.78, 0.02);

  const lampFill = new THREE.PointLight("#ffad4f", 2.2, 3.2, 1.4);
  lampFill.position.set(-0.56, 1.24, 0.08);

  const screenGlow = new THREE.PointLight("#76e4ad", 0.9, 2.1, 1.4);
  screenGlow.position.set(0.06, 1.08, 0.2);

  scene.add(
    hemiLight,
    aisleLight,
    deskSpot,
    deskSpot.target,
    lampFill,
    screenGlow,
  );

  // Cuarto (piso y paredes de esquina)
  const floorTex = registerTexture(createFloorTexture());
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 7),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.05,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    color: "#1b2823",
    roughness: 0.92,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: "#111916",
    roughness: 0.8,
  });

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 3.1, 0.12),
    wallMat,
  );
  backWall.position.set(0.1, 1.55, -0.92);
  const backTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.14, 0.15),
    trimMat,
  );
  backTrim.position.set(0.1, 0.07, -0.91);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.1, 4.6),
    wallMat,
  );
  leftWall.position.set(-1.68, 1.55, 0.8);
  const leftTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.14, 4.6),
    trimMat,
  );
  leftTrim.position.set(-1.67, 0.07, 0.8);

  scene.add(backWall, backTrim, leftWall, leftTrim);

  // Ventanilla hacia el pasillo nocturno de la tienda (pared izquierda)
  const aisleTex = registerTexture(createStoreAisleTexture());
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.98, 1.48),
    new THREE.MeshStandardMaterial({ color: "#121a17", roughness: 0.7 }),
  );
  windowFrame.position.set(-1.6, 1.48, -0.02);
  const windowPane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.34, 0.84),
    new THREE.MeshStandardMaterial({
      map: aisleTex,
      emissiveMap: aisleTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    }),
  );
  windowPane.rotation.y = Math.PI / 2;
  windowPane.position.set(-1.55, 1.48, -0.02);
  scene.add(windowFrame, windowPane);

  // Tablero de avisos en pared trasera
  const bulletinTex = registerTexture(createBulletinTexture());
  const bulletinFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.74, 0.05),
    new THREE.MeshStandardMaterial({ color: "#2b2017", roughness: 0.8 }),
  );
  bulletinFrame.position.set(-0.76, 1.46, -0.84);
  const bulletinSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.64),
    new THREE.MeshStandardMaterial({ map: bulletinTex, roughness: 0.9 }),
  );
  bulletinSurface.position.set(-0.76, 1.46, -0.81);
  scene.add(bulletinFrame, bulletinSurface);

  // Reloj de pared marcando las 19:20
  const clockTex = registerTexture(createClockTexture());
  const clockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.21, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: "#1c2622", roughness: 0.5 }),
  );
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(0.84, 1.66, -0.84);
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.185, 24),
    new THREE.MeshStandardMaterial({
      map: clockTex,
      emissive: new THREE.Color("#d9ded6"),
      emissiveMap: clockTex,
      emissiveIntensity: 0.22,
    }),
  );
  clockFace.position.set(0.84, 1.66, -0.812);
  scene.add(clockRim, clockFace);

  // Escritorio de guardia
  const deskGroup = new THREE.Group();
  const deskTopMat = new THREE.MeshStandardMaterial({
    color: "#5b4838",
    roughness: 0.72,
  });
  const deskMetalMat = new THREE.MeshStandardMaterial({
    color: "#1b2320",
    roughness: 0.5,
    metalness: 0.45,
  });
  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.06, 1.02),
    deskTopMat,
  );
  deskTop.position.set(0, 0.73, 0);
  deskGroup.add(deskTop);

  const legOffsets: [number, number][] = [
    [-0.98, -0.43],
    [0.98, -0.43],
    [-0.98, 0.43],
    [0.98, 0.43],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.7, 0.06),
      deskMetalMat,
    );
    leg.position.set(lx, 0.35, lz);
    deskGroup.add(leg);
  }

  const deskMat = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.008, 0.46),
    new THREE.MeshStandardMaterial({ color: "#16201c", roughness: 0.95 }),
  );
  deskMat.position.set(0.05, 0.764, 0.14);
  deskGroup.add(deskMat);
  scene.add(deskGroup);

  // Silla lateral de apoyo (silueta en la esquina izquierda)
  const chairGroup = new THREE.Group();
  const chairSeatMat = new THREE.MeshStandardMaterial({
    color: "#222f2a",
    roughness: 0.85,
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
  const chairPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.4, 12),
    deskMetalMat,
  );
  chairPole.position.y = 0.24;
  const chairBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12),
    deskMetalMat,
  );
  chairBase.position.y = 0.02;
  chairGroup.add(chairSeat, chairBack, chairPole, chairBase);
  chairGroup.position.set(-1.18, 0, -0.25);
  chairGroup.rotation.y = 0.55;
  scene.add(chairGroup);

  // Lámpara de escritorio cálida
  const lampGroup = new THREE.Group();
  const lampBodyMat = new THREE.MeshStandardMaterial({
    color: "#293530",
    roughness: 0.45,
    metalness: 0.5,
  });
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.03, 18),
    lampBodyMat,
  );
  lampBase.position.y = 0.015;
  const lampArmLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.38, 10),
    lampBodyMat,
  );
  lampArmLower.position.set(-0.02, 0.2, -0.02);
  lampArmLower.rotation.z = -0.18;
  const lampArmUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10),
    lampBodyMat,
  );
  lampArmUpper.position.set(0.08, 0.45, 0.02);
  lampArmUpper.rotation.z = -0.82;
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.14, 18, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#2f3d37",
      roughness: 0.4,
      metalness: 0.4,
      side: THREE.DoubleSide,
    }),
  );
  lampShade.position.set(0.22, 0.51, 0.05);
  lampShade.rotation.z = 0.55;
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10),
    new THREE.MeshStandardMaterial({
      color: "#ffe3a8",
      emissive: new THREE.Color("#ffb85c"),
      emissiveIntensity: 1.8,
    }),
  );
  lampBulb.position.set(0.24, 0.47, 0.05);
  lampGroup.add(lampBase, lampArmLower, lampArmUpper, lampShade, lampBulb);
  lampGroup.position.set(-0.78, 0.76, -0.04);
  scene.add(lampGroup);

  // Expediente físico legible (EXP. U2-05)
  const dossierTex = registerTexture(
    createDossierTexture(
      options.dossierCode ?? "EXP. U2-05",
      options.dossierTitle ?? "La captura completa",
    ),
  );
  const dossierGroup = new THREE.Group();
  const folderBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.012, 0.24),
    new THREE.MeshStandardMaterial({ color: "#b69158", roughness: 0.88 }),
  );
  const folderPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.29, 0.008, 0.22),
    new THREE.MeshStandardMaterial({ color: "#ece9de", roughness: 0.9 }),
  );
  folderPaper.position.set(0.01, 0.009, 0.01);
  const folderCover = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.008, 0.24),
    new THREE.MeshStandardMaterial({ map: dossierTex, roughness: 0.85 }),
  );
  folderCover.position.set(0, 0.016, 0);
  dossierGroup.add(folderBack, folderPaper, folderCover);
  dossierGroup.position.set(-0.56, 0.766, 0.18);
  dossierGroup.rotation.y = 0.22;
  scene.add(dossierGroup);

  // Teclado y mouse procedimentales
  const keyboardMat = new THREE.MeshStandardMaterial({
    color: "#1f2824",
    roughness: 0.7,
  });
  const keyboardBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.018, 0.15),
    keyboardMat,
  );
  keyboardBase.position.set(0.02, 0.777, 0.14);
  keyboardBase.rotation.x = 0.06;
  const keyCluster = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.01, 0.115),
    new THREE.MeshStandardMaterial({ color: "#2d3b35", roughness: 0.65 }),
  );
  keyCluster.position.set(0.02, 0.788, 0.14);
  keyCluster.rotation.x = 0.06;
  const mouseBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.024, 0.105),
    keyboardMat,
  );
  mouseBody.position.set(0.33, 0.78, 0.15);
  scene.add(keyboardBase, keyCluster, mouseBody);

  // Impresora térmica y recibo impreso
  const printerGroup = new THREE.Group();
  const printerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.14, 0.24),
    new THREE.MeshStandardMaterial({ color: "#212b27", roughness: 0.65 }),
  );
  printerBody.position.y = 0.07;
  const printerLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.01, 0.01),
    new THREE.MeshStandardMaterial({
      color: "#80e3ad",
      emissive: new THREE.Color("#68de9e"),
      emissiveIntensity: 1.4,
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
  printerGroup.position.set(0.68, 0.76, 0.06);
  printerGroup.rotation.y = -0.25;
  scene.add(printerGroup);

  // Taza térmica del turno nocturno
  const mugGroup = new THREE.Group();
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.044, 0.11, 16),
    new THREE.MeshStandardMaterial({ color: "#314940", roughness: 0.5 }),
  );
  mugBody.position.y = 0.055;
  const coffeeSurface = new THREE.Mesh(
    new THREE.CircleGeometry(0.042, 16),
    new THREE.MeshStandardMaterial({ color: "#2b190f", roughness: 0.25 }),
  );
  coffeeSurface.rotation.x = -Math.PI / 2;
  coffeeSurface.position.y = 0.106;
  mugGroup.add(mugBody, coffeeSurface);
  mugGroup.position.set(0.56, 0.76, -0.22);
  scene.add(mugGroup);

  // Monitor interactivo de caja (terminal) con CanvasTexture 1024x640
  const primaryEvidence = options.inspectionPoints[0] ?? {
    id: "captura-terminal",
    label: "Captura de la terminal",
  };
  const evidenceById = new Map(
    options.inspectionPoints.map((point) => [point.id, point]),
  );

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
  terminalGroup.position.set(0.06, 0.76, -0.2);
  terminalGroup.rotation.y = -0.04;
  terminalGroup.userData.evidenceId = primaryEvidence.id;

  const standMat = new THREE.MeshStandardMaterial({
    color: "#19221e",
    roughness: 0.5,
    metalness: 0.35,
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
    color: "#1e2a25",
    roughness: 0.45,
    metalness: 0.2,
    emissive: new THREE.Color("#295c46"),
    emissiveIntensity: 0.06,
  });
  const monitorHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.46, 0.048),
    bezelMat,
  );
  monitorHousing.position.set(0, 0.35, 0);

  const screenMat = new THREE.MeshStandardMaterial({
    map: terminalTexture,
    emissiveMap: terminalTexture,
    emissive: new THREE.Color("#ffffff"),
    emissiveIntensity: 0.88,
    roughness: 0.24,
    metalness: 0.04,
  });
  const monitorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.4),
    screenMat,
  );
  monitorScreen.position.set(0, 0.35, 0.026);

  // Lector de banda acoplado al costado derecho del monitor POS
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

  const refreshTerminalVisuals = (): void => {
    drawTerminalScreen(terminalCanvas, terminalContent, terminalState);
    terminalTexture.needsUpdate = true;
    bezelMat.emissiveIntensity = terminalState.inspected
      ? 0.26
      : terminalState.hovered
        ? 0.2
        : 0.06;
    bezelMat.emissive.set(terminalState.inspected ? "#75521d" : "#295c46");
    screenMat.emissiveIntensity =
      terminalState.hovered || terminalState.inspected ? 0.98 : 0.88;
  };

  const soundCue: SoundCue = createSoundCue({
    src: options.audioSrc,
    initialMuted: options.initialMuted,
  });

  const cameraController: CameraController = createCameraController({
    canvas,
    camera,
    basePosition: new THREE.Vector3(0, 1.24, 1.24),
    defaultYaw: 0,
    defaultPitch: -0.09,
    zoomPosition: new THREE.Vector3(0.035, 1.115, 0.445),
    zoomYaw: -0.04,
    zoomPitch: -0.01,
    interactables: [terminalGroup],
    onUserGesture: () => {
      soundCue.unlock();
    },
    onHover: (evidenceId) => {
      const nextHovered = Boolean(evidenceId);
      if (terminalState.hovered !== nextHovered) {
        terminalState.hovered = nextHovered;
        refreshTerminalVisuals();
      }
      options.onHover?.(
        evidenceId ? (evidenceById.get(evidenceId) ?? primaryEvidence) : null,
      );
    },
    onSelect: (evidenceId) => {
      terminalState.inspected = true;
      refreshTerminalVisuals();
      soundCue.play("select");
      options.onSelect(evidenceId);
    },
  });

  let animationFrameId = 0;
  let disposed = false;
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

  const renderFrame = (now: number): void => {
    if (disposed) return;
    const deltaSeconds = (now - lastTimestamp) / 1000;
    lastTimestamp = now;

    cameraController.update(deltaSeconds);
    renderer.render(scene, camera);
    syncMetrics();

    animationFrameId = window.requestAnimationFrame(renderFrame);
  };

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
      cameraController.zoomToTarget();
      soundCue.play("select");
      options.onSelect(primaryEvidence.id);
    },
    setMuted: (muted: boolean) => {
      soundCue.setMuted(muted);
    },
    isMuted: () => soundCue.isMuted(),
    dispose: () => {
      if (disposed) return;
      disposed = true;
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
