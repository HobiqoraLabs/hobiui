import { describe, expect, it } from "vitest";
import registryManifest from "../../../registry/registry.json";

const componentModules = import.meta.glob([
  "../components/**/*.{ts,tsx,css}",
  "../utils/**/*.ts",
]);

const rawSources = import.meta.glob(
  ["../components/**/*.{ts,tsx,css}", "../utils/**/*.ts"],
  { eager: true, query: "?raw", import: "default" },
) as Record<string, string>;

const RELATIVE_IMPORT_RE = /(?:from|import)\s+["'](\.[^"']+)["']/g;

function normalizePosix(pathValue: string): string {
  const parts = pathValue.split("/");
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return stack.join("/");
}

describe("packages/registry manifest", () => {
  it("lists unique component entries whose file paths all exist and are transitively self-contained", () => {
    expect(registryManifest.components.length).toBeGreaterThanOrEqual(25);

    const names = new Set<string>();
    for (const entry of registryManifest.components) {
      expect(names.has(entry.name)).toBe(false);
      names.add(entry.name);
      expect(entry.files.length).toBeGreaterThan(0);

      const entryFiles = new Set(entry.files);

      for (const relativePath of entry.files) {
        const globKey = relativePath.replace(/^packages\/react\/src\//, "../");
        expect(globKey in componentModules, `Missing file: ${relativePath}`).toBe(true);

        if (relativePath.endsWith(".css")) continue;
        const source = rawSources[globKey];
        expect(typeof source, `Unable to read source for ${relativePath}`).toBe("string");

        const dir = relativePath.slice(0, relativePath.lastIndexOf("/"));
        let match: RegExpExecArray | null;
        RELATIVE_IMPORT_RE.lastIndex = 0;
        while ((match = RELATIVE_IMPORT_RE.exec(source)) !== null) {
          const spec = match[1];
          const base = normalizePosix(`${dir}/${spec}`);
          const candidates = spec.endsWith(".css") ? [base] : [`${base}.tsx`, `${base}.ts`];
          const resolved = candidates.find((candidate) =>
            candidate.replace(/^packages\/react\/src\//, "../") in componentModules,
          );
          expect(resolved, `Unresolved import ${spec} in ${relativePath}`).toBeTruthy();
          expect(
            entryFiles.has(resolved!),
            `[${entry.name}] missing transitive file ${resolved} imported by ${relativePath}`,
          ).toBe(true);
        }
      }
    }
  });
});
