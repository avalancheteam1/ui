# @avalancheteam1/ui

Team1 React component library: Base UI primitives, Tailwind CSS 4, one theme file. This file is the entry point for humans and AI agents: setup and rules. [`COMPONENTS.md`](COMPONENTS.md) is the index of all components. Each component has its own reference with props and an example in `docs/<component>.md` (shipped in the package: `node_modules/@avalancheteam1/ui/docs/`). Read the Rules first, then open only the component files you need.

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

## AI agents in your app

So that your app's agent uses the library instead of building its own components, add this block to the app's `AGENTS.md` (adjust the path if `node_modules` sits elsewhere):

```md
## UI components

All UI comes from `@avalancheteam1/ui`. Before you build any component, find it in the index:
@node_modules/@avalancheteam1/ui/COMPONENTS.md

Setup and rules: node_modules/@avalancheteam1/ui/DESIGN.md. Props and an example per component: node_modules/@avalancheteam1/ui/docs/<name>.md.
Never build what the index already has. If something is missing, say so instead of building a local copy.
```

Claude Code loads the `@` line into every session, so the index is in context before the agent writes any code. Other agents read the instruction and open the file. Add the [ESLint preset](#eslint-preset) too: it flags native controls and other UI libraries with the component to use instead.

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
- Look: the team1-network redesign. Black canvas, `#0c0c0d` surfaces, white hairlines at 8 %, Ava Red `#E6212F` as the only accent (errors use the danger tone, never Ava Red), pill buttons, 12px inputs, 16px cards, pill badges.

## Theming

Every colour, radius, font, control height and shadow is a `--t1-*` custom property in `theme.css`. Dark is the default, `data-theme="light"` switches; `data-shape="round"` switches to the rounder shape preset. To restyle, override the properties in your own CSS, never edit components. Full list of properties: [`docs/theming.md`](docs/theming.md).

## Vocabulary

- **Tones**: `neutral`, `info`, `success`, `warning`, `danger`. Used by Badge (`tone`, plus `accent`), ProgressBar (`tone`, plus `accent`), MenuItem (`default` | `danger`), ConfirmDialog (`default` | `danger`) and Toast (`info`, `success`, `warning`, `error`). Tone colours are `text-tone-*` and `bg-tone-*-soft` utilities.
- **Categorical colours**: `cat-1` to `cat-8`, eight distinct hues with no meaning (no red, and kept apart from every status tone and the accent so none reads as a status), AA as text on their soft tint in both themes. For categories such as roles, tiers, types and chart series, never for status. Used by Badge (`tone`), BarList (`tone`) and the charts (automatic series order: `accent`, then `cat-1` to `cat-8`). Your app owns the mapping from category to colour; keep it fixed and always show the category as text too. Utilities `text-tone-cat-N` and `bg-tone-cat-N-soft`.
- **Button variants**: `primary` (default, the accent fill, one per view), `secondary` (translucent light fill, also for picker triggers and view controls), `outline` (red border and text, transparent), `inverse`, `ghost`, `danger`, `success`, `warning`, `link`.
- **Button sizes**: `sm`, `md` (default), `lg`. The same sizes apply to Input, Select, IconButton and Combobox (SegmentedControl has `sm` and `md`).
- **Surfaces**: `bg-background`, `bg-surface`, `bg-surface-2`; text `text-fg`, `text-fg-strong`, `text-fg-muted`, `text-fg-accent` (red body-size text and links). Red icons and large or display text use `text-accent` (3:1 is enough there, WCAG 1.4.11).

## Rules

1. **Import UI only from `@avalancheteam1/ui`.** Use `@avalancheteam1/ui/<component>`; never re-implement a button, dialog, select, table or picker next to it, and do not import Base UI primitives for something the library already provides. If a variant is missing, extend the library.
2. **No hard-coded colours.** No hex, `rgb()`, `hsl()` or Tailwind palette classes (`bg-white`, `text-zinc-900`) and no `dark:` variant. Use theme utilities (`bg-surface`, `text-fg-muted`, `border-border`) or `var(--t1-*)`. Dark and light follow the `data-theme` attribute automatically.
3. **Links take `href`.** Register your router's link once with [LinkProvider](docs/link-provider.md): `<Button href="/members">Members</Button>` then navigates through it. For router props on one link (`replace`, `prefetch`) pass `render={<Link href="/members" replace />}`. The library never imports a router.
4. **Dates are local calendar dates.** DateRangePicker works with `Date` objects at local midnight and returns `{ from, to }` in the viewer's calendar. Do not convert them with `toISOString()` (that shifts the day for users east or west of UTC); format them with `Intl.DateTimeFormat` or send `YYYY-MM-DD` built from `getFullYear/getMonth/getDate`. Instants (deadlines, start times) are different: they are `Date` objects in UTC, entered with DateTimeInput in an explicit time zone (`timeZone`, an IANA id) and stored or sent with `toISOString()`.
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
   - Controls with a `name` (own or from `<Field name>`) submit with the form, so `Form` + `<Field name>` works for every library control; DatePicker submits `YYYY-MM-DD`, DateTimeInput an ISO 8601 UTC string, DateRangePicker two entries under one name.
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

`@avalancheteam1/ui/eslint` is a flat-config preset that enforces rules 1 and 2 in your app: `import t1 from '@avalancheteam1/ui/eslint'`, then spread `...t1` into your config array. Errors: hard-coded hex, `rgb()`/`hsl()` colours, Tailwind palette classes (`bg-white`, `text-zinc-900`), the `dark:` variant, and importing a Base UI primitive the library wraps (`@base-ui/react/button`, `dialog`, `select`, ...). Also errors: importing another UI or picker library the library replaces (`@radix-ui/*`, `@headlessui/*`, `react-select`, `react-datepicker`, `react-hot-toast`, ...). Warnings: a raw `<button>` (use Button or IconButton) and a native control or dialog the library wraps (`<select>`, `<textarea>`, `<dialog>`, `<input type="checkbox">`, `type="date"`, ...); each message names the component to use.

## Adding a component

`pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<description>"` creates the source, docs page, docs example and test, adds the `exports` entry and the COMPONENTS.md row; fill them in, including the search words after `Also:` in the row (other names an app would use for it).

## Components

The index of all components is [`COMPONENTS.md`](COMPONENTS.md): name, import path and a one-line description. Read it before building any UI.
