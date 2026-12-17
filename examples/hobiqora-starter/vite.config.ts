import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const fromRoot = (relativePath: string) => fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));
const inMonorepo = existsSync(fromRoot("packages/react/src/index.ts"));

export default defineConfig({
  plugins: [react()],
  resolve: inMonorepo
    ? {
        alias: {
          "@hobiui/icons": fromRoot("packages/icons/src/index.ts"),
          "@hobiui/react/style.css": fromRoot("packages/react/dist/style.css"),
          "@hobiui/react": fromRoot("packages/react/src/index.ts"),
          "@hobiui/tokens/index.css": fromRoot("packages/tokens/src/index.css"),
        },
      }
    : undefined,
});
