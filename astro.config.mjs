import preact from "@astrojs/preact";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  integrations: [preact()],
  devToolbar: { enabled: false },
  vite: {
    define: {
      // Versión que aparece en los reportes de fallos: el commit que Vercel compila.
      __BUILD_ID__: JSON.stringify(
        (process.env.VERCEL_GIT_COMMIT_SHA ?? "local").slice(0, 7),
      ),
    },
  },
});
