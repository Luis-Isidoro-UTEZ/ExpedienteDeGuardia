import * as THREE from "three";
import {
  createGameSound,
  type GameSoundController,
  type SoundEffect,
} from "../game/sound";

export const CAMERA_LIMITS = {
  minYaw: -1.14,
  maxYaw: 1.14,
  minPitch: -0.32,
  maxPitch: 0.24,
} as const;

export function clampAngle(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface SoundCueOptions {
  src?: string;
  initialMuted?: boolean;
  initialVolume?: number;
}

export interface SoundCue {
  unlock: () => void;
  play: (kind?: SoundEffect) => void;
  setMuted: (muted: boolean) => void;
  setVolume: (volumePercent: number) => void;
  isMuted: () => boolean;
  dispose: () => void;
}

export function createSoundCue(options: SoundCueOptions = {}): SoundCue {
  const controller: GameSoundController = createGameSound(
    Boolean(options.initialMuted),
    options.initialVolume ?? 85,
  );
  return {
    unlock: () => controller.unlock(),
    play: (kind: SoundEffect = "evidence") => controller.play(kind),
    setMuted: (muted: boolean) => controller.setMuted(muted),
    setVolume: (volumePercent: number) => controller.setVolume(volumePercent),
    isMuted: () => controller.isMuted(),
    dispose: () => controller.dispose(),
  };
}

export interface InteractableMetadata {
  id: string;
  noun: string;
  verb: string;
  keyHint: string;
  kind: "evidence" | "dossier" | "ventanilla" | "intercom" | "prop";
  isEvidence: boolean;
  focusOffset?: THREE.Vector3;
}

export interface FocusedTarget {
  id: string;
  noun: string;
  verb: string;
  keyHint: string;
  kind: "evidence" | "dossier" | "ventanilla" | "intercom" | "prop";
  isEvidence: boolean;
  screenX: number;
  screenY: number;
}

export interface CameraTargetPreset {
  position: THREE.Vector3;
  yaw: number;
  pitch: number;
}

export interface CameraRigOptions {
  canvas: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  basePosition: THREE.Vector3;
  defaultYaw: number;
  defaultPitch: number;
  zoomTargets: Record<string, CameraTargetPreset>;
  interactables: THREE.Object3D[];
  onSelect: (meta: InteractableMetadata) => void;
  shouldZoom?: (meta: InteractableMetadata) => boolean;
  onFocusChange?: (target: FocusedTarget | null) => void;
  onUserGesture?: () => void;
  onPointerLockChange?: (locked: boolean) => void;
  onPointerLockEscape?: () => void;
}

export interface CameraController {
  rotateBy: (deltaYaw: number, deltaPitch?: number) => void;
  centerView: () => void;
  zoomToTarget: (targetId: string) => void;
  setActive: (active: boolean, keepPointerLock?: boolean) => void;
  requestPointerLock: () => void;
  exitPointerLock: () => void;
  update: (deltaSeconds: number) => void;
  dispose: () => void;
}

function findInteractable(
  object: THREE.Object3D | null,
): { meta: InteractableMetadata; root: THREE.Object3D } | null {
  let current: THREE.Object3D | null = object;
  while (current) {
    const meta = current.userData?.interactable as
      | InteractableMetadata
      | undefined;
    if (meta && typeof meta.id === "string" && meta.id.length > 0) {
      return { meta, root: current };
    }
    current = current.parent;
  }
  return null;
}

/**
 * Controla la cámara en primera persona con límites estrictos, arrastre,
 * navegación por teclado, raycasting dual (puntero + retícula central),
 * proyección en pantalla para tooltips flotantes y zoom hacia objetivos.
 */
export function createCameraController(
  options: CameraRigOptions,
): CameraController {
  const {
    canvas,
    camera,
    basePosition,
    defaultYaw,
    defaultPitch,
    zoomTargets,
    interactables,
    onSelect,
    shouldZoom,
    onFocusChange,
    onUserGesture,
    onPointerLockChange,
    onPointerLockEscape,
  } = options;

  camera.rotation.order = "YXZ";

  let currentYaw = clampAngle(
    defaultYaw,
    CAMERA_LIMITS.minYaw,
    CAMERA_LIMITS.maxYaw,
  );
  let currentPitch = clampAngle(
    defaultPitch,
    CAMERA_LIMITS.minPitch,
    CAMERA_LIMITS.maxPitch,
  );
  let targetYaw = currentYaw;
  let targetPitch = currentPitch;
  let zoomProgress = 0;
  let targetZoom = 0;
  let isActive = false;
  let elapsed = 0;

  let activePointerId: number | null = null;
  let activePointerType = "mouse";
  let lastX = 0;
  let lastY = 0;
  let dragDistance = 0;
  let suppressClick = false;
  let pointerInside = false;
  let lastPointerClientX = 0;
  let lastPointerClientY = 0;
  let pointerLocked = false;
  let programmaticUnlock = false;

  let focusedId: string | null = null;
  let focusedRoot: THREE.Object3D | null = null;
  let focusedMeta: InteractableMetadata | null = null;
  let lastEmittedKey = "";

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const worldPos = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const currentZoomPos = new THREE.Vector3().copy(basePosition);

  const exitPointerLock = (): void => {
    if (
      typeof document !== "undefined" &&
      document.pointerLockElement === canvas
    ) {
      programmaticUnlock = true;
      try {
        document.exitPointerLock();
      } catch {
        programmaticUnlock = false;
      }
    }
  };

  const requestPointerLock = (): void => {
    if (typeof document === "undefined") return;
    if (document.pointerLockElement === canvas) return;
    if (typeof canvas.requestPointerLock !== "function") return;
    try {
      const maybePromise = canvas.requestPointerLock() as unknown;
      if (
        maybePromise &&
        typeof (maybePromise as Promise<void>).catch === "function"
      ) {
        void (maybePromise as Promise<void>).catch(() => {
          // Algunos entornos bloquean pointer lock sin gesto directo.
        });
      }
    } catch {
      // Respaldo seguro si pointer lock no está permitido.
    }
  };

  const updateCursor = (): void => {
    if (!isActive || targetZoom > 0.5) {
      canvas.style.cursor = "default";
      return;
    }
    if (pointerLocked) {
      canvas.style.cursor = "none";
      return;
    }
    if (
      activePointerId !== null &&
      activePointerType !== "mouse" &&
      dragDistance > 6
    ) {
      canvas.style.cursor = "grabbing";
    } else {
      // Cursor visible hasta que Pointer Lock fije realmente el puntero al centro.
      canvas.style.cursor = "pointer";
    }
  };

  const hitTestNdc = (
    x: number,
    y: number,
  ): { meta: InteractableMetadata; root: THREE.Object3D } | null => {
    ndc.set(x, y);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    for (const hit of hits) {
      const found = findInteractable(hit.object);
      if (found) return found;
    }
    return null;
  };

  const hitTestClient = (
    clientX: number,
    clientY: number,
  ): { meta: InteractableMetadata; root: THREE.Object3D } | null => {
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return null;
    const x = ((clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = -((clientY - bounds.top) / bounds.height) * 2 + 1;
    return hitTestNdc(x, y);
  };

  const emitFocus = (): void => {
    if (!isActive || !focusedMeta || !focusedRoot || targetZoom > 0.5) {
      if (lastEmittedKey !== "") {
        lastEmittedKey = "";
        onFocusChange?.(null);
      }
      return;
    }
    focusedRoot.getWorldPosition(worldPos);
    if (focusedMeta.focusOffset) {
      worldPos.add(focusedMeta.focusOffset);
    }
    projected.copy(worldPos).project(camera);
    const rawX = (projected.x * 0.5 + 0.5) * 100;
    const rawY = (-projected.y * 0.5 + 0.5) * 100;
    const screenX = Math.round(clampAngle(rawX, 18, 82) * 2) / 2;
    const screenY = Math.round(clampAngle(rawY, 22, 74) * 2) / 2;
    const key = `${focusedMeta.id}:${screenX}:${screenY}`;
    if (key !== lastEmittedKey) {
      lastEmittedKey = key;
      onFocusChange?.({
        id: focusedMeta.id,
        noun: focusedMeta.noun,
        verb: focusedMeta.verb,
        keyHint: focusedMeta.keyHint,
        kind: focusedMeta.kind,
        isEvidence: focusedMeta.isEvidence,
        screenX,
        screenY,
      });
    }
  };

  const setFocused = (
    found: { meta: InteractableMetadata; root: THREE.Object3D } | null,
  ): void => {
    const nextId = found?.meta.id ?? null;
    if (focusedId !== nextId) {
      focusedId = nextId;
      focusedMeta = found?.meta ?? null;
      focusedRoot = found?.root ?? null;
      updateCursor();
    }
    emitFocus();
  };

  const rotateBy = (deltaYaw: number, deltaPitch = 0): void => {
    targetZoom = 0;
    targetYaw = clampAngle(
      targetYaw + deltaYaw,
      CAMERA_LIMITS.minYaw,
      CAMERA_LIMITS.maxYaw,
    );
    targetPitch = clampAngle(
      targetPitch + deltaPitch,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );
  };

  const centerView = (): void => {
    targetZoom = 0;
    targetYaw = clampAngle(
      defaultYaw,
      CAMERA_LIMITS.minYaw,
      CAMERA_LIMITS.maxYaw,
    );
    targetPitch = clampAngle(
      defaultPitch,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );
    updateCursor();
  };

  const zoomToTarget = (targetId: string): void => {
    const preset = zoomTargets[targetId] ?? Object.values(zoomTargets)[0];
    if (!preset) return;
    exitPointerLock();
    currentZoomPos.copy(preset.position);
    targetZoom = 1;
    targetYaw = clampAngle(
      preset.yaw,
      CAMERA_LIMITS.minYaw,
      CAMERA_LIMITS.maxYaw,
    );
    targetPitch = clampAngle(
      preset.pitch,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );
    setFocused(null);
    updateCursor();
  };

  const setActive = (nextActive: boolean, keepPointerLock = false): void => {
    isActive = nextActive;
    if (!isActive) {
      pointerInside = false;
      activePointerId = null;
      if (!keepPointerLock) {
        exitPointerLock();
      }
      setFocused(null);
    }
    updateCursor();
  };

  const onPointerLockChangeEvent = (): void => {
    const nowLocked =
      typeof document !== "undefined" && document.pointerLockElement === canvas;
    const wasLocked = pointerLocked;
    pointerLocked = nowLocked;
    onPointerLockChange?.(nowLocked);
    updateCursor();

    if (wasLocked && !nowLocked) {
      if (programmaticUnlock) {
        programmaticUnlock = false;
      } else if (isActive && targetZoom < 0.5) {
        onPointerLockEscape?.();
      }
    }
  };

  const onMouseMoveLocked = (event: MouseEvent): void => {
    if (!isActive || !pointerLocked || targetZoom > 0.5) return;
    const sensitivity = 0.0022;
    targetYaw = clampAngle(
      targetYaw - event.movementX * sensitivity,
      CAMERA_LIMITS.minYaw,
      CAMERA_LIMITS.maxYaw,
    );
    targetPitch = clampAngle(
      targetPitch - event.movementY * sensitivity,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );
    setFocused(hitTestNdc(0, 0));
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (!isActive) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    onUserGesture?.();
    activePointerId = event.pointerId;
    activePointerType = event.pointerType;
    lastX = event.clientX;
    lastY = event.clientY;
    dragDistance = 0;
    suppressClick = false;
    if (event.pointerType !== "mouse" && canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Algunos entornos sintéticos no soportan pointer capture.
      }
    }
    updateCursor();
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!isActive) return;
    pointerInside = true;
    lastPointerClientX = event.clientX;
    lastPointerClientY = event.clientY;

    // En pantallas táctiles o lápiz, permitir arrastre natural.
    if (activePointerId === event.pointerId && event.pointerType !== "mouse") {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      dragDistance += Math.hypot(dx, dy);

      if (dragDistance > 6) {
        suppressClick = true;
        targetZoom = 0;
        const sensitivity = 0.003;
        targetYaw = clampAngle(
          targetYaw - dx * sensitivity,
          CAMERA_LIMITS.minYaw,
          CAMERA_LIMITS.maxYaw,
        );
        targetPitch = clampAngle(
          targetPitch - dy * sensitivity,
          CAMERA_LIMITS.minPitch,
          CAMERA_LIMITS.maxPitch,
        );
      }
      updateCursor();
      return;
    }

    // En escritorio la rotación usa Pointer Lock real (onMouseMoveLocked) para que el cursor jamás salga del navegador.
    if (pointerLocked) {
      return;
    }

    setFocused(hitTestNdc(0, 0));
  };

  const finishPointer = (event: PointerEvent): void => {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;
    if (canvas.releasePointerCapture) {
      try {
        if (canvas.hasPointerCapture?.(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignorar si ya fue liberado.
      }
    }
    updateCursor();
  };

  const onPointerLeave = (): void => {
    pointerInside = false;
    if (activePointerId === null) {
      setFocused(hitTestNdc(0, 0));
    }
  };

  const onClick = (event: MouseEvent): void => {
    if (!isActive) return;
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    onUserGesture?.();

    // En escritorio, si aún no está activo Pointer Lock, este clic bloquea realmente el puntero al centro.
    if (!pointerLocked && activePointerType === "mouse" && targetZoom < 0.5) {
      requestPointerLock();
      return;
    }

    const found = pointerLocked
      ? hitTestNdc(0, 0)
      : (hitTestClient(event.clientX, event.clientY) ?? hitTestNdc(0, 0));

    if (found) {
      if (!shouldZoom || shouldZoom(found.meta)) {
        zoomToTarget(found.meta.id);
      }
      onSelect(found.meta);
    }
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!isActive) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target !== canvas) return;

    const yawStep = 0.14;
    const pitchStep = 0.09;

    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        onUserGesture?.();
        rotateBy(yawStep, 0);
        break;
      case "a":
      case "A":
        onUserGesture?.();
        rotateBy(yawStep, 0);
        break;
      case "ArrowRight":
        event.preventDefault();
        onUserGesture?.();
        rotateBy(-yawStep, 0);
        break;
      case "d":
      case "D":
        onUserGesture?.();
        rotateBy(-yawStep, 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        onUserGesture?.();
        rotateBy(0, pitchStep);
        break;
      case "ArrowDown":
        event.preventDefault();
        onUserGesture?.();
        rotateBy(0, -pitchStep);
        break;
      case "Enter":
      case " ": {
        event.preventDefault();
        onUserGesture?.();
        const found =
          hitTestNdc(0, 0) ??
          (interactables[0] ? findInteractable(interactables[0]) : null);
        if (found) {
          if (!shouldZoom || shouldZoom(found.meta)) {
            zoomToTarget(found.meta.id);
          }
          onSelect(found.meta);
        }
        break;
      }
    }
  };

  const applyImmediate = (): void => {
    const idleSway = isActive ? 0 : Math.sin(elapsed * 0.45) * 0.018;
    const idleBob = isActive ? 0 : Math.cos(elapsed * 0.35) * 0.008;
    camera.position
      .copy(basePosition)
      .lerp(currentZoomPos, zoomProgress)
      .add(new THREE.Vector3(0, idleBob, 0));
    camera.rotation.set(currentPitch, currentYaw + idleSway, 0, "YXZ");
  };

  const update = (deltaSeconds: number): void => {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
    elapsed += dt;
    const smoothing = 1 - Math.exp(-9 * dt);
    currentYaw += (targetYaw - currentYaw) * smoothing;
    currentPitch += (targetPitch - currentPitch) * smoothing;
    zoomProgress += (targetZoom - zoomProgress) * smoothing;

    currentYaw = clampAngle(
      currentYaw,
      CAMERA_LIMITS.minYaw,
      CAMERA_LIMITS.maxYaw,
    );
    currentPitch = clampAngle(
      currentPitch,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );

    applyImmediate();

    if (isActive && activePointerId === null && targetZoom < 0.5) {
      const found = pointerLocked
        ? hitTestNdc(0, 0)
        : pointerInside && activePointerType !== "mouse"
          ? (hitTestClient(lastPointerClientX, lastPointerClientY) ??
            hitTestNdc(0, 0))
          : hitTestNdc(0, 0);
      setFocused(found);
    } else if (focusedId) {
      emitFocus();
    }
  };

  applyImmediate();
  updateCursor();

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", finishPointer);
  canvas.addEventListener("pointercancel", finishPointer);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("click", onClick);
  canvas.addEventListener("keydown", onKeyDown);
  document.addEventListener("pointerlockchange", onPointerLockChangeEvent);
  document.addEventListener("mousemove", onMouseMoveLocked);

  const dispose = (): void => {
    exitPointerLock();
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", finishPointer);
    canvas.removeEventListener("pointercancel", finishPointer);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("click", onClick);
    canvas.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("pointerlockchange", onPointerLockChangeEvent);
    document.removeEventListener("mousemove", onMouseMoveLocked);
    canvas.style.cursor = "";
  };

  return {
    rotateBy,
    centerView,
    zoomToTarget,
    setActive,
    requestPointerLock,
    exitPointerLock,
    update,
    dispose,
  };
}
