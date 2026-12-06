import * as THREE from "three";

export function mountInspectionRoom(
  canvas: HTMLCanvasElement,
  onEvidence: () => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#182721");
  const camera = new THREE.PerspectiveCamera(
    43,
    canvas.width / canvas.height,
    0.1,
    30,
  );
  camera.position.set(2.7, 2, 4);
  camera.lookAt(0, 0.6, 0);

  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.24, 1.5),
    new THREE.MeshStandardMaterial({ color: "#645448" }),
  );
  const terminal = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.8, 0.2),
    new THREE.MeshStandardMaterial({ color: "#80e3ad" }),
  );
  terminal.position.y = 0.52;
  const light = new THREE.DirectionalLight("#ffffff", 2);
  light.position.set(2, 3, 4);
  scene.add(
    desk,
    terminal,
    light,
    new THREE.HemisphereLight("#b5e9d5", "#514536", 2),
  );

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function inspect(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    if (raycaster.intersectObject(terminal).length > 0) onEvidence();
  }

  // Keep the canvas resolution stable while CSS scales it to the available width.
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.render(scene, camera);
  canvas.addEventListener("pointerdown", inspect);

  return () => {
    canvas.removeEventListener("pointerdown", inspect);
    desk.geometry.dispose();
    desk.material.dispose();
    terminal.geometry.dispose();
    terminal.material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
