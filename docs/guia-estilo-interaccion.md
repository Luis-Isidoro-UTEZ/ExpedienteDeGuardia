# Guía de Estilo e Interacción · Atención al dilema

Referencia editable en Markdown que acompaña a la versión PDF local (`docs/Guía de Estilo e Interacción — Expediente de guardia.pdf`) y documenta las decisiones de dirección de arte, UX/UI híbrida 3D + 2D y diseño sonoro implementadas desde la Fase 6 y reorganizadas como novela visual en la Fase 7.

## 1. Paleta y atmósfera (cálida, comercial y sin terror)

| Capa visual              | Aplicación                                                                  | Tokens                |
| ------------------------ | --------------------------------------------------------------------------- | --------------------- |
| Iluminación 3D cálida    | Lámpara de escritorio estilo arquitecto y acento de evidencia               | `#F59E0B` · `#FEF3C7` |
| Sombras y profundidad    | Fondo crepuscular, zoclos y sombras ambientales (sin negro puro)            | `#1E293B` · `#162233` |
| Recorte y acento digital | Brillo de monitor POS, rim-light trasera y contorno de Inés                 | `#06B6D4` · `#22D3EE` |
| Acento humano / alerta   | Contorno de Mar, taza cerámica y consecuencias adversas                     | `#F97316`             |
| Contenedores UI 2D       | Tarjetas rectangulares de alto contraste (92 % opacidad, radio `2px`–`4px`) | `#0F172A` · `#F8FAFC` |

## 2. Arquitectura de novela visual con investigación 3D

- **Flujo por expediente:** tarjeta de capítulo (`Expediente i de n ◆ Unidad`, título, hora y lugar) → llegada en la sala 3D (suena el intercom o tocan la ventanilla; el jugador gira y atiende el canal correcto, y el aviso se repite hasta que conteste) → escena 2D con fondo y sprite → segmento de investigación en la sala 3D → menú de decisión → réplica y reacción del personaje → hoja de explicación con sello → dictamen del expediente. Al terminar la campaña se muestra uno de tres finales según el balance de decisiones; la demo tiene su propio cierre.
- **Escenarios:** fachada del Mini Súper La Jacaranda (portada, prólogo y cierre), sala de soporte, ventanilla, puerta del cuarto de TI, intercomunicador, Caja 02 y cuarto de personal. Los fondos cambian con fundido cruzado de 700 ms y movimiento lento de cámara; se desactivan con movimiento reducido.
- **Caja de texto ADV:** placa con el nombre en el color del personaje (Mar `#FB923C`, Inés `#22D3EE`, Tú `#FCD34D`, narración sin placa), escritura progresiva que no mueve las líneas, indicador `▼` y menú rápido en la base: Historial, Saltar, Auto, Guardar, Cargar, G. rápido, C. rápido, Ajustes, Ocultar y Menú.
- **Decisiones:** dos alternativas escritas como réplica en voz alta, con teclas `1` y `2`, la pista registrada como etiqueta y un retardo de 350 ms que evita confirmar por accidente.
- **Controles:** clic, `Enter` o `Espacio` avanzan; `Esc` abre el menú; `H` o clic derecho ocultan la interfaz; rueda arriba, `L` o `RePág` abren el historial; `Ctrl` sostenido salta lo leído (o todo, según Ajustes); `A` activa el avance automático; `F5`/`F9` guardan y cargan la partida rápida.
- **Guardado:** seis ranuras manuales con miniatura del fondo, capítulo, fecha y extracto; ranura rápida y automática (al abrir cada expediente y antes de cada decisión). Las líneas leídas y los finales descubiertos se comparten entre partidas. Todo se queda en el navegador.
- **Objetos que no responden:** durante la llegada la terminal no se abre («Primero atiende a Mar») y durante la investigación los canales tampoco («Antes revisa la terminal»); la cámara no se mueve y la etiqueta flotante lo explica.
- **Terminal como aplicación real:** cada expediente abre una ventana con barra de título y barra de tareas: chat del equipo tipo Slack (avatares, horas, separadores por turno, reacciones y mensaje clave resaltado en ámbar), punto de venta, visor de dos bitácoras y panel de indicadores. El contenido está en `terminal.app` de `src/content/campaign.ts` y el modo texto lo muestra con el mismo diseño.
- **Reacciones de personajes:** salto al aliviarse, sacudida al preocuparse, gesto breve con cada línea propia, inclinación de escucha cuando habla el protagonista y burbuja ♪ o !? al cambiar de expresión.
- **Capa de juego:** medidor de confianza, racha y puntos en el HUD; fichas de resultado con destello verde o sacudida roja; conteo de puntos y sello de rango (S a C) en el dictamen; estadísticas al final. Todo se deriva de las respuestas.
- **Marco 16:9:** la escena se escala con bandas negras y la interfaz se mide en `em` a partir de `min(2.6vh, 1.4625vw)`, para que la composición sea igual en cualquier ventana.

## 3. Hibridación de assets ($0 MXN), música y diseño sonoro

- **Arte 2D:** sala de guardia (`guardia.webp`), fondos 16:9 propios (`bg-ventanilla.webp`, `bg-puerta.webp`, `bg-intercom.webp`) y fondos de la tienda generados con Google Flow a partir de ellos (`bg-exterior.webp`, `bg-caja.webp`, `bg-personal.webp`), sprites multi-pose transparentes (`mar-{neutral,worried,relieved}.webp`, `ines-{neutral,focused}.webp`), retratos e icono `public/favicon.svg`.
- **Texturas PBR y modelos 3D CC0 (Poly Haven):** `wood_table_001`, `wooden_floor_01`, `beige_wall_001` (WebP en `public/textures/`), más `GreenChair_01`, `clipboard` y `Shelf_01` (`glTF 1K` con texturas recomprimidas a 512 px en `public/models/`).
- **Audio y música adaptativa (`src/game/sound.ts`, `src/game/music.ts`):** muestras CC0 de Kenney (`public/audio/`) combinadas con toques de ventanilla, timbre de intercomunicador, pulso suave de diálogo y una banda sonora generativa de piano eléctrico lo-fi en Web Audio API con un arreglo por escena: prólogo y final abiertos (`intro`), llegada con pulso de tensión y reloj (`arrival`), investigación en menor con tic (`inspect`), diálogo atenuado y dictamen mayor ascendente (`verdict`). Efectos sintetizados para cambio de escena, apertura de expediente, acierto, riesgo, racha, pista, sello del dictamen, emoción y final. Todo se controla desde Ajustes.
- **Trazabilidad y aislamiento:** todo recurso figura en `CREDITS.md` y `/creditos/`. Las rutas estáticas `/preguntas/` conservan lectura completa sin JavaScript y `0` descargas de Three.js, modelos o audio.
