# Guía de Estilo e Interacción · Expediente de guardia

Referencia editable en Markdown que acompaña a la versión PDF local (`docs/Guía de Estilo e Interacción — Expediente de guardia.pdf`) y documenta las decisiones de dirección de arte, UX/UI híbrida 3D + 2D y diseño sonoro implementadas en la iteración visual de Fase 6.

## 1. Paleta y atmósfera (cálida, comercial y sin terror)

| Capa visual              | Aplicación                                                                  | Tokens                |
| ------------------------ | --------------------------------------------------------------------------- | --------------------- |
| Iluminación 3D cálida    | Lámpara de escritorio estilo arquitecto y acento de evidencia               | `#F59E0B` · `#FEF3C7` |
| Sombras y profundidad    | Fondo crepuscular, zoclos y sombras ambientales (sin negro puro)            | `#1E293B` · `#162233` |
| Recorte y acento digital | Brillo de monitor POS, rim-light trasera y contorno de Inés                 | `#06B6D4` · `#22D3EE` |
| Acento humano / alerta   | Contorno de Mar, taza cerámica y consecuencias adversas                     | `#F97316`             |
| Contenedores UI 2D       | Tarjetas rectangulares de alto contraste (92 % opacidad, radio `2px`–`4px`) | `#0F172A` · `#F8FAFC` |

## 2. Arquitectura UX/UI híbrida (Ref. A, Ref. B y Ref. C)

- **Exploración limpia (Ref. A):** durante la inspección 3D desaparece la cabecera y el panel de diálogo. Una retícula central mínima de `5px` se expande a un marco luminoso de `22px` al enfocar objetos interactivos (`Terminal` o `Expediente`), con un dock discreto y accesible por teclado en el borde inferior.
- **Tooltips contextuales bicolores (Ref. B):** al cruzar el raycast (puntero o retícula central) sobre un objeto interactivo, emerge una tarjeta rectangular bicolor (`0.95 → 1.0`, `120ms`) con cabecera oscura (`#0F172A`) para el sustantivo y cuerpo claro (`#F8FAFC`) con indicador monoespaciado de tecla/clic y verbo (`Terminal · [Espacio] Revisar`, `Expediente · [Clic] Abrir`).
- **Confirmación de evidencia:** al examinar la terminal, el perímetro emite un destello ámbar (`#F59E0B`), aparece un aviso breve en la esquina superior derecha y se habilita `Registrar pista →`.
- **Diálogo y dictamen asimétricos (Ref. C):** fuera de la exploración, el canvas 3D aplica `filter: blur(4px) brightness(0.7)` con viñeta azul pizarra. El retrato ilustrado (`public/art/*.webp`) ocupa la columna izquierda (`~35 %`) con borde luminoso codificado por personaje, y el panel de texto + decisiones ocupa la derecha (`~60 %`).
- **Inversión cromática en selección:** botones rectangulares con borde sólido de `2px` en reposo; en `:hover` y `:focus-visible` aplican relleno sólido `#06B6D4` o `#F59E0B`, invierten el texto a `#0F172A` y se desplazan `4px` a la derecha en `120ms`.

## 3. Hibridación de assets ($0 MXN) y diseño sonoro

- **Arte 2D propio:** ilustraciones pictóricas optimizadas a WebP en `public/art/` (`guardia.webp`, `mar.webp`, `ines.webp`, `llamada.webp`) e icono `public/favicon.svg`.
- **Texturas PBR y modelos 3D CC0 (Poly Haven):** `wood_table_001`, `wooden_floor_01`, `beige_wall_001` (convertidos a WebP en `public/textures/`), más `GreenChair_01` y `clipboard` (`glTF 1K` con texturas recomprimidas a 512 px en `public/models/`).
- **Audio intencional (`src/game/sound.ts`):** muestras CC0 de Kenney (`ui-hover.wav`, `ui-click.wav`, `terminal-switch.wav`, `dossier-flip.ogg`, `dossier-open.ogg` en `public/audio/`) combinadas con síntesis Web Audio API, variación sutil de tono/ganancia y control global de silencio tras el primer gesto del jugador.
- **Trazabilidad y aislamiento:** todo recurso figura en `CREDITS.md` y `/creditos/`. Las rutas estáticas `/preguntas/` conservan lectura completa sin JavaScript y `0` descargas de Three.js, modelos o audio.
