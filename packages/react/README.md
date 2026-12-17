# @hobiui/react

Accessible, bilingual (English & Hindi) React components and India-first formatting utilities styled with `@hobiui/tokens`.

## Install

```sh
npm install @hobiui/react @hobiui/tokens
```

Import `@hobiui/tokens/index.css` before `@hobiui/react/style.css` once in your app entry point (`src/main.tsx`):

```tsx
import "@hobiui/tokens/index.css";
import "@hobiui/react/style.css";
```

## Quick Example

```tsx
import { Button, HobiProvider, Input } from "@hobiui/react";

export function Example() {
  return (
    <HobiProvider locale="en-IN" theme="light" radius="precision" density="comfortable" syncDocument>
      <Input id="aadhaar" indianFormat="aadhaar" tabularNums placeholder="1234 5678 9012" />
      <Button variant="signal">Submit</Button>
    </HobiProvider>
  );
}
```

## Key Exports

- **Provider & Locale**: `HobiProvider`, `useHobiLocale`, `DEFAULT_MESSAGES_EN`, `DEFAULT_MESSAGES_HI`
- **Actions & Forms**: `Button`, `IconButton`, `ButtonGroup`, `SplitButton`, `FormField`, `Input`, `Textarea`, `Select` (`preset="indian-states"`), `Checkbox`, `Radio`, `Switch`, `FileUpload`
- **Data & Navigation**: `DataTable`, `Tabs`, `Steps`, `Pagination`, `Breadcrumb`, `SideNav`, `Link`, `Card`, `Accordion`, `SummaryList`
- **Feedback & Shell**: `Alert`, `ToastRegion`, `Dialog`, `Tooltip`, `Badge`, `Spinner`, `ProgressBar`, `Skeleton`, `HobiBanner`, `SiteHeader`, `SiteFooter`, `PageContainer`, `PageHeader`, `DotGridMark`, `PixelDivider`, `InteractivePixels`
- **India Utilities**: `formatINR`, `formatIndianNumber`, `formatIndianDate`, `formatIndianMobile`, `isValidIndianMobile`, `formatIndianAadhaar`, `isValidIndianAadhaar`, `isValidIndianPan`, `isValidIndianIfsc`, `isValidIndianPinCode`, `INDIAN_STATES_AND_UTS`

## Links

- [Documentation](https://ui.hobiqora.in)
- [Source and issue tracker](https://github.com/HobiqoraLabs/hobiui)
- [License](./LICENSE)
