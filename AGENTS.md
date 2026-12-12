# Team1 UI

`@avalancheteam1/ui`: the Team1 React component library (Base UI primitives, Tailwind CSS 4, one theme file), with a demo site and agent-readable docs. This file is for people and agents who change the library. `packages/ui/DESIGN.md` is the rule book for apps that use it; read its Rules section first, it applies here too.

## Stack

- **Runtime**: Node 24+, **pnpm only** (do not use npm or yarn; `engine-strict` is on).
- **Library**: React 19, `@base-ui/react` primitives, Tailwind CSS 4, `class-variance-authority`, `cn()` from `packages/ui/src/utils.ts` (clsx + tailwind-merge), `sonner` for toasts. **Do not add** Radix, Ariakit, framer-motion / motion, react-icons, Next.js or a router: `packages/ui/test/guards.test.ts` fails on them.
- **Icons**: `lucide-react`. Brand glyphs come from the optional peer `simple-icons`, only in the files listed in `OPTIONAL_PEER_FILES` in `guards.test.ts`.
- **Build**: tsup, ESM only, one entry per `packages/ui/src/*.tsx`, no barrel file.
- **Testing**: Vitest + Testing Library (jsdom) in `packages/ui/test`; Playwright + axe in `apps/docs/e2e` against the built docs site.
- **Docs site**: Vite, hash-routed, deployed as Cloudflare Workers static assets (`wrangler.jsonc`).

## Design Principles

- **Every component meets every requirement below.** There is no "simple component" exemption: a rule that 113 components follow and one does not is a bug in that one.
- **A rule only holds if a test enforces it.** Rules that lived only in prose drifted (callback names, label props, direction classes) until each got a guard; rules that always had one did not (colours, exports, shape). When you add a rule, add its guard to `packages/ui/test/guards.test.ts` in the same change.
- **No app assumptions.** The library never imports a router, a data layer or a framework. Navigation goes through a `render` prop.
- **A redesign is one file.** Every colour, radius, font, height and shadow is a `--t1-*` property in `packages/ui/src/theme.css`.

## Architecture

- `packages/ui/src/<name>.tsx`: one public entry per file, matched by an `exports` entry in `packages/ui/package.json`. Starts with `'use client'` when it uses hooks or context. A file without `'use client'` is usable from a Server Component, so it imports only components and types from a client file, never a function or constant (guarded in `guards.test.ts`).
- `packages/ui/src/<name>/` and `packages/ui/src/internal/`: helpers. They are **inlined into every entry that imports them**, so never put `createContext` or a module-level singleton there; shared state belongs in a top-level entry. A pure cache (a memo that is only rebuilt when it exists twice) is fine and says so in a comment.
- `packages/ui/src/labels.tsx`: `defaultLabels` (every default string), `LabelsProvider`, `useLabels`, `useLocale`.
- `packages/ui/src/field.tsx`: `Field` and the wiring hooks `useFieldControlProps` / `useFieldGroupProps` that give a control its label, description, error, `name`, `required` and `disabled`.
- `packages/ui/src/theme.css`: tokens and their Tailwind mapping. Dark is the default, `data-theme="light"` switches, `data-shape="round"` is the rounder preset (sharp is the default).
- `packages/ui/DESIGN.md`, `packages/ui/COMPONENTS.md` (the component index) and `packages/ui/docs/<name>.md`: shipped in the package. `test/coverage.test.ts` and `test/docs-props.test.ts` check them against the source.
- `apps/docs/src/examples/<name>.tsx`: the demo page of a component; every export ending in `Example` is rendered with its source.
- **New component**: `pnpm --filter @avalancheteam1/ui new-component <kebab-name> "<description>"` creates source, docs page, example and test and adds the `exports` entry and the COMPONENTS.md row. Replace the row's `Also: TODO.` with at least three other words an app would search for ("modal", "repeat", "leaderboard"): agents in the apps find components through this index (guarded in `coverage.test.ts`).
- **Checks**: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, then `pnpm --filter docs test:e2e` (needs the build). `pnpm test` builds the library once with tsup, so it takes a few minutes.

## Conventions

These are requirements for every new or changed component, not suggestions. The review checklist at the end of this section is the same list as questions.

### API

- **Value callbacks are `onValueChange`.** `onChange` is only for a prop that receives a DOM event (guarded in `guards.test.ts`). Validity is `invalid`. Open state is `open` / `defaultOpen` / `onOpenChange`.
- **Controlled and uncontrolled both work.** Use `useControlled` from `src/internal/use-controlled.ts`; `null` is a valid controlled value.
- **Always accept `className`** and merge it with `cn()`; spread the remaining props of the rendered element; pass `ref` through.
- **Form controls are Field-aware.** Use the hooks from `field.tsx`. A control with a `name` submits with the form: render `HiddenInput` from `src/internal/hidden-input.tsx` for custom widgets.
- **Async handlers show their state.** A prop that may return a promise (`onSave`, `onUpload`, `onConfirm`) gets a pending state and a visible, announced error state. Never swallow a rejection.
- **No `console.*` in `src`.** Development warnings go through `warnOnce` from `src/internal/dev.ts`.
- **No new dependency** without asking first. An optional peer is loaded on demand and only from its listed files.

### Styling

- **Theme utilities only**: `bg-surface`, `text-fg-muted`, `border-border`, `text-tone-danger`, `rounded-control`, `h-control-md`. No hex, `rgb()`, `hsl()`, Tailwind palette classes or the `dark:` variant.
- **Pill shapes use `rounded-pill` or `rounded-button`**, never `rounded-full`, so the sharp preset reaches them. The exceptions are listed in `test/shape.test.ts`.
- **Layers use the z-index tokens** (`z-(--t1-z-overlay)`), never a raw `z-50`.
- **Popups use `popupMotion`** from `src/internal/motion.ts`; transitions use `duration-(--t1-duration)` and `ease-t1`.

### Strings and locale

- **No hard-coded user-visible string**, including `aria-label`, `title`, `placeholder` and screen-reader-only text. Add the English default to `defaultLabels` under the component's namespace and read it with `useLabels`.
- **Every component with default strings takes `labels?: LabelsOf<'namespace'>`** and passes it on: `useLabels('namespace', labels)`. Do not add new flat props such as `closeLabel`; the existing ones are deprecated aliases and go in the third argument of `useLabels`. A wrapper forwards `labels` to the component it wraps. Guarded in `guards.test.ts`. A key that a wrapper only forwards has no default of its own, so a provider's translation of the wrapped component still gets through (tested per component, not by the guard).
- **Text with a number or a name in it is a function label**, for example `(n: number) => string`, so a translation can reorder and pluralise. Never build a sentence from fragments or append an English `s`.
- **Dates and numbers go through `Intl` with `useLocale()`**. No hard-coded `'en'` or `'en-US'`.

### Accessibility (WCAG 2.2 AA)

- **Every control has an accessible name**: from `Field`, from visible text, or a required `aria-label` enforced in the props type. Warn in development with `useNameCheck` when it is missing.
- **Everything a mouse can do, a keyboard can do.** That includes drag and drop, hover-only content, pinned tooltips and resize handles. Clickable things are `Button` (`variant="plain"` for custom shapes) or `IconButton`, not a raw `<button>` and never a `<div onClick>`.
- **Focus is always visible.** Use `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`. A composite control whose inner input has `outline-none` must show the ring on its wrapper with `has-[:focus-visible]:`. Overlays trap focus and return it to the trigger (Base UI does this; do not break it).
- **Changes are announced**: results and status through `role="status"` or `aria-live="polite"`, errors through `role="alert"`. Decorative icons get `aria-hidden="true"`.
- **Never colour alone.** A selected, invalid or status state also has a shape, icon, text or weight cue, and a `forced-colors:` rule when it is drawn only with a background.
- **Small screens keep the content.** Whatever is hidden at a breakpoint must stay reachable and named for assistive technology in the layout that replaces it. Touch targets are at least 44px; extend a small icon's hit area (`after:absolute after:-inset-3`).
- **Reduced motion**: every transition and keyframe animation has a `motion-reduce:` counterpart.
- **Semantic elements first**: `nav`, `ol`, `dl`, `time`, headings through `Heading`. Add ARIA only where no element fits, and do not re-add what a Base UI part already provides.

### Browser page translation

Translators (Chrome, Edge, Safari, Firefox) replace text nodes with `<font>` elements that React does not know about. An insert or removal next to such a node throws and blanks the page; a text update silently does nothing. Components must keep working on a translated page.

- **Text that React changes, adds or removes while it has siblings sits in its own element.** Write `<span>{count}</span>`, not a bare `{count}` next to an icon or other text.
- **Text that swaps gets a `key`** equal to the text (`<span key={text}>{text}</span>`), so React replaces the element instead of writing into a detached node.
- **Never branch between an element and a bare string** (`cond ? <span>…</span> : text`) and never render `{cond && 'text'}` beside siblings.
- **Mark what must not be translated with `translate="no"`**: addresses, hashes, ids, codes, URLs, emails, handles, copied values, `<kbd>` shortcuts, `<code>`, initials, brand names, and lone date abbreviations from `Intl` in a fixed-size box ("Thu", "Sat", "May" are mistranslated without context).
- **Never read rendered text back from the DOM** (`textContent`, `innerText`) for logic, matching or copying. Use the value from props or state.
- **Leave room**: translated text is often 30 to 40 percent longer. No fixed widths around text; `truncate` needs a way to read the full value.
- **`Button` already does this for its children** with `textRuns` from `src/utils.ts` (one keyed span per run of text). Use `textRuns` for any other flex container that takes mixed children; do not wrap each string separately, that splits a sentence into flex items.
- **Checked by** `packages/ui/test/translate.test.tsx` (add your component when it changes text next to elements) and `apps/docs/e2e/translate.spec.ts`, which simulates translation on every docs page and fails on any page error.
- **Try it by hand** with the Translate button in the toolbar of the docs demo apps (`TranslateButton`): it rewrites the page the way a browser translator does, with the browser's own Translator API.

### Right-to-left

- **Logical utilities only**: `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s-`, `rounded-e-`. Physical ones (`ml-`, `pr-`, `left-`, `text-left`, `border-l`) are allowed only for things that are physical by nature (centering with `left-1/2 -translate-x-1/2`, a drawer's `left` / `right` side) and need a line in the allow-list of the guard in `guards.test.ts`.
- **Directional icons mirror** (`rtl:-scale-x-100`): back, next, previous, breadcrumb and "see all" arrows. Other icons do not.
- **Horizontal transforms and scroll maths are direction-aware**: an `rtl:` variant for `translate-x-*`, and no assumption that `scrollLeft` grows to the right or that ArrowRight means "next". Read the direction with `isRtl(el)` from `src/utils.ts`, never from a new prop.
- **Sides are logical**: use `side="start"` / `"end"` on Drawer and `inline-start` / `inline-end` on Menu. Base UI primitives get the direction from `LabelsProvider` (`dir` prop, else `<html dir>`).
- **Code-like values stay left-to-right**: `dir="ltr"` together with `translate="no"` on addresses, URLs and codes.
- **Checked by** the guard and `apps/docs/e2e/rtl.spec.ts`; add a case there for new direction-dependent behaviour.

### Robustness

- **Render is pure and server-safe.** No `window`, `document`, `navigator`, `localStorage`, `Date.now()`, `new Date()` or `Math.random()` during render; read them in an effect or with `useSyncExternalStore`.
- **Bad data does not crash.** An invalid `Date`, `NaN`, an empty array, a missing key, a malformed locale or a very long string renders a fallback. One bad list item must not take down the list. A date that comes from props is formatted with `formatDate`, `formatDateTime` or `toIso` from `src/utils.ts`, never with a bare `toISOString()` or `Intl` `format`.
- **Effects clean up**: timers, listeners, observers and object URLs. A late promise must not overwrite newer state.
- **IME**: an Enter handler checks `isComposing` from `src/internal/is-composing.ts`.

### Tests and docs

- **Every component has behaviour tests** in `packages/ui/test`: its states, its keyboard interaction and its edge cases, not only that it renders. A test for a fix must fail without the fix: check that once.
- **Interaction that only a browser shows** (focus rings, container queries, phone layouts, translation, direction) is covered in `apps/docs/e2e`.
- **`docs/<name>.md` lists every prop**; the example in `apps/docs/src/examples/<name>.tsx` shows the main use and each important state.
- **A scoped lint disable needs its reason** as a comment in `eslint.config.js`.

### Review checklist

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

# Basic Behaviour

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Don'ts

- No em dashes (—) in anything you write. Use a hyphen (-), comma, colon, or parentheses instead.
- No filler or pleasantries ("Great question!", "You're absolutely right"). Keep answers short and precise.
- No git commands or commits unless explicitly asked. The user handles git.
