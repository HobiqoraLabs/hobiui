import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const typesRoot = fileURLToPath(new URL("../dist/types", import.meta.url));
const cssImportPattern = /^import\s+["'][^"']+\.css["'];\r?\n?/gm;

function stripCssImports(dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      stripCssImports(fullPath);
    } else if (fullPath.endsWith(".d.ts")) {
      const original = readFileSync(fullPath, "utf8");
      const updated = original.replace(cssImportPattern, "");
      if (updated !== original) {
        writeFileSync(fullPath, updated);
      }
    }
  }
}

stripCssImports(typesRoot);
