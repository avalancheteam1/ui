# Theming

A redesign is a change to `theme.css` (or an override of these properties in your own CSS). Components never hard-code colours, so nothing else needs touching. Colour knobs have a dark and a light value.

| Property | Purpose |
| --- | --- |
| `--t1-bg` | Page background |
| `--t1-surface` | Raised surface (cards, panels) |
| `--t1-surface-subtle` | Barely-there fill for hairline cards |
| `--t1-surface-2` | Second surface level (inputs, menus, dialogs) |
| `--t1-surface-hover` | Hover background of ghost and menu items |
| `--t1-surface-glass` | Translucent surface of GlassCard |
| `--t1-overlay` | Backdrop behind dialogs and drawers |
| `--t1-border` | Default border and divider |
| `--t1-border-strong` | Emphasised border (secondary buttons, toasts) |
| `--t1-input-border` | Border of form controls (meets 3:1 non-text contrast) |
| `--t1-fg` | Body text |
| `--t1-fg-strong` | Headings and high-emphasis text |
| `--t1-fg-secondary` | Supporting copy, between `fg` and `fg-muted` |
| `--t1-fg-muted` | Secondary text and placeholders |
| `--t1-fg-faint` | Icons, separators and hints (3:1, not for body text) |
| `--t1-fg-accent` | Accent-coloured text and links (AA on the background) |
| `--t1-accent` | Brand accent fill (primary buttons, selection) |
| `--t1-accent-hover` | Accent fill on hover |
| `--t1-accent-active` | Accent fill while pressed |
| `--t1-accent-fg` | Text on an accent fill |
| `--t1-neutral` | Neutral tone (text and icon colour) |
| `--t1-info` | Info tone |
| `--t1-success` | Success tone |
| `--t1-warning` | Warning tone |
| `--t1-danger` | Danger tone |
| `--t1-cat-1`, `--t1-cat-2`, `--t1-cat-3`, `--t1-cat-4`, `--t1-cat-5`, `--t1-cat-6`, `--t1-cat-7`, `--t1-cat-8` | Categorical colours for categories without meaning (roles, tiers, types, chart series). Keep them apart from the status tones and the accent (CIE76 delta E 20 or more, 15 between each other) and at 4.5:1 on bg, surfaces, surface-hover and their soft tint: `test/foundation.test.tsx` checks both; utilities `text-tone-cat-N`, `bg-tone-cat-N-soft` |
| `--t1-accent-soft`, `--t1-neutral-soft`, `--t1-info-soft`, `--t1-success-soft`, `--t1-warning-soft`, `--t1-danger-soft`, `--t1-cat-1-soft`, `--t1-cat-2-soft`, `--t1-cat-3-soft`, `--t1-cat-4-soft`, `--t1-cat-5-soft`, `--t1-cat-6-soft`, `--t1-cat-7-soft`, `--t1-cat-8-soft` | Derived 10% tints of the colours above (badge and banner backgrounds); recomputed automatically, change the base value instead |
| `--t1-focus` | Focus ring colour (opaque, at least 3:1 on the surfaces) |
| `--t1-focus-width` | Focus ring width |
| `--t1-focus-offset` | Focus ring offset |
| `--t1-shadow-card` | Card shadow |
| `--t1-shadow-overlay` | Dialog, menu, popover and toast shadow |
| `--t1-shadow-glow` | Accent glow |
| `--t1-logo-on-dark`, `--t1-logo-on-light` | `display` of the two default logo variants (Team1Wordmark, Team1Symbol); swapped per theme so the logo follows the nearest `data-theme` |
| `--t1-font-sans` | Text font stack |
| `--t1-font-heading` | Heading font stack |
| `--t1-font-mono` | Monospace font stack |
| `--t1-radius-chip` | Radius of chips and small tags |
| `--t1-radius-control` | Radius of inputs, menus and other controls |
| `--t1-radius-button` | Radius of buttons and icon buttons (8px by default, pill in the round preset) |
| `--t1-radius-pill` | Badges, chips, segmented controls (4px by default, pill in the round preset) |
| `--t1-radius-card` | Radius of cards and dialogs |
| `--t1-text-display` | Fluid display heading size (`text-display`) |
| `--t1-h-xs` | Control height `xs` (32px): sub-items of a compact `SidebarNav` |
| `--t1-h-sm` | Control height `sm` |
| `--t1-h-md` | Control height `md` |
| `--t1-h-lg` | Control height `lg` |
| `--t1-z-sticky` | Z-index of sticky headers and columns (`z-(--t1-z-sticky)`) |
| `--t1-z-bar` | Z-index of fixed bars and sidebars |
| `--t1-z-overlay` | Z-index of dialogs, drawers, popups and toasts |
| `--t1-duration` | Transition duration |
| `--t1-duration-fast` | Popup enter/exit duration (popover, menu, tooltip, combobox) |
| `--t1-ease` | Transition easing |

Example: a rounder, blue-accented variant in your own stylesheet, after the theme import.

```css
:root {
  --t1-radius-control: 9999px;
  --t1-accent: var(--t1-info);
}
```

## Migration aliases

`brand-50`, `brand-400`, `brand-500`, `brand-600` and `brand-700` exist as Tailwind colours (`bg-brand-500` …) so apps that used a brand scale keep working while they migrate. They map to `accent-soft`, `fg-accent`, `accent`, `accent-hover` and `accent-active`. New code uses the accent names.

## Safe-area utilities

`pt-safe` and `pb-safe` pad by `env(safe-area-inset-top)` and `-bottom` (0 where there is no inset), for sticky bars and sheets in a PWA with `viewportFit: 'cover'`. `AppShell` already applies them to its header, sidebar and drawer.
