# Hobiqora Starter Example

Bilingual (`en-IN` / `hi-IN`) reference application built with `@hobiui/tokens`, `@hobiui/react`, and `@hobiui/icons`.

## Features demonstrated

- `HobiProvider`, `HobiBanner`, `SiteHeader`, `PageContainer`, `PageHeader`, and `SiteFooter`
- Live `English | हिन्दी` switching with Devanagari token typography and `<html lang>` sync
- India-first formatting and validation (`formatINR`, `formatIndianDate`, `formatIndianMobile`, `isValidIndianPinCode`, `INDIAN_STATES_AND_UTS`)
- Institutional icons (`RupeeIcon`, `AgricultureIcon`, `IndiaGateIcon`, `CitizenServicesIcon`, `DocumentVerifiedIcon`, `NamasteIcon`)

## Run locally from the monorepo

```sh
npm run build:packages
npx vite --config examples/hobiqora-starter/vite.config.ts examples/hobiqora-starter
```
