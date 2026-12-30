// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { copyFile, readFile, writeFile } from "node:fs/promises";

export default defineConfig({
  vite: {
    plugins: [{
      name: "private-demo-worker",
      apply: "build",
      enforce: "post",
      buildApp: {
        order: "post",
        async handler() {
          const path = ".output/server/wrangler.json";
          const config = JSON.parse(await readFile(path, "utf8"));
          if (config.main !== "index.mjs" || config.assets?.binding !== "ASSETS") {
            throw new Error("Saída Cloudflare inesperada. Build privado interrompido.");
          }
          await copyFile("src/private-worker.mjs", ".output/server/private-worker.mjs");
          config.name = "vitrine-demo-template";
          config.main = "private-worker.mjs";
          config.assets.run_worker_first = true;
          config.preview_urls = false;
          config.workers_dev = true;
          config.observability = { enabled: false };
          await writeFile(path, JSON.stringify(config, null, 2) + "\n");
        },
      },
    }],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
