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
    leadIn: "¿Quién necesita hablar con la persona que reportó el error?",
    testimony:
      "«A quien investigue la falla, nada más. Pero si el relevo tiene una duda y no ve su nombre, ¿a quién le pregunta?» — Mar",
    prompt: "¿Cómo justificas la regla que propondrás?",
    choices: [
      {
        id: "costumbre",
        action:
          "Conservar la lista nominal porque los turnos anteriores siempre la han usado.",
        line: "Dejemos su nombre en la lista, Mar. El relevo ya sabe dónde buscarlo.",
        reply:
          "Ya la anoté. Me acaba de pedir que la próxima vez deje pasar los errores chicos.",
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
        line: "Anota qué falló. Yo guardo su nombre por si quien investigue necesita hablar con ella.",
        reply:
          "Entonces en la hoja del relevo pongo el error y tu extensión. Eso sí se lo puedo enseñar a todos.",
        defensible: true,
        consequence:
          "El relevo conoce el error y puede pedir seguimiento por la mesa de soporte.",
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
      "El tablero de atención mejora cada vez que alguien cierra una denuncia, incluso si el problema continúa. Tu evaluación en soporte depende de ese indicador.",
    leadIn: "¿Cuántas personas ya recibieron ayuda?",
    testimony:
      "«Si te digo cuántas contestamos, te doy el número ahorita. ¿Pero cuántas quedaron resueltas? Eso no lo dice el tablero.» — Mar",
    prompt: "¿Cómo informarás el resultado?",
    choices: [
      {
        id: "separar",
        action:
          "Distinguir los casos contestados de los que tienen una solución comprobada.",
        line: "Dame los dos números por separado. Quiero saber a quién le contestamos y quién todavía necesita ayuda.",
        reply: "Así puedo repartir los pendientes antes de entregar el turno.",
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
        line: "Para el corte de hoy contaré las contestadas como resueltas. Si vuelven a escribir, las abro otra vez.",
        reply:
          "Ya salió todo en verde. ¿Y dónde apunto a quienes siguen esperando?",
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
    leadIn: "¿Ya pediste el permiso para tu cuenta?",
    testimony:
      "«Todavía no. Mar tiene la sesión abierta y ya casi cerramos. Si me la presta, acabo en un minuto.» — Inés, soporte",
    prompt: "¿Qué regla de turno aplicarás?",
    choices: [
      {
        id: "delegar",
        action:
          "Pedir a Mar que atienda la urgencia con su cuenta y tramite el acceso individual de Inés.",
        line: "Voy a llamar a Mar. Que atienda este caso con su cuenta y pida el permiso que te falta.",
        reply: "Va. Me quedo con Mar para explicarle qué necesita revisar.",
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
        line: "Usa la sesión de Mar por esta vez. Déjame tus iniciales cuando acabes.",
        reply: "Ya entré. Aquí cada consulta sigue saliendo a nombre de Mar.",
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
    leadIn: "¿Qué alcanzan a ver en la pantalla cuando rebota un pago?",
    testimony:
      "«Nada. Se oye un pitido, pero con la fila hablando ni yo lo distingo. Puedo arreglarlo el mes que viene.» — Inés",
    prompt: "¿Qué condición pondrás al lanzamiento?",
    choices: [
      {
        id: "manual",
        action:
          "Publicar hoy y enviar instrucciones para subir el volumen de cada terminal.",
        line: "Yo la liberaría hoy. Les voy a pedir que suban el volumen en caja.",
        reply:
          "Se lo subieron. Acaba de rebotar otro pago y la cajera ya estaba atendiendo al siguiente.",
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
        line: "Quiero que el rechazo se vea también. Pruébalo con las cajeras en plena fila y después liberamos la pantalla.",
        reply:
          "Voy a poner el aviso junto al importe. Así pueden seguir mirando la caja.",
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
      "Lupita, cajera de Caja 02, le mostró a Mar las burlas del chat #caja-turnos. El relevo solo vio el último mensaje. Mar te comparte un extracto para que compruebes cómo adjuntarlo con acceso restringido al reporte de Recursos Humanos.",
    leadIn: "¿Qué le prometiste a Lupita antes de adjuntar el chat?",
    testimony:
      "«Que le diría quién va a leerlo. Me enseñó tres turnos de mensajes. ¿Cómo se los hago llegar a Recursos Humanos sin mandarlos de nuevo al grupo?» — Mar",
    evidence: {
      id: "historial-turno",
      label: "Historial de moderación",
      finding:
        "El mismo apodo aparece en tres turnos. La cajera había pedido expresamente que dejaran de usarlo.",
    },
    prompt: "¿Cómo ayudarás a Mar a entregar el historial?",
    choices: [
      {
        id: "proteger",
        action:
          "Ayudar a Mar a adjuntar el hilo al reporte con acceso restringido para Recursos Humanos.",
        line: "Abre el reporte, Mar. Te ayudo a adjuntar el hilo y comprobamos juntas que solo lo vea el personal autorizado que atenderá la denuncia.",
        reply:
          "Ya vi quién tiene acceso. Voy a sentarme con ella y enseñarle la lista antes de enviar el reporte.",
        defensible: true,
        consequence:
          "Mar presenta el reporte por la vía restringida. Recursos Humanos puede escuchar a la cajera sin pedirle que se explique ante todo el turno.",
        rationale:
          "La repetición y el impacto importan al valorar el acoso. Restringir la audiencia protege a la persona sin descartar la evidencia.",
      },
      {
        id: "votar",
        action:
          "Compartir el hilo en el canal para que todo el turno valore si fue una broma.",
        line: "Yo volvería a poner el hilo en el chat. Quienes estaban ahí pueden decirte si también lo tomaron como una broma.",
        reply:
          "Ya están reenviando el apodo. La cajera me acaba de pedir que retire su reporte.",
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
    leadIn: "¿Quién hizo el dibujo que van a usar en la capacitación?",
    testimony:
      "«Inés le cambió los colores al de un curso. Así sí se entiende el proceso. ¿Le ponemos el nombre del equipo?» — Mar",
    prompt: "¿Qué material entregarás?",
    choices: [
      {
        id: "firmar",
        action:
          "Firmar el diagrama recoloreado como material original del equipo.",
        line: "Sí, firmémoslo como equipo. Con los colores de la tienda ya queda listo para imprimir.",
        reply:
          "Ya está en el manual. Si alguien pregunta quién lo dibujó, ahí solo aparecemos nosotros.",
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
        line: "Haré un ejemplo con nuestra caja y citaré el curso. Si quieren ese dibujo, primero averiguo si podemos usarlo.",
        reply:
          "Enséñame el ejemplo cuando lo tengas. Si explica el cobro, me sirve igual.",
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
    leadIn: "Cuando llega un reporte de noche, ¿quién se queda a comprobarlo?",
    testimony:
      "«Ahí está el detalle. De noche somos menos y casi nada alcanza a quedar confirmado antes del relevo.» — Mar",
    prompt: "¿Qué harás antes de mantener la regla?",
    choices: [
      {
        id: "revisar",
        action:
          "Comparar casos equivalentes, tiempos de verificación y personal disponible.",
        line: "Antes de bajarlos en la lista, quiero comparar reportes parecidos. ¿Cuánta gente y cuánto tiempo tuvo cada turno para revisarlos?",
        reply: "Mira este. Lleva días esperando a que alguien lo revise.",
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
        line: "Por ahora los dejaré abajo en la lista. Cuando confirmen más casos, les subo la prioridad.",
        reply:
          "¿Y quién va a confirmarlos si cada mañana los mandamos hasta el final?",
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
    leadIn: "¿Quién te lo mandó? ¿Alguien oyó lo que pasó en caja?",
    testimony:
      "«Tres personas, el mismo audio. Ninguna estaba en caja ni sabe de cuándo es. ¿Qué le digo al turno?» — Mar",
    prompt: "¿Qué comunicarás al turno?",
    choices: [
      {
        id: "verificar",
        action:
          "Informar que hay un reporte por verificar y solicitar el registro original en privado.",
        line: "Diles que estoy revisando los cobros. Pídeles el audio original por privado y deja su nombre fuera del aviso.",
        reply:
          "Puedo pedir los registros sin señalar a la cajera. A ver si alguien conserva el original.",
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
        line: "Yo lo reenviaría con su nombre y una nota de que falta comprobarlo. Prefiero que el turno esté avisado.",
        reply:
          "Ya están preguntando en qué caja trabaja. Casi nadie menciona la nota.",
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
    title: "Quién responde por el canal",
    topics: ["Modelo de toma de decisiones", "Rendición de cuentas"],
    facts:
      "Cerrar el chat #caja-turnos frenaría las burlas, pero también dejaría al turno nocturno sin su única vía para pedir ayuda cuando falla una caja.",
    leadIn: "¿Qué te van a preguntar cuando entregues el canal al relevo?",
    testimony:
      "«Por qué sigue abierto el chat después de las burlas. Si me preguntan cómo lo decidimos, ¿qué les enseño?» — Inés",
    prompt: "¿Qué anotarás en el dictamen?",
    choices: [
      {
        id: "mayoria",
        action:
          "Registrar la alternativa más votada y el número de apoyos que recibió.",
        line: "Les dejaré el resultado de la votación y cuántas personas apoyaron mantenerlo abierto.",
        reply:
          "Tengo los votos. Sigo sin saber qué decirle a la persona que recibió las burlas.",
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
        line: "Voy a anotar a quién afectó, qué otras salidas vimos y qué riesgo queda. Pongamos fecha para revisar si la moderación funcionó.",
        reply:
          "Me quedo con esa fecha. Para entonces puedo traer los reportes que sigan llegando.",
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
    leadIn: "¿Quién quita los permisos cuando alguien deja el turno?",
    testimony:
      "«Eso no viene en la hoja. Lo que sí tengo es la firma de todos. ¿Qué falta?» — Mar",
    prompt: "¿Qué incorporarás al cierre?",
    choices: [
      {
        id: "operar",
        action:
          "Asignar responsable, momento de revocación, registro y revisión periódica de permisos.",
        line: "Yo dejaré por escrito quién retira cada permiso, cuándo lo hace y dónde lo registra. Luego revisamos la lista juntos.",
        reply:
          "Bien. En el próximo relevo sabré a quién pedirle el registro de la baja.",
        defensible: true,
        consequence:
          "El siguiente relevo puede ejecutar y comprobar el retiro de acceso.",
        rationale:
          "La política fija la regla; el procedimiento describe quién la ejecuta y cómo verificarla. La evidencia permite detectar incumplimientos.",
      },
      {
        id: "firma",
        action: "Pedir una segunda firma de compromiso a todos los empleados.",
        line: "Voy a pedirles que firmen otra vez. Quiero que quede claro que entendieron la regla.",
        reply:
          "Consigo las firmas. ¿Quién entra al sistema a dar de baja la cuenta?",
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
