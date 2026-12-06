# Guía de Conventional Commits

Escribe el título, el cuerpo y las notas del commit en español. Conserva las palabras clave del formato, los comandos, los identificadores y las rutas con su escritura original.

```text
<tipo>(<alcance>): <Descripción breve en imperativo>

- <Detalle del cambio en 'ruta/relativa/Archivo.ext'>.
```

- Usa un alcance breve y estable en español cuando ayude a identificar el módulo. El alcance es opcional.
- Empieza el resumen con mayúscula y un verbo en imperativo. Procura que el título completo no pase de 72 caracteres y omite el punto final.
- Si necesitas un cuerpo, sepáralo del título con una línea en blanco. Escribe un detalle por punto. Cuando el detalle se refiera a un archivo, usa su ruta real completa desde la raíz entre comillas simples.
- Conserva `BREAKING CHANGE:` para cambios incompatibles y `Refs #<número>` para enlaces a incidencias reales. Escribe en español la descripción que los acompaña.
- Agrupa un propósito lógico por commit.

| Tipo       | Uso                                                    |
| ---------- | ------------------------------------------------------ |
| `tada`     | Inicio del proyecto.                                   |
| `feat`     | Funcionalidad nueva.                                   |
| `fix`      | Corrección de un fallo.                                |
| `release`  | Publicación de una versión.                            |
| `docs`     | Documentación.                                         |
| `refactor` | Reorganización interna que conserva el comportamiento. |
| `perf`     | Mejora de rendimiento.                                 |
| `style`    | Formato del código.                                    |
| `test`     | Pruebas.                                               |
| `build`    | Compilación y dependencias.                            |
| `ci`       | Integración continua.                                  |
| `chore`    | Mantenimiento general.                                 |
| `revert`   | Reversión de cambios.                                  |

## Ejemplo en PowerShell

```powershell
$mensajeCommit = @'
tada(inicio): Inicializa Expediente de guardia

- Configura la integración de Preact en 'astro.config.mjs'.
- Agrega el menú inicial en 'src/pages/index.astro'.
'@

$mensajeCommit | git commit -F -
```
