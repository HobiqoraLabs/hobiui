# Agent Guide — Hobi UI (Hobiqora Design System)

- **Official Website**: https://ui.hobiqora.in/
- **Hindi Docs**: https://ui.hobiqora.in/?lang=hi
- **LLM Index**: https://ui.hobiqora.in/llms.txt (also `apps/docs/public/llms.txt` and `apps/docs/public/llms-full.txt`)
- **Repository**: https://github.com/HobiqoraLabs/hobiui

## Architecture & Packages

- `packages/tokens` (`@hobiui/tokens`): CSS custom properties (`primitives.css`, `semantic.css`, `themes.css`), navy/saffron/green institutional palette, light/dark/`forced-colors` themes, and `:where(:lang(hi), :lang(mr), :lang(ne), :lang(sa))` Devanagari typography overrides.
- `packages/icons` (`@hobiui/icons`): Tree-shakeable 24×24 SVG icons (`core`, `navigation`, `forms`, `feedback`, and `institutional`). Follow [ICON_SYSTEM.md](./ICON_SYSTEM.md) before adding or editing icons.
- `packages/react` (`@hobiui/react`): Source of truth for all reusable React components, `HobiProvider` (`en-IN` / `hi-IN` + extensible locales), Hobiqora ecosystem shell (`HobiBanner`, `SiteHeader`, `SiteFooter`, `PageContainer`, `PageHeader`, `DotGridMark`, `PixelDivider`), and India-first formatting/validation utilities (`src/utils/`).
- `packages/registry` (`registry.json`): Distribution metadata pointing directly to maintained source files in `packages/react` (do not duplicate implementations).
- `apps/docs`: Bilingual English/Hindi documentation application deployed to https://ui.hobiqora.in.
- `examples/hobiqora-starter`: Reference bilingual Hobiqora portal starter app.

## Verification Commands

```sh
npm test        # Run Vitest unit & accessibility tests (packages/react/src/test)
npm run build   # Build @hobiui/icons, @hobiui/react, typecheck (tsc --noEmit), and build @hobiui/docs
```

## Coding Rules

1. Use semantic `--hobiui-color-*` and `--hobiui-line-height-*` CSS tokens rather than raw hex values or tight Latin-only line-heights.
2. Keep Devanagari heading `letter-spacing` at `0em` (`--hobiui-letter-spacing-heading`) so the *shirorekha* never breaks.
3. Wrap new portals in `<HobiProvider locale={...} syncDocument>` and compose `<HobiBanner />`, `<SiteHeader />`, `<PageContainer />`, `<PageHeader />`, and `<SiteFooter />` so every Hobiqora site shares one unified visual identity.
4. Keep user-facing component defaults localized in `packages/react/src/components/provider/messages.ts`.
