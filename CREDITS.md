# Créditos de Expediente de guardia

La escena 3D utiliza **geometría procedimental** de Three.js, texturas generadas dinámicamente en cliente (`CanvasTexture`), tipografía del sistema y un **tono breve sintetizado mediante Web Audio API**, sin archivos binarios de terceros en `public/`.

> **Nota sobre recursos externos evaluados (2026-12-06):** Se consultaron las fichas oficiales CC0 de Kenney ([Interface Sounds](https://kenney.nl/assets/interface-sounds) y [Furniture Kit](https://kenney.nl/assets/furniture-kit)), pero su endpoint de descarga (`/download-link/`) respondió `HTTP 403`. Conforme al criterio de no eludir bloqueos de descarga y privilegiar geometría y sonido propios a `$0 MXN`, la Fase 4 se construyó al 100 % con recursos procedimentales y Web Audio API.

## Recursos de terceros en `public/`

No hay archivos binarios de terceros incorporados en `public/`. El icono del sitio ([`public/favicon.svg`](public/favicon.svg)) es obra original del proyecto.

## Arte original de campaña

Ilustración 2D de la sala de guardia, retratos de Mar e Inés y ficha de llamada en [`public/art/`](public/art/). Creados para el proyecto con formas y color digital en Fase 6. Coste de adquisición: $0 MXN. El diseño de portada reutiliza los elementos visuales de la sala (terminal, bitácora, ventanilla y lámpara). Los recursos no incorporan material de terceros.

## Dependencias de desarrollo y ejecución

| Dependencia directa                                                                             | Versión instalada | Licencia declarada |
| ----------------------------------------------------------------------------------------------- | ----------------- | ------------------ |
| [Astro](https://github.com/withastro/astro)                                                     | 6.4.8             | MIT                |
| [Astro Preact](https://github.com/withastro/astro/tree/main/packages/integrations/preact)       | 5.1.5             | MIT                |
| [Preact](https://github.com/preactjs/preact)                                                    | 10.29.8           | MIT                |
| [Three.js](https://github.com/mrdoob/three.js)                                                  | 0.183.2           | MIT                |
| [Astro Check](https://github.com/withastro/astro)                                               | 0.9.12            | MIT                |
| [Biome](https://github.com/biomejs/biome)                                                       | 2.6.10            | MIT o Apache-2.0   |
| [Tipos de Three.js](https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/three) | 0.183.1           | MIT                |
| [TypeScript](https://github.com/microsoft/TypeScript)                                           | 5.9.3             | Apache-2.0         |

Se conservan los avisos incluidos en los paquetes y los comentarios de licencia en el código distribuido. El lockfile registra las dependencias transitivas. Las licencias finales de la obra original se formalizarán antes de su entrega definitiva.
