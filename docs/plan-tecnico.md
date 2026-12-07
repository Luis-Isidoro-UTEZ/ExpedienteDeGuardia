# Atención al dilema · Plan de ejecución

**Entrega objetivo: un juego académico público en español, producido en 24 horas por un estudiante con $0 MXN de gasto.** «Atención al dilema» es el título del juego. El jugador recibe testimonios contradictorios durante su turno de soporte en Mini Súper La Jacaranda. La identidad visual toma elementos de una mesa de investigación: fichas de evidencia, hora de recepción, transcripciones y dictámenes. La sala conserva la misma distribución en los cuatro expedientes para que el jugador aprenda rápidamente dónde inspeccionar.

## Experiencia que se va a construir

1. **Escuchar.** Una persona presenta el incidente y pide una acción concreta. Cada expediente introduce dos intereses en tensión.
2. **Inspeccionar.** Una incursión de 30–60 segundos en primera persona permite seleccionar un objeto. Su ficha revela un dato verificable y lo incorpora al cuaderno. Una ficha textual equivalente queda disponible por teclado o si falla WebGL.
3. **Decidir.** El jugador responde diez preguntas situadas por expediente. Al menos una exige usar la pista: en U2, una captura acredita la denuncia pero también revela información de un tercero. La decisión distingue entre preservar el original bajo acceso restringido y difundir una copia con los datos visibles.
4. **Ver el efecto.** Cada alternativa muestra enseguida qué sucede, a quién afecta y qué principio o disposición sustenta la explicación. En los dilemas con más de una respuesta defendible se explican los supuestos. Una réplica del personaje recoge la decisión y las ramas se reúnen en el siguiente punto.
5. **Cerrar.** La unidad termina con un dictamen construido a partir de las decisiones tomadas. La campaña concluye tras cuatro dictámenes. La docente puede abrir cualquier pregunta desde el menú sin requisitos de progreso.

## Bloques cronológicos

Horas de trabajo efectivo de una sola persona, desde la configuración hasta comprobar producción. Los modelos son recomendaciones dentro de la cuota ya disponible. El estudiante revisa en el mismo bloque en que integra el contenido.

| Fase y ventana                               |  Horas | Entregable y prueba de salida                                                                                                                                                                                                         | Modelo y esfuerzo (GPT y equivalentes)                                                                                                                                                                                                                                                                                      |
| -------------------------------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Setup inicial, 00:00–02:00               |      2 | Astro estático, isla Preact y carga cliente de Three.js. Menú mínimo, pnpm fijado, CI básico, presupuesto de archivos y créditos iniciados. Build local navegable y preview de prueba en Vercel Hobby.                                | GPT-6.2 Sol · medio; Antigravity: Gemini 4 Neon · medio; Claude: Sonnet 5.5 · medio; Kimi: K3.1 Pro Highspeed · bajo; MiniMax: M3.1-Flash · medio                                                                                                                                                                           |
| 2 · Contrato y primera pregunta, 02:00–03:30 |    1,5 | Tipos de pregunta, fuente, evidencia y transición. Un caso U2 con dos alternativas justificadas recorre decisión y consecuencia. La misma ficha aparece en una URL docente.                                                           | GPT-6.2 Astra · alto; Antigravity: Gemini 4 Carbon · alto (o Neon · alto); Claude: Opus 5.5 · alto; Kimi: K3.1 Pro · alto; MiniMax: M4 · alto                                                                                                                                                                               |
| 3 · U1 y U2, 03:30–08:00                     |    4,5 | 20 preguntas revisadas, incluida la de la fase 2. El estudiante abre cada fuente y contrasta qué sostiene. U1 documenta un dilema. U2 distingue solicitudes a una autoridad y a un particular e incluye revisión de código.           | GPT-6.2 Astra · alto; Antigravity: Gemini 4 Carbon · alto (o Neon · alto); Claude: Opus 5.5 · alto; Kimi: K3.1 Pro · alto; MiniMax: M4 · alto                                                                                                                                                                               |
| 4 · Sala y recorrido corto, 08:00–11:30      |    3,5 | Sala procedimental, límites de cámara, selección, pista equivalente textual, silencio y salida. Demo de U2 enlazada al banco. En navegador, la misma evidencia conduce a consecuencias distintas según la respuesta.                  | GPT-6.2 Sol · alto (GPT-6.1 Terra · medio para captura); Antigravity: Gemini 4 Neon · alto (Hydrogen · medio para captura); Claude: Sonnet 5.5 · alto (Sonnet 5.5 · medio para captura); Kimi: K3.1 Pro Highspeed · alto (bajo para captura); MiniMax: M4 · medio (M4 · bajo para captura)                                  |
| 5 · U3 y U4, 11:30–16:00                     |    4,5 | Otras 20 preguntas revisadas. El estudiante verifica penas, jurisdicciones, tipos de instrumentos de IA, prevención y licencias. El índice muestra 10/10/10/10 y cada ficha contiene fuente y explicación por alternativa.            | GPT-6.2 Astra · alto (GPT-6 Luna · bajo para microtextos); Antigravity: Gemini 4 Carbon · alto (Hydrogen · bajo para microtextos); Claude: Opus 5.5 · alto (Haiku 5.5 · bajo para microtextos); Kimi: K3.1 Pro · alto (K3.1 Pro Highspeed · bajo para microtextos); MiniMax: M4 · alto (M3.1-Flash · bajo para microtextos) |
| 6 · Campaña y consulta docente, 16:00–18:30  |    2,5 | Cuatro expedientes conectados a la misma sala, cuatro dictámenes y cierre. Menú y fichas definitivas. Abrir una pregunta por URL en sesión privada, consultar su respuesta y regresar a su unidad.                                    | GPT-6.2 Sol · medio; Antigravity: Gemini 4 Neon · medio; Claude: Sonnet 5.5 · medio; Kimi: K3.1 Pro Highspeed · bajo; MiniMax: M3.1-Flash · medio                                                                                                                                                                           |
| 7 · Publicación responsable, 18:30–20:00     |    1,5 | Páginas de reglas, créditos, privacidad y uso. Comparar inventario y avisos con los archivos y dependencias distribuidos, registrar licencias de los titulares y verificar configuración gratuita y ausencia de telemetría del juego. | GPT-6.2 Sol · alto; Antigravity: Gemini 4 Neon · alto; Claude: Sonnet 5.5 · alto; Kimi: K3.1 Pro Highspeed · alto; MiniMax: M4 · medio (o M3.1-Flash · alto)                                                                                                                                                                |
| 8 · Verificación en preview, 20:00–22:30     |    2,5 | CI verde. Comprobar las 40 rutas y la campaña completa, explicaciones, cierre, accesibilidad por teclado, audio apagado, fallo de WebGL, retorno de demo y presupuesto 3D. Corregir errores bloqueantes.                              | GPT-6.2 Sol · alto; Antigravity: Gemini 4 Neon · alto; Claude: Sonnet 5.5 · alto; Kimi: K3.1 Pro Highspeed · alto; MiniMax: M4 · medio (o M3.1-Flash · alto)                                                                                                                                                                |
| 9 · Producción y ensayo, 22:30–24:00         |    1,5 | Build en producción. Abrir en una ventana privada el menú y una URL profunda. Ensayar la exposición de 5 minutos con cronómetro y registrar URL, tiempos, revisión del alumno y evidencia de los siete rubros.                        | GPT-6.2 Sol · medio; Antigravity: Gemini 4 Neon · medio; Claude: Sonnet 5.5 · medio; Kimi: K3.1 Pro Highspeed · bajo; MiniMax: M3.1-Flash · medio                                                                                                                                                                           |
| **Total**                                    | **24** | **Incluye revisión humana, pruebas, despliegue y ensayo.**                                                                                                                                                                            |                                                                                                                                                                                                                                                                                                                             |

**Punto de control a las 8 horas.** Deben existir 20 fichas revisadas. Si la revisión va rezagada, usar solo geometría procedimental y una pista por unidad, acortar las réplicas y dedicar ese tiempo a las fuentes. La sala, las 40 preguntas y la comprobación en producción forman parte de la entrega base. Las 9 horas de las fases 3 y 5 dejan unos 13,5 minutos por pregunta en promedio. Agruparlas por fuente y revisar las opciones del mismo caso juntas. Si quedan fundamentos pendientes al cierre, registrar exactamente los IDs afectados y el rubro en riesgo. Una calificación de 100 depende de la evaluación docente.

## Cobertura verificable de la rúbrica y del temario

| Rubro                             | IDs y temas a revisar                                                                                                                                                                                                                                                                                                                                                   | Evidencia en la versión pública                                                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| U1 · 15 pts · temario pp. 8–10    | U1-01/02 moral, valores, principios, dilemas y ética en desarrollo y uso de TIC. 03/04 empleados, usuarios, desarrollo de software, privacidad, seguridad, responsabilidad, propiedad intelectual y acceso equitativo. 05–08 ciberacoso, plagio, discriminación y desinformación. 09/10 modelo de decisión y cumplimiento mediante políticas y procedimientos.          | Expediente «El reporte silenciado». Un testimonio y un historial de moderación permiten identificar afectados, proponer reglas y justificar el dictamen.                                                  |
| U2 · 20 pts · pp. 11–13           | U2-01/02 derecho a la información, régimen jurídico mexicano, Constitución y evolución jurisprudencial. 03/04 expresión y petición. 05/06 privacidad y protección de datos, confidencialidad, integridad y disponibilidad. 07/08 propiedad industrial e intelectual, licencias y derechos de autor. 09/10 revisión y auditoría de programas, normas internas.           | Expediente «La captura completa». El jugador revisa la captura y un registro ficticio del programa. Consulta referencias aplicables, incluidas LFPDPPP, LFDA, LFPPI y criterios judiciales identificados. |
| U3 · 20 pts · pp. 14–16           | U3-01/02 responsabilidad social y ambiental, marcos nacionales e internacionales, definición y clasificación de delitos. 03–05 estafa, defraudación y daños. 06/07 delitos contra la propiedad intelectual y TI como medio. 08/09 jurisdicciones, penas, prevención y regulación nacional e internacional de IA. 10 cumplimiento empresarial y priorización de riesgos. | Expediente «El cobro duplicado». Contrastar registros, distinguir conductas y proponer controles. El reporte final explica los hechos que sustentan cada clasificación y su alcance.                      |
| U4 · 15 pts · pp. 17–18           | U4-01/02 investigación en línea y ética de redes sociales. 03–05 propiedad industrial, marcas, patentes, copyright, copyleft y licencias de software. 06/07 comercio electrónico y protección al consumidor. 08–10 sesgos algorítmicos, discriminación, privacidad y responsabilidad corporativa.                                                                       | Expediente «El filtro de reembolsos». Un reclamo permite reconstruir el efecto de un filtro automático. El cierre recupera reglas de conducta, denuncia, medidas, capacitación y revisión.                |
| Pedagogía · 10 pts                | Los cuatro bloques alternan hechos, prueba, elección y consecuencia.                                                                                                                                                                                                                                                                                                    | Revisar una respuesta favorable y una perjudicial. Ambas explican su fundamento de inmediato. La inspección altera qué se puede justificar.                                                               |
| Calidad técnica · 10 pts          | Menú, reglas, controles, continuidad, legibilidad y estabilidad.                                                                                                                                                                                                                                                                                                        | Completar campaña, volver al menú y consultar fichas con enlace directo en producción. Registrar fecha, navegador y resultado real.                                                                       |
| Congruencia del proyecto · 10 pts | Autoría y licencias de código y obra, atribuciones de terceros, condiciones de uso y privacidad conforme a datos efectivamente tratados.                                                                                                                                                                                                                                | Abrir Créditos y Privacidad y uso desde el menú. Contrastar una atribución con su fuente y comparar el aviso con el tráfico y almacenamiento observados.                                                  |

**Control editorial.** El registro de revisión de cada ID guarda fecha, fuente, localizador y justificación por alternativa. Para México usar textos oficiales vigentes y el Semanario Judicial cuando corresponda. Para normas extranjeras o internacionales identificar territorio, autoridad, fuerza vinculante y fecha aplicable. Las señales y registros de los casos son ficticios. La investigación se centra en clasificar, proteger, prevenir y tomar decisiones.

## Estructura exacta prevista

Árbol de implementación al terminar. Los directorios de recursos se materializan al incorporar su primer archivo. Los PDF se conservan localmente. La compilación genera `dist/`, que queda fuera de Git.

```text
JuegoEtica/
├── AGENTS.md
├── CLAUDE.md
├── GEMINI.md
├── CREDITS.md
├── LICENSE
├── .gitignore
├── .github/workflows/ci.yml
├── package.json
├── pnpm-lock.yaml
├── astro.config.mjs
├── tsconfig.json
├── biome.json
├── docs/
│   ├── plan-tecnico.md
│   ├── arquitectura-estrategia-ia-juego-3d.md
│   ├── Rubrica proyecto final.pdf
│   ├── temario_ÉTICA Y LEGISLACIÓN EN TI_2024.pdf
│   └── conventional-commits_guide.md
├── public/
│   ├── models/
│   ├── textures/
│   ├── audio/
│   └── decoders/
├── scripts/
│   ├── check-assets.mjs
│   └── check-content.ts
└── src/
    ├── pages/
    │   ├── index.astro
    │   ├── jugar.astro
    │   ├── demo.astro
    │   ├── reglas.astro
    │   ├── creditos.astro
    │   ├── privacidad-y-uso.astro
    │   └── preguntas/
    │       ├── index.astro
    │       └── [unidad]/
    │           ├── index.astro
    │           └── [id].astro
    ├── layouts/BaseLayout.astro
    ├── components/
    │   ├── GameApp.tsx
    │   ├── DialoguePanel.tsx
    │   ├── EvidencePanel.tsx
    │   ├── DecisionPanel.tsx
    │   └── InspectionRoom.tsx
    ├── content/
    │   ├── questions/
    │   │   ├── u1.ts
    │   │   ├── u2.ts
    │   │   ├── u3.ts
    │   │   └── u4.ts
    │   ├── cases.ts
    │   ├── sources.ts
    │   └── bank.ts
    ├── game/
    │   ├── types.ts
    │   ├── reducer.ts
    │   └── demo.ts
    ├── three/
    │   ├── scenes/inspectionRoom.ts
    │   └── interaction.ts
    └── styles/global.css
```

**Flujo de datos.** `cases.ts` asocia cada expediente a diez IDs y a sus pistas. `bank.ts` indexa preguntas y fuentes. `GameApp.tsx` usa el reducer y pasa a `InspectionRoom.tsx` la lista de objetos activos. El adaptador monta la escena, recibe la selección y despacha el ID de evidencia. `demo.ts` selecciona un fragmento real de U2. Astro genera rutas como `/preguntas/u2/u2-05/` mediante `getStaticPaths`, usando slugs en minúsculas y conservando el ID académico visible. La ficha individual permite revelar alternativas, solución, fundamentos y fuentes con HTML estático. `creditos.astro` renderiza el registro de la raíz.

## Demostración presencial y revisión posterior

| Tiempo    | Qué hace el estudiante                                                    | Qué puede verificar la docente                               |
| --------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 0:00–0:40 | Abre Demostración y presenta la solicitud de retirar una captura.         | Objetivo, regla de decisión e intereses en conflicto.        |
| 0:40–1:40 | Inspecciona la terminal en 3D y localiza el dato de un tercero.           | La pista modifica el alcance de la decisión.                 |
| 1:40–3:15 | Elige qué conservar y qué compartir. Lee la consecuencia y el fundamento. | Jugabilidad, explicación inmediata y derecho aplicable.      |
| 3:15–4:30 | Abre Preguntas por unidad y una ficha de U3 con su fuente.                | Cuatro unidades, diez preguntas por unidad y acceso directo. |
| 4:30–5:00 | Muestra créditos y deja visible la URL pública del índice.                | Autoría, permisos y posibilidad de revisar posteriormente.   |

Si hay hasta 20 minutos, repetir la misma decisión con otra alternativa, mostrar un dictamen y dejar a la docente elegir preguntas de U1 y U4. Antes del día de exposición comprobar en el equipo de presentación la carga en frío, la salida de la escena y un enlace profundo desde una ventana privada.

## Presupuesto y licencias

| Partida               | Elección a $0 MXN                                                                                                                                                                     | Verificación                                                                                                                                                                                                                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting y dominio     | Vercel Hobby personal, proyecto educativo sin monetización, URL de producción bajo `vercel.app`.                                                                                      | Verificar plan, límites y URL de producción accesible sin iniciar sesión. Si se excede una cuota gratuita puede haber pausa del servicio. [Plan Hobby](https://vercel.com/docs/plans/hobby) · [Uso permitido](https://vercel.com/docs/limits/fair-use-guidelines)                                                                                  |
| CI e IA               | Runner Linux estándar y cuota gratuita disponible con gasto adicional bloqueado. Modelos solo con acceso ya disponible sin compra de créditos. El juego carece de llamadas a modelos. | Comprobar configuración de facturación. Con cuotas agotadas, usar los scripts y herramientas locales. [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)                                                                                                                                                 |
| Arte, audio y fuentes | Geometría y sonido propios, fuentes del sistema. Para cada recurso externo, elegir descarga a coste cero y licencia que permita publicar y adaptar.                                   | Guardar ficha original, licencia, titular, fecha y cambios. CC0 y CC BY 4.0 sirven para esta publicación académica gratuita. [CC0](https://creativecommons.org/publicdomain/zero/1.0/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)                                                                                                 |
| Obra publicada        | Propuesta de MIT para el código original y CC BY-NC 4.0 para guion, preguntas y arte propios. Los componentes de terceros mantienen permisos y avisos de origen.                      | Los titulares reales confirman el alcance antes de incorporar los textos de licencia. CC BY-NC permite compartir y adaptar el contenido en usos no comerciales con atribución. MIT permite también reutilización comercial del código. [MIT](https://opensource.org/license/mit) · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |

Para exponer el temario se publican preguntas y casos de redacción propia. Mantener los PDF docentes en el espacio de trabajo y fuera de los archivos públicos del sitio. Si se usa un repositorio remoto público, incluir únicamente materiales autorizados para esa vía de distribución.
