# ToggleChip

`import { ToggleChip } from '@avalancheteam1/ui/toggle-chip'`

Pill-shaped on/off filter chip, either a toggle button or a link.

**Toggle** (no `href`, no `render`): a Base UI `Toggle` with `aria-pressed`. Props of Base UI `Toggle` (`pressed`, `defaultPressed`, `onPressedChange`, `value`, `disabled`).

**Link** (`href` or `render`): an `<a>` to the URL with the filter applied, so the filter is shareable, works without JavaScript and opens in a new tab. Takes the attributes of `<a>`.

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `indicator` | `boolean` | `true` | A check mark while pressed or active, so the state is not colour-only. |
| `href` | `string` | | Makes the chip a link. |
| `render` | element | | Your router's link, e.g. `render={<Link to="?category=defi" />}`; makes the chip a link. |
| `active` | `boolean` | `false` | Link only: the link points at the current state. Sets `aria-current="page"` and the pressed look. |

The props are a union: a link chip cannot take `pressed`, `defaultPressed` or `onPressedChange`, and `active` only goes with `href` or `render`. TypeScript picks the link branch for an inline event handler (`onClick={(e) => ...}`) only when `href` is a string literal; with `render` or a computed `href`, type the parameter (`e: MouseEvent<HTMLAnchorElement>`).

`active` sets `aria-current="page"` because an active filter link points at the page being shown. When a multi-select chip's link toggles its filter off (the href is a different page), pass `aria-current="true"` to say "the current item in this set" instead.

```tsx
<ToggleChip defaultPressed>Defi</ToggleChip>

<nav aria-label="Category">
  <ul className="flex flex-wrap gap-2">
    <li><ToggleChip href="?category=defi" active>Defi</ToggleChip></li>
    <li><ToggleChip href="?category=gaming">Gaming</ToggleChip></li>
  </ul>
</nav>
```

Do not put link chips in a `ToggleChipGroup`: that is a toggle group with a value and arrow-key focus, made for buttons. Put link chips in a `<nav aria-label>` with a list, as above; links are reached with Tab.
