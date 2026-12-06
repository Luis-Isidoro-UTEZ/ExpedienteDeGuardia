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
    "Una tienda mexicana investiga un cobro duplicado. La encargada de guardia tiene autorización para conservar el comprobante en el expediente mientras se aclara el incidente. El equipo de caja solo necesita el folio y los dos cargos para cotejar la operación.",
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
      "La tienda entregó terminales a un municipio. Una vecina quiere conocer el precio pagado con recursos públicos; no pide nombres ni teléfonos de clientes.",
    testimony:
      "«El contrato está también en nuestro archivo. ¿A quién le solicito la versión pública?» — Inés",
    prompt: "¿Qué vía orienta correctamente a la vecina?",
    choices: [
      {
        id: "tienda",
        action:
          "Exigir a la caja de la tienda que abra su archivo completo por haber vendido al municipio.",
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
      "La unidad municipal que compró las terminales consulta al equipo sobre un protocolo: solo entregaría información sobre gastos a quien pruebe un daño personal.",
    testimony:
      "«¿Por qué podría pedirla alguien que ni siquiera compró aquí?» — Mar",
    prompt: "¿Qué cambio sugerirás al protocolo?",
    choices: [
      {
        id: "abrir",
        action:
          "Eliminar la exigencia de daño y documentar los límites aplicables a cada documento.",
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
      "Una clienta publica una reseña sobre el cobro duplicado. Incluye una opinión severa y una imagen con el teléfono de una empleada. Puedes pedir una edición a la autora.",
    testimony:
      "«Quiero contar lo ocurrido sin perjudicar a quien me atendió.» — Clienta",
    prompt: "¿Qué modificación propondrás?",
    choices: [
      {
        id: "editar",
        action:
          "Pedir que oculte el teléfono y conserve su relato sobre el cobro.",
        defensible: true,
        consequence:
          "Otras personas pueden leer la crítica sin acceder al teléfono de la empleada.",
        rationale:
          "La expresión y la difusión de opiniones tienen protección constitucional. Atender la afectación concreta a la vida privada permite preservar la crítica.",
      },
      {
        id: "borrar",
        action:
          "Pedir que retire también la opinión como condición para investigar el cobro.",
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
      "Una vecina presenta por escrito, pacífica y respetuosamente, una petición al municipio para revisar los cobros de un módulo público. Conserva su acuse.",
    testimony:
      "«¿El acuse quiere decir que ya aprobaron lo que pedí?» — Vecina",
    prompt: "¿Qué expectativa documentarás?",
    choices: [
      {
        id: "automatica",
        action:
          "Dar por aprobada la petición en cuanto la ventanilla selle el acuse.",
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
      "La clienta cuyo teléfono quedó en la captura acredita su identidad ante la tienda y muestra que el número en su perfil es incorrecto. Hay un canal habilitado para solicitudes de titulares.",
    testimony:
      "«Me llaman por compras de otra persona. ¿Pueden corregir el registro?» — Clienta",
    prompt: "¿Cómo encauzarás la solicitud?",
    choices: [
      {
        id: "anotar",
        action:
          "Anotar el número correcto solo en una libreta del turno para resolver llamadas futuras.",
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
    testimony:
      "«Si dejamos el enlace en créditos, ¿lo podemos distribuir?» — Inés",
    prompt: "¿Qué decisión incluirás en la revisión?",
    choices: [
      {
        id: "permiso",
        action:
          "Comprobar el permiso de reproducción y distribución o sustituir el módulo por uno autorizado.",
        defensible: true,
        consequence:
          "La entrega conserva evidencia del permiso aplicable a la versión incorporada.",
        rationale:
          "La LFDA protege programas, incluido el código fuente. Acreditar la procedencia no otorga por sí mismo los derechos patrimoniales necesarios para distribuir una copia.",
      },
      {
        id: "creditos",
        action: "Copiar el módulo y atribuirlo en la pantalla de créditos.",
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
    testimony: "«¿Con registrar el nombre ya protegimos todo el lector?» — Mar",
    prompt: "¿Cómo separarás los elementos para su revisión?",
    choices: [
      {
        id: "distinguir",
        action:
          "Examinar el signo como marca, el programa como obra y el mecanismo según los requisitos de patentabilidad.",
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
    testimony:
      "«En pruebas nos sirvió imprimirlo todo. ¿Lo dejamos en la entrega?» — Inés",
    prompt: "¿Qué hallazgo y corrección registrarás?",
    choices: [
      {
        id: "ocultar",
        action:
          "Ocultar el botón de descarga, pero mantener el perfil completo en el archivo.",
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
    title: "El visto bueno de guardia",
    topics: ["Norma interna", "Revisión de código", "Auditoría de licencias"],
    facts:
      "El módulo corregido está listo para distribución. Una dependencia cambió de versión y el registro de diagnóstico también cambió. La lista de revisión actual solo comprueba que el programa arranque.",
    testimony: "«¿Qué tendría que dejar firmado el próximo turno?» — Mar",
    prompt: "¿Qué norma interna propondrás?",
    choices: [
      {
        id: "evidencia",
        action:
          "Exigir por versión el permiso de distribución, la revisión de campos registrados y la evidencia de la prueba de acceso.",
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
