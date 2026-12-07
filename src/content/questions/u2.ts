import type { Question } from "../../game/types";
import {
  constitution,
  copyright,
  dataLaw,
  industrial,
  informationRuling,
  petitionRuling,
  privacyRuling,
  privateDataLaw,
} from "../sources";
export const captureQuestion = {
  id: "U2-05",
  unit: 2,
  title: "La captura completa",
  topics: ["Privacidad", "Protección de datos personales", "Control de acceso"],
  facts:
    "Caja 02 cobró dos veces el folio 4821. Como analista de guardia, tienes autorización para conservar el comprobante en el expediente mientras se aclara el incidente. El equipo de caja solo necesita el folio y los dos cargos para cotejar la operación.",
  leadIn: "¿Qué necesita ver el relevo para cotejar?",
  testimony:
    "«Caja cambia de turno en diez minutos. ¿Me pasas la captura para que puedan revisar los cargos?» — Mar, supervisora",
  evidence: {
    id: "captura-terminal",
    label: "Captura de la terminal",
    finding:
      "Al pie de la captura aparece una notificación con el nombre y el teléfono de otra clienta. No intervino en la compra.",
  },
  prompt:
    "¿Qué versión de la captura pondrás a disposición del equipo de caja?",
  choices: [
    {
      id: "original",
      action:
        "Dar acceso al original en el canal de caja durante el cambio de turno.",
      line: "Te abro el original en el canal de caja, Mar. Avísame al terminar el relevo y cierro el acceso.",
      reply:
        "Ya cuadraron los cargos. Espera… copiaron en la bitácora el teléfono que salía abajo. Esa clienta ni siquiera hizo la compra.",
      defensible: false,
      consequence:
        "Caja confirma el cobro duplicado. Durante el relevo, una cajera copia en su bitácora el teléfono de la otra clienta.",
      rationale:
        "El acceso temporal también expone datos. Personal que solo necesita el folio puede leer y copiar el teléfono. Restringir la copia y sus destinatarios ayuda a cumplir los deberes de seguridad y confidencialidad de los artículos 18 y 20.",
    },
    {
      id: "copia",
      action:
        "Resguardar el original y entregar a caja una copia con solo el folio y los cargos.",
      line: "Te paso una copia con el folio y los dos cargos. El original lo guardo aquí, por si hace falta investigarlo.",
      reply:
        "Con eso me alcanza. Ya cotejaron los dos cargos y nadie en caja tuvo que ver el otro teléfono.",
      defensible: true,
      consequence:
        "Caja coteja ambos cargos. El original queda disponible para el personal autorizado que investiga el incidente y el teléfono queda fuera de la bitácora del turno.",
      rationale:
        "La copia permite el cotejo con los datos necesarios. Limitar el acceso al original y retirar los datos ajenos de la copia son controles adecuados al riesgo en este caso. Los artículos 18 y 20 sustentan los deberes de seguridad y confidencialidad.",
    },
  ],
  sources: [privateDataLaw],
  review: {
    status: "reviewed",
    reviewer: "Luis-Isidoro-UTEZ",
    date: "2026-12-06",
  },
} satisfies Question;

export const otherUnitTwoQuestions: Question[] = [
  {
    id: "U2-01",
    unit: 2,
    title: "La compra municipal",
    topics: ["Derecho a la información", "Máxima publicidad"],
    facts:
      "La tienda renta y da mantenimiento a las terminales del módulo de cobro del mercado municipal. Doña Chela, locataria del mercado, quiere conocer el precio que pagó el municipio con recursos públicos; no pide nombres ni teléfonos de clientes.",
    leadIn: "¿Pidió datos de clientes o solo el precio?",
    testimony:
      "«Solo el precio. Nosotros también guardamos el contrato. ¿A quién le pido la versión pública?» — Inés",
    prompt: "¿Qué vía orienta correctamente a la vecina?",
    choices: [
      {
        id: "tienda",
        action:
          "Exigir a la caja de la tienda que abra su archivo completo por haber vendido al municipio.",
        line: "Yo le pediría a caja que abra todo el archivo. Al fin y al cabo, le vendimos al municipio.",
        reply:
          "En esa carpeta también están las ventas a particulares. ¿Todo eso le vamos a enseñar?",
        defensible: false,
        consequence:
          "La cajera tiene facturas de clientes particulares y carece de atribuciones para responder en nombre del municipio.",
        rationale:
          "Que una operación use dinero público no vuelve público todo el archivo privado. Hay que identificar al sujeto obligado y el documento solicitado.",
      },
      {
        id: "autoridad",
        action:
          "Dirigir la solicitud a la autoridad que conserva el contrato y pedir las partidas de gasto.",
        line: "La ayudo a pedirle al municipio la versión pública del contrato y las partidas de gasto. Ahí puede consultar el precio.",
        reply:
          "Eso le sirve. Le paso el nombre del contrato para que pueda identificarlo.",
        defensible: true,
        consequence:
          "La autoridad puede localizar el contrato y valorar qué partes corresponde entregar en versión pública.",
        rationale:
          "El acceso permite conocer actos públicos sin acreditar interés personal. La existencia de datos protegidos obliga a valorar su resguardo al preparar la respuesta.",
      },
    ],
    sources: [constitution("Art. 6, apartado A, fracciones I a III")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-02",
    unit: 2,
    title: "El protocolo de entrega",
    topics: [
      "Marco constitucional",
      "Jurisprudencia",
      "Régimen jurídico mexicano",
    ],
    facts:
      "La tienda mantiene el portal del módulo de cobro del municipio, incluido su formulario de solicitudes de información. La unidad de transparencia pide ajustarlo a su protocolo: solo entregaría información sobre gastos a quien pruebe un daño personal.",
    leadIn: "¿Para qué le piden que explique en qué le perjudicó la compra?",
    testimony:
      "«Eso pide su protocolo. Doña Chela ni siquiera usa el módulo, nomás vende jugos al lado. ¿Aun así puede preguntar cuánto se gastó?» — Mar",
    prompt: "¿Qué cambio sugerirás al protocolo?",
    choices: [
      {
        id: "abrir",
        action:
          "Eliminar la exigencia de daño y documentar los límites aplicables a cada documento.",
        line: "Sí. Yo quitaría esa casilla y revisaría en cada documento qué se puede entregar.",
        reply:
          "Entonces puede presentar la solicitud aunque el gasto no le haya costado dinero a ella personalmente.",
        defensible: true,
        consequence:
          "La vecina puede analizar el gasto y compartir su explicación con la comunidad.",
        rationale:
          "El art. 6 reconoce acceso sin acreditar interés. La jurisprudencia P./J. 54/2008 explica la dimensión individual y social del derecho. Un protocolo interno debe recoger ambas.",
      },
      {
        id: "afectacion",
        action:
          "Mantener la exigencia de daño y aceptar una carta firmada como prueba.",
        line: "Yo dejaría la casilla. Con que nos firme una carta diciendo cómo le afectó, seguimos el trámite.",
        reply:
          "Si lo único que quiere es saber el precio, no tiene qué escribir ahí.",
        defensible: false,
        consequence:
          "Quedan fuera las personas que buscan vigilar el gasto sin una pérdida personal.",
        rationale:
          "La exigencia reduce el derecho a un instrumento de reparación individual y excluye su función de control social.",
      },
    ],
    sources: [
      constitution("Art. 6, apartado A, fracción III"),
      informationRuling,
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-03",
    unit: 2,
    title: "La reseña incómoda",
    topics: ["Libertad de expresión", "Privacidad"],
    facts:
      "Rocío, la clienta del folio 4821, publica una reseña sobre el cobro duplicado. Incluye una opinión severa y una foto donde se lee el nombre completo de la cajera en su gafete. Puedes pedir una edición a la autora.",
    leadIn: "¿Qué parte de su reseña le preocupa?",
    testimony:
      "«Me cobraron dos veces y quiero contarlo. Pero en la foto que subí se lee el gafete de la muchacha que me atendió, con su nombre completo.» — Clienta",
    prompt: "¿Qué modificación propondrás?",
    choices: [
      {
        id: "editar",
        action:
          "Pedir que oculte el gafete y conserve su relato sobre el cobro.",
        line: "Puede dejar su reseña. Solo le pediría que tape el gafete antes de volver a subir la foto.",
        reply:
          "Eso sí lo puedo hacer. Quiero que se sepa lo del cobro, no que la busquen a ella.",
        defensible: true,
        consequence:
          "Otras personas pueden leer la crítica sin conocer el nombre completo de la cajera.",
        rationale:
          "La expresión y la difusión de opiniones tienen protección constitucional. Atender la afectación concreta a la vida privada permite preservar la crítica.",
      },
      {
        id: "borrar",
        action:
          "Pedir que retire también la opinión como condición para investigar el cobro.",
        line: "Le voy a pedir que quite también su opinión. En cuanto la retire, empiezo a revisar el cobro.",
        reply: "¿Tengo que quedarme callada para que revisen mi cuenta?",
        defensible: false,
        consequence:
          "La clienta pierde una vía para contar su experiencia si quiere que revisen el cargo.",
        rationale:
          "Condicionar la atención al silencio no atiende el problema específico del dato expuesto. El desacuerdo con la crítica no demuestra por sí solo una lesión a derechos.",
      },
    ],
    sources: [constitution("Arts. 6 y 7")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-04",
    unit: 2,
    title: "La petición en ventanilla",
    topics: ["Derecho de petición", "Jurisprudencia"],
    facts:
      "Doña Chela presentó por escrito, de manera pacífica y respetuosa, una petición al municipio para revisar los cobros del módulo del mercado. Conserva su acuse. Llama a la tienda porque el módulo trae su número de soporte: la tienda mantiene el equipo, pero la petición la resuelve el municipio.",
    leadIn: "¿Qué le entregaron cuando presentó el escrito?",
    testimony:
      "«Mi copia, con un sello y la fecha. ¿Eso quiere decir que ya aprobaron la revisión?» — Vecina",
    prompt: "¿Qué expectativa documentarás?",
    choices: [
      {
        id: "automatica",
        action:
          "Dar por aprobada la petición en cuanto la ventanilla selle el acuse.",
        line: "Sí, con ese sello yo daría la revisión por aprobada. Puede avisarles a sus vecinos.",
        reply:
          "Entonces les voy a avisar. Pensé que todavía faltaba una respuesta.",
        defensible: false,
        consequence:
          "La vecina comunica una autorización que la autoridad aún no ha emitido.",
        rationale:
          "La constancia de recepción demuestra la presentación. Del derecho de petición no se deduce por sí mismo una resolución favorable.",
      },
      {
        id: "respuesta",
        action:
          "Explicar que corresponde un acuerdo escrito y su comunicación en breve término.",
        line: "El sello prueba que lo recibieron; guárdelo. La revisión la decide el municipio, y le tiene que contestar por escrito en breve. Nosotros solo le damos mantenimiento al equipo.",
        reply:
          "Ya entiendo qué me falta recibir. Voy a guardar la copia con la fecha.",
        defensible: true,
        consequence:
          "La vecina conserva el acuse para dar seguimiento a la respuesta de la autoridad.",
        rationale:
          "El art. 8 exige respuesta y comunicación. El registro 2031160 explica que el breve término se pondera según las circunstancias. El acuse por sí solo no concede lo solicitado.",
      },
    ],
    sources: [constitution("Art. 8"), petitionRuling],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-06",
    unit: 2,
    title: "El teléfono incorrecto",
    topics: [
      "Protección de datos",
      "Rectificación",
      "Integridad y disponibilidad",
    ],
    facts:
      "Sofía M., clienta de pedidos a domicilio, acredita su identidad y muestra que el teléfono de su perfil tiene un dígito equivocado; por eso los repartidores no la localizan. Hay un canal habilitado para solicitudes de titulares.",
    leadIn: "¿Qué número tiene registrado en su perfil?",
    testimony:
      "«Uno con un dígito cambiado. Ya lo había reportado y sigue igual. ¿Esta vez sí lo pueden corregir?» — Sofía",
    prompt: "¿Cómo encauzarás la solicitud?",
    choices: [
      {
        id: "anotar",
        action:
          "Anotar el número correcto solo en una libreta del turno para resolver llamadas futuras.",
        line: "Voy a dejar el número correcto en la libreta, para que mi turno sepa a quién llamar.",
        reply:
          "¿Y cuando cambie el turno? Mi perfil va a seguir diciendo lo mismo.",
        defensible: false,
        consequence:
          "Queda una copia adicional y el sistema sigue enviando avisos al número incorrecto.",
        rationale:
          "La nota informal no ejercita el procedimiento ante el responsable ni corrige el dato usado por el sistema.",
      },
      {
        id: "rectificar",
        action:
          "Registrar la solicitud de rectificación y canalizarla al responsable para contrastar el dato y responder.",
        line: "Le tomo la solicitud de rectificación. La paso a quien puede comprobar el dato, corregirlo y darle respuesta.",
        reply:
          "Sí, por favor. Quiero que revisen el registro que usan para llamarme.",
        defensible: true,
        consequence:
          "El trámite tiene seguimiento y el equipo puede verificar después la corrección para futuras comunicaciones.",
        rationale:
          "Rectificar atiende datos inexactos. La SCJN describe la protección de datos como un derecho activo a controlar su uso (ejecutoria 32370, párrs. 101–104). Identidad, sustento y seguimiento protegen integridad y disponibilidad sin exponer el perfil a todo el turno.",
      },
    ],
    sources: [dataLaw("Arts. 21, 23 y 28 a 30"), privacyRuling],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-07",
    unit: 2,
    title: "El módulo prestado",
    topics: ["Propiedad intelectual", "Derecho de autor", "Licenciamiento"],
    facts:
      "Inés localiza en línea el código de un módulo de conciliación. Puede leerlo, pero no encuentra licencia ni autorización para incluirlo en la aplicación que entrega la tienda.",
    leadIn: "¿El módulo traía una licencia junto al código?",
    testimony:
      "«Pude leer el código completo, pero no encontré la licencia. ¿Basta con dejar el enlace en los créditos?» — Inés",
    prompt: "¿Qué decisión incluirás en la revisión?",
    choices: [
      {
        id: "permiso",
        action:
          "Comprobar el permiso de reproducción y distribución o sustituir el módulo por uno autorizado.",
        line: "Déjame comprobar si podemos copiarlo y entregarlo. Si no consigo permiso, usamos otro módulo que sí lo permita.",
        reply: "Voy a sacar este de la entrega mientras lo averiguas.",
        defensible: true,
        consequence:
          "La entrega conserva evidencia del permiso aplicable a la versión incorporada.",
        rationale:
          "La LFDA protege programas, incluido el código fuente. Acreditar la procedencia no otorga por sí mismo los derechos patrimoniales necesarios para distribuir una copia.",
      },
      {
        id: "creditos",
        action: "Copiar el módulo y atribuirlo en la pantalla de créditos.",
        line: "Inclúyelo. Yo pongo el nombre del autor y el enlace en créditos.",
        reply:
          "El crédito ya está. Si nos piden el permiso para distribuirlo, ¿qué les enseño?",
        defensible: false,
        consequence:
          "El autor queda identificado, pero la tienda no puede documentar autorización para la copia distribuida.",
        rationale:
          "La atribución y la autorización patrimonial cumplen funciones distintas. La disponibilidad pública del repositorio no resuelve la segunda.",
      },
    ],
    sources: [copyright("Arts. 101, 102 y 106, fracciones I y III")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-08",
    unit: 2,
    title: "Nombre, código e invención",
    topics: ["Propiedad industrial", "Marcas", "Patentes", "Derechos de autor"],
    facts:
      "La tienda planea lanzar un lector de comprobantes con un nombre distintivo, código propio y un nuevo mecanismo físico. Mar pide organizar la documentación.",
    leadIn: "¿Qué partes del lector quieren proteger?",
    testimony:
      "«Tenemos el nombre, el programa y la pieza que mueve el recibo. ¿Con registrar el nombre cubrimos las tres?» — Mar",
    prompt: "¿Cómo separarás los elementos para su revisión?",
    choices: [
      {
        id: "distinguir",
        action:
          "Examinar el signo como marca, el programa como obra y el mecanismo según los requisitos de patentabilidad.",
        line: "Voy a separar los papeles. Revisamos la marca para el nombre, la autoría del código y si el mecanismo cumple los requisitos de patente.",
        reply:
          "Entonces le pido a soporte los planos y el código. Con el logotipo solo cubro una parte.",
        defensible: true,
        consequence:
          "El equipo reúne muestras del signo, documentación del código y una descripción técnica del mecanismo.",
        rationale:
          "El registro de marca protege el uso exclusivo del signo en su ámbito. El programa se protege como obra. Una patente requiere una invención que satisfaga los requisitos legales.",
      },
      {
        id: "marca",
        action:
          "Usar el registro de marca como constancia de exclusividad sobre signo, código y mecanismo.",
        line: "Yo usaría el registro de la marca para acreditar que todo el lector es nuestro, incluido el mecanismo.",
        reply:
          "En el registro solo aparece el nombre. No veo dónde describe la pieza.",
        defensible: false,
        consequence:
          "El expediente carece de análisis sobre autoría del código y patentabilidad del mecanismo.",
        rationale:
          "Una marca distingue productos o servicios. Su registro no concede una patente sobre el funcionamiento ni acredita por sí solo derechos sobre el programa.",
      },
    ],
    sources: [
      industrial("Arts. 46, 48, 170 y 171"),
      copyright("Arts. 101 y 102"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-09",
    unit: 2,
    title: "La bitácora de depuración",
    topics: ["Auditoría de código", "Protección de datos", "Seguridad"],
    facts:
      "Inés te enseña una línea del nuevo módulo: al fallar un cobro escribe el perfil completo del cliente en un archivo de diagnóstico. Para conciliar solo se requieren el folio y un código de error.",
    leadIn: "Cuando falla un cobro, ¿qué le queda a soporte en el archivo?",
    testimony:
      "«Todo el perfil del cliente. En las pruebas nos ahorraba tiempo. ¿Quieres que lo deje así para la entrega?» — Inés",
    prompt: "¿Qué hallazgo y corrección registrarás?",
    choices: [
      {
        id: "ocultar",
        action:
          "Ocultar el botón de descarga, pero mantener el perfil completo en el archivo.",
        line: "Voy a ocultar el botón de descarga. Si soporte lo necesita, el perfil completo seguirá en el archivo.",
        reply:
          "Ya oculté el botón. Al abrir el archivo todavía puedo leer todo el perfil.",
        defensible: false,
        consequence:
          "La interfaz parece más discreta mientras el servidor sigue guardando información innecesaria.",
        rationale:
          "Ocultar un control visual no corrige la recolección excesiva ni demuestra que los accesos estén restringidos.",
      },
      {
        id: "minimizar",
        action:
          "Limitar los campos al folio y error y verificar quién puede consultar el registro.",
        line: "Para este error me bastan el folio y el código. Guarda esos dos campos y probemos quién puede abrir el archivo.",
        reply:
          "Voy a provocar un fallo de prueba. Así vemos qué se guarda y qué alcanza a leer una cuenta de caja.",
        defensible: true,
        consequence:
          "La prueba reproduce el fallo sin copiar el perfil completo al archivo.",
        rationale:
          "La revisión contrasta el flujo real con la finalidad. La proporcionalidad limita los datos tratados y los controles de acceso reducen el riesgo para quienes aparecen en los registros.",
      },
    ],
    sources: [dataLaw("Arts. 11, 12, 18 y 20")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U2-10",
    unit: 2,
    title: "Antes de liberar la versión",
    topics: ["Norma interna", "Revisión de código", "Auditoría de licencias"],
    facts:
      "El módulo corregido está listo para distribución. Una dependencia cambió de versión y el registro de diagnóstico también cambió. La lista de revisión actual solo comprueba que el programa arranque.",
    leadIn: "Cuando cambia la versión, ¿qué comprueba ahora el relevo?",
    testimony:
      "«Que el módulo arranque. Esta vez cambiaron una dependencia y el registro de errores. ¿Qué me pides que firme?» — Mar",
    prompt: "¿Qué norma interna propondrás?",
    choices: [
      {
        id: "evidencia",
        action:
          "Exigir por versión el permiso de distribución, la revisión de campos registrados y la evidencia de la prueba de acceso.",
        line: "Quiero ver el permiso de esta versión, los campos que guarda y la prueba de quién puede leerlos. Con eso firmamos la entrega.",
        reply:
          "Voy a pedir esos tres comprobantes junto con el número de versión.",
        defensible: true,
        consequence:
          "El relevo puede repetir la revisión y localizar la versión aprobada si cambia una dependencia.",
        rationale:
          "La norma interna convierte obligaciones de autor y de protección de datos en comprobaciones concretas. La lista propuesta es una medida de la empresa, no un formato legal obligatorio.",
      },
      {
        id: "compila",
        action:
          "Aprobar automáticamente cada versión que compile y conserve los créditos de la anterior.",
        line: "Yo la aprobaré si compila y siguen los créditos anteriores. Con eso podemos entregar hoy.",
        reply:
          "Arranca, sí. Del permiso de la dependencia nueva sigo sin tener noticia.",
        defensible: false,
        consequence:
          "El módulo funciona, pero quedan sin revisar los permisos de la versión nueva y los datos que registra.",
        rationale:
          "La compilación verifica aspectos técnicos. No demuestra compatibilidad de licencias, proporcionalidad ni confidencialidad.",
      },
    ],
    sources: [
      copyright("Art. 106, fracciones I y III"),
      dataLaw("Arts. 12, 18 y 20"),
    ],
    review: {
      status: "pending",
    },
  },
];
