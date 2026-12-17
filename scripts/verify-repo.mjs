import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const errors = [];

// 1. Verify EN/HI MDX and sitemap coverage for all navigation pages
const navSource = readFileSync(join(rootDir, "apps/docs/src/config/navigation.ts"), "utf8");
const sectionIds = new Set(["getting-started", "foundations", "ecosystem-shell", "components"]);
const navIds = [...navSource.matchAll(/id:\s*"([^"]+)"/g)]
  .map((match) => match[1])
  .filter((id) => !sectionIds.has(id));

const collectMdxIds = (dir) => {
  const ids = new Set();
  for (const entry of readdirSync(dir, { recursive: true })) {
    const str = String(entry);
    if (!str.endsWith(".mdx") || str.startsWith("hi/") || str.startsWith("hi\\")) continue;
    ids.add(str.split(/[/\\]/).pop().replace(/\.mdx$/, ""));
  }
  return ids;
};

const collectHiMdxIds = (dir) => {
  const ids = new Set();
  for (const entry of readdirSync(dir, { recursive: true })) {
    const str = String(entry);
    if (!str.endsWith(".mdx")) continue;
    ids.add(str.split(/[/\\]/).pop().replace(/\.mdx$/, ""));
  }
  return ids;
};

const enIds = collectMdxIds(join(rootDir, "apps/docs/src/content"));
const hiIds = collectHiMdxIds(join(rootDir, "apps/docs/src/content/hi"));
const sitemap = readFileSync(join(rootDir, "apps/docs/public/sitemap.xml"), "utf8");

for (const id of navIds) {
  if (!enIds.has(id)) errors.push(`Missing English MDX page for "${id}"`);
  if (!hiIds.has(id)) errors.push(`Missing Hindi MDX page for "${id}"`);
  if (!sitemap.includes(`page=${id}&amp;lang=en`)) errors.push(`Missing EN sitemap entry for "${id}"`);
  if (!sitemap.includes(`page=${id}&amp;lang=hi`)) errors.push(`Missing HI sitemap entry for "${id}"`);
}

// 2. Verify component CSS files do not hardcode raw hex values
const componentsDir = join(rootDir, "packages/react/src/components");
const hexColorPattern = /#[0-9a-fA-F]{3,8}\b/;

function scanComponentCss(dir) {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      scanComponentCss(fullPath);
    } else if (fullPath.endsWith(".css")) {
      const lines = readFileSync(fullPath, "utf8").split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (hexColorPattern.test(line)) {
          errors.push(`Raw hex color in component CSS (${fullPath}:${idx + 1}): ${line.trim()}`);
        }
      });
    }
  }
}

scanComponentCss(componentsDir);

// 3. Verify package peerDependencies align with @hobiui/tokens version
const tokensPkg = JSON.parse(readFileSync(join(rootDir, "packages/tokens/package.json"), "utf8"));
const reactPkg = JSON.parse(readFileSync(join(rootDir, "packages/react/package.json"), "utf8"));
const expectedPeer = `^${tokensPkg.version}`;
if (reactPkg.peerDependencies?.["@hobiui/tokens"] !== expectedPeer) {
  errors.push(
    `@hobiui/react peerDependencies["@hobiui/tokens"] is "${reactPkg.peerDependencies?.["@hobiui/tokens"]}", expected "${expectedPeer}"`,
  );
}

if (errors.length > 0) {
  console.error("Repository verification failed:\n" + errors.map((e) => `- ${e}`).join("\n"));
  process.exit(1);
}

console.log(`Repository checks passed (${navIds.length} EN/HI docs pages, CSS tokens, peerDependencies).`);
