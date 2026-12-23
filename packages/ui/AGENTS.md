# Component library (`packages/ui`)

Requirements for every new or changed component. The review checklist at the end is the same list as questions. "Guarded" means a test in `test/` fails when the rule is broken; without a file name it is `test/guards.test.ts`. Paths are relative to `packages/ui`, except `apps/docs/...`.

## Structure

- **Entries**: `src/<name>.tsx` is one public entry, matched by an `exports` entry in `package.json`. ESM only, no barrel file. It starts with `'use client'` when it uses hooks or context. A file without `'use client'` is usable from a Server Component, so it imports only components and types from a client file, never a function or constant (guarded).
- **Helpers** in `src/<name>/` and `src/internal/` are inlined into every entry that imports them. Never put `createContext` or a module-level singleton there, because each entry would get its own copy; shared state belongs in a top-level entry. A pure cache (only rebuilt when it exists twice) is fine and says so in a comment.
- **Labels**: `src/labels.tsx` has `defaultLabels` (every default string), `LabelsProvider`, `useLabels` and `useLocale`.
- **Fields**: `useFieldControlProps` / `useFieldGroupProps` in `src/field.tsx` give a control its label, description, error, `name`, `required` and `disabled`.
- **Theme**: `src/theme.css` holds the tokens and their Tailwind mapping. Dark is the default, `data-theme="light"` switches; sharp is the default shape, `data-shape="round"` is the rounder preset.
- **Shipped docs**: `DESIGN.md`, `COMPONENTS.md` (the component index) and `docs/<name>.md` are published in the package, so write them for app developers. `test/coverage.test.ts` and `test/docs-props.test.ts` check them against the source.
- **New component**: the `new-component` script (command in the root `AGENTS.md`) creates source, docs page, example and test and adds the `exports` entry and the `COMPONENTS.md` row. Replace the row's `Also: TODO.` with at least three other words an app would search for ("modal", "repeat", "leaderboard"), because agents in the apps find components through this index (guarded in `test/coverage.test.ts`).

## API

- **Value callbacks are `onValueChange`.** `onChange` is only for a prop that receives a DOM event (guarded). Validity is `invalid`. Open state is `open` / `defaultOpen` / `onOpenChange`.
- **Controlled and uncontrolled both work.** Use `useControlled` from `src/internal/use-controlled.ts`; `null` is a valid controlled value.
- **Always accept `className`** and merge it with `cn()`; spread the remaining props of the rendered element; pass `ref` through.
- **Form controls are Field-aware** through the hooks from `src/field.tsx`. A control with a `name` submits with the form: render `HiddenInput` from `src/internal/hidden-input.tsx` for custom widgets.
- **Async handlers show their state.** A prop that may return a promise (`onSave`, `onUpload`, `onConfirm`) gets a pending state and a visible, announced error state. Never swallow a rejection.
- **No `console.*` in `src`.** Development warnings go through `warnOnce` from `src/internal/dev.ts`.
- **Optional peers** are loaded on demand and imported only from the files in `OPTIONAL_PEER_FILES` and `OPTIONAL_PEER_DIRS` (guarded, except `recharts` and the fonts). Brand glyphs come from the optional peer `simple-icons`, all other icons from `lucide-react`.

## Styling

- **Theme utilities only**: `bg-surface`, `text-fg-muted`, `border-border`, `text-tone-danger`, `rounded-control`, `h-control-md`. No hex, `rgb()`, `hsl()`, Tailwind palette classes or the `dark:` variant (guarded).
- **Pill shapes use `rounded-pill` or `rounded-button`**, never `rounded-full`, so the sharp preset reaches them. The exceptions are listed in `test/shape.test.ts`.
- **Layers use the z-index tokens** (`z-(--t1-z-overlay)`), never a raw `z-50`.
- **Popups use `popupMotion`** from `src/internal/motion.ts`; other transitions use `duration-(--t1-duration)` and `ease-t1`.

## Strings and locale

- **No hard-coded user-visible string**, including `aria-label`, `title`, `placeholder` and screen-reader-only text. Add the English default to `defaultLabels` under the component's namespace and read it with `useLabels`.
- **Every component with default strings takes `labels?: LabelsOf<'namespace'>`** and passes it on: `useLabels('namespace', labels)` (guarded). Do not add flat props such as `closeLabel`; the existing ones are deprecated aliases and go in the third argument of `useLabels`.
- **A wrapper forwards `labels`** to the component it wraps. A key it only forwards has no default of its own, so a provider's translation of the wrapped component still gets through. The guard does not cover this: test it per component.
- **Text with a number or a name in it is a function label**, for example `(n: number) => string`, so a translation can reorder and pluralise. Never build a sentence from fragments or append an English `s`.
- **Dates and numbers go through `Intl` with `useLocale()`**. No hard-coded `'en'` or `'en-US'` (guarded, as are `toLocale*String` and `localeCompare` without a locale).

## Accessibility (WCAG 2.2 AA)

- **Every control has an accessible name**: from `Field`, from visible text, or a required `aria-label` enforced in the props type. Warn in development with `useNameCheck` (`src/field.tsx`) when it is missing.
- **Everything a mouse can do, a keyboard can do**, including drag and drop, hover-only content, pinned tooltips and resize handles. Clickable things are `Button` (`variant="plain"` for custom shapes) or `IconButton`, not a raw `<button>` and never a `<div onClick>`.
- **Focus is always visible**: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`. A composite control whose inner input has `outline-none` shows the ring on its wrapper with `has-[:focus-visible]:`. Overlays trap focus and return it to the trigger (Base UI does this; do not break it).
- **Changes are announced**: results and status through `role="status"` or `aria-live="polite"`, errors through `role="alert"`. Decorative icons get `aria-hidden="true"`.
- **Never colour alone.** A selected, invalid or status state also has a shape, icon, text or weight cue, and a `forced-colors:` rule when it is drawn only with a background.
- **Small screens keep the content.** Whatever is hidden at a breakpoint stays reachable and named for assistive technology in the layout that replaces it. Touch targets are at least 44px; extend a small icon's hit area (`after:absolute after:-inset-3`).
- **Reduced motion**: every transition and keyframe animation has a `motion-reduce:` counterpart.
- **Semantic elements first**: `nav`, `ol`, `dl`, `time`, headings through `Heading`. Add ARIA only where no element fits, and do not re-add what a Base UI part already provides.

## Browser page translation

Translators (Chrome, Edge, Safari, Firefox) replace text nodes with `<font>` elements that React does not know about. An insert or removal next to such a node throws and blanks the page; a text update silently does nothing. Components must keep working on a translated page.

- **Text that React changes, adds or removes while it has siblings sits in its own element.** Write `<span>{count}</span>`, not a bare `{count}` next to an icon or other text.
- **Text that swaps gets a `key`** equal to the text (`<span key={text}>{text}</span>`), so React replaces the element instead of writing into a detached node.
- **Never branch between an element and a bare string** (`cond ? <span>…</span> : text`) and never render `{cond && 'text'}` beside siblings.
- **Mixed children in a flex container** go through `textRuns` from `src/utils.ts` (one keyed span per run of text); `Button` already does this. Do not wrap each string separately, that splits a sentence into flex items.
- **Mark what must not be translated with `translate="no"`**: addresses, hashes, ids, codes, URLs, emails, handles, copied values, `<kbd>` shortcuts, `<code>`, initials, brand names, and lone date abbreviations from `Intl` in a fixed-size box ("Thu", "Sat", "May" are mistranslated without context).
- **Never read rendered text back from the DOM** (`textContent`, `innerText`) for logic, matching or copying. Use the value from props or state.
- **Leave room**: translated text is often 30 to 40 percent longer. No fixed widths around text; `truncate` needs a way to read the full value.
- **Tests**: add your component to `test/translate.test.tsx` when it changes text next to elements. `apps/docs/e2e/translate.spec.ts` simulates translation on every docs page and fails on any page error. By hand: the Translate button in the toolbar of the docs demo apps.

## Right-to-left

- **Logical utilities only**: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s-`, `rounded-e-` (guarded). Physical ones (`ml-`, `pr-`, `left-`, `text-left`, `border-l`) are only for things that are physical by nature, such as a drawer's `left` / `right` side, and need a line in the guard's allow-list. Centering with `left-1/2 -translate-x-1/2` passes without one.
- **Directional icons mirror** (`rtl:-scale-x-100`): back, next, previous, breadcrumb and "see all" arrows. Other icons do not.
- **Horizontal transforms and scroll maths are direction-aware**: an `rtl:` variant for `translate-x-*`, and no assumption that `scrollLeft` grows to the right or that ArrowRight means "next". Read the direction with `isRtl(el)` from `src/utils.ts`, never from a new prop.
- **Sides are logical**: `side="start"` / `"end"` on Drawer and `inline-start` / `inline-end` on Menu. Base UI primitives get the direction from `LabelsProvider` (`dir` prop, else `<html dir>`).
- **Code-like values stay left-to-right**: `dir="ltr"` together with `translate="no"` on addresses, URLs and codes.
- **Tests**: add a case to `apps/docs/e2e/rtl.spec.ts` for new direction-dependent behaviour.

## Robustness

- **Render is pure and server-safe.** No `window`, `document`, `navigator`, `localStorage`, `Date.now()`, `new Date()` or `Math.random()` during render; read them in an effect or with `useSyncExternalStore`.
- **Bad data does not crash.** An invalid `Date`, `NaN`, an empty array, a missing key, a malformed locale or a very long string renders a fallback. One bad list item must not take down the list. A date that comes from props is formatted with `formatDate`, `formatDateTime` or `toIso` from `src/utils.ts`, never with a bare `toISOString()` or `Intl` `format`.
- **Effects clean up**: timers, listeners, observers and object URLs. A late promise must not overwrite newer state.
- **IME**: an Enter handler checks `isComposing` from `src/internal/is-composing.ts`.

## Tests and docs

- **Every component has behaviour tests** in `test/` (Vitest, Testing Library, jsdom): its states, its keyboard interaction and its edge cases, not only that it renders. A test for a fix must fail without the fix: check that once.
- **Interaction that only a browser shows** (focus rings, container queries, phone layouts, translation, direction) is covered in `apps/docs/e2e` (Playwright, axe).
- **`docs/<name>.md` lists every prop** (guarded in `test/docs-props.test.ts`, except `className` and `children`); the example in `apps/docs/src/examples/<name>.tsx` shows the main use and each important state.

## Review checklist

Ask these of every new or changed component, and report an issue only with a `path:line`:

1. API: `onValueChange`, `invalid`, `labels`, `className`, controlled and uncontrolled, Field-aware, `name` submits?
2. Strings: any literal a user can see or hear outside `defaultLabels`? Any sentence built from fragments?
3. Keyboard: can every action be done without a pointer, and is focus visible the whole way?
4. Screen reader: name, role, state, announcements; still complete at phone width?
5. Translation: any text React changes or removes next to siblings without its own element? Missing `translate="no"`?
6. Direction: any physical class, unmirrored arrow or left-to-right scroll maths?
7. Robustness: server-safe render, bad data, cleanup, races, IME?
8. Motion and contrast: `motion-reduce:`, `forced-colors:`, tokens only?
9. Tests and docs: behaviour tested, props table complete, example current?
10. Is there a new rule here that needs a guard test?
