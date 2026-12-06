import { useEffect, useRef, useState } from "preact/hooks";

export default function InspectionRoom({
  onInspect,
}: {
  onInspect: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("Cargando la escena…");

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;

    let mounted = true;
    let dispose: (() => void) | undefined;

    import("../three/scenes/inspectionRoom")
      .then(({ mountInspectionRoom }) => {
        if (!mounted) return;
        dispose = mountInspectionRoom(element, onInspect);
        setStatus("Selecciona la terminal para revisar su ficha.");
      })
      .catch(() => {
        if (mounted)
          setStatus("La sala 3D no está disponible. Puedes abrir la ficha.");
      });

    return () => {
      mounted = false;
      dispose?.();
    };
  }, [onInspect]);

  return (
    <div class="inspection">
      <p role="status">{status}</p>
      <canvas
        ref={canvas}
        width={720}
        height={405}
        aria-label="Vista 3D de la terminal"
      />
      <button type="button" onClick={onInspect}>
        Abrir ficha de la terminal
      </button>
    </div>
  );
}
