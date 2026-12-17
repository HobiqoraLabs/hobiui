import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const workDir = mkdtempSync(join(tmpdir(), "hobiui-smoke-"));

function run(cmd, args, cwd = rootDir) {
  return execFileSync(cmd, args, { cwd, stdio: "pipe", encoding: "utf8" });
}

function findDtsCssImports(dir, hits = []) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      findDtsCssImports(fullPath, hits);
    } else if (fullPath.endsWith(".d.ts")) {
      const content = readFileSync(fullPath, "utf8");
      if (/^import\s+["'][^"']+\.css["'];/m.test(content)) {
        hits.push(fullPath);
      }
    }
  }
  return hits;
}

try {
  const packDir = join(workDir, "tarballs");
  const consumerDir = join(workDir, "consumer");
  mkdirSync(packDir, { recursive: true });
  mkdirSync(join(consumerDir, "node_modules/@hobiui"), { recursive: true });
  mkdirSync(join(consumerDir, "node_modules/@types"), { recursive: true });

  const packages = [
    { name: "tokens", dir: join(rootDir, "packages/tokens") },
    { name: "icons", dir: join(rootDir, "packages/icons") },
    { name: "react", dir: join(rootDir, "packages/react") },
  ];

  for (const pkg of packages) {
    const tgzName = run("npm", ["pack", "--pack-destination", packDir], pkg.dir)
      .trim()
      .split(/\r?\n/)
      .pop();
    const extractDir = join(consumerDir, "node_modules/@hobiui", pkg.name);
    mkdirSync(extractDir, { recursive: true });
    run("tar", ["-xzf", join(packDir, tgzName), "-C", extractDir, "--strip-components=1"]);
  }

  // Verify "use client" banner and clean .d.ts declarations in packed tarballs
  for (const pkgName of ["icons", "react"]) {
    const entryJs = readFileSync(join(consumerDir, "node_modules/@hobiui", pkgName, "dist/index.js"), "utf8");
    if (!entryJs.startsWith('"use client";')) {
      throw new Error(`Packed @hobiui/${pkgName} dist/index.js is missing leading "use client"; directive.`);
    }
  }

  const dtsCssHits = findDtsCssImports(join(consumerDir, "node_modules/@hobiui/react/dist/types"));
  if (dtsCssHits.length > 0) {
    throw new Error(`Packed @hobiui/react .d.ts files still contain CSS imports: ${dtsCssHits.join(", ")}`);
  }

  // Link React & TypeScript types from workspace node_modules for strict consumer check
  symlinkSync(join(rootDir, "node_modules/react"), join(consumerDir, "node_modules/react"));
  symlinkSync(join(rootDir, "node_modules/@types/react"), join(consumerDir, "node_modules/@types/react"));

  writeFileSync(
    join(consumerDir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          lib: ["ES2022", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
        },
        include: ["consumer.tsx"],
      },
      null,
      2,
    ),
  );

  writeFileSync(
    join(consumerDir, "consumer.tsx"),
    `import { createRef } from "react";
import { Button, HobiProvider, SplitButton, formatINR } from "@hobiui/react";
import { AshokaChakraIcon, SearchIcon } from "@hobiui/icons";

export function SmokeTestApp() {
  const buttonRef = createRef<HTMLButtonElement>();
  const iconRef = createRef<SVGSVGElement>();
  return (
    <HobiProvider locale="hi-IN" theme="dark" radius="precision" density="comfortable" syncDocument>
      <Button ref={buttonRef} variant="signal">
        <SearchIcon ref={iconRef} size={18} active />
        {formatINR(125000)}
      </Button>
      <SplitButton
        label="Export"
        onClick={() => {}}
        items={[{ id: "csv", label: "CSV", onSelect: () => {} }]}
      />
      <AshokaChakraIcon variant="filled" title="Ashoka Chakra" />
    </HobiProvider>
  );
}
`,
  );

  run(join(rootDir, "node_modules/.bin/tsc"), ["-p", "tsconfig.json"], consumerDir);
  console.log("Packed tarball consumer smoke test passed (strict tsc without skipLibCheck).");
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
