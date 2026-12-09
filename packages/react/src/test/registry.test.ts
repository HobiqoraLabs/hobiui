import { describe, expect, it } from "vitest";
import registryManifest from "../../../registry/registry.json";

const componentModules = import.meta.glob([
  "../components/**/*.{ts,tsx,css}",
  "../utils/**/*.ts",
]);

describe("packages/registry manifest", () => {
  it("lists unique component entries whose file paths all exist in packages/react", () => {
    expect(registryManifest.components.length).toBeGreaterThanOrEqual(25);

    const names = new Set<string>();
    for (const entry of registryManifest.components) {
      expect(names.has(entry.name)).toBe(false);
      names.add(entry.name);
      expect(entry.files.length).toBeGreaterThan(0);

      for (const relativePath of entry.files) {
        const globKey = relativePath.replace(/^packages\/react\/src\//, "../");
        expect(globKey in componentModules, `Missing file: ${relativePath}`).toBe(true);
      }
    }
  });
});
