# Agent Guide — Hobi UI (Hobiqora Design System)

- **Official Website**: https://ui.hobiqora.in/
- **Hindi Docs**: https://ui.hobiqora.in/?lang=hi
- **LLM Index**: https://ui.hobiqora.in/llms.txt (also `apps/docs/public/llms.txt` and `apps/docs/public/llms-full.txt`)
- **Repository**: https://github.com/HobiqoraLabs/hobiui

## Architecture & Packages

- `packages/tokens` (`@hobiui/tokens`): Three-tier CSS custom properties (`primitives.css`, `semantic.css`, `themes.css`) anchored in Obsidian Ink (`#181816` / `#F4F3EE`) + International Vermilion (`#E5481F`, dark hover `#EE5B33`) over Warm Bone (`#F6F5F1`) and Deep Graphite (`#0E0E0D`), `light-dark()` themes, `data-radius="precision" | "architectural"`, `data-density="comfortable" | "compact"`, `forced-colors`, and `:where(:lang(hi), :lang(mr), :lang(ne), :lang(sa))` Devanagari typography overrides.
- `packages/icons` (`@hobiui/icons`): Tree-shakeable 24×24 SVG icons (`1.75px` square stroke, `strokeLinejoin="miter"`) across `core`, `navigation`, `forms`, `feedback`, and `institutional`. Follow [ICON_SYSTEM.md](./ICON_SYSTEM.md) before adding or editing icons. Keep inline SVGs inside `packages/react` so `tsc` stays within `rootDir: ./src`.
- `packages/react` (`@hobiui/react`): Source of truth for all reusable React components, `HobiProvider` (`locale`, `theme`, `radius`, `density`), Hobiqora ecosystem shell (`HobiBanner`, `SiteHeader`, `SiteFooter`, `PageContainer`, `PageHeader`, `DotGridMark`, `PixelDivider`), and India-first formatting/validation utilities (`src/utils/`).
- `packages/registry` (`registry.json`): Distribution metadata pointing directly to maintained source files in `packages/react` (do not duplicate implementations).
- `apps/docs`: Bilingual English/Hindi documentation application with live token/theme/radius/density/locale playgrounds deployed to https://ui.hobiqora.in.
- `examples/hobiqora-starter`: Reference bilingual Hobiqora portal starter app.

## Verification Commands

```sh
npm test        # Run Vitest unit & accessibility tests (packages/react/src/test)
npm run build   # Build @hobiui/icons, @hobiui/react, typecheck (tsc --noEmit), and build @hobiui/docs
```

## Coding Rules

1. Use semantic `--hobiui-color-*`, `--hobiui-radius-*`, and `--hobiui-line-height-*` CSS tokens rather than raw hex values or tight Latin-only line-heights.
2. Keep Devanagari heading `letter-spacing` at `0em` (`--hobiui-letter-spacing-heading`) and `overflow: visible` on interactive tabs/buttons so the *shirorekha* and matras never clip or break.
3. Wrap new portals in `<HobiProvider locale={...} theme={...} radius={...} density={...} syncDocument>` and compose `<HobiBanner />`, `<SiteHeader />`, `<PageContainer />`, `<PageHeader />`, and `<SiteFooter />` so every Hobiqora site shares one unified visual identity.
4. Keep user-facing component defaults localized in `packages/react/src/components/provider/messages.ts`.
