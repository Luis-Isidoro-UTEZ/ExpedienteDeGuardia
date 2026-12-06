import type { Question } from "../../game/types";
import { acm, consumer, copyright, dataLaw, gpl, industrial } from "../sources";
export const unitFourQuestions: Question[] = [
  {
    id: "U4-01",
    unit: 4,
    title: "El hilo de reclamaciones",
    topics: ["Ética de la investigación en línea", "Privacidad"],
    facts:
      "Para evaluar el filtro, Inés encuentra en un grupo cerrado relatos con nombres, folios y capturas médicas. Una integrante le permite leer su propio mensaje. El resto del grupo desconoce el proyecto.",
    testimony:
      "«Con los relatos completos podríamos entender por qué falla.» — Inés",
    prompt: "¿Cómo diseñarás la investigación?",
    choices: [
      {
        id: "exportar",
        action:
          "Exportar el hilo entero y quitar los nombres después del análisis.",
        defensible: false,
        consequence:
          "Queda una copia interna con datos ajenos y detalles que pueden identificar a las personas incluso sin el nombre.",
        rationale:
          "La exposición empieza con la recolección. La eliminación posterior no justifica haber tomado todo el hilo ni resuelve el riesgo de reidentificación.",
      },
      {
        id: "invitar",
        action:
          "Invitar a participar con un objetivo claro y recoger solo los datos necesarios de quienes acepten.",
        defensible: true,
        consequence:
          "El equipo encuentra ejemplos útiles sin exponer los relatos de personas ajenas al estudio.",
        rationale:
          "Poder leer un mensaje y poder reutilizarlo son decisiones distintas. La autorización de una integrante no cubre al grupo. Minimizar campos y explicar el uso reduce riesgos para los participantes.",
      },
    ],
    sources: [
      acm("1.2, 1.6 y 1.7"),
      dataLaw("Arts. 11 y 12; finalidad y proporcionalidad"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-02",
    unit: 4,
    title: "La respuesta de la cuenta oficial",
    topics: ["Redes sociales", "Moderación", "Responsabilidad corporativa"],
    facts:
      "La clienta del folio 4821 critica públicamente el filtro. La tienda ya verificó su reclamación en privado. Mar tiene una captura con el importe y parte del teléfono.",
    testimony:
      "«Si mostramos el recibo, la gente verá que sí respondimos.» — Mar",
    prompt: "¿Qué regla aplicarás al responder desde la cuenta de la tienda?",
    choices: [
      {
        id: "canal",
        action:
          "Reconocer públicamente el problema general y dar seguimiento al caso por el canal privado verificado.",
        defensible: true,
        consequence:
          "La clienta recibe una respuesta y el equipo puede explicar la mejora sin revelar su compra.",
        rationale:
          "La rendición de cuentas puede comunicar el proceso y sus resultados agregados. La crítica pública no autoriza por sí sola publicar datos adicionales del expediente.",
      },
      {
        id: "captura",
        action:
          "Publicar el recibo con el nombre tapado y conservar folio y teléfono parcial para que resulte verificable.",
        defensible: false,
        consequence:
          "Otros usuarios vinculan el recibo con el perfil que inició la queja.",
        rationale:
          "El contexto puede identificar a la persona aunque falte el nombre. Un argumento reputacional no justifica ampliar la audiencia de los datos.",
      },
    ],
    sources: [acm("1.3 y 1.6"), dataLaw("Art. 20, confidencialidad")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-03",
    unit: 4,
    title: "El nombre del lector",
    topics: ["Propiedad industrial", "Marca", "Patente"],
    facts:
      "La tienda quiere lanzar su lector de recibos bajo un nombre propio. Un tercero muestra un registro de marca parecido y una solicitud de patente sobre un mecanismo distinto.",
    testimony:
      "«¿Basta cambiar el nombre para usar cualquier mecanismo?» — Inés",
    prompt: "¿Qué enviarás al equipo que prepara el lanzamiento?",
    choices: [
      {
        id: "separar",
        action:
          "Comparar los signos y productos, y evaluar por separado el mecanismo y el alcance y estado de la patente invocada.",
        defensible: true,
        consequence:
          "El equipo puede rediseñar la marca y revisar la solución técnica con documentación distinta.",
        rationale:
          "La marca identifica productos o servicios. La patente concierne a una invención y tiene requisitos propios; una solicitud tampoco equivale automáticamente a un título concedido.",
      },
      {
        id: "renombrar",
        action:
          "Renombrar el lector y dar por despejada la tecnología porque el signo visible es diferente.",
        defensible: false,
        consequence:
          "El embalaje cambia mientras la posible cuestión técnica queda sin estudiar.",
        rationale:
          "Cambiar un signo no modifica el funcionamiento. Una decisión sobre marcas no resuelve el alcance de derechos sobre una invención.",
      },
    ],
    sources: [industrial("Arts. 46, 48, 170 y 171")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-04",
    unit: 4,
    title: "El manual ilustrado",
    topics: ["Copyright", "Autoría", "Licenciamiento"],
    facts:
      "El nuevo tutorial incluye una ilustración encontrada en una web. La autora aparece identificada y su página permite leer el material. No ofrece permiso de adaptación o distribución.",
    testimony:
      "«Es para una función gratuita y cabría el nombre de la autora debajo.» — Mar",
    prompt: "¿Qué versión del tutorial publicarás?",
    choices: [
      {
        id: "atribuir",
        action:
          "Publicar la adaptación con crédito y un aviso que ofrezca retirarla si la autora lo solicita.",
        defensible: false,
        consequence:
          "El material ya se distribuye mientras el equipo espera una posible objeción.",
        rationale:
          "Prometer retirada posterior no acredita autorización previa ni el cumplimiento de una excepción aplicable.",
      },
      {
        id: "sustituir",
        action:
          "Usar una ilustración propia o documentar autorización o licencia que cubra el uso previsto.",
        defensible: true,
        consequence:
          "El tutorial se publica con un origen y condiciones comprobables para cada imagen.",
        rationale:
          "El derecho patrimonial incluye facultades de explotación. La gratuidad y el crédito no otorgan automáticamente permiso; toda excepción exige comprobar sus condiciones.",
      },
    ],
    sources: [copyright("Arts. 24, 27 y 148"), acm("1.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-05",
    unit: 4,
    title: "La entrega del componente",
    topics: ["Copyleft", "Licencia de software", "Código fuente"],
    facts:
      "Inés modificó un componente bajo GNU GPLv3. El equipo entregará a otra empresa una copia compilada de esa versión modificada, como programa independiente.",
    testimony:
      "«¿Con poner GPLv3 en la pantalla de créditos terminamos?» — Inés",
    prompt: "¿Qué debe acompañar esa distribución?",
    choices: [
      {
        id: "fuente",
        action:
          "Preservar avisos y licencia, identificar los cambios y facilitar el código fuente correspondiente por una vía admitida en la sección 6.",
        defensible: true,
        consequence:
          "La empresa receptora puede examinar, modificar y redistribuir el componente conforme a la licencia.",
        rationale:
          "El copyleft se apoya en el derecho de autor. Al entregar este binario modificado a terceros se activan condiciones sobre licencia de la obra cubierta, avisos y acceso al código fuente correspondiente.",
      },
      {
        id: "enlace",
        action:
          "Enlazar el repositorio original sin cambios y enviar solo el binario propio.",
        defensible: false,
        consequence:
          "La receptora descarga fuentes que no reproducen la versión que se le entregó.",
        rationale:
          "La fuente de la versión original no contiene las modificaciones distribuidas. Un crédito o enlace genérico no satisface por sí mismo estas condiciones.",
      },
    ],
    sources: [
      gpl(
        "Secciones 4, 5 y 6; versiones modificadas y transmisión de código objeto",
      ),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-06",
    unit: 4,
    title: "El importe al confirmar",
    topics: ["Comercio electrónico", "Información al consumidor"],
    facts:
      "En el carrito se anuncian $840. Al confirmar el pago se agrega automáticamente una cuota de gestión obligatoria de $35 que hasta entonces solo aparecía en las condiciones generales.",
    testimony: "«La cuota sí estaba en el documento de términos.» — Mar",
    prompt: "¿En qué momento y cómo presentarás el cargo?",
    choices: [
      {
        id: "recibo",
        action:
          "Explicar los $35 en el recibo posterior y conservar el importe destacado de $840 en el carrito.",
        defensible: false,
        consequence:
          "La persona descubre el precio final cuando el pedido ya está confirmado.",
        rationale:
          "Una explicación después de pagar no permite decidir sobre el costo completo al contratar.",
      },
      {
        id: "total",
        action:
          "Mostrar de manera visible el total de $875 y su desglose antes de que la persona acepte pagar.",
        defensible: true,
        consequence:
          "La persona puede comparar el precio final y decidir si continúa la compra.",
        rationale:
          "El art. 7 Bis exige informar el monto total a pagar. En la transacción electrónica, la información previa sobre costos y cargos permite consentimiento informado.",
      },
    ],
    sources: [consumer("Arts. 7 Bis y 76 Bis, fracción V")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-07",
    unit: 4,
    title: "El reclamo que exige comprar",
    topics: ["Protección al consumidor", "Atención electrónica"],
    facts:
      "El portal permite reclamar un cargo duplicado solo si se inicia otra compra. La clienta conserva el folio y no quiere comprar de nuevo. Inés puede habilitar un formulario independiente.",
    testimony: "«¿Por dónde me atienden si ya no tengo carrito?» — Clienta",
    prompt: "¿Cómo rediseñarás el trámite?",
    choices: [
      {
        id: "cupon",
        action:
          "Ofrecer un cupón para el siguiente pedido y cerrar el folio como atendido.",
        defensible: false,
        consequence:
          "La clienta aún desconoce el resultado del reclamo y necesitaría volver a comprar para insistir.",
        rationale:
          "Una promoción no sustituye el acceso al trámite ni la evaluación de si procede la devolución.",
      },
      {
        id: "canal",
        action:
          "Dar un medio accesible de reclamación con datos de contacto, folio y seguimiento sin una nueva compra.",
        defensible: true,
        consequence:
          "La clienta acredita el cargo y recibe un canal para conocer el resultado de la conciliación.",
        rationale:
          "La obligación de informar medios de contacto para reclamaciones perdería eficacia si su uso dependiera de otra transacción. Un folio de seguimiento es una medida práctica propuesta para el caso.",
      },
    ],
    sources: [consumer("Art. 76 Bis, fracciones III y V")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-08",
    unit: 4,
    title: "La tabla que faltaba",
    topics: ["IA y ética", "Sesgo algorítmico", "Evaluación"],
    facts:
      "El tablero del filtro anuncia un 90 % de aciertos globales. La queja del folio 4821 motiva revisar su comportamiento con dos tipos de comprobante. Se dispone de una muestra verificada manualmente.",
    testimony: "«El promedio se ve bien. ¿Lo dejamos decidir solo?» — Mar",
    evidence: {
      id: "tabla-validacion",
      label: "Tabla de comprobantes verificados",
      finding:
        "De 100 válidos impresos, el filtro rechazó 2. De 20 válidos manuscritos, rechazó 8. La tabla cuenta únicamente comprobantes cuya validez ya se verificó.",
    },
    prompt: "¿Qué inferencia permite la tabla de comprobantes válidos?",
    choices: [
      {
        id: "comparar",
        action:
          "Comparar rechazos erróneos: 2 de 100 impresos frente a 8 de 20 manuscritos. Revisar la causa antes de automatizar el rechazo.",
        defensible: true,
        consequence:
          "Inés programa revisión humana de los manuscritos y amplía la muestra de validación.",
        rationale:
          "Las tasas son 2 % y 40 % en esta muestra. El promedio global puede ocultar errores desiguales. La diferencia orienta una investigación; por sí sola no prueba intención ni identifica la causa.",
      },
      {
        id: "promedio",
        action:
          "Usar el 90 % global como criterio suficiente y revisar solo si baja el mes próximo.",
        defensible: false,
        consequence:
          "Los rechazos erróneos del grupo pequeño pueden continuar sin alterar mucho la cifra global.",
        rationale:
          "La métrica agregada no responde a la pregunta de quién recibe un rechazo equivocado. La tasa pertinente usa los comprobantes válidos de cada grupo como denominador.",
      },
    ],
    sources: [acm("1.4 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-09",
    unit: 4,
    title: "La colonia como señal",
    topics: ["Discriminación", "IA", "Responsabilidad de la empresa"],
    facts:
      "Un proveedor propone sumar riesgo por código postal. Las quejas crecen en una zona con poca conectividad, donde es común conservar recibos manuscritos. Falta evidencia de más fraude real allí.",
    testimony: "«Si quitamos la colonia, ¿quedará resuelto?» — Inés",
    prompt: "¿Qué intervención comprobarás?",
    choices: [
      {
        id: "auditar",
        action:
          "Pausar el efecto adverso, contrastar errores con casos comparables y revisar señales indirectas y vías de reclamación.",
        defensible: true,
        consequence:
          "La tienda corrige casos afectados y puede medir si la brecha persiste con el modelo ajustado.",
        rationale:
          "Un atributo geográfico o sus sustitutos pueden trasladar desventajas a la decisión. Hay que investigar el trato, justificar criterios objetivos y verificar el resultado antes de reactivar el filtro.",
      },
      {
        id: "columna",
        action:
          "Quitar la etiqueta de colonia del informe y mantener el puntaje del proveedor hasta la próxima versión.",
        defensible: false,
        consequence:
          "La clienta ve una pantalla distinta, pero recibe el mismo rechazo.",
        rationale:
          "Cambiar lo que se muestra no altera las variables o correlaciones que producen el resultado. La responsabilidad frente a la persona no se delega al proveedor.",
      },
    ],
    sources: [consumer("Art. 58; trato al consumidor"), acm("1.4 y 2.5")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U4-10",
    unit: 4,
    title: "El dictamen del filtro",
    topics: [
      "Privacidad en IA",
      "Responsabilidad corporativa",
      "Código de conducta",
    ],
    facts:
      "El proveedor pide conservar todos los recibos para entrenar futuras versiones. Incluyen nombres y teléfonos. El aviso y el trámite actuales solo contemplan conciliar el cobro.",
    testimony:
      "«¿Qué reglas dejamos al siguiente turno para que esto no se repita?» — Mar",
    prompt: "¿Qué política adoptará la tienda?",
    choices: [
      {
        id: "ampliar",
        action:
          "Entregar las capturas completas y pedir al proveedor que decida más tarde cuáles necesita.",
        defensible: false,
        consequence:
          "El proveedor conserva identificadores innecesarios y la tienda ya no puede explicar qué uso se hizo de cada copia.",
        rationale:
          "La mejora futura del sistema no justifica automáticamente ampliar finalidad, destinatarios y conservación. Una promesa de limpieza posterior no evita la exposición inicial.",
      },
      {
        id: "limitar",
        action:
          "Separar conciliación y entrenamiento, evaluar la nueva finalidad y los permisos antes de reutilizar datos, y registrar quién puede autorizarlo.",
        defensible: true,
        consequence:
          "El relevo recibe una regla de minimización, canal de denuncia, revisión humana y capacitación. Los incumplimientos se investigan con medidas proporcionales y el manual se revisa tras cada incidente.",
        rationale:
          "Una finalidad adicional requiere evaluar su compatibilidad y el consentimiento aplicable. Limitar datos y acceso protege privacidad; asignar responsables y revisión convierte el principio en práctica empresarial.",
      },
    ],
    sources: [dataLaw("Arts. 11, 12, 18 y 20"), acm("3.4")],
    review: {
      status: "pending",
    },
  },
];
