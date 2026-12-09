import { defineConfig, type Plugin } from "vite";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";

const fromRoot = (relativePath: string) =>
  decodeURIComponent(new URL(relativePath, import.meta.url).pathname);

/** In dev mode, `@hobiui/react` resolves to source modules which import component CSS directly. */
function hobiuiDevStyles(): Plugin {
  const virtualId = "\0hobiui-dev-style.css";
  return {
    name: "hobiui-dev-styles",
    enforce: "pre",
    apply: "serve",
    resolveId(id) {
      if (id === "@hobiui/react/style.css") {
        return virtualId;
      }
      return null;
    },
    load(id) {
      if (id === virtualId) {
        return "/* Dev mode: component styles are loaded directly from @hobiui/react source modules. */\n";
      }
      return null;
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [hobiuiDevStyles(), mdx(), react()],
  resolve:
    command === "serve"
      ? {
          alias: [
            { find: /^@hobiui\/icons$/, replacement: fromRoot("./packages/icons/src/index.ts") },
            { find: /^@hobiui\/react$/, replacement: fromRoot("./packages/react/src/index.ts") },
            { find: /^@hobiui\/tokens$/, replacement: fromRoot("./packages/tokens/src/index.css") },
            { find: /^@hobiui\/tokens\/(.+)$/, replacement: fromRoot("./packages/tokens/src/$1") },
          ],
        }
      : undefined,
  build: {
    outDir: "../../dist",
    emptyOutDir: true,
  },
}));
