import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));
const maximumBytes = 5_000_000;

if (existsSync(publicDirectory)) {
  for (const entry of readdirSync(publicDirectory, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile()) continue;

    const path = join(entry.parentPath, entry.name);
    const { size } = statSync(path);
    if (size > maximumBytes) {
      console.error(`${path} ocupa ${size} bytes. Límite: ${maximumBytes}.`);
      process.exitCode = 1;
    }
  }
}

if (!process.exitCode) console.log("Presupuesto de archivos verificado.");
