import { useState } from "preact/hooks";
import InspectionRoom from "./InspectionRoom";

export default function GameApp() {
  const [isInspecting, setIsInspecting] = useState(false);

  return (
    <section aria-label="Inspección técnica">
      <button
        type="button"
        aria-expanded={isInspecting}
        onClick={() => setIsInspecting(!isInspecting)}
      >
        {isInspecting ? "Cerrar inspección" : "Abrir inspección"}
      </button>
      {isInspecting && <InspectionRoom />}
    </section>
  );
}
