import type { Question } from "../game/types";

/**
 * Primera línea de cada caso, en boca de quien llega o llama. Plantea la
 * situación antes de que el protagonista pregunte, así la conversación
 * empieza como en la vida real y la pregunta del jugador tiene a qué
 * responder. Si cambia el interlocutor, la línea incluye el saludo.
 *
 * El compilador del guion exige una entrada por pregunta: si falta una, el
 * build falla.
 */
export const openers: Record<Question["id"], string> = {
  // Expediente 1 · Lunes
  "U1-05":
    "Soporte, habla Mar desde el piso. Lupita me enseñó lo que le escriben en el chat de caja y ya tengo abierto el reporte para Recursos Humanos. Antes de mandarlo quiero revisarlo contigo.",
  "U1-01":
    "Subí en cuanto colgamos. Ya que estoy aquí: en la hoja del relevo anotamos quién reporta cada falla, y una cajera me pidió que esta vez no pusiera su nombre.",
  "U1-02":
    "Y otra cosa de la hoja. El tablero de atención está en verde y mañana me lo van a pedir en la junta.",
  "U1-03":
    "¿Puedo pasar? Me asignaron el incidente de la impresora de Caja 01, pero el sistema no me deja abrirlo.",
  "U1-04":
    "Ya que estoy aquí, te enseño la pantalla nueva de caja. La quieren estrenar mañana, pero hay algo con los pagos rechazados.",
  "U1-06":
    "Te traigo el material para la capacitación del sábado. El diagrama del cobro es lo que mejor se entiende de todo.",
  "U1-07":
    "Otra del tablero. Los reportes del turno de noche siempre quedan al final de la lista. Alguien puso una regla para eso.",
  "U1-08":
    "Ahora me llegó esto. Es un audio que dice que una cajera altera los cobros, y ya lo tiene medio turno.",
  "U1-09":
    "Ya me enteré de lo del chat de caja. Hay quien quiere cerrarlo, y mañana me toca entregarle el canal al relevo.",
  "U1-10":
    "Última del día, te lo prometo. Ya aprobaron la regla de quién puede leer los reportes y todos firmaron la hoja.",

  // Expediente 2 · Martes
  "U2-05":
    "Caja 02 le cobró dos veces a una clienta y ella sigue en la fila. Tengo la captura de la terminal lista para mandarla al chat de caja.",
  "U2-01":
    "Te busca Doña Chela, la del puesto de jugos del mercado. Vio nuestro logo en el módulo de cobro y quiere saber cuánto pagó el municipio por las terminales.",
  "U2-02":
    "Me llamaron de transparencia del municipio. Quieren que el formulario del portal que les mantenemos pida explicar en qué le perjudicó la compra a quien pregunte.",
  "U2-03":
    "¿Es soporte de la tienda? Soy Rocío, la del cobro doble en Caja 02, folio 4821. Ya escribí una reseña de lo que me pasó.",
  "U2-04":
    "Buenas noches. ¿Es el soporte de La Jacaranda? Su teléfono viene en la calcomanía del módulo de cobro del mercado. Le metí un escrito al municipio para que revisen lo que cobra esa máquina.",
  "U2-06":
    "Hola, habla Sofía, de pedidos a domicilio. Mi pedido 4815 no llega y el repartidor dice que mi número no existe.",
  "U2-07":
    "Para conciliar cobros dobles como el de hoy encontré un módulo en internet. Hace justo lo que nos falta.",
  "U2-08":
    "Los dueños quieren vender el lector de comprobantes que armó Inés, con nombre y todo. Me pidieron juntar los papeles.",
  "U2-09":
    "Antes de entregar la versión nueva de Caja Jacaranda, mira esta línea del módulo de cobros.",
  "U2-10":
    "Inés dice que la versión nueva ya está lista para el mercado y para la tienda de Valencia. Me toca firmar la liberación.",

  // Expediente 3 · Miércoles
  "U3-05":
    "Soy Inés, te hablo desde el cuarto de TI. Falta un tramo del respaldo de Caja 02 y en el turno dicen que lo borré yo.",
  "U3-01":
    "El proveedor de las terminales está abajo con un camión. Dice que después del cobro doble lo mejor es cambiar todas las cajas.",
  "U3-02":
    "Ya vine. Estoy llenando el reporte del folio 4821 y no sé qué poner en la clasificación.",
  "U3-03":
    "Habla Rocío, la del folio 4821. Me escribió un señor que vio mi reseña. Dijo que era de la tienda y que me ayudaba a recuperar mi dinero si le pagaba una comisión.",
  "U3-04":
    "Tengo otro reclamo de devolución, pero este va al revés: al cliente le llegó dinero de más y quiere cambiarlo por un vale.",
  "U3-06":
    "Inés le escribió al autor del módulo de conciliación que encontró. Resulta que el proveedor de terminales anda vendiendo copias de su programa.",
  "U3-07":
    "Casi nos pasa algo feo en tesorería. Llegó un correo del proveedor de refrescos para cambiar su cuenta bancaria.",
  "U3-08":
    "Me toca dar la capacitación de seguridad para nuestra gente y para la tienda de Valencia. Estoy armando un ejercicio con dos casos.",
  "U3-09":
    "Ya vino el vendedor del filtro automático de reembolsos. Quiere que lo probemos con nuestros clientes.",
  "U3-10":
    "Mañana a las siete abre caja y quedan pendientes de la auditoría. No alcanzamos a todo.",

  // Expediente 4 · Jueves
  "U4-08":
    "Ya tengo el tablero del filtro de reembolsos: noventa por ciento de aciertos. Pero hoy rechazó el comprobante de Rocío, el del folio 4821, y ese lo escribieron a mano.",
  "U4-01":
    "Encontré un grupo cerrado donde la gente cuenta sus reembolsos rechazados. Hay casos como el de Rocío.",
  "U4-02":
    "Rocío publicó que nuestro filtro es injusto y ya tiene muchos comentarios. Quiero contestarle desde la cuenta de la tienda.",
  "U4-03":
    "Malas noticias con el lector de comprobantes. Una empresa dice que el nombre se parece a su marca, y además trae una patente.",
  "U4-04":
    "Estoy armando el tutorial del lector para caja. Encontré una ilustración que lo explica todo.",
  "U4-05":
    "La tienda de Valencia pidió el componente de impresión que modifiqué. Se lo vamos a mandar compilado, como programa aparte.",
  "U4-06":
    "Estoy probando la página de pedidos a domicilio antes de la promoción del fin de semana.",
  "U4-07":
    "Habla Rocío. Quiero reclamar el cargo doble por la página, como me dijeron, pero no me deja.",
  "U4-09":
    "El vendedor del filtro trae una actualización. Quiere sumar riesgo según el código postal de cada cliente.",
  "U4-10":
    "Último pendiente de la semana. El vendedor del filtro pide quedarse con todos los recibos.",
};
