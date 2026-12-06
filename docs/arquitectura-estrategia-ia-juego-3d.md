# Arquitectura y estrategia de IA de Expediente de guardia

El estudiante presenta una novela gráfica web individual sobre ética y legislación mexicana de las TI. Una sala 3D permite reconstruir incidentes antes de decidir. La campaña, la demostración y la consulta docente comparten los mismos expedientes. El [plan de ejecución](plan-tecnico.md) fija el árbol objetivo, las horas y la cobertura. [AGENTS.md](../AGENTS.md) contiene los contratos de implementación y el estado de la sesión.

## 1. Arquitectura de ejecución

| Capa                | Responsabilidad                                                                                                                          | Frontera                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Astro estático      | Menú, reglas, créditos, privacidad y uso, rutas compartibles de revisión por unidad y pregunta                                           | Genera HTML para consultar el banco aunque WebGL esté desactivado. Las respuestas y fuentes de revisión se pueden desplegar con HTML nativo. |
| Preact + TypeScript | Una isla jugable en la ruta de campaña. Presenta diálogos, decisiones, pistas y consecuencias                                            | La demo abre la misma isla con un recorrido corto. La revisión docente lee el contenido directamente y deja intacta la partida.              |
| Dominio             | Banco tipado, fuentes, selección de expediente y transiciones puras                                                                      | Una decisión y una explicación por alternativa tienen el mismo ID y significado en las tres vías de acceso.                                  |
| Three.js            | Una sala modular en primera persona, cámara de recorrido corto con límites, selección de objetos y un sonido posicional tras interacción | Carga diferida al inspeccionar. Emite el ID de pista. La ficha textual accesible entrega la misma evidencia.                                 |
| Vercel              | Build estático de Astro, previews de ramas y producción desde `main`                                                                     | La partida funciona en el navegador. Documentar almacenamiento, alojamiento y medición según la configuración publicada.                     |

La tensión proviene del conflicto entre testimonios y pruebas. Una inspección dura unos 30–60 segundos y cambia qué dictamen puede justificarse. Los ramales vuelven al mismo expediente tras una consecuencia específica. Se usan cuatro expedientes y una sala para proteger el tiempo del banco y de las pruebas.

## 2. Distribución del trabajo con IA

| Tarea                                                | Modelo y esfuerzo                            | Qué verifica el estudiante                                                                                |
| ---------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Contratos de estado y análisis curricular o jurídico | GPT-6.2 Astra · alto                         | Transiciones, textos oficiales, aplicabilidad de cada fuente y respuesta.                                 |
| Setup, Astro, Preact, CI y despliegue                | GPT-6.2 Sol · medio                          | Instalación reproducible, enlaces, build y URL publicada.                                                 |
| Integración Three.js, presupuesto y licencias        | GPT-6.2 Sol · alto                           | Cámara, colisiones simples, rendimiento, licencia individual y atribución.                                |
| Inspección visual a partir de capturas               | GPT-6.1 Terra · medio                        | Legibilidad de la pista y del diálogo en el equipo de exposición.                                         |
| Variantes breves de diálogo y microtextos            | GPT-6 Luna · bajo                            | Coherencia narrativa. Citas, licencias y veredictos jurídicos se asignan al bloque de revisión con Astra. |
| Bloqueo complejo reproducible                        | GPT-6.2 Astra · alto, extra alto si persiste | Reproducir el fallo, corregirlo y repetir la ruta afectada.                                               |

El estudiante realiza integración y revisión en secuencia. La asistencia de modelos se contabiliza dentro de las 24 horas y utiliza exclusivamente cuotas ya disponibles a coste adicional cero. El juego funciona en producción sin API de IA. Si se agota una cuota, el estudiante continúa localmente.

## 3. Desarrollo, CI y despliegue

- Node.js y pnpm locales, TypeScript estricto y Biome. Registrar versiones compatibles en el proyecto y conservar el lockfile. Entorno sin Docker.
- Ramas cortas, `main` estable y previews en Vercel. Usar Conventional Commits en español según la [guía local](conventional-commits_guide.md). El proyecto individual puede revisar una preview directamente en su rama. Los PR son opcionales.
- GitHub Actions ejecuta instalación con lockfile congelado, Biome, `tsc --noEmit`, validaciones de banco y peso, y `astro build`. Publicar después de probar la preview. Comparar la URL de producción con esa versión.
- Usar Vercel Hobby personal para esta publicación académica sin monetización, con subdominio incluido. Mantener Analytics y Speed Insights desactivados en la versión base. Medir localmente en el navegador. Verificar acceso anónimo a la URL de producción. [Plan Hobby](https://vercel.com/docs/plans/hobby) · [Condiciones de uso](https://vercel.com/docs/limits/fair-use-guidelines)
- Presupuesto total de compras y servicios de $0 MXN. Para GitHub Actions usar un runner Linux estándar dentro de la cuota gratuita y mantener bloqueado el gasto adicional. Si la cuota disponible se agota, correr los mismos comandos localmente y registrar la evidencia. [Facturación de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

## 4. Recursos, presupuesto y atribución

- Priorizar geometría de Three.js, objetos reutilizables y texto legible. Objetivo de 50 000 triángulos activos o menos, techo de 100 000 en la vista más cargada. Medir `renderer.info.render.triangles`.
- Tope por archivo de juego en `public/`: 5 000 000 bytes. Comprobar en CI los modelos, texturas, audio y decodificadores. Optimizar modelos importados con glTF Transform y Draco, texturas con WebP o KTX2. Incluir y probar en la preview los decodificadores requeridos por los formatos utilizados.
- Para fonoteca y materiales, consultar Freesound, Poly Haven o ambientCG. Para objetos específicos, Sketchfab. Para imágenes, Wikimedia Commons. Verificar la ficha y licencia de cada descarga. Preferir recursos propios, CC0 o CC BY con atribución. Fuentes tipográficas, bibliotecas y decodificadores conservan sus respectivas licencias.
- Registrar desde la incorporación en `CREDITS.md` el recurso, archivo, autor, procedencia, licencia con enlace y cambios. La pantalla de créditos muestra el mismo registro y distingue autoría de código, obra narrativa y recursos de terceros.
- La versión de 24 horas usa recursos propios siempre que sea posible. Para terceros se exige descarga gratuita y permiso de publicación web. CC0 y CC BY permiten distribuir el recurso en este proyecto. CC BY exige crédito, enlace de licencia e indicación de cambios. Para obra propia se propone MIT para código y CC BY-NC 4.0 para contenido creativo, sujeta a la decisión de los titulares. Esta propuesta no relicencia dependencias ni material docente. [CC0](https://creativecommons.org/publicdomain/zero/1.0/) · [CC BY](https://creativecommons.org/licenses/by/4.0/) · [CC BY-NC](https://creativecommons.org/licenses/by-nc/4.0/) · [MIT](https://opensource.org/license/mit)

## 5. Continuidad entre agentes

Leer [AGENTS.md](../AGENTS.md) al empezar y actualizar su última sección al terminar cada sesión con cambios, pruebas, pendientes y siguiente acción. Claude y Gemini reciben punteros cortos al maestro. Usar Git para registrar cambios lógicos. Al cambiar de herramienta, seguir las condiciones vigentes del proveedor utilizado.
