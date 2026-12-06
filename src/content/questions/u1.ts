import type { Question } from "../../game/types";
import { acm } from "../sources";
export const unitOneQuestions: Question[] = [
  {
    id: "U1-01",
    unit: 1,
    title: "La costumbre del turno",
    topics: ["Moral", "Valores", "Principios", "Dilema ético"],
    facts:
      "Al cambiar de turno, caja acostumbra anotar quién reportó cada error. Una empleada pide discreción. El equipo valora tanto la transparencia como el cuidado de las personas.",
    testimony:
      "«Si quitamos su nombre, ¿cómo sabrá el siguiente turno a quién preguntarle?» — Mar",
    prompt: "¿Cómo justificas la regla que propondrás?",
    choices: [
      {
        id: "costumbre",
        action:
          "Conservar la lista nominal porque los turnos anteriores siempre la han usado.",
        defensible: false,
        consequence:
          "El relevo identifica rápido a la informante, pero ella deja de comunicar fallos menores.",
        rationale:
          "La antigüedad de una práctica explica su aceptación social. Por sí sola no resuelve el dilema entre seguimiento y exposición.",
      },
      {
        id: "regla",
        action:
          "Registrar el incidente y reservar la identidad para quien deba investigarlo.",
        defensible: true,
        consequence:
          "El relevo conoce el error y puede pedir seguimiento por el canal de guardia.",
        rationale:
          "La costumbre expresa una moral de grupo. Transparencia y cuidado son valores en tensión. Limitar el acceso aplica un principio que puede justificarse ante cualquiera de las personas afectadas.",
      },
    ],
    sources: [acm("1.2 y 1.6")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-02",
    unit: 1,
    title: "El indicador en verde",
    topics: ["Ética en TIC", "Responsabilidad profesional"],
    facts:
      "El tablero de atención mejora cada vez que alguien cierra una denuncia, incluso si el problema continúa. Tu evaluación de guardia depende de ese indicador.",
    testimony:
      "«El informe sale hoy. ¿Damos por resuelto lo que ya contestamos?» — Mar",
    prompt: "¿Cómo informarás el resultado?",
    choices: [
      {
        id: "separar",
        action:
          "Distinguir los casos contestados de los que tienen una solución comprobada.",
        defensible: true,
        consequence:
          "Mar puede informar el atraso y asignar seguimiento a los casos abiertos.",
        rationale:
          "La ética profesional exige explicar qué mide el sistema y sus límites. La precisión permite que otras personas tomen decisiones informadas.",
      },
      {
        id: "cerrar",
        action:
          "Contar toda respuesta como solución y añadir después las quejas que vuelvan a llegar.",
        defensible: false,
        consequence:
          "El tablero queda en verde mientras varias personas siguen esperando ayuda.",
        rationale:
          "Una métrica técnicamente calculable puede inducir a error. El incentivo personal de cerrar casos entra en conflicto con el deber de informar con honestidad.",
      },
    ],
    sources: [acm("1.3 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-03",
    unit: 1,
    title: "El relevo sin acceso",
    topics: ["Ética de empleados y usuarios", "Seguridad", "Responsabilidad"],
    facts:
      "Inés necesita revisar un incidente. Está asignada al turno, pero su cuenta aún carece del permiso correspondiente. Mar tiene acceso y sigue disponible.",
    testimony:
      "«Si me prestas tu sesión, lo dejo resuelto antes del cierre.» — Inés, soporte",
    prompt: "¿Qué regla de turno aplicarás?",
    choices: [
      {
        id: "delegar",
        action:
          "Pedir a Mar que atienda la urgencia con su cuenta y tramite el acceso individual de Inés.",
        defensible: true,
        consequence:
          "El registro permite saber quién actuó y el siguiente turno dispone de acceso propio.",
        rationale:
          "Empleado y usuario comparten responsabilidad por el uso autorizado. La asignación al turno no equivale a permiso para compartir credenciales.",
      },
      {
        id: "prestar",
        action:
          "Prestar la sesión de Mar y pedir que Inés anote sus iniciales al terminar.",
        defensible: false,
        consequence:
          "La acción queda atribuida a Mar aunque Inés olvide firmar.",
        rationale:
          "Una nota posterior resulta insuficiente para controlar qué datos se consultan o atribuir acciones durante el préstamo.",
      },
    ],
    sources: [acm("1.6 y 2.8")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-04",
    unit: 1,
    title: "El aviso que nadie oye",
    topics: ["Desarrollo de software", "Acceso equitativo", "Seguridad"],
    facts:
      "La nueva pantalla de caja comunica un rechazo únicamente con un sonido. Inés descubre que en horas de ruido dos cajeras interpretan el silencio como confirmación.",
    testimony: "«Podemos corregirlo en la versión del próximo mes.» — Inés",
    prompt: "¿Qué condición pondrás al lanzamiento?",
    choices: [
      {
        id: "manual",
        action:
          "Publicar hoy y enviar instrucciones para subir el volumen de cada terminal.",
        defensible: false,
        consequence:
          "Un rechazo vuelve a pasar inadvertido durante una fila larga.",
        rationale:
          "La instrucción desplaza el problema al usuario y deja intacta la barrera para quienes no pueden percibir el sonido.",
      },
      {
        id: "probar",
        action:
          "Añadir confirmación visual y probar ambos canales durante un turno antes de liberar.",
        defensible: true,
        consequence:
          "Las cajeras distinguen un rechazo sin depender del oído ni del volumen del local.",
        rationale:
          "Evaluar a usuarios reales antes del lanzamiento incorpora acceso equitativo, calidad y prevención del daño al desarrollo.",
      },
    ],
    sources: [acm("1.4, 2.1 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-05",
    unit: 1,
    title: "El reporte silenciado",
    topics: ["Ciberacoso", "Privacidad", "Procedimiento de denuncia"],
    facts:
      "Una cajera denuncia burlas reiteradas en el canal del turno. Al relevo solo llegó el último mensaje.",
    testimony: "«Si enseño todo el hilo, van a saber quién me lo envió.» — Mar",
    evidence: {
      id: "historial-turno",
      label: "Historial de moderación",
      finding:
        "El mismo apodo aparece en tres turnos. La cajera había pedido expresamente que dejaran de usarlo.",
    },
    prompt: "¿Qué harás con el historial?",
    choices: [
      {
        id: "proteger",
        action:
          "Resguardar el hilo para la investigación y ofrecer una vía de seguimiento confidencial.",
        defensible: true,
        consequence:
          "La cajera puede aportar contexto sin volver a exponerse ante todo el grupo.",
        rationale:
          "La repetición y el impacto importan al valorar el acoso. Restringir la audiencia protege a la persona sin descartar la evidencia.",
      },
      {
        id: "votar",
        action:
          "Compartir el hilo en el canal para que todo el turno valore si fue una broma.",
        defensible: false,
        consequence:
          "El grupo vuelve a circular las burlas y la cajera retira su reporte.",
        rationale:
          "Una votación expone de nuevo a la persona y confunde popularidad con evaluación del daño.",
      },
    ],
    sources: [acm("1.2, 1.4 y 1.7")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-06",
    unit: 1,
    title: "El diagrama sin firma",
    topics: ["Plagio", "Propiedad intelectual"],
    facts:
      "Inés tomó de un curso un diagrama para capacitar al turno. La imagen conserva el estilo del original, aunque ya cambió los colores. Nadie verificó su licencia.",
    testimony:
      "«Lo entiendo mejor con ese dibujo. ¿Le ponemos el nombre del equipo?» — Mar",
    prompt: "¿Qué material entregarás?",
    choices: [
      {
        id: "firmar",
        action:
          "Firmar el diagrama recoloreado como material original del equipo.",
        defensible: false,
        consequence:
          "La persona que creó el esquema desaparece del material de capacitación.",
        rationale:
          "Cambiar el aspecto no convierte una obra ajena en creación propia. Atribuirse la autoría vulnera la integridad profesional.",
      },
      {
        id: "propio",
        action:
          "Redactar un ejemplo propio y citar la fuente de la idea; comprobar permisos antes de reutilizar la imagen.",
        defensible: true,
        consequence:
          "El turno recibe una explicación reproducible y sabe de dónde viene el método.",
        rationale:
          "La autoría de una explicación y el permiso de copiar una obra son cuestiones distintas. Reconocer la fuente y usar material autorizado atiende ambas.",
      },
    ],
    sources: [acm("1.3 y 1.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-07",
    unit: 1,
    title: "La cola de la noche",
    topics: ["Discriminación", "Acceso equitativo"],
    facts:
      "Una regla reduce la prioridad de denuncias del turno nocturno. El informe compara cantidades brutas; ese turno tiene menos personal para verificar los reportes.",
    testimony: "«De noche casi nada queda confirmado.» — Mar",
    prompt: "¿Qué harás antes de mantener la regla?",
    choices: [
      {
        id: "revisar",
        action:
          "Comparar casos equivalentes, tiempos de verificación y personal disponible.",
        defensible: true,
        consequence:
          "Aparecen reportes válidos que llevaban días sin revisión por falta de cobertura.",
        rationale:
          "Una diferencia en el registro puede reflejar recursos desiguales. Usarla como señal de credibilidad perpetúa la desventaja.",
      },
      {
        id: "prioridad",
        action:
          "Mantener la pérdida de prioridad hasta que el turno produzca más casos confirmados.",
        defensible: false,
        consequence:
          "El equipo nocturno recibe menos atención y acumula todavía menos confirmaciones.",
        rationale:
          "La política transforma una carencia de revisión en una penalización colectiva sin evaluar cada incidente.",
      },
    ],
    sources: [acm("1.4 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-08",
    unit: 1,
    title: "El audio reenviado",
    topics: ["Desinformación", "Verificación"],
    facts:
      "Circula un audio que acusa a una cajera de alterar cobros. El archivo carece de fecha y la grabación original sigue sin localizarse.",
    testimony: "«Me lo mandaron tres personas. ¿Avisamos quién fue?» — Mar",
    prompt: "¿Qué comunicarás al turno?",
    choices: [
      {
        id: "verificar",
        action:
          "Informar que hay un reporte por verificar y solicitar el registro original en privado.",
        defensible: true,
        consequence:
          "El turno revisa los cobros sin difundir una acusación nominal.",
        rationale:
          "Varios reenvíos pueden proceder de una única fuente. Expresar la incertidumbre protege la investigación y la reputación de la persona.",
      },
      {
        id: "reenviar",
        action:
          "Reenviar el audio con el nombre y una advertencia de que podría ser falso.",
        defensible: false,
        consequence:
          "El nombre se asocia al supuesto fraude incluso después de corregir el mensaje.",
        rationale:
          "Añadir una reserva no elimina el daño de amplificar una acusación identificable y sin contraste.",
      },
    ],
    sources: [acm("1.2 y 1.3")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-09",
    unit: 1,
    title: "La decisión de guardia",
    topics: ["Modelo de toma de decisiones", "Rendición de cuentas"],
    facts:
      "Cerrar el canal de reportes frenaría las burlas, pero también dejaría al turno nocturno sin su única vía para pedir ayuda.",
    testimony: "«¿Con qué criterio decidiste mantenerlo abierto?» — Inés",
    prompt: "¿Qué anotarás en el dictamen?",
    choices: [
      {
        id: "mayoria",
        action:
          "Registrar la alternativa más votada y el número de apoyos que recibió.",
        defensible: false,
        consequence:
          "El expediente conserva preferencias, pero el turno ausente no figura en la decisión.",
        rationale:
          "Contar votos no analiza a las personas afectadas que no participaron ni compara los daños previsibles.",
      },
      {
        id: "ponderar",
        action:
          "Registrar hechos, afectados, alternativas, riesgos y un momento para reevaluar la moderación.",
        defensible: true,
        consequence:
          "El relevo sabe por qué se eligió moderar y cuándo reconsiderar el cierre.",
        rationale:
          "Este modelo explicita el juicio profesional: identificar el conflicto, comparar efectos, decidir y revisar el resultado.",
      },
    ],
    sources: [acm("1.2 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U1-10",
    unit: 1,
    title: "Del acuerdo al procedimiento",
    topics: ["Cumplimiento normativo", "Políticas y procedimientos"],
    facts:
      "La tienda aprobó que los reportes solo estén al alcance del personal autorizado. Al relevarse, nadie sabe quién retira permisos antiguos.",
    testimony: "«Todos firmamos la política. ¿Qué falta?» — Mar",
    prompt: "¿Qué incorporarás al cierre?",
    choices: [
      {
        id: "operar",
        action:
          "Asignar responsable, momento de revocación, registro y revisión periódica de permisos.",
        defensible: true,
        consequence:
          "El siguiente relevo puede ejecutar y comprobar el retiro de acceso.",
        rationale:
          "La política fija la regla; el procedimiento describe quién la ejecuta y cómo verificarla. La evidencia permite detectar incumplimientos.",
      },
      {
        id: "firma",
        action: "Pedir una segunda firma de compromiso a todos los empleados.",
        defensible: false,
        consequence:
          "Queda constancia de lectura, pero una cuenta anterior conserva el permiso.",
        rationale:
          "Acreditar conocimiento no sustituye el control operativo que la política exige.",
      },
    ],
    sources: [acm("2.3 y 3.4")],
    review: {
      status: "pending",
    },
  },
];
