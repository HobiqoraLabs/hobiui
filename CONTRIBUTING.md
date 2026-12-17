# Contributing to Hobi UI

Thank you for helping improve Hobi UI (`@hobiui/tokens`, `@hobiui/icons`, `@hobiui/react`).

## Prerequisites

- **Node.js**: `>=22.14` (CI uses Node 24)
- **npm**: workspaces-enabled npm (`npm install` at the repository root)

## Workspace Structure

```text
packages/tokens/     CSS primitives, semantic tokens, themes, Devanagari rules
packages/icons/      55 tree-shakeable 24x24 React SVG icons
packages/react/      Accessible React components, HobiProvider, India-first utilities, Vitest tests
packages/registry/   Copy-and-paste component manifest pointing to packages/react/src
apps/docs/           Bilingual (English & Hindi) documentation site
examples/            Starter consumer example (examples/hobiqora-starter)
```

`packages/react` is the single source of truth for components. Keep `packages/registry/registry.json` pointing to maintained source files in `packages/react/src` rather than duplicating component implementations.

## Local Development

```sh
npm install
npm run dev          # Start the bilingual documentation site
npm test             # Run Vitest unit & accessibility tests
npm run lint         # Typecheck + repository/registry/docs consistency checks
npm run build        # Build @hobiui/icons, @hobiui/react, typecheck, and build docs
```

## Guidelines

1. **Design tokens**: Consume semantic `--hobiui-color-*`, `--hobiui-radius-*`, and `--hobiui-line-height-*` CSS tokens instead of raw hex colors or fixed Latin-only line-heights.
2. **Devanagari & Hindi support**: Keep heading `letter-spacing` at `var(--hobiui-letter-spacing-heading)` (`0em` for `:lang(hi)`) and `overflow: visible` on interactive tabs/buttons so the *shirorekha* and matras never clip. Add default UI copy to `packages/react/src/components/provider/messages.ts`.
3. **Icons**: Read [ICON_SYSTEM.md](./ICON_SYSTEM.md) before adding or modifying icons in `packages/icons`.
4. **Registry**: Whenever a component's files or relative imports change, update `packages/registry/registry.json` and run `npm test` (which validates full transitive import closure).
5. **Accessibility**: Test keyboard navigation, focus visibility, ARIA labels, and `forced-colors: active` / `prefers-reduced-motion: reduce`.

## Changesets & Releases

For any user-facing change in `packages/tokens`, `packages/icons`, or `packages/react`, create a changeset and commit it with your PR:

```sh
npm run changeset
```

## Pull Request Checklist

- [ ] `npm test` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] Changeset added if any publishable package changed
- [ ] Documentation updated (English and Hindi where applicable)
