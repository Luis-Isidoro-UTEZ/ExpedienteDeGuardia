# Expediente de guardia · Memoria del proyecto

Lee este archivo al iniciar cada sesión. El [plan técnico](docs/plan-tecnico.md) contiene los bloques de trabajo, el árbol objetivo y la matriz curricular. La [arquitectura](docs/arquitectura-estrategia-ia-juego-3d.md) explica las decisiones de implementación. La rúbrica y el temario de `docs/` son las referencias académicas. Mantén aquí el estado de ejecución. Claude y Gemini leen este mismo archivo.

## Producto y criterio de éxito

Novela gráfica web individual en español de México. El jugador está de guardia en el área de TI y recibe cuatro expedientes ficticios. Escucha versiones parciales, inspecciona objetos en una sala 3D y decide qué hacer con la evidencia y a quién afecta. El tono es de investigación profesional. La tensión nace de decisiones defendibles con consecuencias distintas. Por ejemplo, una captura permite investigar una denuncia y a la vez expone a un tercero.

- Una sala, cuatro expedientes, diez preguntas distintas por unidad. Una pista decisiva por expediente como mínimo. Las consecuencias cambian el diálogo y el dictamen de cierre. Las ramas vuelven al recorrido común para que las 40 preguntas sean alcanzables.
- Menú con Jugar, Demostración, Preguntas por unidad, Reglas, Créditos y Privacidad y uso. El estudiante presenta en persona un recorrido de 5 a 20 minutos. La docente puede abrir directamente cualquiera de las 40 preguntas y consultar alternativas, explicación y fuente en la URL pública, incluso después de la sesión.
- Los cuatro bloques de contenido valen 15, 20, 20 y 15 puntos. Aprendizaje activo y explicación inmediata, calidad técnica y congruencia ética/legal valen 10 puntos cada uno. Revisar las evidencias de los siete criterios antes de declarar terminado el producto.
- Presupuesto de producción de 24 horas de un estudiante y $0 MXN. El estudiante integra y revisa cada fuente. Los modelos solo usan el acceso ya disponible sin cargos adicionales. Si se agota, continuar manualmente con el banco, las fuentes, el código y las pruebas locales.

## Stack y presupuesto de recursos

- Astro estático en Vercel Hobby personal con subdominio incluido. Three.js para la sala. Preact para la isla de juego. TypeScript estricto, Node.js y pnpm locales, sin Docker. Fijar la versión de pnpm y conservar un único lockfile.
- Geometría procedimental, tipografía del sistema y sonido breve propio como primera elección. Máximo 5 000 000 bytes por archivo de juego en `public/`. Objetivo de hasta 50 000 triángulos activos y techo de 100 000 en la vista más pesada. Registrar la lectura de `renderer.info.render.triangles`.
- Guardar recursos en `public/models/`, `public/textures/` y `public/audio/` cuando se usen. Para modelos importados optimizar con glTF Transform y Draco, y para texturas usar WebP o KTX2. Servir localmente los decodificadores necesarios y comprobar sus archivos y licencias.
- Gasto cero en hosting, dominio, IA, CI, arte, audio y servicios. Proyecto académico personal, sin monetización. Mantener la telemetría desactivada en la versión base. Usar herramientas del navegador para rendimiento. Si se agota una cuota, conservar la versión pública estable y ejecutar comprobaciones locales.

## Contratos de arquitectura y código

1. Las rutas Astro componen páginas estáticas. El banco debe poder leerse con JavaScript desactivado. Solo la isla de juego hidrata la campaña o demo. Importar Three.js al entrar en la inspección, dentro del cliente. Comprobar en la pestaña de red que el banco no descarga el motor ni los modelos.
2. `src/content/` es el único origen de preguntas, expedientes y fuentes. Identificadores estables como `U2-05`. Compartir los objetos tipados entre campaña, demo y banco. Mantener separados el texto narrativo, las reglas y los componentes. Usar rutas estáticas generadas desde la lista de unidades e IDs.
3. Cada pregunta incluye ID, unidad, temas, hechos, pista asociada cuando proceda, enunciado, opciones, respuesta o criterio defendible, explicación y consecuencia **por alternativa**, referencias y estado de revisión humana. Cada referencia incluye autor u organismo, título, localizador, enlace y fecha de consulta. En materia jurídica añadir jurisdicción y artículo, resolución o registro pertinente. Para penas e instrumentos internacionales comprobar ámbito y vigencia en fuente oficial.
4. `src/game/` contiene tipos, estado y transiciones puras. Flujo de expediente: testimonio → inspección → decisión → explicación → siguiente decisión o dictamen. Un evento de pista registra el hallazgo una vez. Confirmar una respuesta dos veces conserva un único resultado. Derivar el cierre del historial. El modo demo usa IDs reales y estado independiente. El banco es de lectura y nunca escribe en la partida.
5. `src/three/` recibe los puntos de inspección desde el expediente y devuelve IDs de pista. La escena gestiona cámara, límites, selección y audio tras un gesto del jugador. Liberar animación, listeners, geometrías, materiales, texturas y audio al salir. Si falla WebGL, un listado accesible permite examinar exactamente las mismas evidencias.
6. Componentes Preact en PascalCase, funciones y variables en camelCase, mensajes visibles en español. Usar controles HTML con etiqueta, foco visible y navegación por teclado. TypeScript estricto y Biome. Mantener el estado en memoria durante la partida base. El enlace permanente corresponde al banco docente.
7. Probar cambios desde sus entradas normales. En CI ejecutar instalación con lockfile congelado, Biome, tipos, presupuesto, cobertura del banco y build. El validador comprueba IDs únicos, mínimo diez por unidad, referencias resolubles y explicación por opción. En producción exige revisión humana completa. Durante la construcción se puede validar un banco parcial de forma explícita sin debilitar el control de publicación.
8. Trabajar en cambios pequeños y ramas cortas. Mantener `main` estable. Comprobar el remoto `Luis-Isidoro-UTEZ/ExpedienteDeGuardia`. Escribir los commits en español con la [guía de Conventional Commits](docs/conventional-commits_guide.md). El flujo individual usa ramas y previews cuando aporten una comprobación previa. Los PR son opcionales. Al relevar agente, registrar archivos tocados, resultados observados, pendiente y próximo paso en la última sección. Las reglas compartidas se editan una sola vez aquí.

## Licencias y publicación

Crear arte y textos originales. Incorporar recursos de coste cero con permiso verificable de redistribución pública y adaptación si se modifican. Preferir CC0 o CC BY 4.0. Conservar autor, ficha, licencia, fecha y cambios en `CREDITS.md`, incluidos avisos de bibliotecas y decodificadores distribuidos. El juego muestra ese registro. Una descarga etiquetada «gratis» necesita además una licencia comprobable. Mantener los PDF docentes fuera de los archivos publicados del sitio.

Propuesta para el equipo titular: MIT para código propio y CC BY-NC 4.0 para guion, preguntas y arte originales. Documentar titulares reales y la elección acordada antes de publicar. Cada recurso de terceros conserva su licencia. Incluir reglas de uso y una página de privacidad acorde al alojamiento y almacenamiento efectivos. El juego usa expedientes ficticios y el banco es público sin identificación.

## Estado actual y próximos pasos

**Fase 1 · Setup inicial · GPT-6.2 Sol, esfuerzo medio.** Base local verificada. Despliegue inicial comprobado en Vercel.

- [x] Inicializar Git en `main` y asociar `origin` con `Luis-Isidoro-UTEZ/ExpedienteDeGuardia`. Conservar los PDF docentes localmente mediante `.gitignore`.
- [x] Configurar Astro estático 6.4.8, Preact 10.29.8, Three.js 0.183.2 y TypeScript estricto en la raíz. Fijar pnpm 10.34.0 y añadir Biome, scripts y lockfile. Vercel y CI apuntan a Node 24. La verificación local se hizo con Node 25.4.0.
- [x] Probar en Chrome el menú, la carga de la sala al abrir la inspección, el clic sobre la terminal, cierre y reapertura, ficha equivalente por teclado y regreso al menú.
- [x] Añadir `CREDITS.md` con licencias de dependencias directas y configurar GitHub Actions. Confirmar instalación congelada, lint, tipos, presupuesto de archivos y build estático. Astro emitió avisos de anotaciones de Zod al compilar y produjo las dos rutas.
- [x] Comprobar el menú y la demo inicial en https://expediente-de-guardia.vercel.app/demo/.

**Fase 2 · Contratos y primera pregunta.** La rama `feat/primera-decision` contiene el contrato y las transiciones en `src/game/`, la pregunta U2-05 y su referencia en `src/content/`, la demo y las rutas estáticas docentes en `src/pages/`. Las dos alternativas se basan en los artículos 18 y 20 de la LFPDPPP. Verificaciones locales: Biome, tipos, presupuesto, build de cinco páginas, transiciones repetidas y ficha sin JavaScript. El build final rechaza la ficha pendiente de revisión.

- [x] El estudiante aprobó U2-05 el 6 de diciembre de 2026. Su revisión consta en el banco.

**Fase 3 · Contenido integrado.** Hay diez fichas de U1 y diez de U2 en `src/content/questions/u1.ts` y `src/content/questions/u2.ts` (`U1-01`..`U1-10` y `U2-01`..`U2-10`), junto con `src/content/bank.ts`, `src/content/sources.ts`, `src/pages/preguntas/[unidad]/[id].astro`, `docs/plan-tecnico.md` y `docs/arquitectura-estrategia-ia-juego-3d.md`. `U2-05` está aprobada y las 19 fichas nuevas conservan `review: { status: "pending" }`. Auditoría curricular y jurídica: cobertura de U1 (`U1-05` con pista) y U2 (`U2-01`, `U2-05` con pista, `U2-09`, `U2-10`); ajuste en `src/content/questions/u2.ts` (`U2-09` agrega el art. 11 de la LFPDPPP vigente a `Arts. 11, 12, 18 y 20`) y en `src/content/sources.ts` (enlace `LFDA.pdf` para la LFDA). Verificaciones locales: `biome ci` (31 archivos, 0 errores), `astro check` (19 archivos, 0 errores), `tsc --noEmit` (0 errores), `scripts/check-assets.mjs`, `astro build` (25 páginas), rechazo con `FINAL_RELEASE=1` (`Falta revisión humana de U1-01`), lectura sin JS y ausencia de `<script>`, `three` o `inspectionRoom` en las 23 páginas de `dist/preguntas/`. Consultar el reparto narrativo, los candidatos CC0 y el calendario visual en la arquitectura antes de trabajar en la escena.

- [ ] Revisar las 19 fichas nuevas desde `/preguntas/` en la preview y registrar aprobación o correcciones por ID.
- [ ] Fase 4 con GPT-6.2 Sol, esfuerzo alto (o equivalente según `docs/plan-tecnico.md`): descargar y acreditar los recursos elegidos, montar la sala y dar forma de juego a la secuencia de Mar en U2. Conservar la ficha docente legible y el presupuesto de 24 horas.
