# @avalancheteam1/ui

Team1 React component library: Base UI primitives, Tailwind CSS 4, one theme file. This file is the entry point for humans and AI agents: setup, rules and an index of all components. Each component has its own reference with props and an example in `docs/<component>.md` (shipped in the package: `node_modules/@avalancheteam1/ui/docs/`). Read the Rules first, then open only the component files you need.

## Install

```bash
pnpm add @avalancheteam1/ui react react-dom lucide-react
```

Peer dependencies: `react` and `react-dom` 19, `lucide-react`. Install the optional peers only for the components that need them:

| Component | Optional peers |
| --- | --- |
| Markdown, MarkdownField | `react-markdown`, `remark-gfm` |
| ImageCropDialog | `react-easy-crop` |
| QrCodeDialog, ShareDialog (QR part, loaded on demand) | `qrcode` |
| IconPicker (icon grid loaded on demand) | `simple-icons` |
| `fonts.css` (Inter, Kanit, JetBrains Mono) | `@fontsource/inter`, `@fontsource/kanit`, `@fontsource/jetbrains-mono` |

Every component has its own entry point (`@avalancheteam1/ui/button`, `@avalancheteam1/ui/data-table`, ...). There is no barrel file, so you only bundle what you import. Client components ship with a `'use client'` banner and work in Next.js App Router, Vite and any other React 19 setup. The package has no dependency on Next.js, a router or a data layer.

## Tailwind setup

The library needs Tailwind CSS 4 in the consuming app. In your global stylesheet, after Tailwind:

```css
@import "tailwindcss";
@import "@avalancheteam1/ui/theme.css";
@source "../node_modules/@avalancheteam1/ui/dist";
```

- `theme.css` defines every `--t1-*` custom property (dark by default, `[data-theme="light"]` on `<html>` for light) and maps them to Tailwind utilities (`bg-surface`, `text-fg-muted`, `rounded-control`, `h-control-md`, `text-tone-danger`, `bg-accent`, `font-heading`, ...).
- `@source` makes Tailwind scan the built components so their classes are generated. Adjust the relative path to where `node_modules` sits from your stylesheet; in a monorepo point it at `packages/ui/src` instead.
- Shape: sharp is the default (8px buttons, controls and cards, 4px badges and chips). Set `data-shape="round"` on `<html>` (or a wrapper) for the rounder website look (pill buttons, 16px cards). Avatars, switches, sliders, spinners and progress bars stay round in both. One shape per app, never mixed on a screen.
- Dark is the default; `theme.css` itself has no `prefers-color-scheme` handling. Switch themes by setting `data-theme="light"` or `data-theme="dark"` on `<html>` (or on any wrapper element). For a Light / Dark / System switch use [ThemeToggle](docs/theme-toggle.md) (`useTheme` resolves System from the OS and sets `data-theme`; `ThemeScript` in `<head>` prevents a flash).
- Base styles: `theme.css` also sets the `body` background and text colour from the theme, and `touch-action: manipulation` with no tap highlight on interactive elements.
- Fonts: Inter for text, Kanit for headings (`font-heading`), JetBrains Mono for code. Add `import '@avalancheteam1/ui/fonts.css'` once (needs the optional peers `@fontsource/inter`, `@fontsource/kanit` and `@fontsource/jetbrains-mono`) instead of repeating `@fontsource` imports, or load the weights yourself (Inter 400/500/600, Kanit 300/500) with `next/font`; the library does not bundle fonts.
- Look: the team1-network redesign. Black canvas, `#161617` surfaces, white hairlines at 8 %, Ava Red `#E6212F` as the only accent (errors use the danger tone, never Ava Red), pill buttons, 12px inputs, 16px cards, pill badges.

## Theming

Every colour, radius, font, control height and shadow is a `--t1-*` custom property in `theme.css`. Dark is the default, `data-theme="light"` switches; `data-shape="round"` switches to the rounder shape preset. To restyle, override the properties in your own CSS, never edit components. Full list of properties: [`docs/theming.md`](docs/theming.md).

## Vocabulary

- **Tones**: `neutral`, `info`, `success`, `warning`, `danger`. Used by Badge (`tone`, plus `accent`), ProgressBar (`tone`, plus `accent`), MenuItem (`default` | `danger`), ConfirmDialog (`default` | `danger`) and Toast (`info`, `success`, `warning`, `error`). Tone colours are `text-tone-*` and `bg-tone-*-soft` utilities.
- **Button variants**: `primary` (default, the accent fill, one per view), `secondary` (red outline), `outline` (neutral, for picker triggers and view controls), `inverse`, `ghost`, `danger`, `success`, `warning`, `link`.
- **Button sizes**: `sm`, `md` (default), `lg`. The same sizes apply to Input, Select, IconButton and Combobox (SegmentedControl has `sm` and `md`).
- **Surfaces**: `bg-background`, `bg-surface`, `bg-surface-2`; text `text-fg`, `text-fg-strong`, `text-fg-muted`, `text-fg-accent`.

## Rules

1. **Import UI only from `@avalancheteam1/ui`.** Use `@avalancheteam1/ui/<component>`; never re-implement a button, dialog, select, table or picker next to it, and do not import Base UI primitives for something the library already provides. If a variant is missing, extend the library.
2. **No hard-coded colours.** No hex, `rgb()`, `hsl()` or Tailwind palette classes (`bg-white`, `text-zinc-900`) and no `dark:` variant. Use theme utilities (`bg-surface`, `text-fg-muted`, `border-border`) or `var(--t1-*)`. Dark and light follow the `data-theme` attribute automatically.
3. **Links go through `render`.** Components that navigate (Button, NavTab, BackLink, MenuLinkItem, AccessDenied) take a `render` prop (or `backRender`) so you pass your router's link: `<Button render={<Link to="/members" />}>Members</Button>`. The library never imports a router.
4. **Dates are local calendar dates.** DateRangePicker works with `Date` objects at local midnight and returns `{ from, to }` in the viewer's calendar. Do not convert them with `toISOString()` (that shifts the day for users east or west of UTC); format them with `Intl.DateTimeFormat` or send `YYYY-MM-DD` built from `getFullYear/getMonth/getDate`.
5. **Every control is labelled.** Inside a `Field`, every library control (Input, Textarea, Select, Checkbox, Switch, Slider, TileGroup, CheckboxList, ToggleChipGroup, SegmentedControl, RadioGroup, DateRangePicker, DatePicker, MultiSelectFilter, ...) takes its name, description, error and required state from the Field; `aria-label` is only needed outside a Field (icon buttons, standalone groups and sliders). Components that require a name enforce it in their props; an unnamed control warns in development.
6. **Strings are English defaults, overridable by props or once for the app.** Wrap the app in `LabelsProvider` ([Labels](docs/labels.md)) to localise every component, or pass the `labels` prop per instance (the only documented way; every component that has strings takes one, typed `LabelsOf<'namespace'>`; legacy `*Label` and `*Text` props are deprecated aliases); The same provider carries the locale (`useLocale`) for dates, weekdays and numbers. Never rely on the defaults in a non-English UI. Date components resolve the locale as: `locale` prop, then the `LabelsProvider` locale, then a fixed `en-US`; the week starts on `weekStartsOn`, else the first weekday of an explicit locale (prop or provider), else Monday.
7. **Style with `className`, not by editing the library.** `className` is merged with `tailwind-merge`, so a utility you pass wins over the component's own. On `Input`, `className` styles the outermost element (the `<input>`, or the wrapper with `leading`/`trailing`, which `PasswordInput` uses); `inputClassName` always reaches the `<input>` (alignment, font, padding).
8. **Keyboard and motion.** Focus rings, Escape to close and focus trapping are built in. Do not remove outlines. Animated parts respect `prefers-reduced-motion`. Overlays share one enter/exit animation; new popups must use `popupMotion` from `src/internal/motion.ts` instead of hand-written transition classes. The library ships no page transitions, scroll reveals or motion dependency.
9. **Conventions.**
   - Value callbacks are `onValueChange`; `invalid` is the validity prop.
   - Layers use the z-index tokens `--t1-z-sticky`, `--t1-z-bar` and `--t1-z-overlay` (`z-(--t1-z-overlay)`), never raw `z-50`.
   - Page and section titles use `Heading` with its `size`, not hand-styled `h*`.
   - `IconButton` shows a tooltip from its `aria-label`; never add `title`.
   - Links in running text use `TextLink`.
   - Controls with a `name` (own or from `<Field name>`) submit with the form, so `Form` + `<Field name>` works for every library control; DatePicker submits `YYYY-MM-DD`, DateRangePicker two entries under one name.
   - Custom clickable areas use `Button variant="plain"`, not a raw `<button>`.
   - Validation errors: wrap the form in `Form` and give each `Field` a `name`; issues land on the right field.
   - Put `SkipLink` first in every app shell.

## Right-to-left

Set `dir="rtl"` on `<html>` (CSS and the library's own scrolling and column resizing read it from the DOM). Base UI primitives (slider, tabs, menus, keyboard handling) get the direction from `LabelsProvider`: pass `dir="rtl"` there, or leave it out and the provider reads `<html dir>` in the browser after mount (the server render assumes `ltr`). Components used outside a `LabelsProvider` assume `ltr`, so mount one at the root of any right-to-left app. The library uses logical properties (`ms-`, `pe-`, `start-`, `text-start`, `border-s`, `rounded-e-`), mirrors directional icons and switch thumbs with `rtl:` variants, and reads the direction from the DOM for scrolling, arrow keys and column resizing. Drawers take logical sides (`start`, `end`) next to the physical `left` and `right`; the world map has no reading direction. Never write physical `ml-`/`pr-`/`left-`/`text-right` classes in `src` (a guard enforces it).

## Browser translation

Page translators (Chrome, Edge, Safari, Firefox) replace each text node with `<font>` elements, which breaks React when it later changes that text or the siblings around it. The library keeps its own dynamic text in its own elements, so it survives translation. Pick one policy for your app:

- You localise through `LabelsProvider`: set `translate="no"` on `<html>` and add `<meta name="google" content="notranslate">`, so the translator never touches the page.
- You rely on page translation: give your own dynamic text its own element, `<p>Value: <span>{value}</span></p>`, not a bare text node next to other nodes.

Values that must never be translated (copied values, addresses, handles, URLs, shortcuts, timezone ids, code) carry `translate="no"` inside the library; the read-only value of `CopyField`, the `EvmAddressInput` field and the QR value also carry `dir="ltr"`, so punctuation does not reorder in right-to-left.

## ESLint preset

`@avalancheteam1/ui/eslint` is a flat-config preset that enforces rules 1 and 2 in your app: `import t1 from '@avalancheteam1/ui/eslint'`, then spread `...t1` into your config array. Errors: hard-coded hex, `rgb()`/`hsl()` colours, Tailwind palette classes (`bg-white`, `text-zinc-900`), the `dark:` variant, and importing a Base UI primitive the library wraps (`@base-ui/react/button`, `dialog`, `select`, ...). Warning: a raw `<button>` (use Button or IconButton).

## Adding a component

`pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<description>"` creates the source, docs page, docs example and test, adds the `exports` entry and the DESIGN.md row; fill them in.

## Components

All components accept `className` and, unless stated, the attributes of the element they render. Props and an example for each: `docs/<component>.md`.

| Component | Import | What it is |
| --- | --- | --- |
| [AccessDenied](docs/access-denied.md) | `@avalancheteam1/ui/access-denied` | Permission-denied block with a link or button back. |
| [Accordion, AccordionItem](docs/accordion.md) | `@avalancheteam1/ui/accordion` | Collapsible sections on Base UI Accordion: a button in a heading (`headingLevel`), animated panel, one or several open at once. |
| [AppShell](docs/app-shell.md) | `@avalancheteam1/ui/app-shell` | Application layout with a collapsible sidebar (icon rail), off-canvas drawer on mobile, header and footer slots, plus SidebarNav with an accent bar on the active item. |
| [Avatar](docs/avatar.md) | `@avalancheteam1/ui/avatar` | Round avatar with an image and an initials fallback. |
| [AvatarGroup](docs/avatar-group.md) | `@avalancheteam1/ui/avatar-group` | Overlapping avatars with a `+N` bubble and one accessible name for the whole group. |
| [AvatarUpload](docs/avatar-upload.md) | `@avalancheteam1/ui/avatar-upload` | Avatar with a Change button that crops a picked image round via ImageCropDialog, then uploads it with pending and error states. Needs the optional peer react-easy-crop. |
| [BackLink](docs/back-link.md) | `@avalancheteam1/ui/back-link` | Back link rendered as <a> (a <button> without `href`/`render`); use the render prop for router links. |
| [Badge](docs/badge.md) | `@avalancheteam1/ui/badge` | Small status label with neutral, accent, info, success, warning and danger tones, soft or outline. |
| [Banner](docs/banner.md) | `@avalancheteam1/ui/banner` | Inline message strip with neutral, info, success, warning and danger tones, an icon, optional action and dismiss. |
| [Breadcrumbs](docs/breadcrumbs.md) | `@avalancheteam1/ui/breadcrumbs` | `<nav>` breadcrumb trail; the last item is the current page. Use `renderLink` for router links. |
| [BulkActionModal](docs/bulk-action-modal.md) | `@avalancheteam1/ui/bulk-action-modal` | "Applies to N selected X" dialog around a bulk-edit field, with Cancel and Apply. Closes when onApply resolves, shows an error when it rejects. Pairs with DataTable selectionActions. |
| [Button](docs/button.md) | `@avalancheteam1/ui/button` | Action button with variants (`plain` for custom-shaped clickable areas), sizes, a loading state and render-as-link. |
| [Card](docs/card.md) | `@avalancheteam1/ui/card` | Card and GlassCard surface containers, CardHeader and an interactive hover lift. |
| [CardFooterLink](docs/card-footer-link.md) | `@avalancheteam1/ui/card-footer-link` | Full-width hairline-topped "See all" row at the bottom of a card, with a trailing arrow. |
| [ChartCard](docs/chart-card.md) | `@avalancheteam1/ui/chart-card` | Card with a title, optional description and actions above a body, typically a chart. |
| [Checkbox](docs/checkbox.md) | `@avalancheteam1/ui/checkbox` | Labelled checkbox with checked, indeterminate, disabled and error states. |
| [CheckboxList](docs/checkbox-list.md) | `@avalancheteam1/ui/checkbox-list` | Controlled group of labelled checkboxes: value is a string array. |
| [CollapseToggle](docs/collapse-toggle.md) | `@avalancheteam1/ui/collapse-toggle` | "Show N more" / "Show less" toggle with a useCollapsedList hook. |
| [ColorPicker](docs/color-picker.md) | `@avalancheteam1/ui/color-picker` | Swatch grid with a hex input and native colour picker; reports normalised lowercase #rrggbb. |
| [Combobox](docs/combobox.md) | `@avalancheteam1/ui/combobox` | Searchable picker on Base UI Combobox. Single mode fills the input; `multiple` turns picks into removable chips (Backspace removes the last, ArrowLeft moves onto chips). |
| [CommandPalette](docs/command-palette.md) | `@avalancheteam1/ui/command-palette` | Cmd/Ctrl+K dialog to search and run grouped commands with keyboard navigation, plus a hydration-safe useShortcutLabel helper. |
| [CommentThread](docs/comment-thread.md) | `@avalancheteam1/ui/comment-thread` | Threaded comments with a composer, inline replies up to maxDepth, relative timestamps and a confirmed delete; data and posting stay in the app. |
| [ConfirmDialog](docs/confirm-dialog.md) | `@avalancheteam1/ui/confirm-dialog` | Confirmation prompt (alertdialog) with confirm and cancel, danger tone and a loading state. |
| [CopyButton](docs/copy-button.md) | `@avalancheteam1/ui/copy-button` | Copies a value with navigator.clipboard. Success and failure are shown and announced via aria-live. |
| [CopyField](docs/copy-field.md) | `@avalancheteam1/ui/copy-field` | Read-only value with a copy button. |
| [CountrySelect](docs/country-select.md) | `@avalancheteam1/ui/country-select` | Country picker with flags; values are ISO 3166-1 alpha-2 codes. `multiple` shows chips, `locale` localises names. |
| [DataTable](docs/data-table.md) | `@avalancheteam1/ui/data-table` | Sortable, searchable, paginated table (`noResults` for the empty search state). Sort, search, page and selection work controlled or uncontrolled. |
| [DatePicker](docs/date-picker.md) | `@avalancheteam1/ui/date-picker` | Single date: trigger with a calendar popover (locale week start, Home/End) and a typed date field. Values are local calendar dates; submits `YYYY-MM-DD`. |
| [DateRangePicker](docs/date-range-picker.md) | `@avalancheteam1/ui/date-range-picker` | Range calendar in a popover; the week starts on the locale's first weekday (`weekStartsOn` overrides). Two typed date fields, presets. Values are calendar dates at local midnight; submits two `YYYY-MM-DD` entries under one name. Arrow keys move by day and week, Home/End to the week's ends, PageUp/PageDown by month. |
| [DateTile](docs/date-tile.md) | `@avalancheteam1/ui/date-tile` | Small calendar-leaf tile showing month abbreviation, day number and optional weekday. |
| [DetailList](docs/detail-list.md) | `@avalancheteam1/ui/detail-list` | Label/value pairs as a description list. |
| [Dialog](docs/dialog.md) | `@avalancheteam1/ui/dialog` | Modal dialog on Base UI Dialog: focus trap, Escape to close, required title, optional description. |
| [Drawer](docs/drawer.md) | `@avalancheteam1/ui/drawer` | Side or bottom sheet on Base UI Dialog (left, right or bottom). |
| [EmptyState](docs/empty-state.md) | `@avalancheteam1/ui/empty-state` | Centered "nothing here yet" block with optional icon and action. |
| [ErrorBanner](docs/error-banner.md) | `@avalancheteam1/ui/error-banner` | Inline error strip with role="alert" and an optional retry. |
| [EvmAddressInput](docs/evm-address-input.md) | `@avalancheteam1/ui/evm-address-input` | Labelled input for an EVM address (0x + 40 hex). Trims on blur and validates after the first blur. |
| [Field](docs/field.md) | `@avalancheteam1/ui/field` | Wires label, description and error to the control inside it. |
| [FileUpload](docs/file-upload.md) | `@avalancheteam1/ui/file-upload` | Dropzone on a real file input with type, size and count limits, a file list with remove buttons and inline rejections. Field-aware. |
| [Form, FormSubmit, useUnsavedChangesWarning](docs/form.md) | `@avalancheteam1/ui/form` | `<form>` that validates with any Standard Schema (zod, valibot, arktype), maps issues to `<Field name>`, focuses the first invalid control and warns about unsaved changes. |
| [FormGroup](docs/form-group.md) | `@avalancheteam1/ui/form-group` | Bordered fieldset with the legend on the border, for sections of a longer form. |
| [GroupedSelect](docs/grouped-select.md) | `@avalancheteam1/ui/grouped-select` | Searchable single select with grouped options, descriptions and a clear action. |
| [Heading](docs/heading.md) | `@avalancheteam1/ui/heading` | Kanit 500 heading with a red full stop. Choose the level with as. |
| [Hooks](docs/hooks.md) | `@avalancheteam1/ui/hooks` | `useDebouncedValue`, `useMediaQuery`, `useCopy`, `useDiscardGuard`, `useSelection` and `toggleIn`: small client hooks. |
| [IconButton](docs/icon-button.md) | `@avalancheteam1/ui/icon-button` | Square icon-only button. aria-label is required. |
| [IconPicker](docs/icon-picker.md) | `@avalancheteam1/ui/icon-picker` | Dialog with a searchable grid of lucide icons. Picking an icon calls `onValueChange` with its name and closes. |
| [ImageCropDialog](docs/image-crop-dialog.md) | `@avalancheteam1/ui/image-crop-dialog` | Crop, zoom and re-encode a picked image inside a Dialog. The dialog owns the object URL; onCropped can be async (confirm button shows a spinner). Needs the optional peer react-easy-crop. |
| [ImageTile](docs/image-tile.md) | `@avalancheteam1/ui/image-tile` | Square image with an initial-letter fallback and an optional upload overlay (not round; use Avatar for people). |
| [InlineEdit](docs/inline-edit.md) | `@avalancheteam1/ui/inline-edit` | Click-to-edit text with Save and Cancel, Enter and Escape, and pending and error states. |
| [Input](docs/input.md) | `@avalancheteam1/ui/input` | Text input with optional `leading`/`trailing` adornments. Use inside Field for label, description and error. |
| [KanbanBoard](docs/kanban-board.md) | `@avalancheteam1/ui/kanban-board` | Columns of draggable cards with mouse drag and drop, a keyboard alternative and live announcements. |
| [LabelsProvider, useLabels, useLocale](docs/labels.md) | `@avalancheteam1/ui/labels` | One place for every default string: `defaultLabels`, a provider to localise the app once, hooks for components. |
| [LineChart, BarChart](docs/chart.md) | `@avalancheteam1/ui/chart` | Responsive line, area and bar charts in theme colours with a themed tooltip and a screen-reader data table. Needs the optional peer recharts. |
| [Linkify](docs/linkify.md) | `@avalancheteam1/ui/linkify` | Plain text with http(s) URLs and email addresses as safe links. |
| [ListState](docs/list-state.md) | `@avalancheteam1/ui/list-state` | Switches between loading, error, empty and the list itself. |
| [LoadError](docs/load-error.md) | `@avalancheteam1/ui/load-error` | Block-level load failure with role="alert" and an optional retry. |
| [Markdown](docs/markdown.md) | `@avalancheteam1/ui/markdown` | Renders untrusted markdown (GitHub flavoured) with theme styling. Raw HTML is never rendered; off-site links open in a new tab, relative ones stay in it. Needs the optional peers react-markdown and remark-gfm. |
| [MarkdownField](docs/markdown-field.md) | `@avalancheteam1/ui/markdown-field` | Markdown textarea with Write and Preview tabs and an optional character counter. Use inside Field. Needs the optional peers react-markdown and remark-gfm. |
| [Menu](docs/menu.md) | `@avalancheteam1/ui/menu` | Dropdown menu. Arrow keys move, Enter selects, Escape closes. |
| [ModalFooter](docs/modal-footer.md) | `@avalancheteam1/ui/modal-footer` | Action row for dialogs and drawers: right-aligned, stacked on mobile. |
| [MonthCalendar](docs/month-calendar.md) | `@avalancheteam1/ui/month-calendar` | Month grid for events with chips and "+k more", dots on mobile, and arrow-key day navigation. |
| [MultiSelectFilter](docs/multi-select-filter.md) | `@avalancheteam1/ui/multi-select-filter` | Filter pill with a selected count that opens a searchable checkbox list. |
| [NavTabs](docs/nav-tabs.md) | `@avalancheteam1/ui/nav-tabs` | Tab-styled links between pages (a <button> tab without `href`/`render`). The active link gets aria-current="page". |
| [NotFound](docs/not-found.md) | `@avalancheteam1/ui/not-found` | 404 block with the same API as AccessDenied: title, description, icon and a way back. |
| [NotificationBell](docs/notification-bell.md) | `@avalancheteam1/ui/notification-bell` | Bell with an unread badge (99+) that opens a popover list with mark-all-read, empty state and footer slot. |
| [NumberInput](docs/number-input.md) | `@avalancheteam1/ui/number-input` | Numeric field with decrement and increment buttons (Base UI NumberField). Field-aware. |
| [PageHeader](docs/page-header.md) | `@avalancheteam1/ui/page-header` | Page title (h1) with description, back link and actions. |
| [Pagination](docs/pagination.md) | `@avalancheteam1/ui/pagination` | Page buttons with previous and next. State lives in the caller (`onPageChange`) or the URL (`renderLink`). |
| [PasswordInput](docs/password-input.md) | `@avalancheteam1/ui/password-input` | Input with a show/hide toggle and password-friendly defaults (`autoComplete`, no paste blocking). Field-aware. |
| [Popover](docs/popover.md) | `@avalancheteam1/ui/popover` | Floating panel anchored to a trigger. Escape or an outside click closes it. |
| [ProgressBar](docs/progress-bar.md) | `@avalancheteam1/ui/progress-bar` | Determinate progress with role="progressbar" and tones. |
| [QrCodeDialog](docs/qr-code-dialog.md) | `@avalancheteam1/ui/qr-code-dialog` | QR code dialog with Light/Dark tabs (independent of the site theme), transparent option and SVG/PNG download. Centre logo is the built-in Team1 symbol or your own via logoSrc. Needs the optional peer qrcode. |
| [RadioGroup](docs/radio-group.md) | `@avalancheteam1/ui/radio-group` | Plain radio buttons on Base UI; arrow keys move and select. For tiles use TileGroup. Field-aware. |
| [RecurrenceField](docs/recurrence-field.md) | `@avalancheteam1/ui/recurrence-field` | Builds an RFC 5545 RRULE string (frequency, interval, weekdays, end) with parse, format and summary helpers. |
| [RemovableChip](docs/removable-chip.md) | `@avalancheteam1/ui/removable-chip` | Chip with a remove button, e.g. a selected value in a multi-select. |
| [ScrollRow](docs/scroll-row.md) | `@avalancheteam1/ui/scroll-row` | Horizontal card row that scrolls and snaps, scrollbar hidden. Focusable, so arrow keys scroll it. |
| [SearchInput](docs/search-input.md) | `@avalancheteam1/ui/search-input` | Search box (`type="search"`) with a leading icon and a clear button. Labelled "Search" unless inside a Field. |
| [SearchSelect](docs/search-select.md) | `@avalancheteam1/ui/search-select` | Select-like button that opens a popup with a search box. Use instead of Select for long lists. |
| [SecretLinkField](docs/secret-link-field.md) | `@avalancheteam1/ui/secret-link-field` | Shareable secret URL with copy, confirmed Regenerate and Disable, and a Create link state. |
| [SectionLabel](docs/section-label.md) | `@avalancheteam1/ui/section-label` | Eyebrow: small, tracked uppercase label above a heading or a group of content. |
| [SegmentedControl](docs/segmented-control.md) | `@avalancheteam1/ui/segmented-control` | Single-choice switch between a few views. Built on Base UI ToggleGroup. |
| [Select](docs/select.md) | `@avalancheteam1/ui/select` | Native select. Use inside Field for label, description and error. |
| [Separator](docs/separator.md) | `@avalancheteam1/ui/separator` | Horizontal or vertical dividing line. |
| [ShareDialog](docs/share-dialog.md) | `@avalancheteam1/ui/share-dialog` | Share a link: copy field, the native share sheet where the browser has one, and an inline QR code loaded on demand. The QR part needs the optional peer qrcode. |
| [Skeleton](docs/skeleton.md) | `@avalancheteam1/ui/skeleton` | Loading placeholder; pulse stops under reduced motion. |
| [SkipLink](docs/skip-link.md) | `@avalancheteam1/ui/skip-link` | "Skip to main content" link, invisible until keyboard focus. Put it first in the app shell. |
| [Slider](docs/slider.md) | `@avalancheteam1/ui/slider` | Single value or range slider with labelled thumbs. Built on Base UI Slider. |
| [SocialHandleInput](docs/social-handle-input.md) | `@avalancheteam1/ui/social-handle-input` | Input for one social account: accepts a handle, @handle or profile URL and stores one canonical value on blur, with the resolved profile link below. |
| [SocialIcon](docs/social-icon.md) | `@avalancheteam1/ui/social-icon` | Platform icon: brand glyph where one exists, lucide otherwise. Drawn in currentColor, so it follows the text colour and the theme. Also exports the server-safe helpers normalizeSocialValue, socialUrl, socialDisplay and detectSocialPlatform. |
| [SocialLink](docs/social-link.md) | `@avalancheteam1/ui/social-link` | External profile or website link as icon + handle (full URL on hover) with a copy-link button, from a URL or a stored handle plus platform. Renders nothing for an empty or non-http(s) URL. |
| [SocialLinksInput](docs/social-links-input.md) | `@avalancheteam1/ui/social-links-input` | Editable list of social accounts: icon-only platform picker per row, paste one or several links into the trailing empty row and each platform is detected; values become canonical on blur, each row links to the profile. |
| [Sparkline](docs/sparkline.md) | `@avalancheteam1/ui/sparkline` | Dependency-free SVG trend line in the current text colour. |
| [Spinner](docs/spinner.md) | `@avalancheteam1/ui/spinner` | Loading indicator with role="status" and a screen-reader label. |
| [StatCard](docs/stat-card.md) | `@avalancheteam1/ui/stat-card` | Dashboard metric on a Card: value, icon, trend and sparkline. |
| [StatGrid](docs/stat.md) | `@avalancheteam1/ui/stat` | Key figures in columns divided by hairlines. A trailing "+" is drawn in Ava Red. |
| [StatusPill](docs/status-pill.md) | `@avalancheteam1/ui/status-pill` | Badge with a status dot, pulsing for live states. |
| [Stepper](docs/stepper.md) | `@avalancheteam1/ui/stepper` | Read-only progress through a flow: completed, current and upcoming steps, horizontal or vertical. |
| [Switch](docs/switch.md) | `@avalancheteam1/ui/switch` | On/off switch with an optional visible label. |
| [Tabs](docs/tabs.md) | `@avalancheteam1/ui/tabs` | In-page tabs. Arrow keys move between tabs, Home and End jump to the ends. |
| [Team1Wordmark](docs/team1-logo.md) | `@avalancheteam1/ui/team1-logo` | Official team1 logos from the brand files: Team1Wordmark (symbol + "team1"), Team1Symbol (the symbol alone) and Team1AppIcon (the favicon). Without a variant they switch between the light and dark versions with the theme. |
| [Textarea](docs/textarea.md) | `@avalancheteam1/ui/textarea` | Multi-line text input. Use inside Field for label, description and error. |
| [TextLink](docs/text-link.md) | `@avalancheteam1/ui/text-link` | Underlined accent link for running text; `external` opens a new tab with a hidden notice. Use `render` for router links. |
| [TileGroup](docs/tile-group.md) | `@avalancheteam1/ui/tile-group` | Radio group shown as large selectable tiles. Arrow keys move and select. |
| [TimeInput](docs/time-input.md) | `@avalancheteam1/ui/time-input` | Native time input in the library look; the value is a 24-hour `HH:MM` string. Field-aware. |
| [Timeline](docs/timeline.md) | `@avalancheteam1/ui/timeline` | Vertical feed of dated items with tinted icon tiles, a connecting line and Intl-formatted times. |
| [TimezoneSelect](docs/timezone-select.md) | `@avalancheteam1/ui/timezone-select` | Searchable select over every IANA timezone, labelled with its UTC offset. |
| [Toast](docs/toast.md) | `@avalancheteam1/ui/toast` | Mount <Toaster /> once, then call toast(). Tones: neutral, info, success, warning, error (danger). |
| [ToggleChip](docs/toggle-chip.md) | `@avalancheteam1/ui/toggle-chip` | Pill-shaped on/off filter chip. |
| [ToggleChipGroup](docs/toggle-chip-group.md) | `@avalancheteam1/ui/toggle-chip-group` | Multi-select over a string array as wrapping toggle chips. |
| [Tooltip](docs/tooltip.md) | `@avalancheteam1/ui/tooltip` | Short hint on hover and keyboard focus. Wrap the focusable element. |
| [TranslateButton](docs/translate-button.md) | `@avalancheteam1/ui/translate-button` | Translates the page (or one element) with the browser's built-in Translator API. |
| [Turnstile](docs/turnstile.md) | `@avalancheteam1/ui/turnstile` | Cloudflare Turnstile captcha. Loads Cloudflare script itself (no dependency). The examples use Cloudflare test site keys, they never verify real visitors. |
| [utils](docs/utils.md) | `@avalancheteam1/ui/utils` | `cn(...classes)` joins class names and resolves Tailwind conflicts (clsx plus tailwind-merge). Use it to combine your own classes with library ones. |
| [VisuallyHidden](docs/visually-hidden.md) | `@avalancheteam1/ui/visually-hidden` | Text only assistive technology gets (`sr-only`). |
| [VoteButton](docs/vote-button.md) | `@avalancheteam1/ui/vote-button` | Upvote pill with a count, an aria-pressed toggle; optimistic updates are up to the app. |
| [WorldMap](docs/world-map.md) | `@avalancheteam1/ui/world-map` | Dot-matrix world map (Natural Earth). Countries coloured by value, markers for country groups, hover or pinned tooltips, select and deselect, zoom via buttons, Ctrl+wheel, drag and pinch without trapping page scroll, region focus, static mode. |
