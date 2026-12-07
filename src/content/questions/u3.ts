import type { Question } from "../../game/types";
import {
  acm,
  basel,
  copyright,
  dataLaw,
  euAI,
  federalPenal,
  spanishPenal,
  wasteLaw,
} from "../sources";
export const unitThreeQuestions: Question[] = [
  {
    id: "U3-01",
    unit: 3,
    title: "La caja que aún funciona",
    topics: [
      "Responsabilidad social y ambiental",
      "Residuos tecnológicos",
      "Convenio de Basilea",
    ],
    facts:
      "Tras el cobro duplicado, el proveedor ofrece llevarse todas las terminales. Dos admiten reparación y una contiene el registro original del incidente. El lote se enviaría al extranjero.",
    leadIn: "¿También se llevan la terminal donde quedó el registro del cobro?",
    testimony:
      "«El proveedor quiere el lote entero. Si se lo lleva hoy, mañana abrimos con cajas nuevas. ¿Le firmo la salida?» — Mar",
    prompt: "¿Qué condición pondrás al retiro del equipo?",
    choices: [
      {
        id: "donar",
        action:
          "Entregar el lote como donación y aceptar como constancia el recibo del transportista.",
        line: "Sí, ponlo como donación. Yo me quedo con el recibo del transportista.",
        reply:
          "El camión se lleva todo. En el recibo no dice cuál tenía el registro.",
        defensible: false,
        consequence:
          "El lote sale mezclado y la tienda pierde la pista del equipo que podía repararse.",
        rationale:
          "La etiqueta de donación no acredita funcionalidad ni destino ambientalmente adecuado. También quedan sin resolver la exposición de datos y la continuidad del servicio.",
      },
      {
        id: "clasificar",
        action:
          "Preservar el registro, separar equipos reutilizables de residuos y verificar destino y autorizaciones antes del envío.",
        line: "Espera con la firma. Yo resguardo el registro y separo las dos reparables. Antes de mandar el resto quiero saber adónde va y con qué permisos.",
        reply:
          "Aparto esas dos y le pido al proveedor los papeles del traslado.",
        defensible: true,
        consequence:
          "La tienda conserva la evidencia, repara dos cajas y documenta la entrega del material descartado.",
        rationale:
          "En México se debe clasificar el residuo tecnológico según sus características. Para traslados internacionales de residuos electrónicos sujetos al Convenio hay controles entre Estados. Documentar funcionamiento evita confundir equipo reutilizable con desecho.",
      },
    ],
    sources: [
      wasteLaw("Art. 19, fracción VIII"),
      basel(
        "Enmiendas sobre residuos electrónicos aplicables desde 2025; movimiento transfronterizo y consentimiento fundamentado previo",
      ),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-02",
    unit: 3,
    title: "Dos cargos, una compra",
    topics: ["Incidente técnico", "Falta ética", "Elementos de delito"],
    facts:
      "El folio 4821 muestra dos cargos. Un turno autorizó el reintento al no recibir confirmación de la primera operación. La clienta ya dejó un reclamo.",
    leadIn: "¿Qué vio la cajera antes de intentar el cobro otra vez?",
    testimony:
      "«Se fue la luz y no apareció la confirmación, así que cobró otra vez. Ahora tengo dos cargos con el mismo folio. ¿Escribo fraude?» — Inés",
    prompt: "¿Cómo clasificarás el primer hallazgo?",
    choices: [
      {
        id: "abierto",
        action:
          "Registrar la duplicidad, conciliar los cargos y mantener abierta la hipótesis sobre su causa.",
        line: "Escribe que hay dos cargos. Yo voy a conciliarlos y a revisar por qué no llegó la primera confirmación.",
        reply:
          "Guardo las dos horas. Con eso caja ya puede empezar a atender el reclamo.",
        defensible: true,
        consequence:
          "Caja puede atender el reclamo y la investigación conserva las dos marcas de tiempo.",
        rationale:
          "El perjuicio justifica intervenir. Para sostener fraude hacen falta hechos de engaño o aprovechamiento del error y obtención ilícita de una cosa o lucro. El reintento aislado admite una explicación técnica.",
      },
      {
        id: "imputar",
        action:
          "Atribuir fraude a la cajera que confirmó el segundo cargo y congelar su turno.",
        line: "Yo lo reportaría como fraude de quien autorizó el segundo cargo. Detén su turno mientras lo aclaro.",
        reply:
          "Ya la retiraron de caja. La falla de confirmación sigue sin explicación.",
        defensible: false,
        consequence:
          "El relevo cree resuelta la causa y deja de revisar por qué falló la confirmación.",
        rationale:
          "Una credencial identifica una operación, pero no demuestra engaño, beneficio ni quién tomó todas las decisiones. Una imputación prematura también perjudica a la trabajadora.",
      },
    ],
    sources: [
      federalPenal(
        "Art. 386, párrafo primero; supuesto federal de comparación",
      ),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-03",
    unit: 3,
    title: "La comisión de devolución",
    topics: ["Estafa", "Engaño", "Patrimonio"],
    facts:
      "Mientras se aclara el folio 4821, una persona ajena a la tienda contacta a Rocío por su reseña y le promete recuperar su dinero si paga una comisión. Ella transfiere el importe; la tienda confirma que nunca designó a ese gestor.",
    leadIn: "¿Qué le dijo la persona que le pidió la comisión?",
    testimony:
      "«Me leyó mi folio y me dijo que así recuperaba el dinero. Por eso le transferí. Creí que trabajaba con ustedes.» — Clienta",
    prompt: "¿Qué relación de hechos conservarás para la instancia competente?",
    choices: [
      {
        id: "nexo",
        action:
          "Vincular la falsa representación, el pago inducido y el destino recibido, y advertir por el canal oficial.",
        line: "Entiendo por qué le creyó. ¿Me guarda el mensaje y el comprobante? Anotaré quién dijo ser y adónde llegó su pago. Avisaremos por el canal de la tienda.",
        reply: "Sí. En el comprobante viene la cuenta que recibió mi dinero.",
        defensible: true,
        consequence:
          "La clienta conserva el comprobante y el reporte permite contrastar si alguien obtuvo un beneficio indebido.",
        rationale:
          "La estafa del relato es una posible modalidad de fraude por engaño. Se documentan conducta, disposición patrimonial y beneficio; la competencia y la responsabilidad se determinan con el expediente.",
      },
      {
        id: "importe",
        action:
          "Agregar la comisión al total del cobro duplicado y tratar todo como un solo error de caja.",
        line: "Yo le sumo la comisión al reclamo de caja. Así pide todo su dinero en un solo folio.",
        reply:
          "Pero la comisión la mandé a otra cuenta. ¿Cómo la van a encontrar en la caja?",
        defensible: false,
        consequence:
          "La conciliación interna busca un pago que nunca entró a la tienda.",
        rationale:
          "Coincidir en el folio no vuelve idénticos los hechos: el reintento de caja y el pago inducido tienen destinatarios y causas diferentes.",
      },
    ],
    sources: [
      federalPenal("Arts. 1 y 386; contraste con el tipo federal de fraude"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-04",
    unit: 3,
    title: "El segundo abono",
    topics: ["Defraudación", "Aprovechamiento de error", "Prevención"],
    facts:
      "Un reclamante diferente ve dos abonos por una sola devolución. Reconoce por escrito el error y pide a caja convertir el excedente en un vale para gastarlo. El vale aún no se emite.",
    leadIn: "¿Ya le entregaste el vale?",
    testimony:
      "«Todavía lo tengo aquí. El cliente me escribió que vio dos abonos por una devolución. ¿Le libero los dos?» — Mar",
    prompt: "¿Qué debe hacer caja antes de emitir el vale?",
    choices: [
      {
        id: "liberar",
        action:
          "Emitir ambos vales porque el sistema los muestra autorizados y conciliarlos al cierre.",
        line: "Veo las dos autorizaciones. Entrégale ambos vales y yo cuadro la diferencia al cierre.",
        reply:
          "Se los lleva ahora. Para el cierre ya puede haber gastado el segundo.",
        defensible: false,
        consequence:
          "El excedente puede gastarse antes de que el turno detecte la salida patrimonial.",
        rationale:
          "La señal de autorización proviene del mismo asiento cuestionado. La confirmación independiente evita convertir un error conocido en una entrega indebida.",
      },
      {
        id: "retener",
        action:
          "Pausar el segundo vale y contrastar los abonos con el comprobante y con lo dicho por el reclamante.",
        line: "Espera con el segundo. Quiero ver el comprobante y el mensaje donde él mismo señaló el abono de más.",
        reply: "Dejo ese vale pendiente. Te paso el mensaje tal como llegó.",
        defensible: true,
        consequence:
          "Caja evita entregar el excedente y deja trazabilidad del conocimiento del error.",
        rationale:
          "El art. 386 contempla aprovechar un error para obtener algo ilícitamente. El asiento duplicado por sí mismo no prueba un beneficio consumado ni una condena.",
      },
    ],
    sources: [federalPenal("Art. 386, hipótesis de aprovechamiento del error")],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-05",
    unit: 3,
    title: "El hueco del historial",
    topics: ["Daños informáticos", "Pérdida de información", "Integridad"],
    facts:
      "Aparece un intervalo sin registros en una caja protegida por control de acceso. El turno acusa a Inés de borrarlos; ella muestra que la terminal había perdido corriente.",
    leadIn: "Inés, ¿qué ves en la copia de respaldo?",
    testimony:
      "«Mi sesión fue la última. Ya me preguntaron qué borré. Mira el folio en el respaldo y luego la hora que marca la caja.» — Inés",
    evidence: {
      id: "respaldo-caja",
      label: "Hora del respaldo",
      finding:
        "La copia marca las 18:14 y el reloj de la caja las 19:14 para el mismo folio. El desfase de una hora cambia qué eventos parecen ausentes.",
    },
    prompt: "¿Qué contraste permite valorar un posible daño?",
    choices: [
      {
        id: "contrastar",
        action:
          "Resguardar las dos copias y cotejar reloj, energía, permisos y eventos antes de atribuir el vacío.",
        line: "Te escucho. Guardemos las dos versiones. Quiero cotejar las horas, el corte de luz y quién tenía acceso antes de señalar a alguien.",
        reply:
          "Al buscar con la hora del respaldo, encuentro parte de lo que faltaba. Queda otro tramo por revisar.",
        defensible: true,
        consequence:
          "El registro desplazado explica parte del hueco; los eventos restantes siguen bajo investigación.",
        rationale:
          "Una pérdida operativa y una alteración sin autorización exigen respuestas distintas. El tipo federal requiere acreditar la conducta y la protección del sistema.",
      },
      {
        id: "restaurar",
        action:
          "Reemplazar el historial por el respaldo y señalar a quien tuvo la última sesión.",
        line: "Voy a restaurar el respaldo y dejaré en el reporte el nombre de la última sesión.",
        reply:
          "Ahí aparece mi nombre. Ahora que reemplazaste el historial, ¿con qué comparo la copia?",
        defensible: false,
        consequence:
          "El tablero vuelve a mostrar datos, pero la comparación original ya no es reproducible.",
        rationale:
          "La última sesión no demuestra quién causó el daño. Restaurar antes de preservar las versiones debilita el diagnóstico.",
      },
    ],
    sources: [
      federalPenal(
        "Art. 211 bis 1, primer párrafo; sistema protegido y modificación, destrucción o pérdida sin autorización",
      ),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-06",
    unit: 3,
    title: "Las copias en venta",
    topics: ["Delitos contra la propiedad intelectual", "Escala comercial"],
    facts:
      "Un proveedor ofrece cientos de copias de un programa de conciliación ajeno. El titular confirma que jamás autorizó esa distribución y entrega comprobantes de ventas recientes en México.",
    leadIn: "¿Qué respondió quien hizo el programa de conciliación?",
    testimony:
      "«Que nunca autorizó esas ventas. El proveedor ya ofreció cientos de copias. ¿Se arregla poniendo el crédito?» — Mar",
    prompt: "¿Qué información justifica escalar el caso?",
    choices: [
      {
        id: "credito",
        action:
          "Tratarlo como una omisión de atribución y pedir al proveedor que añada el nombre del titular.",
        line: "Voy a pedirle al proveedor que ponga el nombre del titular en cada copia. Así queda reconocida la autoría.",
        reply:
          "El nombre sí aparecerá, pero mañana puede seguir vendiendo el mismo lote.",
        defensible: false,
        consequence:
          "Las ventas continuarían aun cuando el titular negó el permiso de distribuir.",
        rationale:
          "Reconocer al creador no proporciona autorización. Tampoco toda disputa de licencia cumple los elementos penales de este caso.",
      },
      {
        id: "escala",
        action:
          "Documentar la obra protegida, la distribución a escala comercial y la ausencia de autorización.",
        line: "Voy a reunir los comprobantes de venta, identificar la obra y adjuntar la respuesta del titular. Jurídico necesita ver qué se vendió sin permiso.",
        reply:
          "Te paso los comprobantes de México. Ahí se ven las ventas que menciona el titular.",
        defensible: true,
        consequence:
          "El área jurídica recibe hechos contrastables para examinar el supuesto penal federal.",
        rationale:
          "El art. 424 Bis I contempla copias de obras protegidas a escala comercial sin la autorización correspondiente. Prevé de cuatro a diez años de prisión y de 2 000 a 20 000 días multa para el supuesto acreditado.",
      },
    ],
    sources: [
      federalPenal("Art. 424 Bis, fracción I"),
      copyright("Arts. 101, 102 y 106"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-07",
    unit: 3,
    title: "El correo de tesorería",
    topics: ["TI como medio delictivo", "Fraude", "Prevención"],
    facts:
      "Un mensaje solicita cambiar la cuenta bancaria de un proveedor. La persona de tesorería estuvo a punto de aprobarlo. El proveedor, contactado en su número registrado, niega el cambio.",
    leadIn: "¿Confirmaste el cambio de cuenta con el proveedor?",
    testimony:
      "«Llamé al número que ya teníamos. Me dijo que no pidió ningún cambio. Por poco tesorería le paga a otra cuenta.» — Inés",
    prompt: "¿Qué hipótesis y qué control corresponden?",
    choices: [
      {
        id: "intrusion",
        action:
          "Clasificar el mensaje como prueba suficiente de intrusión y limitar la respuesta a cambiar contraseñas.",
        line: "Para mí, ese correo demuestra que entraron al sistema. Voy a pedir un cambio de contraseñas y cerraré el incidente.",
        reply:
          "¿Y qué hago con la orden de pago? Todavía podrían autorizarla como está.",
        defensible: false,
        consequence:
          "La próxima orden podría aprobarse con el mismo procedimiento débil.",
        rationale:
          "Un cambio de contraseña no verifica al destinatario del pago. La clasificación técnica debe apoyarse en evidencia de los sistemas.",
      },
      {
        id: "validar",
        action:
          "Investigar el intento de inducir el pago y exigir validación independiente de cambios bancarios.",
        line: "Voy a detener esa orden y guardar el correo. En adelante confirmaremos cada cambio por el número que ya consta en el expediente.",
        reply: "Alcancé a avisarle a tesorería. El dinero sigue en la cuenta.",
        defensible: true,
        consequence:
          "Tesorería conserva el mensaje y detiene la orden antes de que salga dinero.",
        rationale:
          "Una tecnología puede servir como medio de engaño. El relato no acredita por sí mismo una intrusión ni un pago consumado.",
      },
    ],
    sources: [
      federalPenal(
        "Arts. 386 y 211 bis 1; distinguir engaño patrimonial y acceso a sistemas protegidos",
      ),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-08",
    unit: 3,
    title: "Un informe para dos sedes",
    topics: ["Jurisdicción", "Penas", "Prevención internacional"],
    facts:
      "Para una capacitación del personal de La Jacaranda y de la tienda de Valencia que usa Caja Jacaranda, Mar compara dos supuestos independientes: alteración sin permiso de datos en un sistema protegido de competencia federal mexicana, y daño grave no autorizado a datos ajenos con resultado grave en España.",
    leadIn: "¿Es el mismo caso para las dos sedes?",
    testimony:
      "«No, son dos casos distintos: uno de aquí y uno de España. Me falta llenar la columna de penas, ¿qué les pongo?» — Mar",
    prompt: "¿Qué comparación corresponde a los tipos básicos descritos?",
    choices: [
      {
        id: "separar",
        action:
          "México: de seis meses a dos años de prisión y 100 a 300 días multa. España: prisión de seis meses a tres años.",
        line: "Para el caso mexicano anotaría seis meses a dos años de prisión y de 100 a 300 días multa. Para el español, seis meses a tres años de prisión.",
        reply:
          "Ya los separé. A cada sede le voy a pedir que explique qué hechos tendría que acreditar en su caso.",
        defensible: true,
        consequence:
          "Cada sede ensaya el resguardo de registros y respaldos y puede explicar qué hechos debe documentar.",
        rationale:
          "La norma mexicana citada exige un sistema protegido; la española atiende a la gravedad de la conducta y del resultado sobre datos ajenos. Son marcos alternativos para hechos y territorios definidos.",
      },
      {
        id: "sumar",
        action:
          "Sumar ambos máximos si los archivos pueden consultarse por internet desde los dos países.",
        line: "Si el archivo se ve desde los dos países, yo sumaría los máximos. Así les muestro cuánto se arriesgan.",
        reply:
          "¿Aunque sean dos casos distintos? Me van a preguntar de dónde salió esa suma.",
        defensible: false,
        consequence:
          "El informe anuncia una pena que no se deriva de ninguno de los dos supuestos.",
        rationale:
          "La conectividad no determina automáticamente jurisdicción, acumulación de penas ni culpabilidad. Deben examinarse hechos, competencia y agravantes aplicables.",
      },
    ],
    sources: [
      federalPenal("Art. 211 bis 1, primer párrafo"),
      spanishPenal("Art. 264.1, tipo básico"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-09",
    unit: 3,
    title: "El proveedor del filtro",
    topics: ["IA", "Ámbito territorial", "Cumplimiento"],
    facts:
      "La Jacaranda, empresa privada mexicana, evalúa un filtro de reembolsos que procesa perfiles de clientes. Después quiere ofrecerlo a la tienda de Valencia, España, que usaría allí sus resultados.",
    leadIn: "¿El piloto empieza aquí o en Valencia?",
    testimony:
      "«Aquí. Después la tienda de Valencia quiere usar los resultados allá. El vendedor dice que con su sello europeo ya cubrimos los dos.» — Inés",
    prompt: "¿Qué debe comprobarse antes del piloto?",
    choices: [
      {
        id: "mapear",
        action:
          "Identificar finalidad y protección de los datos en México, y analizar por separado el uso previsto en la UE y el papel de cada actor.",
        line: "Primero quiero saber para qué usaremos los perfiles aquí y cómo los cuidaremos. Para Valencia revisaré aparte quién usa los resultados y para qué.",
        reply:
          "Voy a dibujar los dos recorridos de los datos. Así podemos revisar cada uso con su responsable.",
        defensible: true,
        consequence:
          "El piloto local tiene controles documentados; la expansión queda condicionada a evaluar su ámbito y obligaciones específicas.",
        rationale:
          "La LFPDPPP regula el tratamiento por particulares. El Reglamento europeo contempla, entre otros nexos, resultados usados en la Unión aun con ciertos operadores fuera de ella. El ámbito y el calendario dependen del supuesto.",
      },
      {
        id: "sello",
        action:
          "Aceptar el sello como permiso general para usar los perfiles en cualquier país y con cualquier finalidad.",
        line: "Yo daría por bueno el sello para ambos países. Podemos usar los perfiles donde los necesite el equipo.",
        reply:
          "En el sello no encuentro qué perfiles pidió la tienda ni quién responderá por ellos.",
        defensible: false,
        consequence:
          "El equipo no puede explicar qué datos necesita el piloto ni a quién corresponde responder por el tratamiento.",
        rationale:
          "Una declaración comercial no sustituye el análisis de finalidad y seguridad en México ni demuestra por sí sola conformidad con el régimen europeo.",
      },
    ],
    sources: [
      dataLaw("Arts. 11, 12 y 18"),
      euAI("Art. 2.1, en particular letras a–c; ámbito de aplicación"),
    ],
    review: {
      status: "pending",
    },
  },
  {
    id: "U3-10",
    unit: 3,
    title: "El relevo del incidente",
    topics: [
      "Cumplimiento normativo",
      "Priorización de vulnerabilidades",
      "Responsabilidad",
    ],
    facts:
      "Antes de abrir caja hay que elegir qué corregir primero. Siguen activos los permisos de una persona que dejó el turno, hay copias de las capturas en una carpeta compartida y la impresora no alinea el encabezado.",
    leadIn: "¿Qué alcanzamos a comprobar antes de abrir caja?",
    testimony:
      "«Dos cosas. La impresora saca el título chueco, pero también sigue activa una cuenta vieja y hay capturas a la vista. ¿Por dónde empiezo?» — Inés",
    prompt: "¿Qué plan defenderás en el dictamen?",
    choices: [
      {
        id: "visible",
        action:
          "Corregir primero la impresión y cerrar los hallazgos de acceso con un recordatorio por correo.",
        line: "Arregla la impresión. Yo mandaré un recordatorio sobre los accesos y daré esos pendientes por atendidos.",
        reply:
          "El recibo ya sale derecho. La cuenta anterior todavía abre la carpeta.",
        defensible: false,
        consequence:
          "Los recibos vuelven a verse bien mientras una cuenta antigua conserva acceso a las capturas.",
        rationale:
          "Un aviso no prueba que los permisos hayan cambiado. Priorizar lo visible deja abierto el riesgo de mayor impacto.",
      },
      {
        id: "priorizar",
        action:
          "Revisar y retirar accesos vencidos, restringir las capturas y comprobar ambos cambios con una cuenta del turno.",
        line: "Primero retiro el acceso vencido y cierro la carpeta de capturas. Prueba ambos cambios con una cuenta del turno. La impresora puede esperar.",
        reply:
          "Te traigo el resultado de las dos pruebas y agendo la impresora para mantenimiento.",
        defensible: true,
        consequence:
          "El informe deja responsables, pruebas de acceso y fecha de seguimiento; la impresora queda en mantenimiento.",
        rationale:
          "La exposición de datos y el acceso residual tienen impacto directo sobre personas y operaciones. Un control verificable convierte la obligación de proteger información en una práctica repetible.",
      },
    ],
    sources: [dataLaw("Arts. 18 y 20"), acm("2.5 y 2.9")],
    review: {
      status: "pending",
    },
  },
];
