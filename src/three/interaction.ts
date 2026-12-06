import * as THREE from "three";

export const CAMERA_LIMITS = {
  minYaw: -0.58,
  maxYaw: 0.58,
  minPitch: -0.28,
  maxPitch: 0.22,
} as const;

export function clampAngle(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface SoundCueOptions {
  src?: string;
  initialMuted?: boolean;
}

export interface SoundCue {
  unlock: () => void;
  play: (kind?: "select" | "hover") => void;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
  dispose: () => void;
}

/**
 * Gestor de audio breve tras un gesto del jugador.
 * Usa un archivo en `public/audio/` si se proporciona `src` y cae de forma
 * limpia a un tono sintetizado con Web Audio API cuando no existe archivo o falla.
 */
export function createSoundCue(options: SoundCueOptions = {}): SoundCue {
  let muted = Boolean(options.initialMuted);
  let audioContext: AudioContext | null = null;
  let audioElement: HTMLAudioElement | null = null;
  let audioElementFailed = false;
  let disposed = false;

  const ensureContext = (): AudioContext | null => {
    if (disposed || typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioContext) {
      audioContext = new AudioCtx();
    }
    if (audioContext.state === "suspended") {
      void audioContext.resume().catch(() => {});
    }
    return audioContext;
  };

  const playSynthesizedTone = (kind: "select" | "hover"): void => {
    const ctx = ensureContext();
    if (!ctx || disposed) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (kind === "hover") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.03, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.065);
      return;
    }

    // Dos notas breves de confirmación para el hallazgo de evidencia.
    const notes = [
      { freq: 659.25, start: 0, duration: 0.09, peak: 0.1 },
      { freq: 880, start: 0.075, duration: 0.14, peak: 0.11 },
    ];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, now + note.start);
      noteGain.gain.setValueAtTime(0.0001, now + note.start);
      noteGain.gain.exponentialRampToValueAtTime(
        note.peak,
        now + note.start + 0.014,
      );
      noteGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration,
      );
      osc.connect(noteGain);
      noteGain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.01);
    }
  };

  const unlock = (): void => {
    if (disposed || muted) return;
    ensureContext();
  };

  const play = (kind: "select" | "hover" = "select"): void => {
    if (disposed || muted) return;
    if (kind === "select" && options.src && !audioElementFailed) {
      try {
        if (!audioElement) {
          audioElement = new Audio(options.src);
          audioElement.preload = "auto";
          audioElement.addEventListener("error", () => {
            audioElementFailed = true;
          });
        }
        audioElement.currentTime = 0;
        const promise = audioElement.play();
        if (promise) {
          void promise.catch(() => {
            audioElementFailed = true;
            playSynthesizedTone(kind);
          });
        }
        return;
      } catch {
        audioElementFailed = true;
      }
    }
    playSynthesizedTone(kind);
  };

  const setMuted = (nextMuted: boolean): void => {
    muted = nextMuted;
    if (muted && audioElement) {
      audioElement.pause();
      audioElement.currentTime = 0;
    }
  };

  const isMuted = (): boolean => muted;

  const dispose = (): void => {
    disposed = true;
    if (audioElement) {
      audioElement.pause();
      audioElement.removeAttribute("src");
      audioElement.load();
      audioElement = null;
    }
    if (audioContext) {
      const ctx = audioContext;
      audioContext = null;
      void ctx.close().catch(() => {});
    }
  };

  return { unlock, play, setMuted, isMuted, dispose };
}

export interface CameraRigOptions {
  canvas: HTMLCanvasElement;
  camera: THREE.PerspectiveCamera;
  basePosition: THREE.Vector3;
  defaultYaw: number;
  defaultPitch: number;
  zoomPosition: THREE.Vector3;
  zoomYaw: number;
  zoomPitch: number;
  interactables: THREE.Object3D[];
  onSelect: (evidenceId: string) => void;
  onHover?: (evidenceId: string | null) => void;
  onUserGesture?: () => void;
}

export interface CameraController {
  rotateBy: (deltaYaw: number, deltaPitch?: number) => void;
  centerView: () => void;
  zoomToTarget: () => void;
  update: (deltaSeconds: number) => void;
  dispose: () => void;
}

function findEvidenceId(object: THREE.Object3D | null): string | null {
  let current: THREE.Object3D | null = object;
  while (current) {
    const id = current.userData?.evidenceId;
    if (typeof id === "string" && id.length > 0) return id;
    current = current.parent;
  }
  return null;
}

/**
 * Controla la cámara en primera persona con límites estrictos, arrastre,
 * navegación por teclado, raycasting de hover/selección y transición de zoom.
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
    zoomPosition,
    zoomYaw,
    zoomPitch,
    interactables,
    onSelect,
    onHover,
    onUserGesture,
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

  let activePointerId: number | null = null;
  let lastX = 0;
  let lastY = 0;
  let dragDistance = 0;
  let suppressClick = false;
  let hoveredId: string | null = null;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const updateCursor = (): void => {
    if (activePointerId !== null && dragDistance > 6) {
      canvas.style.cursor = "grabbing";
    } else if (hoveredId) {
      canvas.style.cursor = "pointer";
    } else {
      canvas.style.cursor = "grab";
    }
  };

  const hitTest = (clientX: number, clientY: number): string | null => {
    const bounds = canvas.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return null;
    pointerNdc.set(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(interactables, true);
    for (const hit of hits) {
      const id = findEvidenceId(hit.object);
      if (id) return id;
    }
    return null;
  };

  const setHovered = (nextId: string | null): void => {
    if (hoveredId === nextId) return;
    hoveredId = nextId;
    onHover?.(nextId);
    updateCursor();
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
  };

  const zoomToTarget = (): void => {
    targetZoom = 1;
    targetYaw = clampAngle(zoomYaw, CAMERA_LIMITS.minYaw, CAMERA_LIMITS.maxYaw);
    targetPitch = clampAngle(
      zoomPitch,
      CAMERA_LIMITS.minPitch,
      CAMERA_LIMITS.maxPitch,
    );
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    onUserGesture?.();
    activePointerId = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    dragDistance = 0;
    suppressClick = false;
    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Algunos entornos sintéticos no soportan pointer capture.
      }
    }
    updateCursor();
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (activePointerId === event.pointerId) {
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      dragDistance += Math.hypot(dx, dy);

      if (dragDistance > 6) {
        suppressClick = true;
        targetZoom = 0;
        const sensitivity = 0.0028;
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

    setHovered(hitTest(event.clientX, event.clientY));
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
    if (activePointerId === null) setHovered(null);
  };

  const onClick = (event: MouseEvent): void => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    onUserGesture?.();
    const id = hitTest(event.clientX, event.clientY);
    if (!id) return;
    zoomToTarget();
    onSelect(id);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }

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
      case " ":
        if (target === canvas && interactables.length > 0) {
          event.preventDefault();
          onUserGesture?.();
          const id = findEvidenceId(interactables[0]);
          if (id) {
            zoomToTarget();
            onSelect(id);
          }
        }
        break;
    }
  };

  const applyImmediate = (): void => {
    camera.position.copy(basePosition).lerp(zoomPosition, zoomProgress);
    camera.rotation.set(currentPitch, currentYaw, 0, "YXZ");
  };

  const update = (deltaSeconds: number): void => {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.1);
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
  };

  applyImmediate();
  updateCursor();

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", finishPointer);
  canvas.addEventListener("pointercancel", finishPointer);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("click", onClick);
  window.addEventListener("keydown", onKeyDown);

  const dispose = (): void => {
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", finishPointer);
    canvas.removeEventListener("pointercancel", finishPointer);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("click", onClick);
    window.removeEventListener("keydown", onKeyDown);
    canvas.style.cursor = "";
  };

  return { rotateBy, centerView, zoomToTarget, update, dispose };
}
