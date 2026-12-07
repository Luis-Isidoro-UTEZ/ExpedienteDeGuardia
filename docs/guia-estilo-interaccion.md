# Guía de Estilo e Interacción · Atención al dilema

Referencia editable en Markdown que acompaña a la versión PDF local (`docs/Guía de Estilo e Interacción — Expediente de guardia.pdf`) y documenta las decisiones de dirección de arte, UX/UI híbrida 3D + 2D y diseño sonoro implementadas en la iteración visual de Fase 6.

## 1. Paleta y atmósfera (cálida, comercial y sin terror)

| Capa visual              | Aplicación                                                                  | Tokens                |
| ------------------------ | --------------------------------------------------------------------------- | --------------------- |
| Iluminación 3D cálida    | Lámpara de escritorio estilo arquitecto y acento de evidencia               | `#F59E0B` · `#FEF3C7` |
| Sombras y profundidad    | Fondo crepuscular, zoclos y sombras ambientales (sin negro puro)            | `#1E293B` · `#162233` |
| Recorte y acento digital | Brillo de monitor POS, rim-light trasera y contorno de Inés                 | `#06B6D4` · `#22D3EE` |
| Acento humano / alerta   | Contorno de Mar, taza cerámica y consecuencias adversas                     | `#F97316`             |
| Contenedores UI 2D       | Tarjetas rectangulares de alto contraste (92 % opacidad, radio `2px`–`4px`) | `#0F172A` · `#F8FAFC` |

## 2. Arquitectura UX/UI híbrida 3D Point-and-Click ↔ Novela Visual 2D

- **Sala 3D cerrada 360° y cámara libre con ratón:** cuatro muros de yeso cálido, techo con luminaria, estante CC0 `Shelf_01` con carpetas, rack de respaldo TI y cartel de guardia en el muro derecho (cero espacios vacíos al girar). En escritorio el movimiento del ratón gira la cámara de forma suave sin mantener clic sostenido; en pantallas táctiles se conserva arrastre y con teclado flechas/`A`/`D`.
- **Transición diegética 3D ↔ 2D:** cada expediente abre en la sala 3D con un aviso sutil y un pulso cálido en la **Ventanilla** (izquierda, para Mar e Inés) o en el **Intercom** (derecha del escritorio, para llamadas externas). Al hacer clic, la cámara hace dolly suave y pasa al escenario 2D ilustrado correspondiente (`bg-ventanilla.webp`, `bg-puerta.webp` o `bg-intercom.webp`). Para revisar pruebas se regresa al escritorio 3D (`Terminal · [Espacio] Revisar` y `Expediente · [Clic] Consultar`) con retícula de `5px → 22px` (Ref. A), tooltip bicolor flotante (Ref. B) y destello ámbar al confirmar evidencia.
- **Escenario 2D de novela visual con sprites multi-pose:** los personajes ya no flotan sobre 3D borroso; hablan integrados en su fondo 2D con sprites recortados con canal alfa (`neutral`, `worried`, `relieved`), animación de respiración, texto máquina de escribir y barras horizontales de decisión flotantes con flecha `→` e inversión cromática (`+4px` en `120ms`, Ref. C). Cada respuesta dispara una reacción conversacional viva del personaje, cambia su expresión y muestra consecuencia, criterio ético/legal y fuentes oficiales desplegables.
- **HUD no invasivo y menú de pausa con `Esc`:** durante la escena 2D aparecen pestañas laterales discretas (`SALA`, `AJUSTES`, `PAUSA` a la izquierda; `LOG`, `AUTO`, `SALTAR` a la derecha). La tecla `Esc` abre el **Menú de turno** con reanudar, música de fondo ON/OFF, efectos ON/OFF, acceso al **Modal de Ajustes** (pantalla completa/ventana, velocidad continua de texto con vista previa viva, avance automático, volúmenes independientes de música y efectos), **Historial de conversación (Log)**, salto entre sala 3D y conversación, centrado de cámara, lectura accesible en texto y enlaces a `/preguntas/` y `/reglas/`.
- **Apertura en tres tiempos y distinción Narrador ↔ Diálogo:** antes del primer caso el jugador pasa por ajustes iniciales, guía paginada (`1 / 3`–`3 / 3`) e introducción en 2D con llamada de entrada y botón permanente `Saltar introducción`. Las líneas del narrador y contexto (`Tú`) usan caja sobria sin retrato; las réplicas de Mar o Inés añaden punta de globo superior, retrato circular y nombre subrayado, y la pantalla de decisión (`◆ DECISIÓN` en dos columnas) eleva el encuadre del sprite para mantener despejado el rostro al pasar el cursor sobre cada alternativa.

## 3. Hibridación de assets ($0 MXN), música y diseño sonoro

- **Arte 2D propio:** portada (`guardia.webp`), fondos 2D 16:9 (`bg-ventanilla.webp`, `bg-puerta.webp`, `bg-intercom.webp`), sprites multi-pose transparentes (`mar-{neutral,worried,relieved}.webp`, `ines-{neutral,focused}.webp`), retratos e icono `public/favicon.svg`.
- **Texturas PBR y modelos 3D CC0 (Poly Haven):** `wood_table_001`, `wooden_floor_01`, `beige_wall_001` (WebP en `public/textures/`), más `GreenChair_01`, `clipboard` y `Shelf_01` (`glTF 1K` con texturas recomprimidas a 512 px en `public/models/`).
- **Audio y música adaptativa (`src/game/sound.ts`, `src/game/music.ts`):** muestras CC0 de Kenney (`public/audio/`) combinadas con toques de ventanilla, timbre de intercomunicador, pulso suave de diálogo y una banda sonora generativa de piano eléctrico lo-fi en Web Audio API que atenúa su filtro al entrar en diálogo y se controla desde el menú `Esc`.
- **Trazabilidad y aislamiento:** todo recurso figura en `CREDITS.md` y `/creditos/`. Las rutas estáticas `/preguntas/` conservan lectura completa sin JavaScript y `0` descargas de Three.js, modelos o audio.
