# Team1 UI review, round 3

State reviewed: the tree on branch `review-fixes` (over `44e553b`), 2026-12-12, after the fix pass for the items left open in round 2 and one follow-up pass. Rounds 1 and 2 are `REVIEW.md` and `REVIEW-2.md`.

## How to read this file

| Part | Author | Status |
| --- | --- | --- |
| 1. What changed and whether it holds | Main reviewer (Fable) | Checked by running the suite, the translation sweep and browser measurements myself |
| 2. Review of the fix pass | One reviewer over the 16 fixes | Written **before** the follow-up pass; part 1 says what happened to each finding |
| 3. Components A to Z | One Haiku reviewer per component (114) | Also written **before** the follow-up pass. Unverified except the 5 high findings, checked in part 1 |

## Summary

The items round 2 left open are fixed, and the three I had measured in the browser are confirmed fixed by measurement. The review of the fix pass found no wrong fix and nothing of high severity, but 6 medium gaps, one of them a break the fix itself introduced (`DetailList`). A follow-up pass closed them. No confirmed high-severity finding is open. What remains is medium and low polish, listed at the end of part 1.

---

# Part 1. What changed and whether it holds

## The 16 fixes

| # | Fix | Verdict of the fix review | After the follow-up |
| --- | --- | --- | --- |
| 1 | `NumberInput` shows a focus ring on its group | correct | unchanged |
| 2 | `DetailList layout="grid"` becomes two columns | correct with gaps: the new wrapper element broke two callers | wrapper removed; two columns from a grid template on the `<dl>` itself, no break for callers |
| 3 | `MonthCalendar` day name includes the event count | correct | event titles are now in the day's description too, so they are reachable on phones |
| 4 | `WorldMap` pinned tooltip reachable by keyboard | correct with gaps: Tab skipped the card | select now precedes the card, follows the pin, and lists every country when `pinOnClick` is set |
| 5 | `KanbanBoard` keyboard drop moves the picked-up card; no self-drop | correct | self-drop now has a test |
| 6 | `RecurrenceField`: number inputs can be cleared, end date can be cleared, summary is localisable | correct with gaps: the end mode ignored a loaded value | end mode derived from the value; "Ends" options are single labels |
| 7 | Invalid dates no longer crash `Timeline`, `DateTile`, `NotificationBell`, `CommentThread` | correct with gaps: date pickers and `MonthCalendar` still threw | date pickers, calendar grid, `MonthCalendar` and `CountrySelect` (malformed locale) now fall back |
| 8 | `DataTable` row click ignores inner controls | correct with gaps: not for a menu or dialog opened from a cell | portalled content covered |
| 9 | `Form` guards against double submit; reset clears dirty | correct | reset also clears validation errors |
| 10 | `HiddenInput` fires `input` when a list becomes empty | correct | unchanged |
| 11 | Labelled `Checkbox` and `Switch` keep the Field's error, description, required and disabled | correct | unchanged |
| 12 | Nested `data-theme="dark"` no longer resets shape and size tokens | correct | unchanged |
| 13 | ESLint preset: right entry names; hex rule spares prose | correct with gaps: `'Order #123456'` still flagged, `'1px solid #000'` missed | new pattern, 22 cases in the preset test |
| 14 | `labels` routes for `CopyField`, `ConfirmDialog`, `BulkActionModal` | correct with gaps: English defaults overrode a provider's translation | forwarded keys have no default of their own; three tests |
| 15 | Package: no `engines`, `prepack`, `default` export condition | correct | unchanged |
| 16 | GitHub Actions workflow | correct with gaps: ran twice per pull request push | runs on pull requests and on pushes to `main` |

## Checks, run independently of the fixers' reports

| Check | Result |
| --- | --- |
| `pnpm lint` | pass |
| `pnpm typecheck` | pass |
| `pnpm test` | 439 of 439 in `packages/ui` (69 files), 6 of 6 in `apps/docs` |
| `pnpm build` | pass |
| `pnpm --filter docs test:e2e` | 25 of 25 |
| Translation sweep on the final build | 117 pages, 413 clicks: 0 crashes, 18 stale texts (17 in example code, 1 an invisible character in Base UI's combobox status line), unchanged from round 2 |

Measured in the browser on the final build:

| Defect | Round 1 | Now |
| --- | --- | --- |
| `NumberInput` focus ring | group outline `none` | `solid 2px` |
| `DetailList` grid at 576px | one 576px column | `276px 276px` |
| Nested dark element under `data-shape="sharp"` | `--t1-radius-button: 9999px` | `12px`, same as the root |
| Nested dark element under a `:root` height override | `--t1-h-md: 44px` | `40px`, same as the root |

Not verified by anyone: the GitHub Actions workflow has never run, and its action versions (`@v4`) are unconfirmed. The first pull request or push to `main` is its first run.

## Are the tests real

The fix review read each new test against the old code. Most would fail on it. Where a test was missing or passed either way (items 3, 5, 6, 7, 14), the follow-up pass added or replaced it. For medium findings 1, 2, 3, 4 and 6 the fixer undid the fix once and confirmed that the test fails. I did not repeat that step myself.

## The third review's 5 high findings, checked

| Component | Finding | Verdict |
| --- | --- | --- |
| country-select | Malformed `locale` (`en_US`) throws in render | **Confirmed** in code and with `node`; medium. Fixed in the follow-up |
| month-calendar | Event titles unreachable below `sm` | **Confirmed**, the remainder of item 3; medium. Fixed in the follow-up |
| date-picker | Typing a date clears the value mid-entry | Low, as in rounds 1 and 2 (native date-input behaviour) |
| evm-address-input | Removed `onChange` alias "silently drops callbacks" | Rejected again: the intended breaking change, reported by TypeScript |
| list-state | `Error` object crashes | Rejected again: a type error in the caller |

## Counts over three rounds

| | Round 1 | Round 2 | Round 3 |
| --- | --- | --- | --- |
| Findings | 614 | 512 | 550 |
| High | 26 | 18 | 5 |
| Medium | 222 | 181 | 213 |
| Low | 366 | 313 | 332 |
| Translation findings | 104 | 60 | 44 |
| Translation crashes (measured) | 5 on 4 pages | 0 | 0 |
| Unit tests | 338 | 385 | 439 |
| End-to-end tests | 18 (no interaction) | 21 | 25 |

The total does not fall, and it should not be read as a quality measure: each of the 114 reviewers reports up to ten things and finds low-severity polish at the same rate every round (docs wording, a missing test, a prop not in a table). The reviewers judged 62 of the 569 round 2 findings fixed. The numbers that follow the work are the high count, the measured crashes and the test counts.

## Breaking changes in this pass

In addition to those listed in `REVIEW-2.md`:

- `RecurrenceField` labels `never`, `after`, `onDate` are now `endsNever`, `endsAfter`, `endsOnDate`; `unit` and `summary` are new function labels. `MonthCalendar` gained `dayWithEvents`. Only an app that passes a complete custom labels object is affected.
- Clicks on a control inside a clickable `DataTable` row no longer trigger `onRowClick`.
- A labelled `Checkbox` or `Switch` inside a `Field` now takes the Field's error, required and disabled state.
- The package `exports` use the `default` condition instead of `import`. Bundlers and Node resolve both the same way.

## Still open

Nothing confirmed at high severity. Known and deliberately left:

1. **CI has never run.** Confirm the first run and pin the action versions.
2. **Stale text in the docs examples** (17 places such as `<p>Value: {value}</p>`). The library is fine; the examples show a pattern DESIGN.md now advises against, so they should be changed to match.
3. **Hex lint rule trade-offs:** `'see #fff'` in prose is not caught, and `'Order: #123'` is flagged.
4. **Typing in the date field** clears the value while the entry is incomplete (native behaviour of `<input type="date">`).
5. **About 210 medium findings in part 3 are unverified.** From the samples in round 1 (4 of 5 confirmed) most are real but small: missing tests, docs gaps, edge cases. They are best worked through per component when that component is next touched, using the checklist in `AGENTS.md`.

---

# Part 2. Review of the fix pass

Written before the follow-up pass. Every finding below was then addressed (part 1 says how), with one exception: the Checkbox and Switch test still does not assert that the Field's error text is in the control's description.


Scope: the last layer of the uncommitted tree over `44e553b` (files touched after `REVIEW-2.md` was written, 09:59 to 10:08). Read-only review. Nothing was edited.

Result: 8 items correct, 8 correct with gaps, 0 wrong. No high finding. 6 medium, 18 low.

### Verdict per item

| # | Item | Verdict | Test real (fails on the old code)? |
| --- | --- | --- | --- |
| 1 | NumberInput focus ring | correct | Yes. e2e reads the group's computed outline after Tab; old value was `none` |
| 2 | DetailList wrapper | correct with gaps | e2e yes (one implicit column before). Unit test checks structure only |
| 3 | MonthCalendar day label | correct | Label: yes (unit and e2e at 390px). "Invalid event date" test: no, the old code did not throw either |
| 4 | WorldMap keyboard pin | correct with gaps | Yes. Old code rendered no select without `onSelect` |
| 5 | Kanban `kb.id`, self-drop | correct | Keyboard: yes (old code moved card 2). Self-drop: no test |
| 6 | RecurrenceField | correct with gaps | Interval and UNTIL emission: yes. End-mode state: not tested, and wrong for a loaded value |
| 7 | Invalid dates | correct with gaps | Timeline, DateTile, NotificationBell: yes. comment-thread, `toInputValue`, `toIso`: none |
| 8 | DataTable row click | correct with gaps | Yes for an inline button. Portalled content not covered |
| 9 | Form double submit, reset | correct | Yes, both halves |
| 10 | HiddenInput anchor | correct | Yes. Also asserts `disabled` and an empty `FormData` |
| 11 | Checkbox / Switch in a Field | correct | Yes. Does not assert that the error text is in the description |
| 12 | theme.css `:root` block | correct | Yes. e2e reads `--t1-radius-button` on a nested dark element (was `9999px`) |
| 13 | ESLint preset | correct with gaps | Map: yes. Hex: yes for the 10 cases, but the cases miss the remaining false positives and negatives |
| 14 | Labels | correct with gaps | No test at all for the new keys or the comparison |
| 15 | package.json | correct | Covered by `coverage.test.ts` (not run here) |
| 16 | CI workflow | correct with gaps | Cannot be tested locally; never ran |

Answers to the questions asked:

- Item 2, `rows` layout: unaffected in itself (items query the wrapper, which has the same width as the `<dl>`). But both in-repo callers that style the items through `className` use `rows` and are now broken, see M1.
- Item 6, resync: `NumberDraft` is fine (draft is dropped on blur). The end mode is not: it is never derived from `value`, see M2.
- Item 10: `FormData` is unchanged (disabled inputs are not submitted; the test asserts it). `form.elements[name]` and `querySelector('input[name=…]')` now return the disabled anchor with value `''` where they returned nothing before. No library code depends on it. The dispatch on a disabled input works: only user clicks are blocked on disabled controls, not scripted `input` events.
- Item 11: the error is announced once. `Field` renders one `role="alert"`; the labelled control only references it through `aria-describedby`. `CheckboxList` wraps its checkboxes in `FieldReset`, so list options do not pick up the Field's `required` or error.
- Item 12: `:root` and `[data-shape="sharp"]` have the same specificity (0,1,0), `:root` (line 111) comes first, so sharp wins on `<html>`. A consumer `:root { --t1-h-md: 40px }` after the import still wins and now survives a nested `data-theme="dark"`. Unchanged limits: an override placed before the import or inside `@layer` loses to the unlayered library rule.
- Item 15: nothing else reads the `import` condition. `tsup.config.ts` reads only `dependencies` and `peerDependencies`; the docs app and `tsconfig` alias to `src`; README does not mention it. `coverage.test.ts:57` and `scripts/new-component.ts:80` are updated.

### Findings

#### Medium

- **[medium][item 2] `className` moved to the wrapper breaks callers that style the items** - `packages/ui/src/detail-list.tsx:28-29`, `apps/docs/src/apps/class-booking.tsx:589`, `apps/docs/src/apps/class-booking.tsx:960` - both callers pass `[&>div]:grid-cols-[…]` to set the label column. `&>div` used to match the `DetailItem` rows; now the wrapper's only child is the `<dl>`, so the selectors match nothing. The "Preview" card (line 960) loses its forced two-column rows and stacks label over value, the agenda (line 589) loses the 8rem column. Also: `className` and the rest props / `ref` now land on different elements (`<DetailList hidden className="mt-3">` leaves a margin behind), and the `<dl>` classes (`gap-*`, `divide-*`) can no longer be overridden because they are not passed through `cn()`. This is a breaking change for apps and is not in the "Breaking changes" list. **Fix (minimal):** change the two callers to `[&>dl>div]:…` and add the change to the breaking-changes list. **Fix (no break, untested):** drop the wrapper and the container query for `grid` and keep everything on the `<dl>`: `grid-cols-[repeat(auto-fill,minmax(max(13.25rem,calc(50%-0.75rem)),1fr))]` gives one column below 28rem and never more than two.

- **[medium][item 6] End mode lives in local state that is never derived from `value`** - `packages/ui/src/recurrence-field.tsx:142-143` - `useState('never')` and `end = r.count ? 'count' : r.until ? 'until' : mode`. Two failures: (a) a rule loaded with `UNTIL` (editing an existing event, the normal case): clearing the date emits a rule without `UNTIL`, `mode` is still `'never'`, so the date input disappears and the select jumps to "Never". The comment on line 141 promises the opposite; it only holds when the user picked "On date" in the select during this mount. (b) after the user picked "After" or "On date", an outside change to a rule without an end (reset, loading another record into the same form) leaves `mode` stale: the select shows "Ends: After" with a count of 1 (`r.count ?? 1`, line 197) while the rule and the summary have no end. The new test uses a fixed `value`, so it sees neither. **Fix:** keep only what the value cannot express, and tie it to the value: `const [emptyUntilAt, setEmptyUntilAt] = useState<string | null>()`; in the date `onChange` compute `next = formatRRule({ ...r, until: … , count: undefined })`, call `setEmptyUntilAt(e.target.value ? undefined : next)` and `onValueChange(next)`; `end = r.count ? 'count' : r.until || emptyUntilAt === value ? 'until' : 'never'`. Any outside change drops it without an effect. Add a test with a stateful harness (load `…;UNTIL=20250101`, clear the date, expect the date input to remain; then set a new value from outside, expect "Never").

- **[medium][item 8] Clicks inside portalled content of a cell still fire `onRowClick`** - `packages/ui/src/data-table.tsx:403-406` - React events bubble through portals along the React tree. For a click on a `MenuItem` (or a `ConfirmDialog` button, or a dialog backdrop) opened from a cell, `closest()` finds the control, but `event.currentTarget.contains(hit)` is false because the popup is outside the `<tr>`, so the function returns false and the row click runs. A row-actions menu in a clickable row is the most common case for this guard. `menu.tsx`, `dialog.tsx` and `popover.tsx` do not stop propagation. Read in code, not run. **Fix:** first line of `clickStartedInControl`: `if (!event.currentTarget.contains(event.target as Node)) return true`. Add `[role=link], [role=tab], [role=option], [role=radio], summary, [contenteditable]` to the selector while there. Add a test with a `Menu` in a cell.

- **[medium][item 14] CopyField now forces its own English default over the provider's `copyButton` strings** - `packages/ui/src/copy-field.tsx:30`, `packages/ui/src/labels.tsx:59` - `labels={{ copied: l.copied, failed: l.failed }}` always carries a value, because `copyField.copied` / `failed` got English defaults. At `44e553b` CopyField passed nothing, so a provider that translated only `copyButton: { copied, failed }` was honoured. That app now shows "Copied" / "Copy failed" in every CopyField. ConfirmDialog and BulkActionModal avoid the same trap with a second mechanism, the comparison against the English default (`confirm-dialog.tsx:92`, `bulk-action-modal.tsx:100`), and that one breaks the documented precedence: `labels={{ close: 'Close' }}` on one dialog, or `confirmDialog: { close: 'Close' }` in a provider, is treated as "not set" and loses to the provider's `dialog.close`. **Fix (one mechanism for all three):** a wrapper key that only forwards has no default: `close: undefined as string | undefined` in `confirmDialog` and `bulkActionModal`, `copied` / `failed` likewise in `copyField`; forward `l.close` / `l.copied` / `l.failed` as they are (`useLabels` already ignores `undefined`) and delete both comparisons and the `defaultLabels` imports. Add three precedence cases to `test/labels-precedence.test.tsx`.

- **[medium][item 13] The new hex regex still reports ordinary text and now misses common colours** - `packages/ui/eslint.js:7` - checked with `node -e` against the shipped pattern. Still reported at error level: `'Order #123456'`, `'Ticket #100234 closed'`, `'Invoice #20241201'` (6 and 8 digit numbers are as common as 4 digit ones), `'see #decade'` (named in the round 1 finding), `'Join #cafe'`, `'issue #12a'`, `'https://example.com/docs#abc'`, `'bg-[url(/x.svg#abc)]'`. No longer reported: `'1px solid #000'`, `'border: 1px solid #333'`, `'shadow-[0_0_0_1px_#000]'` (all-digit short form after a space or `_`; `#000`, `#333`, `#999` are the most common hard-coded colours). The 10 test cases contain none of these. **Fix:** treat every all-digit form the same and widen the prefix: `#(?=[0-9]*[a-fA-F])(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b` for forms with a letter, with `(?<![\w/])` in front to skip URL fragments, plus `(?:^|[\[(:,=_]\s*|\b(?:solid|dashed|dotted|px)\s+)#(?:[0-9]{8}|[0-9]{6}|[0-9]{3,4})\b` for all-digit forms. Add the strings above to both `it.each` lists. `#decade`, `#cafe` and `href="#add"` stay ambiguous; say so in the comment.

- **[medium][item 4] The pinned card is not where a keyboard user goes next, and nothing announces it** - `packages/ui/src/world-map.tsx:600-627` (card) and `:629-654` (select) - the card is rendered before the `<select>`. After choosing a country, Tab moves on to the zoom buttons; the links in the card are only reachable with Shift+Tab. The card is `role="dialog"` but never receives focus, so a screen reader says nothing when it appears. Also the select's `value` (line 632) follows `selected` only, so without a controlled `selected` it snaps back to the placeholder while the card is pinned. **Fix:** render the `<select>` before the card (both are absolutely positioned, order is free) so the next Tab stop is the card content, and use `value={selected?.type === 'country' ? selected.id : (pinned?.code ?? '')}`. Do not move focus in `onChange`: Firefox and Windows fire `change` on every arrow key in a closed select. Extend the test: after `selectOptions`, `userEvent.tab()` lands on the link.

#### Low

- **[low][collateral] Stray `dayWithEvents` key in the `collapseToggle` namespace** - `packages/ui/src/labels.tsx:36` - the MonthCalendar key was added to both objects that contain `less: 'Show less'`. It is now part of `LabelsOf<'collapseToggle'>` and of a complete `Team1Labels` translation. **Fix:** delete it from line 36.

- **[low][item 6] `unit(freq)` cannot pluralise, and the "Ends" options are still glued from two labels** - `packages/ui/src/labels.tsx:199`, `packages/ui/src/recurrence-field.tsx:191-193` - the unit sits next to the interval but does not receive it, so the default stays `week(s)` and a translation cannot choose a plural form. The option labels are `${labels.ends}: ${labels.never}` (the fixer listed this). **Fix:** `unit: (freq, interval) => string`, called with `r.interval`; three function-free labels `endsNever`, `endsAfter`, `endsOnDate`.

- **[low][item 6] `NumberDraft` blur restore and `max` clamp are untested** - `packages/ui/src/recurrence-field.tsx:114-134` - the test covers clear and retype only. **Fix:** one case: clear, `tab()`, expect the committed number back; type `45` in "On day", expect `BYMONTHDAY=31`.

- **[low][item 3] The "survives an invalid date" test passes on the old code** - `packages/ui/test/review-round3.test.tsx:39-42` - `key()` on an invalid date gave `"NaN-NaN-NaN"`, no throw, and the event was never rendered. **Fix:** assert the effect instead: a valid and an invalid event on the grid, and the day is named `…, 1 event`.

- **[low][item 5] Self-drop stops propagation without `preventDefault`, and has no test** - `packages/ui/src/kanban-board.tsx:142` - before, the event reached the column handler, which called `preventDefault()`. Now the browser's default drop action runs for `text/plain` data. The report says jsdom has no drag events; `fireEvent.dragStart(card, { dataTransfer: { setData() {}, effectAllowed: '' } })` followed by `fireEvent.drop(card)` works in Testing Library. **Fix:** `if (drag === item.id) { e.preventDefault(); e.stopPropagation(); return }` and a test that expects `onMove` not to be called.

- **[low][item 7] DateTile renders an unnamed `role="img"` for an invalid date** - `packages/ui/src/date-tile.tsx:28-29` - the tile becomes an empty bordered box with `role="img"` and no name (axe `role-img-alt`). **Fix:** `role={valid ? 'img' : undefined}` and `aria-hidden={!valid || undefined}`, or return `null`.

- **[low][item 7] CommentThread shows "now" and a tooltip "Invalid Date" for an invalid date** - `packages/ui/src/comment-thread.tsx:125` (and `relative()` at `:100-106`) - only `dateTime` is guarded. `relative()` falls through to `rtf.format(0, 'second')`, and `title` is the engine's English "Invalid Date". **Fix:** `const iso = toIso(c.createdAt)`; `title={iso && …}` and `{iso ? relative(…) : ''}`.

- **[low][item 7] Timeline still calls a custom `formatAt` with an invalid date** - `packages/ui/src/timeline.tsx:62` - a consumer formatter built on `Intl.DateTimeFormat` throws and takes the list down, which is the case the item set out to close. **Fix:** `toIso(at) ? (formatAt ? formatAt(at) : defaultFormat(at, locale)) : ''`.

- **[low][item 7] `toIso` and `isRtl` are public exports without docs or tests** - `packages/ui/src/utils.ts:28`, `packages/ui/src/utils.ts:89`, `packages/ui/docs/utils.md:13` - both ship from `@avalancheteam1/ui/utils`; `utils.md` lists neither, and no test covers `toIso`, the `toInputValue` guard or the comment-thread guard. **Fix:** add both to `utils.md` and one `toIso` case (valid, invalid, string input) to the utils test.

- **[low][item 9] Reset clears dirty but keeps validation errors, and ignores a cancelled reset** - `packages/ui/src/form.tsx:118-121` - after a failed submit, Reset empties the fields and leaves every error message up. `markDirty(false)` also runs when the caller's `onReset` called `preventDefault()`. **Fix:** `if (e.defaultPrevented) return; setIssues({}); markDirty(false)`.

- **[low][item 11] The test does not check the error link** - `packages/ui/test/review-round3.test.tsx:175` - it matches the description text only. **Fix:** `toHaveAccessibleDescription('Read first Required')` and `expect(screen.getAllByRole('alert')).toHaveLength(1)`.

- **[low][item 13] `checkbox-group` is missing from the map** - `packages/ui/eslint.js:18-24` - the library wraps `@base-ui/react/checkbox-group` in `checkbox-list.tsx:3`. **Fix:** add `'checkbox-group': 'checkbox-list'`.

- **[low][item 14] `copy-field.md` still presents `copiedLabel` and `failedLabel` as current** - `packages/ui/docs/copy-field.md:5` (deprecations on line 11 list only `copyLabel`) - both are deprecated on `CopyButtonProps` and now have `labels.copied` / `labels.failed`. **Fix:** add them to the deprecated aliases sentence.

- **[low][item 15] `default` changes the failure, it does not make CommonJS work** - `packages/ui/package.json:30` (and every other object entry in `exports`) - `dist` is ESM only. `require()` now resolves, then fails with `ERR_REQUIRE_ESM` on Node below 22.12 and with a syntax error in Jest's CommonJS mode unless the package is transformed. Bundlers that only know `default` are fixed. Fine to ship; do not describe it as CommonJS support. Related: `packages/ui/test/coverage.test.ts:57-58` skips a target whose `default` is undefined, so an entry written with `import` again would pass. **Fix:** `expect(target.default, key).toBeTruthy()` for object targets.

- **[low][item 16] Every push to a pull request branch runs CI twice** - `.github/workflows/ci.yml:3-5` and `:10-12` - `push` and `pull_request` both fire, and the concurrency group uses `github.ref`, which differs between them (`refs/heads/x` and `refs/pull/N/merge`), so neither cancels the other. `cancel-in-progress: true` also cancels a running check on `main` when the next commit lands. **Fix:** `push: { branches: [main] }` and `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`.

- **[low][item 16] Unverified on a runner** - `.github/workflows/ci.yml:18-31` - what I could check holds on a clean runner: `.node-version` and `.npmrc` are tracked, `packageManager` is set for `pnpm/action-setup`, e2e writes screenshots and never compares them, external hosts are routed in `e2e/helpers.ts`, nothing reads `.local`. Not checked: that the `@v4` action majors are still current (they run on the Node 20 action runtime, which GitHub has been retiring) and that `pnpm/action-setup@v4` installs pnpm 12. There is no `timeout-minutes` and no upload of the Playwright output on failure. **Fix:** bump the three actions to their current majors, add `timeout-minutes: 30`, and let the first run on a branch confirm the rest.

- **[low][item 4] Docs still say the picker needs `onSelect`** - `packages/ui/docs/world-map.md:23`, `packages/ui/src/world-map.tsx:97` - both say "needs `values` and `onSelect`"; it now also renders with `pinOnClick`. `world-map.md:17` does not mention the keyboard route. The picker still lists only countries with a value (the fixer listed this), so a country that can be pinned with the mouse but has no value has no keyboard route. **Fix:** update both sentences; with `pinOnClick` and `renderTooltip`, list all `BY_CODE` countries (or the `focus` set).

- **[low][items 8, 9, 10] Behaviour changes not in the docs** - `packages/ui/docs/data-table.md:23` (row click now skips controls), `packages/ui/docs/form.md:12-13` (reset clears dirty, second submit ignored while pending; empty list fields now leave a disabled input named like the field in `form.elements`). **Fix:** one clause each.

### Collateral scan

- `git status --short`: 168 modified, 12 untracked, none deleted. Untracked: `.github/`, `AGENTS.md`, `CLAUDE.md`, `REVIEW.md`, `REVIEW-2.md`, `REVIEW-3.md`, `apps/docs/e2e/{review-fixes,rtl,translate}.spec.ts`, `packages/ui/test/{labels-precedence,review-round3,translate}.test.tsx`. No stray scratch files in the tree.
- No test was deleted or weakened in this layer. Test files touched: `eslint-preset.test.ts` (cases added), `coverage.test.ts` (`import` to `default`), `review-round3.test.tsx` (new).
- The two removed `eslint-disable` headers (`apps/docs/src/examples/notification-bell.tsx`, `timeline.tsx`) only covered the text `invoice #1042`; removing them is right.
- Half-finished: the stray label key (above) and the `checkbox-group` map entry. Nothing else.
- AGENTS.md rules: no new hard-coded string, physical class, `window` / `document` in render or bare dynamic text next to siblings in this layer. `labels.unit` and the summary are sole children of their elements, so translation is safe without a `key`.

### What I ran and what I only read

Ran:
- `pnpm --filter @avalancheteam1/ui exec vitest run test/review-round3.test.tsx`: 13 passed.
- `pnpm --filter @avalancheteam1/ui exec vitest run test/eslint-preset.test.ts`: 18 passed.
- `node -e` with the shipped `HEX` pattern against 43 strings (results in the item 13 finding) and one check of `Intl.RelativeTimeFormat` / `toLocaleString` on an invalid date.
- `git diff`, `git status`, `git show HEAD:…`, `grep`, `find -newer REVIEW-2.md` to isolate the last layer.

Only read (not executed): the Playwright spec `apps/docs/e2e/review-fixes.spec.ts`, `coverage.test.ts`, the CI workflow, and every behaviour claim that needs a browser or a stateful harness: the DataTable portal case, the RecurrenceField end-mode cases, the two `class-booking` selectors, the WorldMap tab order and the CopyField provider precedence. Those five follow directly from the code and from the version at `44e553b`, but none was reproduced. "Fails on the old code" was judged by reading the old code in the diff, not by reverting it.

---

# Part 3. Components A to Z

One section per component, written by a Haiku reviewer before the follow-up pass. Each ends with a tally of its round 2 findings. Not verified beyond part 1.

## access-denied

Small and mostly correct: the `labels` wiring works and there are no translate or RTL problems; the remaining issues are docs drift, one legacy-precedence trap and a stray-`0` edge. Verdict: ship after the docs fixes.

- **[medium][docs]** Documented `labels` keys omit `title` — `packages/ui/docs/access-denied.md:20` — the paragraph lists only `description` and `back`, but `title` is a `labels` key (defaults at `packages/ui/src/labels.tsx:15`, read at `packages/ui/src/access-denied.tsx:45`). **Fix:** list `title`, `description`, `back`.
- **[low][docs]** Main docs example uses the deprecated prop — `packages/ui/docs/access-denied.md:17` — `<AccessDenied backHref="/" backLabel="Home" />` teaches the flat alias that the table marks deprecated. **Fix:** show `labels={{ back: 'Home' }}`.
- **[low][bug]** Legacy `backLabel` overrides `labels.back` — `packages/ui/src/access-denied.tsx:44` — `useLabels` applies the legacy argument last (`packages/ui/src/labels.tsx:308`), so `backLabel="Home" labels={{ back: 'Return' }}` shows "Home", and the docs precedence line does not say so. **Fix:** state in the docs that `backLabel` wins, or pass it as overrides before `labels`.
- **[low][bug]** Falsy non-empty `description` renders a stray text node — `packages/ui/src/access-denied.tsx:57` — `{description && <p>…}` with `description={0}` outputs a bare "0" into the flex container rather than a paragraph. **Fix:** use `{description != null && description !== false && description !== '' && <p>…}` or coerce with `String(description)` for numbers.
- **[low][completeness]** No tests for the main paths — `packages/ui/test/buttons-display.test.tsx:37` — only `titleAs` is covered; default title/description, the `backHref` link, `onBack` click, `backRender` and `labels` override have no test. **Fix:** add a small test file covering those five cases.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: docs list `labels` keys without `title`; `backLabel` silently beats `labels.back`; falsy `description` mishandled (the round-2 wording "hides" was inaccurate, it renders a stray "0").

## accordion

Thin Base UI wrapper with theme styling and a translation-safe title span; no high-severity defects, verdict: usable, but the round 2 gaps (disabled look, docs props table, untested multiple/controlled/h3 paths, conflicting outline offsets, no controlled demo) are all still open.

- **[low][visual]** Hover background bleeds past rounded corners — `packages/ui/src/accordion.tsx:15` — the root has `rounded-card` and a border but no `overflow-hidden`, so the first and last trigger's `hover:bg-surface-hover` square background is drawn over the rounded corners. **Fix:** add `overflow-hidden` to the root `cn(...)` string.

**Round 2 follow-up:** 2 of 7 earlier findings fixed. Still open: disabled items look clickable (`packages/ui/src/accordion.tsx:31`); docs have no props table (`packages/ui/docs/accordion.md:5`); multiple, h3 default and controlled value untested (`packages/ui/test/new-display-nav.test.tsx:21`); conflicting `focus-visible:outline-offset-2` and `-outline-offset-2` on the trigger (`packages/ui/src/accordion.tsx:31`); demo shows only uncontrolled use (`apps/docs/src/examples/accordion.tsx:5`).

## app-shell

Layout, collapse rail and RTL fixes are in place, but the nav landmark name is still hard-coded, the collapse toggle still carries contradictory ARIA, and nothing from round 2 has been fixed; verdict: usable, with open gaps.

- **[medium][regression]** Nav landmark name hard-coded and `mainNav` label unwired — `packages/ui/src/app-shell.tsx:38` — `'aria-label': label = 'Main'` is a user-visible literal that bypasses `useLabels`, while `src/labels.tsx:17` defines `appShell.mainNav` that nothing reads, and `AppShellLabels` has no `mainNav` key, so translators cannot rename the landmark. **Fix:** in `SidebarNav` call `useLabels('appShell')` and default to `l.mainNav`; add `mainNav` to `AppShellLabels`; type `labels` as `LabelsOf<'appShell'>`; list it in `docs/app-shell.md`.
- **[medium][a11y]** Collapse toggle exposes contradictory state — `packages/ui/src/app-shell.tsx:119` — `aria-expanded={!collapsed}` sits on a button whose name already flips to "Expand sidebar" / "Collapse sidebar", so the state is announced twice and inconsistently, and the button has no `aria-controls` pointing at the `<aside>`. **Fix:** remove `aria-expanded` and keep the flipping label; update `packages/ui/test/app-shell.test.tsx:17` to drop the `toHaveAttribute('aria-expanded')` assertion.
- **[low][completeness]** Badges vanish in the collapsed rail — `packages/ui/src/app-shell.tsx:61` — `item.badge` is suppressed whenever `collapsed`, so unread counts or alerts are invisible in the rail. **Fix:** render a small dot on the icon when `badge` is set, or document that badges are hidden in the rail.
- **[low][translate]** Truncated expanded labels cannot be read in full — `packages/ui/src/app-shell.tsx:60` — the label span uses `truncate` and `title` is only set in the collapsed rail (line 51). **Fix:** set `title={item.label}` on the label span, or let it wrap.
- **[low][bug]** Sidebar and footer render twice — `packages/ui/src/app-shell.tsx:137-138` — the same ReactNodes appear in the aside and in the drawer, so ids and stateful children are duplicated in the DOM. **Fix:** document that `sidebar` and `footer` must not contain ids, or accept a render function.
- **[low][bug]** Drawer closes only for anchor clicks — `packages/ui/src/app-shell.tsx:137` — `closest('a')` misses a `renderLink` that renders a `<button>` or a non-anchor router element, so the drawer stays open after navigation. **Fix:** document that `renderLink` must render an `<a>`, or close on any click whose target is a navigation element.
- **[low][completeness]** Tests cover only two paths — `packages/ui/test/app-shell.test.tsx:9,20` — the suite has the collapse toggle and drawer-close cases only; nothing covers `labels`, `footer`, `renderLink` or `aria-label`, so the `mainNav` gap would go unnoticed. **Fix:** add a case that passes `labels` and `aria-label` and asserts the rendered names, plus one for custom `renderLink`.
- **[low][docs]** Docs omit `AppShellLabels` and drawer duplication — `packages/ui/docs/app-shell.md:12` — the labels row lists keys without naming the exported type, and nothing says `sidebar` and `footer` also render in the mobile drawer. **Fix:** name `AppShellLabels` in the types line and add one sentence on the drawer copy.

**Round 2 follow-up:** 0 of 8 earlier findings fixed. Still open: hard-coded "Main" nav label (no `mainNav` wiring); aria-expanded on the collapse toggle; badges hidden in the rail; truncated labels with no full text; sidebar and footer duplicated in the drawer; drawer closing only for anchor clicks; tests missing labels, footer and renderLink; docs omit `AppShellLabels` and the drawer behaviour.

## avatar-group

Overlapping avatar row with a "+N" bubble and one group name; the `labels` prop is wired and the stale-node fix is in, but the new docs paragraph names the wrong key and the edge-case, empty-list and test gaps remain. Verdict: usable for normal lists, not yet robust.

- **[medium][docs]** `labels` documented under the wrong key — `packages/ui/docs/avatar-group.md:9` — the paragraph says the key is `more`, but the only key in `avatarGroup` is `label` (`packages/ui/src/labels.tsx:18`); `labels={{ more: ... }}` is silently ignored. **Fix:** say the key is `label`, a function `(names, more) => string`.
- **[medium][bug]** Edge `max` values give a wrong collapse — `packages/ui/src/avatar-group.tsx:22` — `max=-1` shows all but the last person, `max=0` or `NaN` shows nobody and the name becomes " and N more". **Fix:** `const limit = Math.max(0, Math.floor(max) || 0)` and `people.slice(0, limit)`.
- **[medium][a11y]** Empty list renders a nameless group — `packages/ui/src/avatar-group.tsx:26` — with `people={[]}` the default name is `''` (`labels.tsx:18`), so an empty `role="group"` with no name is exposed. **Fix:** return `null` when `people.length === 0`.
- **[low][rtl/locale]** Hard-coded locale in the default label — `packages/ui/src/labels.tsx:18` — `new Intl.ListFormat('en')` breaks the "no hard-coded 'en'" rule for the default group name; it should use the provider locale. **Fix:** take the locale from `useLocale()` in the default label or in `AvatarGroup` and pass it to `Intl.ListFormat`.
- **[low][completeness]** Legacy `label` prop not deprecated — `packages/ui/src/avatar-group.tsx:16` — it duplicates `labels.label` but lacks the `@deprecated` marker the flat-prop convention requires. **Fix:** `/** @deprecated Use labels.label. */`.
- **[low][bug]** Avatars keyed by array index — `packages/ui/src/avatar-group.tsx:28` — `key={i}` reuses image state across reorders while images load. **Fix:** key by `p.src ?? p.name`, or by `${p.name}-${i}` if names can repeat.
- **[low][test-coverage]** No tests for edge cases or the `labels` override — `packages/ui/test/new-display-nav.test.tsx:57` — only the default name and `+3` at `max={2}` are covered. **Fix:** add cases for `people={[]}`, `max={0}`, a rerender that changes the overflow count, and `labels={{ label: ... }}`.
- **[low][docs]** No props table and the demo omits main options — `packages/ui/docs/avatar-group.md:5`, `apps/docs/src/examples/avatar-group.tsx:8` — `size`, `label`, `labels`, `className` and `max` are not listed or shown. **Fix:** add a props table and a second demo with `max`, `size="sm"` and a custom `label`.
- **[low][a11y]** Group name lives only in `aria-label` — `packages/ui/src/avatar-group.tsx:26` — browser translation does not translate `aria-label`, so a translated page keeps the English name unless the app sets `labels` or `LabelsProvider`. **Fix:** say so in `docs/avatar-group.md` and recommend `LabelsProvider` for localisation.

**Round 2 follow-up:** 1 of 9 earlier findings fixed (the "+N" stale node, now a keyed span; the `labels` wiring is new this round). Still open: wrong `labels` key in docs now that it is wired; edge `max` values; empty list nameless group; `label` not deprecated; index keys; `translate="no"` on the count; test coverage; props table and demo; group name only in aria-label.

## avatar

Small, sound component: image with an initials fallback, `translate="no"` on the initials and a correct size map. No high or medium problems; five low-severity prop-merge, empty-name and docs gaps remain, none fixed since round 2.

- **[low][bug]** Consumer `aria-label` silently dropped — `packages/ui/src/avatar.tsx:45` — `{...props}` is spread first, then `role="img"` and `aria-label={alt ?? name}` are hard-set, so an `aria-label` passed through `AvatarProps` (which extends `BaseAvatar.Root.Props`) is ignored without a warning. **Fix:** destructure `'aria-label': ariaLabel` and use `aria-label={ariaLabel ?? alt ?? name}`.
- **[low][bug]** `imageProps.className` and `style` overwritten — `packages/ui/src/avatar.tsx:52` — `{...imageProps}` comes before `className="size-full object-cover"`, and `imageProps` still allows `className`, so the consumer's class is dropped silently. **Fix:** `className={cn('size-full object-cover', imageProps?.className)}`, or remove `className` from the type and document it.
- **[low][a11y]** Empty or whitespace-only `name` gives an unnamed `role="img"` — `packages/ui/src/avatar.tsx:16,45` — `initials('  ')` returns `''`, so the root has an empty accessible name. **Fix:** return `'?'` from `initials` when the result is empty, or fall back to a non-empty label.
- **[low][docs]** Props table incomplete and `render` type vague — `packages/ui/docs/avatar.md:7` — the table omits `className` and the other root props forwarded by `...props`, and `render` is listed as `ReactElement` though the source types it `BaseAvatar.Image.Props['render']`. **Fix:** add `className` and an "other `Avatar.Root` props" row, and write the `render` type as in the source.
- **[low][test-coverage]** No direct test for `Avatar` — `packages/ui/src/avatar.tsx:40` — `grep` finds no `Avatar` test; it is only exercised through `AvatarUpload` and `AvatarGroup`, so nothing asserts the image-to-initials switch or the `aria-label`. **Fix:** add one test rendering `<Avatar name="Ada Lovelace" src="/broken.png" />` and asserting the `AL` fallback and `aria-label="Ada Lovelace"`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: consumer `aria-label` dropped; `imageProps.className` overwritten; empty `name` gives unnamed img; docs props table incomplete; no direct Avatar test.

## avatar-upload

Avatar with a Change/Remove pair that crops round and uploads; the flow works, but the diff since round 2 is empty, so all five earlier findings remain open.

- **[low][convention]** `labels` typed as a raw Partial instead of the required helper — `packages/ui/src/avatar-upload.tsx:13` — the prop is `Partial<Team1Labels['avatarUpload']>` rather than `LabelsOf<'avatarUpload'>` from `labels.tsx`, which AGENTS.md requires for every component with default strings. **Fix:** import `LabelsOf` from `./labels` and type the prop as `labels?: LabelsOf<'avatarUpload'>`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: crop errors ignore `labels` (`avatar-upload.tsx:68`); upload success and rejection untested (`test/avatar-upload.test.tsx`); no `disabled`/`className` pass-through (`avatar-upload.tsx:18`); docs omit the crop-failure path (`docs/avatar-upload.md:10`); demo leaks object URL (`examples/avatar-upload.tsx:12`).

## back-link

Small `<a>`/`<button>` wrapper with a back arrow; `labels` is wired and the text sits in its own span, but the arrow still does not mirror in RTL, the touch target is small, and the test and docs gaps remain. Verdict: usable, with open polish items.

- **[medium][rtl]** Back arrow does not mirror in RTL — `packages/ui/src/back-link.tsx:25` — `&larr;` is a fixed glyph, so on `dir="rtl"` it points away from the start of the page, against the directional-icon rule. **Fix:** `<span aria-hidden="true" className="rtl:-scale-x-100">&larr;</span>`.
- **[medium][a11y]** Hit area is only the text line — `packages/ui/src/back-link.tsx:20` — the base classes have no padding or minimum height, so the touch target is far below the 44px requirement. **Fix:** add `min-h-11` (or `py-2.5`) to the class list.
- **[medium][completeness]** `labels` override has no test — `packages/ui/test/round2-buttons.test.tsx:16` — the only BackLink test checks button vs. link. Nothing checks that `labels={{ back: '...' }}` changes the default text or beats `LabelsProvider`. **Fix:** add a render test for `labels` and one for `LabelsProvider`.
- **[low][docs]** Props not documented — `packages/ui/docs/back-link.md:5` — `className`, `ref`, `href`, `render` and `onClick` are not listed, and the `<Link>` snippet at line 8 has no import. **Fix:** add a props list and an import line for `Link`.
- **[low][docs]** Demo omits `render`, `onClick` and `labels` — `apps/docs/src/examples/back-link.tsx:6` — both examples use `href="#/back-link"`, and `CustomLabelExample` passes children, not `labels`. **Fix:** add a `BackLink` with `onClick`, one with `render={<a href="#/members" />}`, and one with `labels={{ back: '...' }}`.

**Round 2 follow-up:** 1 of 5 earlier findings fixed (the `labels` docs line was added; the text span was also added). Still open: arrow not mirrored in RTL; touch target too small; labels override untested; props not documented; demo omits `render` and `onClick`.

## badge

Small tone/variant `<span>` label that is correct for static text, but it still passes string children through unwrapped, has no unit tests, and keeps the round 2 nowrap and icon gaps.

- **[medium][translate]** String children not wrapped — `packages/ui/src/badge.tsx:31` — `Badge` spreads `children` straight into the span, unlike `Button`, so a label swapped by browser translation next to an icon can hit the sibling-text DOM mismatch. **Fix:** when `typeof children === 'string'`, render it as `<span key={children}>` as Button does.
- **[medium][completeness]** No tests for Badge — `packages/ui/test` has no badge file (grep for "badge" returns nothing there) — tone and variant class mapping, the outline override and `className` winning over the tone are untested. **Fix:** add one render test asserting default `neutral`/`soft` classes, an outline case and a `className` tone override.
- **[medium][regression]** Nowrap label with no max width — `packages/ui/src/badge.tsx:6` — `whitespace-nowrap` without `max-w-full` makes a translated label 30 to 40 percent longer overflow its flex or grid parent instead of wrapping. **Fix:** drop `whitespace-nowrap`, or add `max-w-full truncate` and a way to read the full value.
- **[low][a11y]** Leading icon not hidden by the component — `packages/ui/src/badge.tsx:6` — `[&>svg]:size-3` sizes a leading icon but does not hide it; the docs example adds `aria-hidden="true"` by hand (`apps/docs/src/examples/badge.tsx:27`) and docs/badge.md does not state the requirement. **Fix:** say in docs/badge.md that icons must carry `aria-hidden="true"`.
- **[low][a11y]** Soft badge has no forced-colors cue — `packages/ui/src/badge.tsx:6` — the border is `border-transparent` and the tone is carried only by background and text colour, which forced-colors mode strips, so the pill outline disappears. **Fix:** add `forced-colors:border-current` to the base class.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: string children not wrapped; no tests for Badge; nowrap with no max width; icon not hidden by the component; no `render` prop (low, docs-only alternative: document `badgeVariants` as the escape hatch).

## banner

Inline tone strip with the correct role split and a working `labels.dismiss` wiring; sound overall, with a few small gaps in edge-case handling, announcements and docs.

- **[medium][a11y]** Info and success banners mounted with content may not be announced - `packages/ui/src/banner.tsx:37` - `role="status"` is a live region, but assistive tech often skips a live region that is inserted already containing its text, so the message is silent on mount. **Fix:** document that callers who need an announcement should render the banner into a persistent empty `role="status"` container, or let the component render its text inside a stable live region on mount.
- **[low][bug]** Unknown `tone` throws at render - `packages/ui/src/banner.tsx:36` - `tones[tone]` is `undefined` for a value outside the union (plain JS or a cast), so destructuring crashes the page. **Fix:** `const { box, icon: iconClass, Icon } = tones[tone] ?? tones.info`.
- **[low][bug]** Numeric `0` leaks as text - `packages/ui/src/banner.tsx:50-51` - `{title && ...}` and `{children && ...}` render a bare `0` outside the `<p>` or `<div>` when the value is `0`. **Fix:** `{title != null && title !== false && ...}` or `{title ? ... : null}` only where `0` is not meaningful, or explicitly render `String(0)` inside the wrapper.
- **[low][docs]** Props table missing - `packages/ui/docs/banner.md:1` - AGENTS requires `docs/<name>.md` to list every prop; `className`, the spread of remaining div props and `children` are not documented, and `icon`/`action` are described only in prose. **Fix:** add a props table with every `BannerProps` entry and its default.
- **[low][docs]** Deprecated prop still presented as current - `packages/ui/docs/banner.md:5` - line 5 says "`dismissLabel` renames it" while `banner.tsx:29-31` marks it `@deprecated` and line 9 points to `labels.dismiss`. **Fix:** change line 5 to refer to `labels.dismiss` and remove `dismissLabel` from the prose.
- **[low][docs]** Example omits main states and has a no-op dismiss - `apps/docs/src/examples/banner.tsx:12` - `onDismiss={() => {}}` does nothing, and there is no example of `icon`, `icon={false}` or `action`. **Fix:** hold dismissed state in the example, and add a row showing `action` and `icon={false}`.
- **[low][a11y]** Focus is lost after dismiss - `packages/ui/src/banner.tsx:55` - the close button is focused when clicked, and when the consumer removes the banner, focus falls to `document.body`. **Fix:** document in docs/banner.md that consumers should move focus to a nearby heading or the next element after dismissing.

**Round 2 follow-up:** 1 of 2 earlier findings fixed. Still open: deprecated `dismissLabel` still described as current in docs/banner.md:5. (The `labels` precedence test now exists in `packages/ui/test/labels-precedence.test.tsx`.)

## breadcrumbs

Sound `<nav>`/`<ol>` trail with `aria-current="page"` on the last item, hidden separators and a mirrored chevron; the remaining issues are test and docs gaps plus one overflow edge case. Verdict: ready after the docs and test fixes.

- **[low][docs]** Label precedence is misstated - `packages/ui/docs/breadcrumbs.md:14` - the doc says precedence is defaults, `LabelsProvider`, `labels`, but the deprecated `aria-label` is passed as the legacy argument (`packages/ui/src/breadcrumbs.tsx:24`) and `useLabels` applies legacy last (`packages/ui/src/labels.tsx:308`), so `aria-label` beats `labels.label`. **Fix:** add "the deprecated `aria-label` still wins over `labels.label`" to line 14.
- **[low][completeness]** `labels` prop is untested - `packages/ui/test/new-display-nav.test.tsx:30` - the only Breadcrumbs test checks the default landmark name, so dropping the wiring at `packages/ui/src/breadcrumbs.tsx:23-24` would pass. **Fix:** render `<Breadcrumbs labels={{ label: 'Trail' }} items={...} />` and assert `getByRole('navigation', { name: 'Trail' })`.
- **[low][completeness]** `renderLink` path is untested and the demo omits it - `packages/ui/test/new-display-nav.test.tsx:30`, `apps/docs/src/examples/breadcrumbs.tsx:5` - the custom link branch at `packages/ui/src/breadcrumbs.tsx:38` has no test or example. **Fix:** add a test that passes a `renderLink` and asserts the custom element receives `href` and the class, and show it in the example.
- **[low][docs]** No props table - `packages/ui/docs/breadcrumbs.md:5` - `className`, `labels` and the `renderLink` argument shape are not listed per prop, which AGENTS.md requires. **Fix:** add a props table covering `items`, `renderLink`, `labels`, `aria-label` (deprecated), `className`.
- **[low][a11y]** Long unbroken label overflows at phone width - `packages/ui/src/breadcrumbs.tsx:32` - the `li` has no `min-w-0` or `break-all`/`break-words`, so a long single word in a label runs past the viewport edge and cannot wrap. **Fix:** add `max-w-full break-words` to the `li` class.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: `labels` prop untested; label precedence misstated in docs.

## bulk-action-modal

Small Dialog wrapper with a count summary, Cancel/Apply footer and async apply error state; the close-label wiring is now complete, the remaining gaps are the undocumented `noun` label, the untested behaviours and the cast on the labels argument. Verdict: usable, not yet fully conventional.

- **[medium][completeness]** `noun` label is read but not part of the labels contract — `packages/ui/src/bulk-action-modal.tsx:101` — `labels.noun` is used in the summary, but `BulkActionModalLabels` (lines 9-18) has no `noun` key and `packages/ui/docs/bulk-action-modal.md:19` does not list it, so a consumer cannot find or type-check the localised default. **Fix:** add `noun: string` to `BulkActionModalLabels` and to the docs `labels` row (or document that the default comes from `LabelsProvider`).
- **[medium][completeness]** Core behaviours have no test — `packages/ui/test/bulk-action-modal.test.tsx:6-35` — only pluralisation, close-on-resolve and the error state are covered. Nothing exercises `loading` blocking Escape/Cancel (`bulk-action-modal.tsx:80`), controlled `open` with `onOpenChange`, `tone="danger"`, or a `labels` override (`:65`). **Fix:** one short case each.
- **[low][bug]** Type checking is bypassed for the labels argument — `packages/ui/src/bulk-action-modal.tsx:68` — `labelOverrides as never` and `{ close: closeLabel } as never` disable the check, so a misspelt key or a wrong `summary` signature compiles silently. **Fix:** type the overrides as `LabelsOf<'bulkActionModal'>` and the legacy object as `LabelsOf<'bulkActionModal'>` so `useLabels` accepts them without `as never`.
- **[low][bug]** Invalid `count` renders nonsense text — `packages/ui/src/bulk-action-modal.tsx:101` — `NaN` or a negative count goes straight into the summary ("Applies to NaN selected items."; "-1 selected items."). AGENTS requires a fallback for bad data. **Fix:** normalise before the call, e.g. `const n = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0`, and pass `n`.
- **[low][translate]** Default summary appends an English plural — `packages/ui/src/labels.tsx:27` — `` `selected ${noun}${count === 1 ? '' : 's'}.` `` is a fragment build with an English `s`; the docs (`packages/ui/docs/bulk-action-modal.md`) do not say the default is English-only. **Fix:** note in the docs that `labels.summary` must be overridden for other languages, or move the plural into a function label keyed by count.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: test coverage (only `onError` is covered, the other behaviours are not); `labels as never` cast (now also on the close object, `bulk-action-modal.tsx:68`); `noun` missing from the types and docs; English-only default plural. The close-label finding is fixed: `close` is in `BulkActionModalLabels`, `closeLabel` is `@deprecated`, and the docs row lists `close`.

## button

Shared action button on Base UI `useRender` with cva variants and keyed text runs; translation-safe now, but `loading` still drops keyboard focus and the docs are incomplete. Verdict: fix the loading focus issue before relying on `loading` in forms.

- **[medium][a11y]** Loading drops keyboard focus and is not announced - `packages/ui/src/button.tsx:71` - `disabled` is set while `loading`, so a keyboard user who presses Enter to save loses focus to `body`. `aria-busy` alone is not announced, and the spinner is `aria-hidden` with no status text. **Fix:** for `loading`, use `aria-disabled` (keep it focusable; `onClick` at line 78 already guards), and render a visually hidden polite status text (`labels` namespace) while loading. Update `packages/ui/test/button.test.tsx:23` to assert `aria-disabled="true"` and focus retention.
- **[low][bug]** Duplicate keys when identical text runs are split by an element - `packages/ui/src/button.tsx:104` - `key={run}` repeats when the same text appears twice with an element between (for example `<>Add<Icon />Add</>`), which triggers a React duplicate-key warning and risks wrong reuse. **Fix:** key by position as well, e.g. `key={`${out.length}:${run}`}`, which still changes when the text changes.
- **[low][test-coverage]** No test for `textRuns` - `packages/ui/test/button.test.tsx:1` - no test covers the keyed-span behaviour or the spinner toggle with a label (the round 1 crash), so regressions would pass. **Fix:** add a test that renders `<Button loading>Save</Button>`, toggles `loading` off and on, and checks the label text is still present, plus one mixed-children case (text, element, text).
- **[low][docs]** Props table omits inherited props - `packages/ui/docs/button.md:5` - `className`, `disabled`, `onClick`, `ref` and the remaining native button props are not listed, and `loading` is described without its `aria-disabled` behaviour. **Fix:** add rows for `className`, `disabled`, `onClick` and `ref`, and state that other button attributes are passed through.
- **[low][a11y]** New-tab link has no cue - `apps/docs/src/examples/button.tsx:60` - `target="_blank"` opens a new window with no visible or spoken indication. **Fix:** add a visible or visually hidden "(opens in a new tab)" text from the docs example or label it through `aria-label` on the link.

**Round 2 follow-up:** 1 of 4 earlier findings fixed (translate crash on spinner toggle, now keyed spans at `packages/ui/src/button.tsx:89-90`). Still open: loading drops keyboard focus (`packages/ui/src/button.tsx:71`, with the test assertion at `packages/ui/test/button.test.tsx:23`); new-tab link has no cue (`apps/docs/src/examples/button.tsx:60`); props table incomplete (`packages/ui/docs/button.md:5`).

## card-footer-link

A small "See all" link row for Cards; the markup, span wrapper and RTL arrow are correct now, but the default label still bypasses `useLabels` and the docs and tests are still thin, so it is not finished.

- **[medium][completeness]** Default label is hard-coded English, no `labels` prop — `packages/ui/src/card-footer-link.tsx:8` — `children = 'See all'` is user-visible text outside `defaultLabels`, and `packages/ui/src/labels.tsx` has no footer namespace (grep finds no `seeAll`), so `LabelsProvider` cannot localise it. **Fix:** add a `cardFooterLink` namespace with `seeAll: 'See all'` to `defaultLabels`, add `labels?: LabelsOf<'cardFooterLink'>` to the props, and default `children` to `useLabels('cardFooterLink', labels).seeAll`.
- **[low][docs]** Reference page has no props table and no router example — `packages/ui/docs/card-footer-link.md:5` — it says "Accepts all `<a>` attributes" in prose, the `render={<RouterLink to="..." />}` usage is only described, and the documented `children` default is English-only. **Fix:** add a props table (`render`, `children`, `labels`, `className`, `ref`) and a `render={<RouterLink to="/invoices" />}` code sample.
- **[low][test-coverage]** Tests do not guard the new wrapper or RTL arrow — `packages/ui/test/card-footer-link.test.tsx:6` — the only test checks the link name and the `render` button; nothing asserts the `<span>` around the label or the `rtl:-scale-x-100` class on the arrow. **Fix:** assert the link contains a `span` with the label text and that the svg has `rtl:-scale-x-100`.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: hard-coded "See all" default label (no `labels` prop); reference page missing props table and router example; no test for the label span or RTL arrow.

## card

Surface containers (`Card`, `GlassCard`) and a `CardHeader` row: small and RTL-safe, with no default strings to label. Verdict: solid, but linked cards still have no first-class support and nothing tests the exports.

- **[medium][completeness]** Linked cards need a wrapper `<a>` — `packages/ui/src/card.tsx:16` — `Card` and `GlassCard` render only a `div`, and `interactive` is a hover class. The docs and demo wrap the card in an `<a>`, so the link name is the whole card body and the lift and focus ring sit on different elements. **Fix:** accept a `render` prop so `<Card render={<a href=... />} interactive>` produces one focusable element.
- **[medium][completeness]** No tests for the card exports — `packages/ui/test/` — no file imports `card` (the grep hits are other components). The `interactive` and `variant` classes and the `CardHeader` `as` level and `aria-hidden` icon are untested. **Fix:** add one test file that renders each variant, asserts `interactive` adds the hover classes, and checks `CardHeader` renders the title at the `as` level with the icon marked `aria-hidden`.
- **[low][docs]** Demo links to a placeholder — `apps/docs/src/examples/card.tsx:51` — `InteractiveExample` uses `href="#/card"` and shows the wrapping-`<a>` pattern. **Fix:** switch the example to the `render` prop once it exists, or describe the focus behaviour of the wrapper in `docs/card.md`.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: no `render` prop for linked cards; no card tests; demo uses placeholder link. The round 2 translate item (title and description not in spans) is withdrawn: `{title}` is the only child of `Heading` (`packages/ui/src/card.tsx:66-68`) and `{description}` is the only child of its `<p>` (`card.tsx:69`), which the exclusion covers.

## chart-card

A thin `Card` wrapper with a title, description and actions above a chart body. Verdict: small and correct, with one a11y gap (the title heading level cannot be changed) and thin docs and test coverage; no regressions from the recent changes (the component diff is empty).

- **[medium][a11y]** Heading level is hard-coded to h3 — `packages/ui/src/chart-card.tsx:16` — `CardHeader` accepts `as?: 'h2' | 'h3' | 'h4'` (`packages/ui/src/card.tsx:52`), but `ChartCard` always passes `as="h3"` and `ChartCardProps` (lines 5-10) has no way to override it. On a page whose section headings are h2, the card title skips a level. **Fix:** add `as?: 'h2' | 'h3' | 'h4'` to `ChartCardProps`, destructure it with default `'h3'`, and pass it to `CardHeader`. Add a row for it to the props table in `packages/ui/docs/chart-card.md`.
- **[low][docs]** Props table omits the fixed heading level and Card pass-through — `packages/ui/docs/chart-card.md:7` — the table lists only `title`, `description` and `actions`. It does not say the title is always an h3, nor that `className` and other props pass through to `Card`. **Fix:** state the fixed heading level and the Card pass-through in the intro line, or add the `as` row once the medium finding is fixed.
- **[low][completeness]** The `actions` slot has no test — `packages/ui/test/chart.test.tsx:26` — the only ChartCard test (lines 26-29) covers title, description and chart rendering. Actions placement and the no-description case are unverified. **Fix:** add one assertion that an `actions` node renders inside the card header.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: heading level hard-coded to h3 (`packages/ui/src/chart-card.tsx:16`); props table incomplete (`packages/ui/docs/chart-card.md:7`); no test for the `actions` slot (`packages/ui/test/chart.test.tsx:26`).

## chart

Recharts line, area and bar wrapper in theme colours with a screen-reader data table; unchanged since the last commit, sound for basic use, with the same gaps as round 2.

No issues found.

**Round 2 follow-up:** 0 of 8 earlier findings fixed (the round 2 header says 9, but 8 are listed). Still open: no legend for multi-series charts; missing values render as NaN in the table; x column header shows the raw key; no reduced-motion handling; gradient ids built from raw series keys; no empty state; docs page still titled LineChart and incomplete; test covers only the happy path.

## checkbox-list

Labelled checkbox group with search, count line and error; the `labels` override is wired and the count text is fine, but a className drop, the empty state, and the example translation are still open, so the verdict is changes requested (medium only).

- **[medium][bug]** className is dropped when the list is not searchable but shows an error or count — `packages/ui/src/checkbox-list.tsx:121` — `className` reaches the outer wrapper only when `searchable`, and the group only when `!searchable` and no error/count, so `showCount` or `error` without search loses it. **Fix:** pass `className` to the outer wrapper in every case (and drop `!searchable && className` from line 103 when the wrapper is used).
- **[medium][completeness]** Empty state only renders when searchable — `packages/ui/src/checkbox-list.tsx:105` — `{searchable && visible.length === 0 && ...}` means `options={[]}` with the default `'auto'` renders an empty group with no text. **Fix:** drop the `searchable &&` guard so `emptyNode` shows whenever `visible.length === 0`.
- **[medium][a11y]** Filter no-match text is not announced — `packages/ui/src/checkbox-list.tsx:105` — the no-match paragraph appears silently while typing; the only live region (line 125) reports the selection count. **Fix:** give the empty paragraph `role="status"`.
- **[medium][translate]** Dynamic selection text shares a `<p>` with literal text — `apps/docs/src/examples/checkbox-list.tsx:17` — `Selected: {value.join(', ') || 'none'}` puts a static text node beside a changing one; after browser translation the next update can detach. **Fix:** wrap the dynamic part in `<span key={value.join()}>` or render the whole line as one string.
- **[medium][docs]** Stale duplicate `searchable` row — `packages/ui/docs/checkbox-list.md:16` — a second `searchable (old)` row with type `boolean` contradicts line 15. **Fix:** delete line 16.
- **[low][bug]** Duplicate option values give duplicate React keys — `packages/ui/src/checkbox-list.tsx:107` — `key={option.value}` with repeated values triggers the duplicate-key warning and can drop rows when the filter changes. **Fix:** document that values must be unique, or key by index plus value.
- **[low][completeness]** No `id` or `ref` on the component — `packages/ui/src/checkbox-list.tsx:19` — the props have `className` but no `id` or `ref`, so consumers cannot target the group outside a `Field`. **Fix:** accept `ref` and `id`, forward them to `CheckboxGroup`, and list them in `packages/ui/docs/checkbox-list.md`.

**Round 2 follow-up:** 2 of 8 earlier findings fixed (count text no longer needs its own element, since it is the only child; docs `labels` row and deprecation note added). Still open: empty state when not searchable; no-match not announced; stale duplicate `searchable` row; example selection text translation; duplicate keys; no `id`/`ref`.

## checkbox

Base UI checkbox with an optional label row; the labelled variant now receives Field context and the double dimming is gone, but the bare hit area and the docs are still unchanged.

No issues found.

**Round 2 follow-up:** 2 of 4 earlier findings fixed. Still open: bare checkbox hit area is 20px (`packages/ui/src/checkbox.tsx:30`, `size-5` with no 24px target); docs and example omit the Field usage (`packages/ui/docs/checkbox.md:9`, `apps/docs/src/examples/checkbox.tsx`).

## collapse-toggle

"Show N more / Show less" ghost button plus `useCollapsedList` hook. The translation fix holds, but the a11y state cue and the hook edge cases are still open, so the verdict is needs-work.

- **[medium][a11y]** Label and `aria-expanded` both carry the state — `packages/ui/src/collapse-toggle.tsx:25` with the label at `:30` — when expanded, the button is announced as "Show less, expanded", so the state is given twice and the two cues contradict each other. **Fix:** pick one pattern: keep a fixed label and let `aria-expanded` carry the state, or drop `aria-expanded` and rely on the label. Document the choice.
- **[low][bug]** Expanded state survives the list shrinking — `packages/ui/src/collapse-toggle.tsx:38` — if `items.length` drops to `<= collapsedCount` while expanded, `canToggle` becomes false and the toggle unmounts, but `expanded` stays `true`; when the list grows again it opens fully expanded. **Fix:** derive `expanded` as `expanded && canToggle` in the returned object, or reset the state in an effect when `canToggle` turns false.
- **[low][completeness]** Direct render shows "Show 0 more" — `packages/ui/src/collapse-toggle.tsx:30` — the `canToggle` guard lives only in the caller, so `hiddenCount={0}` renders a useless button. **Fix:** return `null` when `hiddenCount <= 0 && !expanded`, or state the caller-side guard in the doc comment at `:17`.
- **[low][completeness]** Hook has no behaviour test — `packages/ui/src/collapse-toggle.tsx:37` — `packages/ui/test/translate.test.tsx:68` covers only the label swap; nothing tests `visible`, `canToggle`, the `hiddenCount` clamp, or the shrink case. **Fix:** add a small test for an empty array, a length equal to `collapsedCount`, and a longer list.
- **[low][docs]** Markdown snippet omits `aria-controls` — `packages/ui/docs/collapse-toggle.md:9` — the prose says to pass `aria-controls`, and the demo does, but the snippet does not, so copied code ships an unlinked toggle. **Fix:** add `aria-controls="chapters"` to the snippet and an `id="chapters"` on the list.
- **[low][completeness]** `labels` typed as a flat `Partial<{...}>` — `packages/ui/src/collapse-toggle.tsx:14` — AGENTS requires `labels?: LabelsOf<'collapseToggle'>`; the current type is a hand-written subset that drifts from `defaultLabels` at `packages/ui/src/labels.tsx:36`. **Fix:** type it as `LabelsOf<'collapseToggle'>`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: label and `aria-expanded` double announce; shrink keeps `expanded` true; `hiddenCount` 0 direct render; hook has no test; markdown snippet missing `aria-controls`.

## color-picker

Swatch grid, hex input and native colour input; the `labels` wiring is correct and the main gaps are Field integration and invalid-input handling. Verdict: usable, but not Field-complete.

- **[medium][a11y]** Hex input's `aria-label` overrides the Field label — `packages/ui/src/color-picker.tsx:90` — `aria-label={l.hex}` wins over the Field's `<label for>` in the accessible name (`wireControl` in src/field.tsx:84 does not remove it), so a Field labelled "Brand colour" is announced as "Hex colour". **Fix:** drop `aria-label={l.hex}` when rendered inside a Field (e.g. `useFieldControlProps` already gives the name), keep it only standalone.
- **[medium][bug]** Pasted hex loses characters to `maxLength={7}` — `packages/ui/src/color-picker.tsx:93` — `normalizeHex` trims, but the 7-char cap is applied before trimming, so `" #3B82F6"` (8 chars) is cut to `" #3B82F"` and becomes invalid. **Fix:** remove `maxLength`, or cap at 9 and rely on `normalizeHex` for validation.
- **[medium][completeness]** Native colour input ignores Field `disabled`/`required`/`name` — `packages/ui/src/color-picker.tsx:98-106` — only the hex `Input` goes through `useFieldControlProps`; the `<input type="color">` has no `disabled`, no `name` and no Field id, so a disabled Field still lets the native picker change the value. **Fix:** wire the native input through `useFieldControlProps` (or `useFieldGroupProps`) and pass `disabled` to it.
- **[medium][a11y]** Invalid hex has no linked message — `packages/ui/src/color-picker.tsx:92` — `aria-invalid` is set but no error text or `aria-describedby` is provided, so the rejection is only a border change for screen-reader users. **Fix:** add a `role="status"`/`aria-live="polite"` message "not a valid colour" (via `labels`) and reference it with `aria-describedby`.
- **[low][bug]** Invalid swatch shows as pressed — `packages/ui/src/color-picker.tsx:68` — when `value` is invalid, `current` is `null`, and an invalid swatch such as `"red"` yields `normalizeHex(color) === null`, so `null === null` sets `aria-pressed="true"`. **Fix:** `const selected = current !== null && current === normalizeHex(color)`.
- **[low][bug]** Typed draft hides external value changes — `packages/ui/src/color-picker.tsx:60` — `text = draft ?? value` keeps showing the draft while `draft` is set, which is cleared only on blur or swatch click; a parent that changes `value` while the field has an unblurred valid draft is not reflected in the text. **Fix:** clear `draft` in an effect when `value` changes from outside, or derive draft state keyed on `value`.
- **[low][bug]** Duplicate swatches give duplicate React keys — `packages/ui/src/color-picker.tsx:71` — `key={color}` breaks when `swatches` repeats a colour. **Fix:** dedupe with `[...new Set(swatches)]` or key by `${index}-${color}`.
- **[low][completeness]** `labels` and the blur reset are untested — `packages/ui/test/color-picker.test.tsx:12` — the two tests never pass `labels` or `hexLabel`, so precedence and the deprecated aliases are unverified. **Fix:** add a test rendering `labels={{ hex: 'Kleur' }}` and a legacy `hexLabel` case.
- **[low][docs]** Docs key list omits `hex` — `packages/ui/docs/color-picker.md:21` — the note lists only `pick` and `swatches` for `labels`, while `colorPicker` also has `hex` (src/labels.tsx:37). **Fix:** list `hex`, `pick`, `swatches`.

**Round 2 follow-up:** 1 of 10 earlier findings fixed. Still open: maxLength 7 truncates pasted hex with spaces (src/color-picker.tsx:93); aria-label overrides the Field label (:90); no name, disabled, readOnly or id props (:18-44); docs props table still incomplete (docs/color-picker.md:21, `hex` key missing); external value change hidden by stale draft (:60); invalid state has no linked message (:92); swatch buttons use raw hex with low-contrast checkmark (:73, :82); 32px swatch targets and no roving keyboard (:80); duplicate swatch values give duplicate React keys (:71). Fixed: invalid stored value no longer leaks into the native picker (:106 now falls back to `defaultSwatches[0]`).

## combobox

Searchable single and multi picker on Base UI Combobox; the core wiring is sound, but the shortlist label lookup, the loading state, the create-while-loading race and several round 2 items are still open.

- **[medium][bug]** Shortlist items missing from `options` show their raw value — `packages/ui/src/combobox.tsx:208` — `ComboboxPopup` and `useComboboxItems` (`:158`) and `MultiCombobox` (`:373`) build the label lookup only from `options`, so a `defaultOptions` entry or a selected value not in `options` falls back to its code. **Fix:** build the lookup from `[...options, ...(defaultOptions ?? [])]` everywhere and pass `defaultOptions` into `ComboboxPopup`.
- **[medium][bug]** Create row offered while server results are pending — `packages/ui/src/combobox.tsx:145` — `canCreate` ignores `loading`, so with `filter={false}` `Add “text”` shows for a term the in-flight search may return. **Fix:** pass `loading` into `useComboboxItems` and set `canCreate` false while it is true.
- **[medium][a11y]** Loading state invisible when results already exist — `packages/ui/src/combobox.tsx:235` — `loadingText` renders only inside `BaseCombobox.Empty`, which shows only with zero items, so stale results stay with no pending cue and nothing is announced. **Fix:** render a `role="status"` line above the list while `loading` is true, independent of item count.
- **[medium][strings]** Chip remove name built from fragments — `packages/ui/src/combobox.tsx:395` — `` `${removePrefix} ${option.label}` `` joins the English `Remove` default with the name, so a translation cannot reorder it (AGENTS: no sentence built from fragments). **Fix:** make `remove` a function label `(label: string) => string` in `defaultLabels.combobox` (`src/labels.tsx:42`) and pass `removeItem: () => l.remove(option.label)`.
- **[medium][translate]** Demo value text changes next to static text — `apps/docs/src/examples/combobox.tsx:28` — `Value: {city ?? 'none'}` puts a changing text node beside the static `Value: ` text in the same `<p>`. **Fix:** `<p>Value: <span translate="no">{city ?? 'none'}</span></p>`.
- **[medium][completeness]** Form submission and loading state untested — `packages/ui/test/combobox.test.tsx` — no test asserts that `name` submits through the hidden input, and none covers `loading` with existing results. Server search with `filter={false}` is now covered (`picker-extras.test.tsx:43`). **Fix:** add a form-submit test and a loading-with-results test beside the existing ones.
- **[low][a11y]** Clear and open buttons are 32px — `packages/ui/src/combobox.tsx:325` — `iconButtonClasses` uses `size-8`, below the 44px touch target. **Fix:** `size-11 sm:size-8`, or extend the hit area with `after:absolute after:-inset-3`.
- **[low][translate]** Typed text inside the create row is translated — `packages/ui/src/combobox.tsx:214` — the query is interpolated into the sentence `Add “text”` with no `translate="no"`, so a typed code or name may be machine-translated. **Fix:** render the query as its own `<span translate="no">` inside the create row.
- **[low][docs]** Props table wrong and incomplete — `packages/ui/docs/combobox.md:10` — `multiple` is listed as `boolean` but the type is `multiple: true` (`combobox.tsx:88`); `className` (`:48`) has no row; the Field auto-labelling in the source doc comment (`:262`) is not mentioned. **Fix:** change the row to `true`, add a `className` row, and add a sentence on Field labelling.
- **[low][bug]** Remote-search demo has no race guard — `apps/docs/src/examples/combobox.tsx:134` — each `onSearchChange` starts an un-cancelled `setTimeout`, so a slower earlier response can overwrite newer results, and the timer is not cleared on unmount. **Fix:** keep a request id ref (or an `AbortController`), ignore stale results, and clear the timer in an effect cleanup.

**Round 2 follow-up:** 0 of 9 earlier findings fully fixed (the server-search test at `picker-extras.test.tsx:43` covers part of the "untested" item). Still open: shortlist raw-value label lookup; create row offered while loading; loading state invisible with existing results; demo value text not translate-safe; create row translates typed text; 32px clear/open buttons; docs props table (`multiple` type, `className`, Field labelling); remote-search demo race; form-submission and loading tests missing.

## command-palette

Cmd/Ctrl+K search dialog with groups, keyboard navigation, IME guard and link-aware items; the core works, but the a11y status region, the Shift+Cmd+K shortcut and the test gaps from earlier rounds remain open.

- **[medium][a11y]** Empty-state status sits inside the listbox and is hidden with CSS, so it is not announced — `packages/ui/src/command-palette.tsx:172` — `role="status"` is a `<p>` inside `role="listbox"` (a listbox may only own options and groups), and `hidden` toggles `display:none` on the live region itself, so screen readers miss the "No results found." change. **Fix:** move the status `<p>` outside the listbox, keep it always rendered, and set its text to `''` or `empty` without toggling `display`.
- **[medium][completeness]** Shift+Cmd/Ctrl+K also toggles the palette — `packages/ui/src/command-palette.tsx:66` — the check ignores `shiftKey` and `altKey`, so a different shortcut opens the dialog. **Fix:** add `&& !e.shiftKey && !e.altKey` to the condition.
- **[low][convention]** Strings use a flat `placeholder` prop and `Partial<CommandPaletteLabels>` instead of `LabelsOf<'commandPalette'>` — `packages/ui/src/command-palette.tsx:54-55` — the flat `placeholder` override is a new flat prop the conventions forbid, and the labels type is not the namespace type. **Fix:** type `labels?: LabelsOf<'commandPalette'>`, drop `placeholder`, and pass `labels` to `useLabels`.
- **[low][bug]** Highlighted index survives an `items` change — `packages/ui/src/command-palette.tsx:85` — `active` is only reset on query input, so when `items` changes the highlight starts on whatever item now sits at that index. **Fix:** reset `active` to 0 in an effect keyed on `items`, or key the `Palette` on a hash of the item ids.
- **[low][translate]** Demo status text shares a text node with a sibling — `apps/docs/src/examples/command-palette.tsx:22` — `Ran: {last}` puts the changing value next to literal text in the same `<p>`. **Fix:** render `<span key={last}>{last}</span>` in its own element, or `<span>Ran: </span><span>{last}</span>`.
- **[low][translate]** Demo shortcut `<kbd>` is not `translate="no"` — `apps/docs/src/examples/command-palette.tsx:20` — the shortcut label is a key name the docs say must stay untranslated. **Fix:** add `translate="no"` to the `<kbd>`.
- **[low][docs]** Docs say the search field has a "name" — `packages/ui/docs/command-palette.md:12` — the input has only `aria-label` and `placeholder`, no `name`. **Fix:** change the row to "Search field placeholder and accessible name".
- **[low][a11y]** Truncated label has no full value — `packages/ui/src/command-palette.tsx:165` — `truncate` hides long labels with no `title` or other way to read them. **Fix:** add `title={i.label}` to the label span.
- **[low][test-coverage]** No tests for `shortcut={false}`, the `labels` override or group ordering — `packages/ui/test/command-palette.test.tsx:17-55` — the three behaviours the docs and the group sort depend on are untested. **Fix:** add one test each: `shortcut={false}` keeps Ctrl+K closed; `labels={{ empty: 'x' }}` shows that text; an ungrouped item after a grouped one is listed first.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: demo kbd lacks `translate="no"` (`apps/docs/src/examples/command-palette.tsx:20`); Shift+Cmd/Ctrl+K toggles (`packages/ui/src/command-palette.tsx:66`); no tests for shortcut off, labels override or group order (`packages/ui/test/command-palette.test.tsx`).

## comment-thread

Threaded comments with composer, replies and confirmed delete; the round 3 change only swaps `toISOString` for `toIso`, and nearly all round 2 items are still open, so it is usable but not ready to release.

- **[medium][bug]** Invalid date reads "now" — `packages/ui/src/comment-thread.tsx:100-105` — with a NaN time `s` is NaN, no unit matches, and the function falls through to `rtf.format(0, 'second')`, so an invalid `createdAt` is labelled "now" while `toIso` correctly drops the `dateTime`. **Fix:** return `''` (or a label-driven fallback) when `Number.isNaN(date.getTime())`.
- **[low][bug]** Render calls `Date.now()` — `packages/ui/src/comment-thread.tsx:102` — `relative()` reads the clock during render, which AGENTS.md forbids and which is the reason the time text needs `suppressHydrationWarning`. **Fix:** pass `now` in from a `useSyncExternalStore` or effect-driven tick, which also fixes the stale-time item below.

**Round 2 follow-up:** 0 of 10 earlier findings fixed. Still open: reply focus; submit error association; orphan replies dropped; translate on author and date; generic Reply names; relative time staleness and "60 minutes ago"; no className or empty state; demo duplicate ids; undocumented parent delete; one test for the whole component.

## confirm-dialog

Confirmation prompt on Base UI AlertDialog; pending, error and cancel logic is sound and the `labels` wiring is mostly in place, but the close-label forwarding drops explicit values and the docs still contradict the source. Verdict: no high-severity issues.

- **[medium][bug]** Explicit `labels.close` equal to the default is dropped — `packages/ui/src/confirm-dialog.tsx:92` — the close label is forwarded to `DialogPanel` only when it differs from `defaultLabels.confirmDialog.close`, so `labels={{ close: 'Close' }}` is ignored and the button falls back to the `dialog` namespace (for example a `LabelsProvider` value). **Fix:** forward the explicit value, e.g. `labels={{ close: labelOverrides?.close ?? closeLabel }}`, and drop the comparison with the default.
- **[medium][docs]** `labels` row names only `cancel` — `packages/ui/docs/confirm-dialog.md:16` — the table says "keys `cancel`", while the type (`packages/ui/src/confirm-dialog.tsx:13`) and the prose below the code block list `confirm`, `cancel` and `close`. **Fix:** change the note to "keys `confirm`, `cancel`, `close`".
- **[low][docs]** Loading row omits automatic loading — `packages/ui/docs/confirm-dialog.md:15` — the source (`packages/ui/src/confirm-dialog.tsx:38`) turns on the spinner and blocks dismissal while an async `onConfirm` runs, but the row says only "Spinner on confirm; cannot be dismissed". The demo (`apps/docs/src/examples/confirm-dialog.tsx:36-50`) hand-manages `loading` for that case instead of showing the automatic behaviour. **Fix:** state the automatic behaviour in the row and show an async `onConfirm` without a `loading` prop in the demo.

**Round 2 follow-up:** 1 of 3 earlier findings fixed (the `closeLabel` / `close` label wiring and deprecation notes are done; the `labels` prop type and the `confirm` key are now real). Still open: docs `labels` row lists only `cancel` (`packages/ui/docs/confirm-dialog.md:16`); `labels` precedence has no test (`packages/ui/test/confirm-dialog.test.tsx:11` still uses only `confirmLabel`).

## copy-button

Sound and mostly complete: clipboard failure is caught and announced, clicks do not bubble, and the `labels` wiring is correct; the remaining gaps are a stray timer after unmount, a docs tooltip claim, and an example that omits the `labels` and `xs` states.

- **[low][bug]** Reset timer can be scheduled after unmount — `packages/ui/src/copy-button.tsx:77-78` — if the button unmounts while `writeText` is pending, the cleanup at line 62 has already run, so the timer set afterwards is never cleared and fires `setStatus` on an unmounted component. **Fix:** a `mounted` ref set false in the unmount cleanup, checked before `timer.current = setTimeout(...)`.
- **[low][docs]** Docs promise a tooltip that does not exist — `packages/ui/docs/copy-button.md:11` — "Accessible name (and tooltip) when icon-only", but the component only sets `aria-label` (`packages/ui/src/copy-button.tsx:~100`) and renders no tooltip. **Fix:** change the row to "Accessible name when icon-only".
- **[low][completeness]** Example omits the `labels` override and the `size="xs"` state — `apps/docs/src/examples/copy-button.tsx` has no export for either, though both are documented props. **Fix:** add `LabelsExample` (`labels={{ copied: 'Adresse kopiert' }}`) and an `XsExample` (`size="xs"` icon-only in a row).

**Round 2 follow-up:** 1 of 6 earlier findings fixed. Still open: `onCopy` runs inside the `try` (`copy-button.tsx:70-71`, a throwing `onCopy` reports a fake clipboard failure); overlapping-click race (no request id, a late rejection overwrites a newer success, `copy-button.tsx:70-78`); `Pick<ButtonProps, ...>` prop type drops `id`/`name`/`aria-*`/`data-*` (`copy-button.tsx:12`); no tests for failure, `onError`, reset timer or `stopPropagation` (`packages/ui/test/display-parity.test.tsx:81-90` is still the only CopyButton behaviour test); docs tooltip claim (`docs/copy-button.md:11`); timer after unmount (`copy-button.tsx:77-78`). Fixed: props table now has a `labels` row and marks `copiedLabel`/`failedLabel` deprecated.

## copy-field

A read-only Input plus CopyButton that is small and mostly correct; the `labels` wiring works, but it still cannot submit with a form and has no own tests, so the verdict is "needs a few changes" rather than ship-ready.

- **[medium][completeness]** No `name` prop, so the value never submits with a form — `packages/ui/src/copy-field.tsx:9` — `CopyFieldProps` has no `name`, and the `<Input>` at line 29 gets none. **Fix:** add `name?: string` to the props and pass it to `Input` at line 29.
- **[low][bug]** `ref` goes to the copy button, not the input — `packages/ui/src/copy-field.tsx:24,30` — `ref` is not destructured, so it stays in `...copy` and is spread onto `CopyButton` at line 30. A consumer's ref therefore points at the button. **Fix:** destructure `ref` and pass it to `Input` at line 29 (React 19 passes `ref` as a prop).
- **[low][docs]** Docs omit `className` and the in-Field label rule — `packages/ui/docs/copy-field.md:5` — `className` is accepted (`copy-field.tsx:20`) but not listed, and nothing says that inside a Field the Field label names the input and `label` is ignored (`copy-field.tsx:29`). **Fix:** list `className` and add that sentence to line 5.
- **[low][completeness]** No CopyField behaviour test — `packages/ui/test/field.test.tsx:23` — the only coverage is two aria-label checks in the Field tests. Nothing checks `labels={{ copy }}` naming the button, select-on-focus (`copy-field.tsx:29`), or that `onCopy` reaches the CopyButton through `...copy`. **Fix:** add a small `packages/ui/test/copy-field.test.tsx` covering those three.

**Round 2 follow-up:** 0 of 3 earlier findings fully fixed. Still open: no name/ref forwarding (name still missing, ref still spread onto the button); docs missing className and in-Field note (`labels.value` is now documented, the rest is not); no CopyField test.

## country-select

Thin Combobox wrapper; the `labels` wiring is correct, but a malformed `locale` still crashes render and the round 2 items are unchanged. Verdict: fix the locale crash before shipping.

- **[high][bug]** Malformed `locale` throws during render — `packages/ui/src/country-select.tsx:42` — `new Intl.DisplayNames([locale], ...)` runs outside the `try` in `countryName`, so an invalid tag such as `locale="en_US"` throws a RangeError inside `useMemo` and unmounts the tree. **Fix:** wrap the constructor in try/catch and fall back to `null` (the `countryName` fallback already handles `null`).
- **[low][bug]** Sort depends on the runtime default locale when `locale` is unset — `packages/ui/src/country-select.tsx:45` — `localeCompare(b.label, locale)` passes `undefined`, so English labels can sort differently per machine. **Fix:** pass `locale ?? 'en'`.
- **[low][bug]** Inline `codes` arrays defeat the memo — `packages/ui/src/country-select.tsx:46` — the dependency is `codes` identity, so `codes={['AT','BR']}` rebuilds and re-sorts on every parent render. **Fix:** depend on `codes?.join(',')` and split it inside the memo.
- **[low][test-coverage]** No test for `labels` or `locale` — `packages/ui/test/combobox.test.tsx:154` and `packages/ui/test/picker-extras.test.tsx:53` cover only selection and ISO-code search. **Fix:** add a test that `labels={{ placeholder }}` overrides the placeholder, and one that an invalid `locale` renders without throwing.
- **[low][docs]** Reference page has no props table — `packages/ui/docs/country-select.md:5` — it still says "Props of Combobox" and does not say that `locale` also drives sort order or that unknown codes render as the raw code. **Fix:** add a props table (`codes`, `locale`, `labels`) and one sentence on fallbacks.
- **[low][docs]** Demo uses flat overrides, not `labels` — `apps/docs/src/examples/country-select.tsx:48` — `LocalisedExample` passes `placeholder` and `emptyText` directly, so the documented `labels` route is never shown. **Fix:** use `labels={{ placeholder: 'Land wählen', empty: 'Keine Treffer' }}`.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: malformed locale throws during render; sort ignores English default; inline `codes` defeats memo; reference page lacks props table and fallback notes; demo still uses flat overrides. (The labels-test gap was not closed either and is listed above; the `labels` docs paragraph was added, so that item counts as fixed.)

## data-table

Sortable, searchable, paginated table with selection, resizable and hideable columns; the row-click fix from round 2 landed, the remaining issues are low-severity polish and docs gaps, so the component is usable.

- **[low][bug]** `pageSize={0}` shows a broken range — `packages/ui/src/data-table.tsx:368` and `:469` — `pageSize ?` treats 0 as "no pagination" (all rows render) while `rangeShown` is true because `pageSize !== undefined`, so the header reads "1–0 of N". **Fix:** normalise once (`const size = pageSize && pageSize > 0 ? pageSize : undefined`) and use `size` for `pageCount`, `paged`, `from` and `rangeShown`.
- **[low][completeness]** Column-resize keyboard path untested for RTL — `packages/ui/src/data-table.tsx:427-431` and `:442` — the `isRtl` branches in `resizeByKey` and `startResize` have no test in `packages/ui/test/data-table.test.tsx` (no `dir="rtl"` case), so a sign regression would pass. **Fix:** add a test with `dir="rtl"` on an ancestor asserting ArrowLeft grows the column.
- **[low][docs]** Demo button does the opposite of its label — `apps/docs/src/examples/data-table.tsx:130-133` — `selectionActions` renders "Approve {ids.length}" with `onClick={clear}`, so the demo clears the selection. Readers will copy it as the bulk-action pattern. **Fix:** wire it to a real handler with state, or relabel it "Clear" and show only the handler shape.
- **[low][translate]** Typed query sits inside a translatable sentence — `packages/ui/src/data-table.tsx:710` — `t.noResults(search.trim())` puts the user's text into the sentence, so a translator can change the query itself. **Fix:** pass the query as a separate `<span translate="no">` node (have the label take a node or render the query beside the sentence).
- **[low][translate]** Uppercase, letter-spaced headers on translated labels — `packages/ui/src/data-table.tsx:557` — translated headers are often 30 to 40 percent longer and all-caps hurts readability. **Fix:** drop `uppercase tracking-wider` from the header cell, or allow wrapping, and test with a longer label.
- **[low][docs]** Props table omits `className`, and `autoLayoutKey` is undocumented — `packages/ui/docs/data-table.md:7` and `:20` — `className` (`packages/ui/src/data-table.tsx:140`) has no row, and the exported `autoLayoutKey(pathname, columnKeys)` (`packages/ui/src/data-table.tsx:181`) is not mentioned next to `layoutKey`. **Fix:** add a `className` row and one line on `autoLayoutKey` in the `layoutKey` note.
- **[low][completeness]** Misplaced JSDoc — `packages/ui/src/data-table.tsx:179-180` — the `layoutKey` storage comment sits above `autoLayoutKey`, and `useLayout` (line 187) loses its doc. **Fix:** move the first comment onto `useLayout` and give `autoLayoutKey` only its own comment.
- **[low][bug]** `layoutKey="auto"` is read once per mount — `packages/ui/src/data-table.tsx:189` — the `subscribe` for the pathname is a no-op (`() => () => {}`), so a client-side route change within the same mounted table keeps the old key. **Fix:** subscribe to `popstate` (as `subscribeUrl` at line 224 does) or document that the table must remount on navigation.
- **[low][a11y]** Column resize separator has no explicit focus ring — `packages/ui/src/data-table.tsx:599` — the focusable separator (tabIndex 0, line 588) only relies on the browser default outline; the AGENTS rule asks for `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`. **Fix:** add those classes to the separator's className.

**Round 2 follow-up:** 1 of 8 earlier findings fixed (row click from nested controls, now `clickStartedInControl` at `packages/ui/src/data-table.tsx:403` with a test). Still open: pageSize 0 range; RTL resize test; demo "Approve" button clears selection; query inside translatable `noResults` sentence; uppercase translated headers; docs omit `className` and `autoLayoutKey`; misplaced layoutKey JSDoc.

## date-picker

Single-date picker (calendar popover plus a typed native date input). The invalid-Date crash is fixed, but typing a date still clears the value mid-entry, so it is not ready for keyboard or typed use.

- **[high][bug]** Typing a date clears the value mid-entry — `packages/ui/src/date-range-picker/calendar.tsx:259` — `DateInput` calls `onClear` whenever the native input reports `''`, which browsers do for every incomplete intermediate state. `DatePicker` wires `onClear={() => set(null)}` at `packages/ui/src/date-picker.tsx:100`, so editing over an existing date fires `onValueChange(null)`. **Fix:** call `onClear` only on a committed empty value (on `blur`, or when `e.target.validity.valid` and the input is empty), and keep clearing through the Clear button.
- **[low][bug]** Invalid Date keeps the value state — `packages/ui/src/date-picker.tsx:82` — the text now falls back to the placeholder (`formatDate` returns `''`), but `hasValue={!!value}` is still true, so the trigger is not muted and the Clear button renders at line 122. **Fix:** compute `const valid = !!value && !Number.isNaN(value.getTime())` and use it for `hasValue` and the Clear condition.
- **[medium][completeness]** No DatePicker tests for typed entry, min/max, disabled or `value={null}` — `packages/ui/test/date-range-picker.test.tsx:186` — the only DatePicker test is a click pick (plus locale tests in `date-locale-form.test.tsx`). The Clear test at line 140 covers DateRangePicker only. **Fix:** add one case each: partial typing keeps the value, out-of-range typing is rejected, `disabled` blocks the trigger, and controlled `null` renders the placeholder.
- **[low][bug]** Value with a time part is never shown as selected — `packages/ui/src/date-picker.tsx:118` — `sameDay` compares `getTime()` and `value` is not normalised, so `new Date()` shows the right text but no highlighted day and no `aria-selected`. **Fix:** `const day = value && startOfDay(value)` and use `day` in `dayState` and `toInputValue`.
- **[low][a11y]** Out-of-range typed dates are dropped silently — `packages/ui/src/date-range-picker/calendar.tsx:257` — the `return` leaves the typed text with no `aria-invalid`, message or announcement. **Fix:** pass `aria-invalid` to the input and render a short message in a `role="status"` node.
- **[low][translate]** Formatted date is baked into the accessible name and the truncated trigger text has no tooltip — `packages/ui/src/date-range-picker/calendar.tsx:310` and `:322` — standalone `aria-label` is `${ariaLabel}: ${text}`, so the name keeps the date in the source language after translation, and the `truncate` span has no `title`. **Fix:** add `title={text}` to the span and keep `aria-label` to the field name, with `aria-describedby` pointing at the visible text.
- **[low][docs]** Reference page omits `className` and Clear — `packages/ui/docs/date-picker.md:7` — `className` is accepted (`packages/ui/src/date-picker.tsx:40`) but has no row, and the page does not say Clear exists or that it calls `onValueChange(null)`. **Fix:** add a `className` row and one sentence on clearing.
- **[low][completeness]** No clear control on the closed trigger — `packages/ui/src/date-picker.tsx:122` — Clear renders only inside the open popover, so a closed picker with a value can only be cleared by opening it or by typing to empty (the buggy path above). **Fix:** document it, or add a clear control on the trigger.

**Round 2 follow-up:** 1 of 8 earlier findings fixed (invalid Date no longer throws at render, `date-picker.tsx:81`). Still open: typed date clears the value mid-entry; no tests for typed entry, min/max, disabled or `value={null}`; time-part value not selected; out-of-range typing silent; translated date in accessible name and no `title` on the truncated span; docs omit `className` and Clear; no clear on the closed trigger.

## date-range-picker

Trigger plus popover range calendar with typed from/to fields; no high-severity defects, but none of the seven round 2 findings were fixed.

- **[medium][bug]** Pending range submits one form value — `packages/ui/src/date-range-picker.tsx:123` — `filter(Boolean)` drops an unset `to`, so while the second click is pending the form posts one `YYYY-MM-DD` under `name`, while the prop comment and docs say two entries. **Fix:** `formValue={value.from && value.to ? [toInputValue(value.from), toInputValue(value.to)] : []}`.
- **[medium][regression]** Warning names the wrong component — `packages/ui/src/date-range-picker/calendar.tsx:299` — `useNameCheck('DatePicker', …)` is hard-coded in the shared `PickerShell`, so a DateRangePicker without `aria-label` or Field warns "DatePicker". **Fix:** add a `component` prop to `PickerShellProps` and pass `'DateRangePicker'` from `date-range-picker.tsx`.
- **[medium][bug]** Render reads the clock — `packages/ui/src/date-range-picker.tsx:90` and `packages/ui/src/date-range-picker/calendar.tsx:137` — `new Date()` runs during render (fallback focus month, and `today` for `aria-current`), which breaks the server-safe render rule and can hydrate with a different month or today marker than the server. **Fix:** compute the default focus and today in an effect or via `useSyncExternalStore`, with a stable fallback for SSR.
- **[medium][completeness]** Typed date fields cannot be cleared — `packages/ui/src/date-range-picker.tsx:153-166` — neither `DateInput` gets `onClear`, so emptying the from or to field is ignored (`calendar.tsx:259` calls a missing callback) and the old date stays. **Fix:** pass `onClear` to both inputs: from clears the range, to clears only `to`.
- **[medium][translate]** Hard-coded separator and pending marker — `packages/ui/src/date-range-picker.tsx:106` — `' – '` and `'…'` are English literals outside `defaultLabels`. **Fix:** add a function label such as `range: (from, to) => string` and a `pending` string under the `dateRangePicker` namespace.
- **[low][bug]** Presets bypass min/max — `packages/ui/src/date-range-picker.tsx:134-137` — "Last 7 days" is committed as is, so it can select days the grid shows as disabled. **Fix:** clamp `range` to `min`/`max` before `commit`, or document that presets are unbounded.
- **[low][completeness]** Out-of-bounds typed dates vanish silently — `packages/ui/src/date-range-picker/calendar.tsx:257` — `DateInput` returns early, React restores the old value, and no message explains it. **Fix:** set `aria-invalid` on the input and show an error, or clamp to the bound.
- **[low][layout]** Trigger label cannot truncate — `packages/ui/src/date-range-picker/calendar.tsx:322` — the `truncate` span is a flex item without `min-w-0`, so long ranges overflow. **Fix:** `<span className="min-w-0 truncate">`.
- **[low][completeness]** Breaking removal of `onChange` — `packages/ui/src/date-range-picker.tsx:83-85` — consumers still passing `onChange` get no error and never receive values. **Fix:** either restore a `@deprecated` alias, or list the removal in the changelog as breaking.

**Round 2 follow-up:** 0 of 7 earlier findings fixed. Still open: pending range submits one value (`date-range-picker.tsx:123`); warning names DatePicker (`calendar.tsx:299`); `onChange` removed without alias (`date-range-picker.tsx:83`); presets bypass min/max (`:134`); out-of-bounds typed dates vanish (`calendar.tsx:257`); trigger label cannot truncate (`calendar.tsx:322`); labels and RTL keyboard branches untested (`packages/ui/test/date-range-picker.test.tsx`, no `labels` case, no RTL case).

## date-tile

Small presentational calendar tile; the invalid-Date crash from round 2 is fixed, but the component still has an unnamed image role for bad dates and the locale and numeral gaps remain, so the verdict is "minor fixes needed".

- **[medium][a11y]** Invalid date leaves an unnamed `role="img"` — `packages/ui/src/date-tile.tsx:25` — `aria-label={fmt(...) || undefined}` drops the name for an invalid Date, so the tile is an empty, unnamed image that screen readers announce as nothing useful. **Fix:** add a `dateTile` namespace with an `invalid` string to `defaultLabels` in `labels.tsx`, add `labels?: LabelsOf<'dateTile'>`, and use it as the fallback `aria-label`.
- **[medium][rtl]** Day number ignores locale numerals — `packages/ui/src/date-tile.tsx:36` — `date.getDate()` always prints Western digits while month and weekday are localised, so `ar` or `fa` mixes scripts. **Fix:** use `fmt({ day: 'numeric' })` (it already has the validity guard).
- **[medium][bug]** Hydration mismatch when `locale` is omitted — `packages/ui/src/date-tile.tsx:24` — with no `locale`, server and client can resolve different default locales, so month text and `aria-label` differ between renders. **Fix:** document that SSR callers must pass `locale` in `docs/date-tile.md`.
- **[low][completeness]** Unknown `size` crashes at runtime — `packages/ui/src/date-tile.tsx:23` — `sizes[size]` is `undefined` for an untyped value, then `s.box` throws. **Fix:** `const s = sizes[size] ?? sizes.md`.
- **[low][completeness]** `weekday` is silently dropped on `sm` — `packages/ui/src/date-tile.tsx:38` — the `size === 'md'` guard has no test and no type restriction. **Fix:** narrow the props with a union so `size="sm" weekday` fails to type-check, or add a test.
- **[low][translate]** Localised month can clip in the fixed box — `packages/ui/src/date-tile.tsx:32` — the month span is `uppercase tracking-wider` inside `size-12` with `overflow-hidden` and no `whitespace-nowrap`/`truncate`, so a long abbreviation is cut off silently. **Fix:** add `max-w-full whitespace-nowrap truncate` to the month span.
- **[low][docs]** Reference table omits forwarded props and the timezone trap — `packages/ui/docs/date-tile.md:7` — `className` and other `div` props are forwarded but not listed, and "local calendar date" does not warn that `new Date('2025-06-12')` is UTC and shows June 11 in negative-offset zones. **Fix:** add a line on forwarded props and a `new Date(y, m, d)` note.
- **[low][docs]** Demo does not show `locale` or the invalid-date case — `apps/docs/src/examples/date-tile.tsx:9` — consumers do not learn the tile is locale-driven. **Fix:** add a `locale="de-DE"` tile and a `size="sm" weekday` tile.
- **[low][completeness]** Test covers one happy path — `packages/ui/test/date-tile.test.tsx:6` — there is no `sm`, `accent`, or unknown-size case. The invalid-date case is only smoke-rendered in `review-round3.test.tsx:94`. **Fix:** add an `it.each` over size and weekday, and assert the invalid-date output.

**Round 2 follow-up:** 1 of 10 earlier findings fixed (invalid Date no longer throws; the guard is at `date-tile.tsx:22` and used by `fmt`). Still open: unnamed tile for invalid date (now a new finding); hydration mismatch when `locale` is omitted; day number ignores locale numerals; localised month can overflow the box; accessible name stays in runtime locale under page translation; unknown `size` crashes; `weekday` silently ignored on `sm`; timezone caveat and forwarded props missing in docs; demo does not show `locale` or the `sm` weekday rule; test covers one happy path only.

## detail-list

Small, sound description-list wrapper; the round 2 grid bug is fixed and the remaining items are low-severity polish, so the verdict is ready with minor follow-ups.

- **[low][bug]** Index keys on `items` — `packages/ui/src/detail-list.tsx:32` — `key={i}` reuses DOM by position if a consumer reorders or filters `items`. Rows are stateless, so there is no visible bug today. **Fix:** key by a stable value (an optional `key` on the item, or `String(item.label)` where labels are unique).
- **[low][translate]** Email value not marked non-translatable — `apps/docs/src/examples/detail-list.tsx:11` — `ada@example.com` is plain text and page translators may alter it. **Fix:** render it as `<span translate="no">ada@example.com</span>` and note in `packages/ui/docs/detail-list.md` that emails, IDs and codes should carry `translate="no"`.
- **[low][docs]** Garbled `DetailItem` sentence — `packages/ui/docs/detail-list.md:5` — "`DetailItem` children (`label`, children are the value)" is still unclear and the page does not list `DetailItem`'s props. **Fix:** write "`DetailItem` takes `label` and its value as children, plus the usual `div` attributes and `className`."
- **[low][bug]** Standalone `DetailItem` renders invalid markup — `packages/ui/src/detail-list.tsx:52` — outside a `DetailList` it emits `<div><dt>` with no enclosing `<dl>`, which is invalid HTML. **Fix:** document that it must sit inside `DetailList`, or leave as is (caller error).

**Round 2 follow-up:** 2 of 5 earlier findings fixed (grid two-column layout now works via the wrapper query container and is covered by `apps/docs/e2e/review-fixes.spec.ts` and `packages/ui/test/review-round3.test.tsx`; the layout-class test gap is closed by those). Still open: index keys on `items`; email example not `translate="no"`; garbled `DetailItem` docs sentence.

## dialog

Modal and drawer on Base UI with a dirty guard; the RTL fixes and the `labels` prop are in place, but the stale discard prompt, the docs precedence claim, the missing `labels` test and the drawer widths are still open. Verdict: solid, with a few medium gaps.

- **[medium][bug]** Stale "Discard changes?" prompt survives a clean form — `packages/ui/src/dialog.tsx:165-166` — `confirming` is cleared only by the Cancel and Discard buttons, and the AlertDialog root stays `open={confirming}`. If `dirty` turns false while the prompt is open (the form was saved elsewhere), the prompt stays up and offers to discard already-saved state. **Fix:** render the prompt with `open={confirming && dirty}`, or reset `confirming` in an effect when `dirty` becomes false.
- **[medium][docs]** Precedence statement contradicts the code — `packages/ui/docs/dialog.md:31` — the docs say `labels` overrides the legacy aliases, but `useLabels` applies `[overrides, legacy]` in that order (`packages/ui/src/labels.tsx:308`), so `closeLabel="A"` with `labels={{ close: 'B' }}` yields "A". **Fix:** either apply `legacy` before `overrides` in `useLabels`, or change the docs to say the deprecated aliases win.
- **[medium][test-coverage]** No test for the `labels` prop or the deprecated aliases — `packages/ui/test/dialog.test.tsx` has no `labels`, `closeLabel` or `discardLabels` case. **Fix:** add one test that passes `labels={{ close: 'Schließen' }}` and checks the button name, and one that checks the discard texts in a `dirty` Dialog.
- **[low][docs]** `discardLabels` row not marked deprecated — `packages/ui/docs/dialog.md:17` — the source marks it `@deprecated` (`packages/ui/src/dialog.tsx:129`) but the table lists it as a normal prop. **Fix:** add "Deprecated: use `labels.discardTitle` and the other `discard*` keys."
- **[low][docs]** Size row omits drawer widths — `packages/ui/docs/dialog.md:15` — the drawer widths (`sm` 20rem, `md` 24rem, `lg` 32rem) appear only in the JSDoc at `packages/ui/src/dialog.tsx:51`. **Fix:** add them to the `size` row.

**Round 2 follow-up:** 0 of 5 earlier findings fully fixed. The `labels` row was added and `closeLabel` is marked deprecated, but `discardLabels` is not (partial). Still open: `discardLabels` deprecation in the docs table; stale discard prompt; `labels` precedence claim; missing `labels` test; drawer widths in the docs size row.

## drawer

Thin Dialog wrapper that docks the panel to an edge; logic, focus and RTL logical sides are inherited from Dialog and sound, with three low-severity gaps in docs and tests.

- **[low][docs]** Docs page does not name the `labels` prop — `packages/ui/docs/drawer.md:5` — it says "Props of Dialog" but never mentions `labels` (`close`, and the `discard*` strings of a `dirty` drawer), so consumers may reach for the deprecated `closeLabel`. **Fix:** add "plus `labels` (`close`, and the `discard*` strings of a `dirty` drawer)" to line 5.
- **[low][test]** Unit tests cover only `left`, `right` and `bottom` — `packages/ui/test/dialog.test.tsx:93` — the `start` and `end` sides map to `data-side` and to the logical classes in `packages/ui/src/dialog.tsx:34-35`, but `end` has no test anywhere and `start` is only checked in the browser. **Fix:** extend the `it.each` list to `['left', 'right', 'start', 'end', 'bottom']`.
- **[low][docs]** Demo shows only physical sides — `apps/docs/src/examples/drawer.tsx:11` — the `Sheet` prop type is `'left' | 'right' | 'bottom'` and no example renders `start` or `end`, the sides the docs recommend for RTL-aware layouts. **Fix:** widen the type to include `'start' | 'end'` and add a `StartExample` or `EndExample` export.

**Round 2 follow-up:** 0 of 1 earlier findings fixed. Still open: docs omit the `labels` prop (`packages/ui/docs/drawer.md:5`).

## empty-state

Small, correct wrapper with no layout, a11y or direction regressions; the remaining gaps are missing tests, the falsy-`0` leak, and the demo not showing `icon`.

- **[medium][completeness]** No behaviour tests for EmptyState — `packages/ui/src/empty-state.tsx:19` — `grep -rl "empty-state" packages/ui/test apps/docs/e2e` returns nothing, so `titleAs` heading levels, the `dashed` frame, the `action` wrapper and the `className` merge have no coverage. **Fix:** add `packages/ui/test/empty-state.test.tsx` rendering each prop and asserting the heading tag from `titleAs`.
- **[low][bug]** Falsy `0` renders as a literal "0" — `packages/ui/src/empty-state.tsx:29`, `:37`, `:38` — `icon && …`, `description && …` and `action && …` emit `0` into the DOM because `0` is a valid `ReactNode`. **Fix:** test with `icon != null && icon !== false` (and the same for `description` and `action`), or `!= null` for each.
- **[low][docs]** Demo does not show `icon` — `apps/docs/src/examples/empty-state.tsx:1-23` — `icon` is a main prop (listed in `packages/ui/docs/empty-state.md:5`), but no example renders it, so the decorative-icon styling (`[&>svg]:size-10`) is never shown. **Fix:** add `export function IconExample()` with `icon={<InboxIcon />}` from `lucide-react`.

**Round 2 follow-up:** 1 of 4 earlier findings fixed. Still open: no behaviour tests; falsy `0` leak; icon not in the demo. (The bare title text node is no longer a finding: the title is the only child of `Heading`, which the translation rule exempts.)

## error-banner

Small, sound inline `role="alert"` strip; labels, callback and RTL wiring are correct, but the round 2 layout, role, retry-state, docs and test gaps are all still open.

- **[medium][bug]** Long unbroken message overflows the strip — `packages/ui/src/error-banner.tsx:32` — the message wrapper is `min-w-0` but has no word-breaking class, so a long URL, hash or token in a server error overflows the banner instead of wrapping. **Fix:** add `break-words` (or `[overflow-wrap:anywhere]`) to `<div className="min-w-0">`.
- **[low][a11y]** Consumer props can override the alert role — `packages/ui/src/error-banner.tsx:25-26` — `role="alert"` is set before `{...props}`, so a consumer passing `role="status"` silently drops the assertive announcement. **Fix:** move `{...props}` before `role="alert"`, or drop `role` from the surface.
- **[low][completeness]** Retry has no pending or disabled state — `packages/ui/src/error-banner.tsx:33-37` — no `retrying`/`disabled` prop exists, so a slow retry can fire `onRetry` repeatedly. **Fix:** add optional `retrying?: boolean` that sets `disabled` and `aria-busy` on the button.
- **[low][docs]** Reference page has no props table — `packages/ui/docs/error-banner.md:5` — the new `labels` paragraph is added, but there is still no table for `children`, `onRetry`, `labels`, `retryLabel`, `className`, and no note that extra `div` props pass through. **Fix:** add a props table and one sentence on the alert behaviour.
- **[low][test-coverage]** Retry behaviour and label overrides are untested — `packages/ui/test/display-parity.test.tsx:55` — the only ErrorBanner test is "renders nothing without a message"; the retry button, `onRetry`, and `labels.retry` / `retryLabel` have no test. **Fix:** add a test that clicking the button calls `onRetry` and that `labels.retry` replaces "Retry".

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: long unbroken text overflow; role overridable by consumer props; no retry pending state; docs lack props table; retry behaviour untested.

## evm-address-input

Labelled `0x` + 40-hex input that trims on blur and validates after first blur; the `labels` wiring is done, but the removed `onChange` alias is a real regression and the trim mismatch is still open.

- **[high][regression]** Removed `onChange` alias silently drops callbacks — `packages/ui/src/evm-address-input.tsx:12` — `'onChange'` is now in the `Omit` list and is no longer destructured or called, so `onChange={setAddress}` is a type error and, if it gets past types, `{...props}` is overridden by the explicit `onChange` on the Input, so the callback never fires and form state goes stale. **Fix:** restore `onChange?: (value: string) => void` marked `@deprecated` (drop it from the `Omit` list is not needed, keep the `Omit` and re-declare), destructure it, and call it next to `onValueChange` in the callback at `packages/ui/src/evm-address-input.tsx:52`.
- **[medium][bug]** Error check uses untrimmed value, confirmation uses trimmed — `packages/ui/src/evm-address-input.tsx:58` — a controlled value with surrounding spaces after first blur shows "Enter a valid EVM address" while line 60 treats the same value as valid, so the field both errors and shows the success message is suppressed. **Fix:** `const trimmed = current.trim()` once, then use `EVM_ADDRESS.test(trimmed)` at line 58 and at line 60.
- **[low][docs]** Props table omits `name`, `placeholder`, `required`, `disabled`, `className` placement — `packages/ui/docs/evm-address-input.md:7` — `className` lands on the Field wrapper (`packages/ui/src/evm-address-input.tsx:72`), not the `<input>`, and the case-insensitive hex match is not stated. **Fix:** add rows for these and note that `className` targets the wrapper.
- **[low][test-coverage]** Error and message overrides are untested — `packages/ui/test/evm-address-input.test.tsx:18` — the file covers valid, empty, trim and controlled only; nothing checks that `error`, `invalidMessage` or `requiredMessage` replace the built-in text, and nothing checks the `labels` prop. **Fix:** add one case per override and one for `labels={{ invalid: '…' }}`.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: `onChange` alias (now a regression, see above); untrimmed vs trimmed validation; docs props table gaps; error and message-override tests. The description-swap translation finding is no longer a defect: the `<span>`/text swap sits in the `<p>` of `Field` (`packages/ui/src/field.tsx:234-236`) as its only child, which the translation rule exempts, so it is dropped rather than fixed.

## field

Wires label, description and error to one control; the wiring is sound and `labels` is wired through `useLabels`, but label text still sits next to a toggling sibling, and the hint and `labels` paths have no tests. Verdict: good, with a translation fix and tests needed; no high-severity issues.

- **[medium][translate]** Label text is a bare sibling of the toggling `optional` marker — `packages/ui/src/field.tsx:197` — `{label}` sits next to `{optional && !required && <span>}` (line 198) inside `FieldLabel`, so the text node is next to a span that appears and disappears. A translated page can throw or leave stale text here. `FieldLabel` has the same pattern at `packages/ui/src/field.tsx:143` (bare `{children}` next to the `required` span at 145). **Fix:** render `<span>{label}</span>` at line 197, and `<span>{children}</span>` in `FieldLabel` at line 143.
- **[medium][completeness]** Hint toggle and `labels` / `hintLabel` paths have no tests — `packages/ui/test/field.test.tsx:1` — the file has no test for the info button (`aria-expanded` flips, hidden panel), for `hintLabel` aliasing, or for `labels={{ optional, hint }}` overriding defaults. **Fix:** add one test each: click the info button and assert `aria-expanded="true"` and the hint text is visible; render `<Field labels={{ optional: 'fakultativ' }} optional>` and assert the marker.
- **[low][docs]** Docs snippet uses an undefined variable — `packages/ui/docs/field.md:23` — `error={error}` has no `error` in scope. **Fix:** use `error="That username is taken."`.
- **[low][docs]** Props table omits `className` — `packages/ui/docs/field.md:7-20` — `className` is a real prop (`packages/ui/src/field.tsx:127`) and is missing from the table. **Fix:** add a `className` row.
- **[low][completeness]** Example has no `labels` or `hint` override demo — `apps/docs/src/examples/field.tsx:1` — `HintExample` shows only the default button name; the per-instance `labels` prop is not demonstrated. **Fix:** add a `LabelsExample` passing `labels={{ hint: '...', optional: '...' }}`.
- **[low][bug]** Context value rebuilt on every render — `packages/ui/src/field.tsx:202` — the inline `FieldContext` object re-renders every wired control on each Field render, such as each hint toggle. **Fix:** memoise the value with `useMemo` keyed on id, describedBy, invalid, required, disabled, labelId, name and claim.

**Round 2 follow-up:** 1 of 7 earlier findings fixed (the optional marker is now `ms-1`, `field.tsx:198`; the `labels` docs row was added, but `className` is still missing so that finding stays open). Still open: hint not in describedBy; hint and labels have no tests; label text not wrapped for translation; className missing from docs table; undefined `error` in docs snippet; example has no labels demo; context value not memoised.

## file-upload

A dropzone on a real `<input type="file">` with keyboard focus and Field wiring; no changes since round 2, and the round 2 gaps are still in the code. Verdict: usable, not yet complete.

- **[medium][a11y]** Focus is lost after removing a file — `packages/ui/src/file-upload.tsx:123-127` — `remove` unmounts the focused IconButton (line 170-178) and focus drops to `body`, so keyboard users must tab from the top of the page again. **Fix:** after `setFiles(next)`, move focus to the next remaining item's remove button, or to the `input` when the list is empty.
- **[low][bug]** Two-decimal rounding can print "1024 KB" — `packages/ui/src/file-upload.tsx:42-43` — `toFixed(n < 10 ? 1 : 0)` on values such as 1023.96 gives `1024 KB` instead of moving to `1 MB`. **Fix:** round before the unit loop, or loop while `Number(n.toFixed(...)) >= 1024`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: props type omits `id`, `required`, `aria-describedby` (lines 13-33, cast at 73-81); files dropped on the file list open in the browser (no drop handlers on the wrapper at line 130); repeated identical rejection not re-announced (`role="alert"` at line 183, no remount key); hard-coded unit strings and no `translate="no"` on the size span (lines 36-43, 169); no tests for labels, drop or `maxFiles` rejection (`packages/ui/test/file-upload.test.tsx` has three tests, none of them cover these).

## form-group

Thin `<fieldset>` wrapper with a legend and optional visual asterisk; the logic is sound, with one translation gap and two small open items carried from round 2.

- **[medium][translate]** Bare legend text sits beside the required asterisk span - `packages/ui/src/form-group.tsx:17` - `{legend}` is a bare text node next to the conditional `<span>` on line 19. When `required` toggles or a translator wraps the legend text in `<font>`, React can insert or remove the span next to a node it no longer owns, which throws and blanks the form. **Fix:** wrap the legend in its own element, `<span>{legend}</span>`, and keep the asterisk span as a sibling.
- **[low][bug]** `space-y-4` also spaces the legend - `packages/ui/src/form-group.tsx:16` - the Tailwind `space-y-4` rule applies `margin-block-end` to every child except the last, so the `<legend>` gets 1rem below it as well as the `p-4` padding. This was reported in round 2 and the code is unchanged. **Fix:** move the spacing onto a wrapper around `{children}` (`<div className="space-y-4">{children}</div>`), or add `[&>legend]:mb-0` to the fieldset class string.
- **[low][completeness]** Required asterisk and className merge have no test - `packages/ui/test/markdown-field.test.tsx:48` - the only FormGroup test covers `disabled`. Nothing checks that the `*` is rendered with `required` or that `className` is merged. **Fix:** add two cases to that describe block, one asserting the `aria-hidden` asterisk renders and one asserting a passed `className` appears on the fieldset.

**Round 2 follow-up:** 0 of 1 earlier findings fixed. Still open: legend spacing quirk.

## form

`Form` is a schema-validating `<form noValidate>` wrapper that routes issues to `Field` and tracks submitting and dirty state. Verdict: the double-submit and reset bugs are fixed, but a rejected `onSubmit` is silently dropped and dirty state still clears after edits made during a save.

- **[medium][bug]** Rejected `onSubmit` is not shown — `packages/ui/src/form.tsx:104` — `await onSubmit` rethrows out of `handleSubmit`, so the rejection becomes an unhandled promise rejection and the user sees no error state; the `finally` only resets `submitting`. **Fix:** catch the error in `submit`, keep the form dirty, and expose it through a `role="alert"` slot (or a documented `onError` prop) with a `labels` string.
- **[medium][bug]** Edits made during a pending submit are cleared from dirty state — `packages/ui/src/form.tsx:105` — `markDirty(false)` runs after `onSubmit` resolves even if the user typed meanwhile, so `warnOnUnsavedChanges` and `onDirtyChange(false)` report clean with unsaved input. **Fix:** record an input counter at submit start and call `markDirty(false)` only when it is unchanged.
- **[low][completeness]** `onDirtyChange` fires on every keystroke — `packages/ui/src/form.tsx:126` — `markDirty(true)` runs from both `onInput` (line 126) and `onChange` (line 130) on each edit, so callers get repeated identical `true` calls. **Fix:** skip the callback when the value is unchanged (compare against a ref) and drop one handler.
- **[low][a11y]** Server-side errors do not move focus — `packages/ui/src/form.tsx:91` — focus management runs only for schema issues, so an error passed through `errors` after a failed save is neither focused nor announced by the form. **Fix:** run the same `requestAnimationFrame` focus when `serverErrors` changes, or document that the caller must do it.
- **[low][completeness]** Server errors are never cleared by editing — `packages/ui/src/form.tsx:126` — the `onInput` handler only removes entries from `issues`, so an `errors` entry stays after the user fixes the field until the parent clears it. **Fix:** document that the caller owns `errors`, or track dismissed keys locally.
- **[low][completeness]** Dirty-warning behaviour is only partly tested — `packages/ui/test/review-round3.test.tsx:122` — the new tests cover double submit and reset, but nothing exercises `warnOnUnsavedChanges` (the `beforeunload` prompt), `useUnsavedChangesWarning`, or server `errors` focus. **Fix:** add one test per behaviour.
- **[low][docs]** Props table omits the element props — `packages/ui/docs/form.md:7` — `Form` forwards all `<form>` attributes (`id`, `className`, `action`, `ref`), but the table lists only the custom props and does not say that `onSubmit` replaces the native handler and runs only after `preventDefault`. **Fix:** add a sentence describing both.
- **[low][docs]** Demo does not show the unsaved-changes warning clearing — `apps/docs/src/examples/form.tsx:20` — the example enables `warnOnUnsavedChanges` but has no comment or reset, so readers cannot see that a successful submit clears the prompt. **Fix:** add a comment, or reset the form on save to demonstrate it.

**Round 2 follow-up:** 2 of 9 earlier findings fixed (double submit now guarded by `busy` ref at `packages/ui/src/form.tsx:64`; reset now clears dirty at `packages/ui/src/form.tsx:117`). Still open: dirty cleared after edits made during submit; `onDirtyChange` fires per keystroke; server errors do not move focus; server errors not cleared by editing; dirty-warning behaviour only partly tested; docs props table incomplete; demo does not show the warning clearing.

## grouped-select

Searchable single select with grouped options and descriptions, a thin wrapper over SearchSelect. Verdict: usable, but the closed trigger still renders the two-line description, and the docs, demo and tests still lag behind. No changes since round 2.

- **[medium][layout]** Two-line description rendered inside the fixed-height trigger - `packages/ui/src/grouped-select.tsx:22` - The default `renderOption` is also used for the closed trigger (`packages/ui/src/search-select.tsx:95-96`), so the label plus the `text-xs` description stack inside a control whose height is fixed by `sizes[size]` (`search-select.tsx:12,90`). **Fix:** pass a label-only renderer to the trigger (or a flag) and keep the description for the popup only.
- **[low][layout]** Long label without a description does not ellipsize - `packages/ui/src/grouped-select.tsx:37` - The bare `o.label` text becomes an anonymous flex item of the `flex ... truncate` span (`search-select.tsx:93`), where `text-overflow` does not apply, so a long label overflows instead of truncating. **Fix:** return `<span className="min-w-0 truncate">{o.label}</span>` at `grouped-select.tsx:37`.
- **[low][translate]** Truncated text has no full-text fallback - `packages/ui/src/grouped-select.tsx:33-34` - `truncate` hides overflow with no `title`, and translated text is often longer, so the cut-off option or description cannot be read. **Fix:** add `title` to both spans when the text is a string.
- **[low][docs]** Props table omits `labels` and the inherited props - `packages/ui/docs/grouped-select.md:7-12` - The table lists five props, but the component accepts `labels` (`search-select.tsx:16`), `size` and the deprecated `searchLabel` / `clearLabel`. Only a prose sentence mentions inheritance. **Fix:** add a row for `...SearchSelectProps` and list `labels`, `size`, and the deprecated aliases with a pointer to `labels.search` and `labels.clear`.
- **[low][docs]** Demo has no form wiring - `apps/docs/src/examples/grouped-select.tsx:21` - The example uses only `aria-label`, so `name`, `required` and `invalid` (the submission path) are never shown. **Fix:** add `name="plan"` to the example.
- **[low][test-coverage]** Only the happy path is tested - `packages/ui/test/grouped-select.test.tsx:12-23` - Nothing covers the description rendered in the trigger, a custom `renderOption`, `clearable={false}` (no Clear button), or a `value` missing from `options`. **Fix:** add one test each for `clearable={false}` and for a custom `renderOption`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed (`git diff` for both files is empty). Still open: two-line description in the trigger; truncated text with no full-text fallback; props table omits `labels` and inherited props; demo has no name or form wiring; only the happy path is tested.

## heading

Kanit heading wrapper with a decorative red stop. Usable for static text. Verdict: one medium translate gap, plus minor size, punctuation and docs issues that round 2 raised and nothing has fixed yet.

- **[medium][translate]** Plain children are a bare text node next to the stop span - `packages/ui/src/heading.tsx:43` - the `<span>` wrap only applies when `muted` is set, so `<Heading>{count} items</Heading>` renders a loose text node beside the stop `<span>`. The stop span also appears and disappears as the text changes (line 50), which inserts and removes an element next to that text node. **Fix:** always render `<span key={...}>{children}</span>` for the children, not only in the `muted` branch.
- **[low][bug]** `size` is silently ignored when `display` is set - `packages/ui/src/heading.tsx:41` - the ternary tests `display` first, so `<Heading display size="sm">` drops `size` with no warning. **Fix:** let `size` win when both are passed, or document that `display` takes precedence.
- **[low][bug]** Stop heuristic is ASCII-only - `packages/ui/src/heading.tsx:37` - the regex `/[.?!:]\s*$/` misses `。？！：؟`, so a localised title gets a second dot. **Fix:** extend the class to `[.?!:。？！：؟]`.
- **[low][bug]** Stop heuristic ignores non-string children - `packages/ui/src/heading.tsx:37` - `<Heading><em>now!</em></Heading>` renders `now!.` because `typeof last === 'string'` is false. **Fix:** document it as a limit and say to pass `stop={false}`, or check the element's text in props.
- **[low][docs]** Docs omit the `display`/`size` precedence and forwarded props - `packages/ui/docs/heading.md:10` - the `display` row does not say it overrides `size`, and nothing says other element props and `ref` are forwarded. **Fix:** add "takes precedence over `size`" to the `display` row and one line on forwarded props.
- **[low][test-coverage]** No behaviour test for `muted`, `display` or the punctuation skip - `packages/ui/test/group-errors.test.tsx:22` covers only the stop on plain text, and `packages/ui/test/buttons-display.test.tsx:32` covers only `size`. **Fix:** add cases for `muted` (second span, stop after it), `display` and a trailing `?` or `:` with no stop.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: translate for plain children (`packages/ui/src/heading.tsx:43`); `size` ignored with `display` (`:41`); ASCII-only stop regex (`:37`); stop skipped for non-string children (`:37`); docs omit `display`-over-`size` precedence (`packages/ui/docs/heading.md:10`).

## hooks

Small, plain React hooks with sound core logic; the remaining defects are an overlapping-copy race in `useCopy`, a demo that breaks under browser translation, and an unannounced copy result. Verdict: needs changes, none fixed since round 2.

- **[medium][bug]** Overlapping copies can show a stale result — `packages/ui/src/hooks.tsx:47-53` — each `copy()` writes status and restarts the reset timer after its own `await` with no ordering, so an older failing copy can overwrite a newer successful one. **Fix:** keep a request counter in a ref; set status and the timer only when the call is still the latest.
- **[medium][translate]** Dynamic text is a sibling of static text in the demo — `apps/docs/src/examples/hooks.tsx:18` — `Searching for: {query || 'nothing yet'}` puts a changing text node next to static text, which translation can break. **Fix:** `<span key={query}>{query || 'nothing yet'}</span>` in its own element.
- **[medium][a11y]** Copy result is never announced — `apps/docs/src/examples/hooks.tsx:32` — the button label changes to "Copied" or "Copy failed" with no live region, so screen-reader users get no feedback. **Fix:** render the status text in a `role="status"` element beside the button.
- **[medium][docs]** Discard guard scope is incomplete in the docs — `packages/ui/docs/hooks.md:16` — the guard uses only `beforeunload`, so client-side route changes and link clicks are not blocked, and the page does not say so. **Fix:** state that in-app navigation is not intercepted and needs the app's own router guard.
- **[low][bug]** Reset timer can be scheduled after unmount — `packages/ui/src/hooks.tsx:52-53` — if the component unmounts while `writeText` is pending, the cleanup at line 41 has already run, so this timer is never cleared. **Fix:** track mounted state in a ref and skip scheduling when unmounted.
- **[low][bug]** Media query subscription is recreated every render — `packages/ui/src/hooks.tsx:24-28` — the inline subscribe function changes identity on each render, so `useSyncExternalStore` resubscribes each time. **Fix:** wrap it in `useCallback(..., [query])`.
- **[low][a11y]** "All" checkbox has no indeterminate state — `apps/docs/src/examples/hooks.tsx:44` — with a partial selection it shows unchecked. **Fix:** set `indeterminate` through a ref when `0 < selected.size < ids.length`.
- **[low][docs]** Demo metadata names hooks that have no example — `apps/docs/src/examples/hooks.tsx:9` — `useDiscardGuard` and `toggleIn` are listed but not shown. **Fix:** add a small dirty-form example, or drop the names from the description.

**Round 2 follow-up:** 0 of 9 earlier findings fixed. Still open: overlapping-copy race (`hooks.tsx:47-53`); no test for overlapping copies or unmount during copy (`test/hooks.test.tsx`, `useCopy` test at line 39 covers only the single case); discard-guard docs scope (`docs/hooks.md:16`); demo sibling text breaks translation (`examples/hooks.tsx:18`); copy result not announced (`examples/hooks.tsx:32`); reset timer after unmount (`hooks.tsx:52-53`); media query subscription recreated per render (`hooks.tsx:24-28`); "All" checkbox lacks indeterminate state (`examples/hooks.tsx:44`); demo metadata lists examples that do not exist (`examples/hooks.tsx:9`).

## icon-button

A thin Button wrapper with a required `aria-label` and an automatic tooltip; the code is small and has no RTL, colour or default-string issues, but the disabled/loading tooltip gap and the test and demo gaps from round 2 remain.

- **[medium][bug]** Tooltip cannot open on a disabled or loading IconButton — `packages/ui/src/icon-button.tsx:37` — the tooltip trigger is the Button, and Button sets the native `disabled` attribute when `loading` or `disabled` is set (`packages/ui/src/button.tsx:63`, `:71`). Disabled buttons get no pointer events and are skipped by Tab, so neither a mouse user nor a keyboard user gets the label. **Fix:** when `props.disabled || props.loading`, wrap the trigger in a focusable `<span>`, or use `aria-disabled` instead of `disabled` for this case.
- **[low][completeness]** Tooltip placement and delay cannot be set — `packages/ui/src/icon-button.tsx:37` — `IconButton` renders `<Tooltip content=...>` with defaults, while `Tooltip` accepts `side`, `align` and `delay` (`packages/ui/src/tooltip.tsx:20-23`). **Fix:** forward a `tooltipProps` object (`Pick<TooltipProps, 'side' | 'align' | 'delay'>`) to `Tooltip`.
- **[low][docs]** `size="xs"` is not shown in the demo — `apps/docs/src/examples/icon-button.tsx:39` — `SizesExample` shows only sm, md and lg, while `packages/ui/docs/icon-button.md:5` documents `xs` as the 28px row action. **Fix:** add an `xs` IconButton to `SizesExample`.
- **[low][test-coverage]** Disabled, loading, `size="xs"` and `tone="danger"` are untested — `packages/ui/test/buttons-display.test.tsx:21` — the only IconButton test checks the absent `title` and the `tooltip` wrapping. **Fix:** add a test that a disabled IconButton still exposes its name, and class checks for `xs` and `tone="danger"`.

**Round 2 follow-up:** 1 of 4 earlier findings fixed. Still open: tooltip on disabled or loading IconButton; loading and disabled test coverage; `xs` missing from the demo (the `LoadingExample` and the `xs` and `tone` docs are now in place). The tooltip-translation note is dropped: the `aria-label` text is consumer-supplied and is not a sibling text node, so it is not a rule violation.

## icon-picker

Searchable icon dialog with a working `labels` prop and deprecated aliases; the core is sound, but the screen reader names and the brand-load failure path are still open. Verdict: usable, not yet complete.

- **[medium][bug]** Failed brand chunk is cached and never reported — `packages/ui/src/icon-picker.tsx:83-84` and `:129`. `brands` keeps the rejected promise, and `void loadBrands().then(setBrandSet)` has no `catch`, so a failed chunk load gives an unhandled rejection and the picker shows only lucide icons until a reload. **Fix:** in `loadBrands`, add `.catch(() => { brands = undefined })` and surface the error (or a fallback) in the effect.
- **[medium][a11y]** Lucide icons are announced by their raw export name — `packages/ui/src/icon-picker.tsx:135` and `:178`. `label()` returns the key (e.g. `ArrowUpDown`) for every non-brand icon, and that becomes the button's `aria-label`. **Fix:** derive a readable label from the name (split the PascalCase words) or require `options` for accessible labels, and document it.
- **[medium][a11y]** Result count and empty state are not reliably announced — `packages/ui/src/icon-picker.tsx:204-206` and the empty-state `<p>` above it. The `aria-live="polite"` node is inserted only when results overflow, and the empty text has no live region at all, so a screen reader may not announce either change. **Fix:** keep one always-mounted `role="status"` element and write the "no results" / "showing X of Y" text into it.
- **[low][bug]** Punctuation-only search matches everything — `packages/ui/src/icon-picker.tsx:137`. `normalize("+")` is `""`, and `"".includes` is true for every option, so typing `+` or `-` shows the whole catalogue. **Fix:** when `query` is non-empty but `q` is empty, return no matches.
- **[low][docs]** Docs still describe lucide only — `packages/ui/docs/icon-picker.md:5`. The default catalogue also includes simple-icons brands (`siGithub`, …) loaded on demand, and the docs do not say so. **Fix:** say "lucide icons plus simple-icons brands by default" and note the on-demand load.
- **[low][translate]** Brand and icon captions lack `translate="no"` — `packages/ui/src/icon-picker.tsx:195`. With `showLabels`, the caption `<span>` holds brand names such as "GitHub" that a translator should leave alone. **Fix:** add `translate="no"` to that span.
- **[low][perf]** Catalogue is rebuilt on every render — `packages/ui/src/icon-picker.tsx:139-141` and `:142`. The ~5700-entry catalogue and the filter run on every render, including each keystroke and each hover-driven state change. **Fix:** wrap `catalogue` and `matches` in `useMemo` keyed on `options`, `icons`, `brandSet` and `q`.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: failed brand chunk cached and unreported; punctuation-only search matches everything.

## image-crop-dialog

Crop, zoom and re-encode dialog on react-easy-crop; the save path and error handling are sound, but crop positioning is pointer-only and the round 2 findings are all still open.

- **[medium][a11y]** Crop position cannot be changed from the keyboard — `packages/ui/src/image-crop-dialog.tsx:192-215` — the only keyboard control is the zoom slider (line 222); moving the crop area is drag-only through react-easy-crop, and the wrapper has no key handler, so a keyboard user can only zoom and save the centred region. **Fix:** add an arrow-key handler on the crop wrapper that nudges `crop` (rtl-aware via `isRtl`), with a focusable wrapper and `aria-label={l.cropArea}` style label; verify first that react-easy-crop has no built-in key handling.
- **[low][completeness]** `labels` is typed as `Partial<Labels>` instead of the convention `LabelsOf<'imageCropDialog'>` — `packages/ui/src/image-crop-dialog.tsx:55` — the type is structurally identical, but AGENTS.md and `labels.tsx:5` name `LabelsOf` as the required form. **Fix:** type it `labels?: LabelsOf<'imageCropDialog'>` and import `LabelsOf` from `./labels`.

**Round 2 follow-up:** 0 of 4 earlier findings fixed (the docs table row now carries deprecation notes, but defaults are still missing). Still open: reopen with same file reuses a revoked object URL (`image-crop-dialog.tsx:137-159`, `loaded` never cleared); `title` and `hint` not marked `@deprecated` (`image-crop-dialog.tsx:38-39`); reference table omits defaults and the live regions in the demo stay conditionally mounted (`apps/docs/src/examples/image-crop-dialog.tsx:32`); load effect reads `l.loadError` / `l.readError` without deps (`image-crop-dialog.tsx:141-159`). Behaviour tests for save and error paths are still missing (only `packages/ui/test/picker-dialogs.test.tsx` renders and checks labels).

## image-tile

Square image with an initial-letter fallback and an optional upload overlay; the `labels` wiring and fallback logic are sound, but the upload control is hard to find on touch screens and the round 2 items are still open. Verdict: usable, with medium gaps.

- **[medium][a11y]** Upload overlay is invisible without hover — `packages/ui/src/image-tile.tsx:69` — the button is `opacity-0` and only shows on `group-hover` or keyboard focus, so on touch screens (no hover) the upload control is hidden although tappable. **Fix:** add `pointer-coarse:opacity-100` to the button class.
- **[medium][a11y]** Blank name gives an unnamed image — `packages/ui/src/image-tile.tsx:48` — when `name` is empty or whitespace, the `span` still has `role="img"` with an empty `aria-label`, which screen readers announce as an unnamed image. **Fix:** render the `role="img"` and `aria-label` only when the trimmed name is non-empty, otherwise render a plain `span`.
- **[medium][bug]** A failed URL is never retried — `packages/ui/src/image-tile.tsx:33` — `failed` stores the URL and `showImage` (line 35) compares against it, so if the same URL later becomes available (for example after a re-upload to the same path) the tile stays on the initial. **Fix:** clear `failed` when `src` changes or when `onUpload` fires, or key the `img` on a value the consumer controls.
- **[low][a11y]** `sm` upload target is 32px — `packages/ui/src/image-tile.tsx:9` and `:69` — the whole tile is the button at `size-8`, below the 44px touch target rule. **Fix:** extend the hit area with `after:absolute after:-inset-3` on the button, keeping the visual size.
- **[low][completeness]** `labels` has no test — `packages/ui/test/image-tile.test.tsx:5` — the only test uses neither `labels` nor `uploadLabel`, so per-instance override and precedence are unverified. **Fix:** add a case with `labels={{ upload: 'Change logo' }}` and assert the button's accessible name.
- **[low][docs]** Precedence note is wrong — `packages/ui/docs/image-tile.md:20` — the note says precedence is defaults, `LabelsProvider`, `labels`, but `useLabels` (`packages/ui/src/labels.tsx:308`) applies the legacy `uploadLabel` last, so it beats `labels.upload`. **Fix:** state that `uploadLabel` wins when both are set, or drop the alias from the precedence sentence.
- **[low][docs]** Props table omits `className` and the div props — `packages/ui/docs/image-tile.md:7-14` — `className` and the spread `div` attributes are accepted but not listed. **Fix:** add a `className` row and a sentence that other div attributes are forwarded.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: failed URL never retried (`image-tile.tsx:33`); labels test missing (`test/image-tile.test.tsx`); `sm` 32px touch target (`image-tile.tsx:9`).

## inline-edit

Click-to-edit text with Save and Cancel; the core flow works and the `onValueChange` and `labels` changes are wired, but focus handling, the unchanged-save path and the edit button name still need work, so the verdict is "usable with focus and string gaps".

- **[medium][a11y]** Focus is lost to `<body>` after Save, Cancel, Escape or a pending save — `packages/ui/src/inline-edit.tsx:87`, `:98`, `:126`, `:147` — `setEditing(false)` unmounts the input, and `disabled: pending` removes focus from the input during the save; on a rejection the input is re-enabled but not refocused. Keyboard users lose their place on every edit. **Fix:** keep a ref to the pencil button, focus it after closing edit mode, and refocus the input in an effect when `pending` goes false after an error.
- **[medium][bug]** Save calls `onSave` even when the draft is unchanged — `packages/ui/src/inline-edit.tsx:81-86` — pressing Enter on an untouched value triggers a network write and a pending state for nothing. **Fix:** at the top of `save()`, if `draft === value`, call `setEditing(false)` and return.
- **[medium][i18n]** Edit button name builds a sentence from fragments — `packages/ui/src/inline-edit.tsx:112` — `` `${l.edit} ${label}` `` puts the English verb before the user's name, so a translation cannot reorder it. **Fix:** make the label a function (`edit: (name: string) => string`) and call `l.edit(label)`, or accept the name and verb as separate translatable pattern in `defaultLabels.inlineEdit`.
- **[low][a11y]** Truncated value has no full text — `packages/ui/src/inline-edit.tsx:108` — `truncate` clips long values with no `title` and no accessible full name, so the complete value is only readable by entering edit mode. **Fix:** add `title={value}` on the span (and `translate="no"` is not needed; the value is user content, not code).

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: pencil hidden on touch tablets (`inline-edit.tsx:114` still uses `max-sm:opacity-100`, so it stays invisible on 640px+ touch devices); tests cover only Enter/Escape, error and IME, not `labels`, `renderInput`, pending or the edit button name (`packages/ui/test/inline-edit.test.tsx:7`); docs omit `labels.placeholder` (`packages/ui/docs/inline-edit.md:17`).

## input

Text input wrapper over native `<input>` with type presets, leading/trailing adornments and Field wiring; the `labels` prop is wired and the code is sound, but the round-2 accessibility and docs gaps are still open.

- **[medium][a11y]** Adornment text is outside the accessible name — `apps/docs/src/examples/input.tsx:51` — `trailing="USD"` renders as a sibling span outside the `<input>`, and the example's `aria-label="Amount"` hides the unit from screen readers (the same applies to `leading` text). **Fix:** change the example to `aria-label="Amount in USD"` and document in `packages/ui/docs/input.md` that units belong in the label or `aria-describedby`.
- **[low][docs]** `labels` note omits `emailPlaceholder` — `packages/ui/docs/input.md:20` lists only `urlPlaceholder`, while `packages/ui/src/labels.tsx:104` defines `emailPlaceholder`, read at `packages/ui/src/input.tsx:39`. **Fix:** list both keys in that note.
- **[low][docs]** Hard-coded placeholders in the type presets table — `packages/ui/docs/input.md:14` writes `name@example.com` and `https://…` as literals, so they drift from `labels.tsx:104`. **Fix:** say the defaults come from the `input` labels keys `emailPlaceholder` and `urlPlaceholder`.
- **[low][completeness]** No test for `labels` or the preset placeholder override — `packages/ui/test/form-controls.test.tsx:81-84` checks the default email placeholder only; nothing asserts that `labels={{ urlPlaceholder }}` changes the `type="url"` placeholder or wins over `LabelsProvider`. **Fix:** add one render test for that precedence.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: adornment text missing from accessible name (medium, `apps/docs/src/examples/input.tsx:51` still `aria-label="Amount"`); `labels` note still lists only `urlPlaceholder` and the placeholder table still hard-codes literals (docs); no test for `labels` precedence (completeness).

## kanban-board

Controlled drag-and-drop board with a keyboard pick-up mode and a per-card move menu; the keyboard pick-up, self-drop and RTL fixes are in, but cards still have no accessible name, the move-menu trigger is under 44px on touch, and a consumer ref is dropped, so it is close but not ready.

- **[medium][bug]** Consumer `ref` is overwritten — `packages/ui/src/kanban-board.tsx:149` — `ref={root}` comes after `{...props}`, and `ref` is not destructured, so a `ref` the caller passes (React 19 delivers it in props) is silently replaced. **Fix:** destructure `ref` and merge it with `root` (for example a callback ref that sets both).
- **[medium][a11y]** Card group has no accessible name — `packages/ui/src/kanban-board.tsx:198` — `role="group"` has only `aria-roledescription` and `aria-describedby`, so a screen reader reads "draggable item" with no card name. **Fix:** add an `aria-label` from a new optional `getLabel(item)` prop, or a `label` field on `T`.
- **[medium][a11y]** Move-menu trigger is below the touch target — `packages/ui/src/kanban-board.tsx:218` — `IconButton size="xs"` maps to the compact 28px size (`packages/ui/src/icon-button.tsx:22`), and on touch this is the only way to move a card. **Fix:** use `size="sm"` or add `pointer-coarse:size-11` to the trigger.
- **[medium][bug]** Pending refocus can steal focus later — `packages/ui/src/kanban-board.tsx:72-76` — `refocus` is set in `drop` and the effect runs on every render; if the parent does not move the item on that render, the next unrelated render moves focus to the card. **Fix:** clear `refocus` when `items` changes instead of on every render, or only focus when the moved id is present in the new order.
- **[low][a11y]** Hard-coded "draggable item" role description — `packages/ui/src/kanban-board.tsx:200` — an English string outside `defaultLabels`. **Fix:** add a `cardRole` key to `KanbanLabels` and read it from `l`.

**Round 2 follow-up:** 0 of 3 earlier findings fully fixed. Still open: card has no accessible name; move-menu trigger 28px on touch; test coverage partly added (pick-up-after-focus-change case is in `packages/ui/test/review-round3.test.tsx:55`, but no self-drop, RTL arrow or ref case).

## labels

Central default-string dictionary with `LabelsProvider`, `useLabels` and `dir` support; the mechanism works, but the per-instance `labels` rule has leftover English-only strings, a misplaced key and one open undefined-handling bug.

- **[medium][regression]** Stray `dayWithEvents` key in the wrong namespace — `packages/ui/src/labels.tsx:36` — `collapseToggle` gets a `dayWithEvents` string that nothing reads; `month-calendar.tsx:227` reads `monthCalendar.dayWithEvents`, which is also defined. The duplicate is dead text that a translator would edit for no effect. **Fix:** delete `dayWithEvents` from the `collapseToggle` entry on line 36.
- **[medium][bug]** Provider keeps `undefined` overrides — `packages/ui/src/labels.tsx:293` — the provider loop spreads `strings` as-is, so `<LabelsProvider labels={{ dialog: { close: undefined } }}>` replaces the default with `undefined`, while `useLabels` (line 287) skips undefined values. Components then render an empty label. **Fix:** skip `undefined` in the loop, e.g. `for (const [key, value] of Object.entries(strings)) if (value !== undefined) merged[ns][key] = value`.
- **[medium][i18n]** Recurrence summary builds a sentence from fragments with an English plural — `packages/ui/src/labels.tsx:203` — `Every ${r.interval} ${unit}s`, `, ${r.count} times`, `on day` are concatenated, so a translation can only replace the whole function and must re-implement the English plural rules. This is the "never append an English s" rule. **Fix:** split into whole-sentence function labels per shape (every unit, every N units, with the count or until ending) so each sentence is translatable as one string.
- **[medium][i18n]** Avatar group hard-codes English and the `en` locale — `packages/ui/src/labels.tsx:18` — `new Intl.ListFormat('en')` and `and ${more} more` ignore `useLocale()`, so the default cannot follow a `LabelsProvider` locale. Still open from round 2. **Fix:** take the locale from `useLocale()` at the call site (pass it in as an argument) and move `and ${more} more` into a function label.
- **[low][i18n]** Bulk action summary appends an English plural — `packages/ui/src/labels.tsx:27` — `` `selected ${noun}${count === 1 ? '' : 's'}.` `` builds the plural in code, so the German or Arabic default cannot pluralise. Still open from round 1. **Fix:** make `summary` take the count and a `(count, noun)` function label that owns the whole phrase, or pass noun and count to a plural-aware function label.
- **[low][docs]** Example does not show the per-instance `labels` prop — `apps/docs/src/examples/labels.tsx:13` — the docs name `labels` as the main per-instance override, but the demo only uses the provider and a hard-coded `'optional (de)'`. Still open from round 2. **Fix:** add `<Field label="Company" optional labels={{ optional: 'optional' }}>` or a similar `labels` example.
- **[low][docs]** Function label signatures are not documented — `packages/ui/docs/labels.md:9` — the docs say values "are strings, or functions where the text needs a count or name" but do not list the signatures, such as `dataTable.selectedCount(n)` or `fileUpload.rejected(file, reason)`, and the `{value}` convention used by `qrCodeDialog.alt`. Still open from round 1. **Fix:** add a short table of function labels with their argument lists.

**Round 2 follow-up:** 1 of 3 earlier findings fixed. Still open: provider keeps `undefined` overrides (`packages/ui/src/labels.tsx:293`); example never shows the per-instance `labels` prop (`apps/docs/src/examples/labels.tsx:13`). Fixed: header comment now shows `useLabels('<ns>', labels, { ...legacy })`.

## linkify

Safe plain-text linkifier (http(s) and email only, so hrefs are always http(s) or mailto); the round 2 fix is in, and the remaining issues are a middle-click leak into clickable rows, an empty-host URL edge case, and missing translate and test coverage. Verdict: usable, no high-severity issues.

- **[medium][a11y]** Middle-click on a link bubbles to clickable rows — `packages/ui/src/linkify.tsx:57` — only `onClick` stops propagation; middle-click fires `auxclick`, not `click`, so a row that now opens on middle-click (recent commit 44e553b) also opens its detail view. **Fix:** add `onAuxClick={(e) => e.stopPropagation()}` next to `onClick`.
- **[low][bug]** Trimming can leave an empty-host URL — `packages/ui/src/linkify.tsx:27` — `https://.` or `https://)` trims to `https://`, which becomes a link with `href="https://"`. No unsafe scheme gets through, but the link is broken. **Fix:** after `trimUrl`, if `value` is no longer than `https://` or `http://`, push it as a text part instead.
- **[low][translate]** Link text is not protected from translation — `packages/ui/src/linkify.tsx:53` — the `<a>` has no `translate="no"`, so addresses and handles inside links can be rewritten by a translator. **Fix:** add `translate="no"` to the `<a>`.
- **[low][completeness]** Trimming edge cases and `linkClassName` are untested — `packages/ui/test/linkify-sparkline.test.tsx` — no assertion for `https://.`, `https://)`, or `linkClassName` on the rendered `<a>`. **Fix:** add one assertion for each.
- **[low][docs]** Demo does not show `linkClassName` — `apps/docs/src/examples/linkify.tsx:8` — the documented prop has no example. **Fix:** add a second example that passes `linkClassName`.

**Round 2 follow-up:** 1 of 5 earlier findings fixed (plain-text parts render as `<span>`, `linkify.tsx:51`). Still open: `translate="no"` on link text (`linkify.tsx:53`); middle-click bubbling (`linkify.tsx:57`); empty-host URL trimming (`linkify.tsx:27`); demo lacks `linkClassName`.

## list-state

Small state switcher plus selection bar; the round 2 crash is still there and most round 2 items are untouched, so it still needs fixes before use. Verdict: needs fixes.

- **[high][bug]** Error objects still crash the error state - `packages/ui/src/list-state.tsx:52` - `typeof error === 'boolean' ? undefined : error` passes an `Error` instance as `message`; `LoadError` renders it inside `<p>` (`packages/ui/src/load-error.tsx:79`), so React throws on the first failed fetch. **Fix:** `error instanceof Error ? error.message : typeof error === 'boolean' ? undefined : error`.
- **[medium][a11y]** Selection count not announced on 0 to 1 - `packages/ui/src/list-state.tsx:90` - the `aria-live="polite"` span mounts together with the bar, and live regions inserted with their content are not reliably announced. **Fix:** keep a `role="status"` wrapper mounted (or hide the bar visually instead of returning null at line 80) and put the count text inside it.
- **[medium][completeness]** No behaviour tests - `packages/ui/test/coverage.test.ts:77` - the only hit is a sibling-import pair assertion; nothing covers the loading/error/empty precedence, the `Error` message mapping, the `floating` class, the 0-count null render, or the `labels` override. **Fix:** add `packages/ui/test/list-state.test.tsx` for those branches.
- **[medium][completeness]** `ListState` has no `className` - `packages/ui/src/list-state.tsx:56` and `:58` - the frame wrapper has fixed classes while `SelectionBar` accepts `className`. **Fix:** add `className?: string` and merge it with `cn()` onto both frame wrappers.
- **[medium][a11y]** Clear button is below 44px - `packages/ui/src/list-state.tsx:94-98` - the button has no padding or min height, so the touch target is about one text line, against the 44px rule in AGENTS.md. **Fix:** add `min-h-11 px-2` (or `after:absolute after:-inset-3` on the button) to the class.
- **[low][bug]** `emptyState={null}` cannot suppress the default - `packages/ui/src/list-state.tsx:55` - `??` treats `null` as absent and renders the default EmptyState. **Fix:** `emptyState !== undefined ? emptyState : <EmptyState title={emptyTitle ?? l.emptyTitle} />`.
- **[low][bug]** Deprecated `loadingLabel` beats `labels.loading` - `packages/ui/src/list-state.tsx:43` - `useLabels` applies the legacy argument last, so `loadingLabel` wins when both are set, contradicting the precedence stated in `packages/ui/docs/list-state.md:20`. **Fix:** pass `loadingLabel` as the `overrides` side and `labels` as the legacy side, or drop the legacy argument and map `loadingLabel` to `labels` first.
- **[low][docs]** Docs example still passes an Error-typed value - `packages/ui/docs/list-state.md:8` - `error={error}` (a typical query error) hits the crash above, and the prop text at line 5 says only "string or node". **Fix:** document `error={error?.message}` or accept Error objects (see the high finding).
- **[low][docs]** Docs prop list omits `labels` and line 12 has the old shape - `packages/ui/docs/list-state.md:5` and `:12` - line 5 does not list `labels`; line 12 still says `labels` is `{ selected, clear }` while line 20 gives the full key list. **Fix:** add `labels` to the line-5 list and make line 12 point to line 20 only.

**Round 2 follow-up:** 0 of 8 earlier findings fixed. Still open: Error objects crash the error state; selection count not announced on mount; no behaviour tests; no className on ListState; Clear button small target; `emptyState={null}` cannot suppress default; docs example passes an Error; docs `labels` shape and prop list stale.

## load-error

Small and correct block and inline "could not load" state; the `labels` wiring is sound, but the compact separator is still hard-coded English, the docs label list is incomplete, and tests still cover only the compact variant.

- **[medium][translate]** Hard-coded `:` separator in compact mode — `packages/ui/src/load-error.tsx:47` — the literal `: ` joins title and message with English punctuation, which translates poorly and cannot be overridden through `labels`. **Fix:** add a `separator` key to the `loadError` namespace in `packages/ui/src/labels.tsx:151` and render `{l.separator}`, or document that `title` and `message` are full sentences and drop the join.
- **[medium][docs]** `labels` key list omits `title` — `packages/ui/docs/load-error.md:5` — the page lists keys `message`, `retry`, but `LoadError` also reads `l.title` (`packages/ui/src/load-error.tsx:39`). **Fix:** list `title`, `message`, `retry` and add a `labels={{ title: '...' }}` example.
- **[medium][completeness]** Block mode and label overrides untested — `packages/ui/test/display-parity.test.tsx:60` — only the compact variant has a test. Nothing covers block-mode retry rendering, `retryLabel` or `labels.retry` overriding the button text, or the `title` fallback. **Fix:** add one render test each for the block variant and for `labels={{ retry: '...' }}`.
- **[low][bug]** Caller `role` removes the live region — `packages/ui/src/load-error.tsx:43` and `:67` — `{...props}` is spread after `role="alert"`, so a caller-supplied `role` silently drops the announcement. **Fix:** move `role="alert"` after `{...props}` in both branches.
- **[low][a11y]** Compact retry target is small — `packages/ui/src/load-error.tsx:56` — the inline `text-xs` underlined button has no minimum hit area. **Fix:** add `inline-flex min-h-6 items-center` (or an `after:absolute after:-inset-3` extension) to the button class.
- **[low][docs]** `LabelsProvider` default mechanism not documented — `packages/ui/docs/load-error.md:5` — the precedence is stated but there is no provider example and no note that the defaults come from the `loadError` namespace. **Fix:** add one sentence and a short `LabelsProvider` snippet.

**Round 2 follow-up:** 0 of 6 earlier findings fixed. Still open: docs `labels` key list omits `title`; hard-coded `:` separator; tests cover only compact; compact retry hit area; caller `role` overrides the live region; LabelsProvider not documented.

## markdown-field

Write/Preview Markdown textarea with a length counter; the component is sound and the round 1 counter-translation break is fixed, but none of the round 2 findings were addressed and the invalid-submit focus gap remains.

- **[medium][a11y]** Invalid submit from Preview leaves no focus or message — `packages/ui/src/markdown-field.tsx:65` — `onInvalid` only calls `setTab('write')`; the textarea is hidden while Preview is open, so the browser cannot focus it or show its validation bubble, and nothing is focused after the switch. **Fix:** after the tab switch, focus the textarea once it is visible (a ref plus an effect or `requestAnimationFrame` that calls `focus()`).
- **[medium][a11y]** Counter re-announces every keystroke — `packages/ui/src/markdown-field.tsx:83` — the counter span is `aria-live="polite"`, so each typed character reads out `n/max`. **Fix:** drop `aria-live` from the counter and announce only the over-limit message, once, in a visually hidden `role="status"` element when `over` turns true.
- **[low][translate]** Count digits are not `translate="no"` — `packages/ui/src/markdown-field.tsx:84` — the `n/max` string is a number a page translator may reformat. **Fix:** add `translate="no"` to the inner `<span>` on line 84.
- **[low][docs]** Empty `<p>` when help is hidden — `packages/ui/src/markdown-field.tsx:81` — `<p>{l.help}</p>` renders even when `labels.help` is `''`, leaving an empty flex item. **Fix:** render the `<p>` only when `l.help` is truthy.
- **[low][test-coverage]** No test for `labels.help: ''`, `previewProps`, or the invalid-submit tab switch — `packages/ui/test/markdown-field.test.tsx` (no matches for `help`, `previewProps`, `focus`). **Fix:** add assertions that the syntax line disappears with `help: ''`, that `previewProps` reaches the preview, and that an invalid submit from Preview returns to Write.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: invalid-submit focus (line 65); counter `aria-live` noise (line 83); counter digits not `translate="no"` (line 84); empty help paragraph (line 81); missing tests for help/previewProps (test file).

## markdown

Safe GFM renderer (raw HTML off, remote images blocked by default, off-site links get `noopener noreferrer nofollow`). Security posture holds and the round 2 fixes were not applied, so five medium gaps and one low docs issue remain open.

- **[medium][bug]** Image renderer is recreated every render - `packages/ui/src/markdown.tsx:113` (factory at `:89`) - `imageRenderer(allowImagesFrom)` runs inside `Markdown` on each render, so React sees a new `img` component type and remounts every image on any parent re-render. **Fix:** wrap the merge in `useMemo(() => ({ ...components, img: imageRenderer(allowImagesFrom), ...overrides }), [allowImagesFrom, overrides])`, or hoist the renderer so it does not depend on the prop.
- **[medium][a11y]** Hard-coded English task-list names - `packages/ui/src/markdown.tsx:40` - `aria-label={props.checked ? 'Done' : 'Not done'}` bypasses `useLabels`; `packages/ui/src/labels.tsx` has no `markdown` namespace (only `markdownField` at `:152`). **Fix:** add a `markdown` namespace with `taskDone` / `taskNotDone` in `labels.tsx` and read it with `useLabels('markdown', labels)`; add a `labels?: LabelsOf<'markdown'>` prop.
- **[medium][a11y]** New-tab links give no cue to screen-reader users - `packages/ui/src/markdown.tsx:25` - `target="_blank"` is set silently, so the change of window is not announced (WCAG 3.2.5). **Fix:** when `target` is set, render `<span className="sr-only">{labels.opensInNewTab}</span>` after the children, string from the `markdown` labels namespace.
- **[medium][layout]** Wide GFM tables overflow on narrow screens - `packages/ui/src/markdown.tsx:53` - `table` is `w-full` with no scroll container, and `break-words` on the root (`:115`) does not constrain table cells. Code blocks already scroll (`:48`). **Fix:** wrap the table in `<div className="max-w-full overflow-x-auto">` inside the `table` renderer.
- **[medium][completeness]** Root wrapper accepts no extra props or ref - `packages/ui/src/markdown.tsx:58-73` and `:115` - a consumer cannot pass `id`, `aria-labelledby`, `aria-describedby` or `data-*` to the wrapping `div`. **Fix:** extend `ComponentProps<'div'>` (omit `children`) in `MarkdownProps`, spread the rest onto the root `div`.
- **[low][docs]** Empty-state demo splits one sentence around nothing - `apps/docs/src/examples/markdown.tsx:57-63` - "Empty content renders nothing: <Markdown content="  " /> (nothing here)" reads as fragments and translates badly. **Fix:** replace with a plain `<p>` describing the behaviour.

**Round 2 follow-up:** 0 of 6 earlier findings fixed. Still open: image renderer recreated each render; hard-coded task-list labels; no new-tab cue for screen readers; wide tables overflow; root takes no extra props; empty-state demo wording.

## menu

Thin styling wrapper over Base UI Menu with logical sides and RTL-aware submenu chevron; sound, and no new defects found in the current code.

No issues found.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: docs props table missing `className` on MenuContent and `disabled` on MenuItem (`packages/ui/docs/menu.md:11-12`); no dedicated menu test (checkbox, radio, submenu and link items only covered incidentally, `packages/ui/test/motion.test.tsx` imports Menu only for the basic case).

## modal-footer

Cancel + confirm action row with working `labels` wiring and translate-safe confirm text; no new defects found, but the four round 2 issues (mobile order, untested `labels`, null confirm label, demo error) are all still open.

- **[medium][a11y]** Mobile visual order differs from Tab order — `packages/ui/src/modal-footer.tsx:57` — `flex-col-reverse` shows the confirm button above Cancel on small screens while the DOM and Tab order stay Cancel then confirm. Keyboard users move bottom-to-top relative to what they see. **Fix:** keep DOM order with `flex-col` and `order-*` on the buttons, or document the trade-off.
- **[medium][completeness]** The `labels` prop has no test — `packages/ui/src/modal-footer.tsx:47` wires `useLabels('modalFooter', labelOverrides)`, but `packages/ui/test/modal-footer.test.tsx` only covers `tone`. The `cancel` override and the provider precedence are untested. **Fix:** add `render(<ModalFooter onCancel={() => {}} labels={{ cancel: 'Zrušit' }} />)` and assert the button name.
- **[low][bug]** `confirmLabel={null}` renders an unnamed confirm button — `packages/ui/src/modal-footer.tsx:65` — the check is `confirmLabel !== undefined`, so `null` still renders an empty `<button>` with no accessible name. **Fix:** use `confirmLabel != null && confirmLabel !== ''`.
- **[low][docs]** Demo error shows before any save and never clears — `apps/docs/src/examples/modal-footer.tsx:26` — `error={saving ? undefined : 'Could not save. Try again.'}` displays the error on first render, and `saving` is never reset after success. **Fix:** add a `failed` state set in `onConfirm` and pass `error={failed ? '…' : undefined}`.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: mobile tab order vs visual order; `labels` has no test; `confirmLabel={null}` renders an empty button; demo error shows on first render.

## month-calendar

Keyboard-operable month grid with a working label span and RTL-aware arrow keys; it is still not usable on phones for events (the chips are hidden below `sm` and `onSelectEvent` cannot be reached), and the SSR-unsafe render-time date, the dot cap, and the docs are unchanged. Verdict: not ready, mainly because of the mobile event gap.

- **[high][a11y]** Events unreachable below `sm` — `packages/ui/src/month-calendar.tsx:244` — the chip list is `hidden ... sm:flex` (display:none, out of the accessibility tree and untappable), and the dot view at `:273` is `aria-hidden="true"`. The day button's name now includes the event count (`labels.dayWithEvents`), but not the event labels, so on a phone `onSelectEvent` cannot be reached and the labels are never announced. **Fix:** on small screens render a per-day event list (or a sheet opened from the day button) that is visible or screen-reader reachable and calls `onSelectEvent`.
- **[medium][rtl]** Prev/next glyphs do not mirror — `packages/ui/src/month-calendar.tsx:190` and `:196` render `‹` and `›` with no `rtl:` variant. **Fix:** add `rtl:-scale-x-100` to both `<span aria-hidden="true">`.
- **[medium][bug]** Render-time `new Date()` breaks SSR hydration — `packages/ui/src/month-calendar.tsx:115` (default month) and `:155` (`today`). A server and a client in different zones or days can produce different markup. **Fix:** set the default month and `today` in an effect after mount (or accept a `today` prop), using `useState` with a stable initial value.
- **[medium][bug]** Dot view ignores `maxEvents` — `packages/ui/src/month-calendar.tsx:274` hard-codes `dayEvents.slice(0, 3)`, so `maxEvents={1}` still renders three dots. **Fix:** `dayEvents.slice(0, maxEvents)`.
- **[medium][docs]** Docs say two chips and omit `className` — `packages/ui/docs/month-calendar.md:5` says "up to two event chips", but the default `maxEvents` is 3 (`month-calendar.tsx:107`). The props table has no `className` row (`month-calendar.tsx:~58`) and no note that chips are hidden and dots are not selectable below `sm`. **Fix:** change the sentence to "up to `maxEvents` (default 3)", add a `className` row, and document the mobile behaviour.
- **[low][bug]** Fragile sort comparator — `packages/ui/src/month-calendar.tsx:~150` maps all-day events to `-Infinity`, so two all-day entries subtract to NaN, which `sort` treats as 0 by accident. **Fix:** `(a.allDay === false ? 1 : 0) - (b.allDay === false ? 1 : 0) || a.date.getTime() - b.date.getTime()`, or sort all-day first explicitly.
- **[low][completeness]** No test for controlled `month` or the mobile dot view — `packages/ui/test/month-calendar.test.tsx` has only two tests (arrow keys, timed sort). **Fix:** add one test for controlled `month` with `onMonthChange`, and one for the dot view capped at `maxEvents`.

**Round 2 follow-up:** 1 of 7 earlier findings fixed. Still open: events unreachable below `sm` (only the count was added to the day name); prev/next arrows not mirrored in RTL; SSR `new Date()` in render; dot view hard-codes 3; docs say two chips and omit `className`; comparator relies on `-Infinity`; controlled-month and dot-view tests missing. (Fixed: bare event label is now wrapped in `<span>` at `month-calendar.tsx:257`.)

## multi-select-filter

Checkbox-popover filter with presets, search and Field wiring; the labels namespace is wired correctly and the component works, with two open preset-matching edge cases and a few low-severity a11y and docs gaps.

- **[low][bug]** Empty preset claims the trigger while nothing is selected — `packages/ui/src/multi-select-filter.tsx:92` — `sameSet([], [])` is true, so a preset `{ label: 'None', value: [] }` replaces the `label` trigger text with "None" and marks its row checked when the selection is empty. **Fix:** `const preset = active ? presets.find((p) => sameSet(current, p.value)) : undefined`.
- **[low][bug]** Duplicates break preset matching — `packages/ui/src/multi-select-filter.tsx:51` — `sameSet(['a','a'], ['a','b'])` returns true because it only checks membership, so a duplicated value can activate the wrong preset label. **Fix:** compare de-duplicated sorted copies, e.g. `const key = (x: string[]) => [...new Set(x)].sort().join('\u0000')` and `key(a) === key(b)`.
- **[low][a11y]** Preset rows are one-shot actions but announce a toggle state — `packages/ui/src/multi-select-filter.tsx:141` — `aria-pressed` on a button that closes the popover reads as a persistent toggle to screen readers; the check icon already shows the current preset. **Fix:** drop `aria-pressed` and use `aria-current="true"` on the active preset, or keep it only if the state is announced when the popover reopens.
- **[low][a11y]** Preset and Clear rows are under the 44px touch target — `packages/ui/src/multi-select-filter.tsx:143` — `py-1.5` on `text-sm` gives about 32px per row, below the AGENTS minimum. **Fix:** `min-h-11` on the preset button (and `size="md"` on the Clear button at line 182).
- **[low][translate]** Option label sits beside its icon sibling without its own element — `packages/ui/src/multi-select-filter.tsx:170` — `{o.icon}` and `{o.label}` are bare siblings in the row span; a label change would update a text node next to an element. **Fix:** `<span>{o.label}</span>` inside the wrapper.
- **[low][docs]** Props table omits `className` — `packages/ui/docs/multi-select-filter.md:7` — the source accepts `className` (line 80), the docs do not list it. **Fix:** add a `className` row.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: empty preset claims the trigger; `sameSet` ignores duplicates.

## nav-tabs

Small, correct component with logical classes, no physical-direction or translation issues, and no high-severity defects; the remaining gaps are docs completeness and a demo that does not show state. Verdict: acceptable.

- **[medium][completeness]** Docs list no props — `packages/ui/docs/nav-tabs.md:3` — the page names `aria-label`, `active` and `render` in prose but has no props table for `NavTabs` or `NavTab` (`className`, `href`, `render`, `active`, native anchor/button props), which AGENTS requires. **Fix:** add a props table for both components with each prop's type and default.
- **[low][docs]** Demo hard-codes the active tab and shows no button state — `apps/docs/src/examples/nav-tabs.tsx:8` — the Overview link is always `active`, and the button form (no `href`, `onClick`) described in the docs has no example. **Fix:** add a `ButtonExample` with `useState` selecting the active tab, and make the default example show the same pattern.
- **[low][completeness]** Active tab can start off-screen in the overflow scroller — `packages/ui/src/nav-tabs.tsx:15` — at phone width with many tabs, the scroller shows the start, so an active tab past the edge is not visible on load. **Fix:** in `NavTab`, when `active`, call `ref.current?.scrollIntoView({ inline: 'nearest', block: 'nearest' })` in an effect.

**Round 2 follow-up:** 3 of 5 earlier findings fixed (the button/anchor test now exists at `packages/ui/test/round2-buttons.test.tsx:23`; the active state now has a shape cue via `aria-[current=page]:border-accent` at `packages/ui/src/nav-tabs.tsx:37`; labels no longer clip because the links are `shrink-0` inside `overflow-x-auto`). Still open: docs props table (`packages/ui/docs/nav-tabs.md:3`); demo `active` is hard-coded (`apps/docs/src/examples/nav-tabs.tsx:8`).

## not-found

A small 404 block; the `labels` prop is wired correctly, but the docs, the demo and the tests still lag behind the source. Verdict: ship after the docs, demo and test fixes below.

- **[medium][docs]** Label keys incomplete — `packages/ui/docs/not-found.md:11` — the line lists `description` and `back`, but the heading is also overridable through `labels.title` (`packages/ui/src/not-found.tsx:41`), so consumers cannot discover that key. **Fix:** list `title`, `description`, `back` in that line.
- **[medium][docs]** No props table, and `backRender` rule only in source — `packages/ui/docs/not-found.md:5` — the page still says "same API as AccessDenied" and does not list `description`, `onBack`, `backRender`, `icon`, `titleAs` or `className`; the fact that `backRender` is ignored unless `backHref` is set is only in a source comment (`packages/ui/src/not-found.tsx:18`). **Fix:** add a props table and state that `backRender` needs `backHref`.
- **[medium][completeness]** No test for labels, deprecated alias or `onBack` — `packages/ui/test/new-display-nav.test.tsx:65` only renders `<NotFound backHref="/" />`, so the override precedence, `backLabel`, the `onBack` button and the title/description fallbacks are untested. **Fix:** add assertions that `labels={{ back: 'X' }}` changes the button text, that `backLabel` still works, and that `onBack` renders a button that calls it.
- **[low][bug]** Public type accepts `children` that are dropped — `packages/ui/src/not-found.tsx:9` — `ComponentProps<'div'>` includes `children`, but the JSX children at lines 34-55 replace it, so anything passed as children is silently ignored. **Fix:** `Omit<ComponentProps<'div'>, 'title' | 'children'>`.
- **[low][bug]** `description={0}` renders a stray "0" — `packages/ui/src/not-found.tsx:43` — `(description ?? labels.description) && <p>` evaluates to the number `0`, which React renders as bare text beside the heading and button. **Fix:** use `const desc = description ?? labels.description` and test `desc ? <p>...</p> : null`, or `desc != null && desc !== ''`.
- **[low][docs]** Demo uses a dead placeholder link — `apps/docs/src/examples/not-found.tsx:6` — `backHref="#"` shows a back button that goes nowhere, so the demo does not show a real way back. **Fix:** `backHref="/"`.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: label keys in docs (title missing); no props table in docs; `children` leaks into the public type; demo uses `backHref="#"`; no test for labels, `backLabel` or `onBack`.

## notification-bell

Bell with unread badge and popover list; the invalid-date crash is fixed, but link handling, unread announcement and the open control are still missing. Verdict: usable for basic cases, not yet complete for router-based apps.

- **[medium][bug]** Consumer link props are overwritten — `packages/ui/src/notification-bell.tsx:87` — `cloneElement` replaces the `renderLink` element's `className` and `onClick` with the bell's own, so a router link's styling or analytics `onClick` is silently dropped. **Fix:** merge `className` with `cn(cls, el.props.className)` and call the element's own `onClick` before `onSelect?.(item)`; add a test in `packages/ui/test/notification-bell.test.tsx`.
- **[medium][completeness]** Popover cannot be closed by the app — `packages/ui/src/notification-bell.tsx:40` — only `onOpenChange` is forwarded, so a router link cannot close the list from `onSelect` after navigating. **Fix:** add `open?` / `defaultOpen?` props, pass them to `<Popover>`, document them, and test `open={false}` closes the list.
- **[medium][a11y]** Unread items are not identified for screen readers — `packages/ui/src/notification-bell.tsx:53` and `:74` — the unread dot is `aria-hidden` and the only other cue is font weight, so an unread item carries no text. **Fix:** add `<span className="sr-only">{labels.unread}</span>` inside the item when `!item.read`, and add `unread` to `notificationBell` in `packages/ui/src/labels.tsx:164`.
- **[low][convention]** Aria-label is built from fragments — `packages/ui/src/notification-bell.tsx:44` — `` `${labels.bell} (${unread})` `` is an English-only sentence pattern that a translation cannot reorder. **Fix:** make `bell` a function label `(count: number) => string` in `labels.tsx` and call it here. Count changes while closed are also not announced; add a visually hidden `role="status"` region if that matters.
- **[low][convention]** Labels prop does not use the house type — `packages/ui/src/notification-bell.tsx:26` — `labels?: Partial<Team1Labels['notificationBell']>` should be `LabelsOf<'notificationBell'>` as every other component declares it. **Fix:** change the type and import.
- **[low][a11y]** Heading is a raw `<h2>` — `packages/ui/src/notification-bell.tsx:60` — AGENTS asks for headings through `Heading`; the level is also fixed at `h2` regardless of the page outline. **Fix:** use `Heading` with a level or leave the popover title as a styled `div` with `role="heading"` set by the caller.
- **[low][completeness]** No `className` or ref passthrough — `packages/ui/src/notification-bell.tsx:35` — consumers cannot position the wrapper span or reach the trigger for focus. **Fix:** accept `className` on the wrapper span, forward a ref to the `IconButton`, and list both in `packages/ui/docs/notification-bell.md`.
- **[low][docs]** Docs omit the `href` fallback — `packages/ui/docs/notification-bell.md:13` — an item with `href` but no `renderLink` renders as a plain button and the `href` is ignored, which the page does not say. **Fix:** document the fallback in the props table.

**Round 2 follow-up:** 1 of 8 earlier findings fixed (invalid Date no longer throws; `toIso` guard at `packages/ui/src/notification-bell.tsx:79`). Still open: renderLink drops consumer className/onClick; popover cannot be controlled; unread state not conveyed to screen readers; count aria-label not localisable and no live announcement; docs omit href fallback; no className/ref passthrough. The `<time>` `translate="no"` finding is dropped: the time text is the only child of its element, which the round 3 rules exempt.

## number-input

Numeric field with step buttons over Base UI NumberField; the focus ring, RTL borders and Field wiring are correct now, with a few convention and test gaps left.

- **[medium][completeness]** `labels` is typed as a flat `Partial<{...}>` instead of the namespace type — `packages/ui/src/number-input.tsx:32` — convention requires `labels?: LabelsOf<'numberInput'>`, so the prop does not follow the shared `Team1Labels` type and would drift if the namespace changes. **Fix:** `labels?: LabelsOf<'numberInput'>` and import `LabelsOf` from `./labels`.
- **[low][a11y]** `aria-invalid` set on a role-less Group div — `packages/ui/src/number-input.tsx:57` — `aria-invalid` is not a valid attribute on a generic `div`; the real one is already on the Input at line 65. **Fix:** replace the Group's `aria-invalid` with a conditional `border-tone-danger` class driven by `invalid`, and drop the attribute.
- **[medium][completeness]** Only the Field-label/step-click path is tested — `packages/ui/test/number-input.test.tsx:8` — no test for controlled `null`, min/max clamping, `format`, `disabled`, `invalid` setting `aria-invalid` on the input, or `name` submission. **Fix:** add one `it` each for these cases.
- **[low][docs]** Reference table omits `className` and `aria-label` — `packages/ui/docs/number-input.md:7` — `aria-label` is required outside a Field but appears only in prose, and `className` (applied to the bordered Group, not the input) is undocumented. **Fix:** add table rows for both.

**Round 2 follow-up:** 1 of 4 earlier findings fixed. Still open: aria-invalid on the Group div; test coverage; docs rows for aria-label and className. (Input focus ring fixed via `has-[input:focus-visible]` on the Group, line 53.)

## page-header

Small, correct wrapper with no regressions from the recent changes (the diff is empty and docs and example match the source), but the round 2 issues are all still open and `stop` cannot be turned off; verdict: fine to ship after the medium fixes.

- **[medium][completeness]** Trailing red full stop cannot be disabled — `packages/ui/src/page-header.tsx:31` — `Heading` defaults `stop = true` and PageHeader forwards no `stop`, so every title gets a red "." with no opt-out (`docs/page-header.md` does not mention it). **Fix:** add `stop?: boolean` to `PageHeaderProps`, forward it to `Heading`, and document it.
- **[medium][bug]** Falsy `0` renders a stray "0" — `packages/ui/src/page-header.tsx:26`, `:35`, `:37` — `{icon && ...}`, `{description && ...}` and `{actions && ...}` render the number 0 as text. **Fix:** use `{icon ? ... : null}` style checks, or `icon != null && icon !== false`-style guards, for all three.
- **[medium][translate]** Title text sits beside the Heading stop span — `packages/ui/src/page-header.tsx:32` — `{title}` is a bare text node next to Heading's sibling `<span aria-hidden>`, so a translator's `<font>` replacement can break a later title update. **Fix:** wrap as `<span key={String(title)}>{title}</span>` when the title is a string, or render the title in its own element.
- **[medium][completeness]** Description is always wrapped in `<p>` — `packages/ui/src/page-header.tsx:35` — `description` is typed `ReactNode`, so a consumer passing a block element (`<div>`, a list) produces invalid HTML (`<p>` cannot contain block content). **Fix:** render `<div>` for the description wrapper, or type `description` as a string and keep `<p>`.
- **[medium][test-coverage]** No behaviour tests — `packages/ui/test` has no `page-header` or `PageHeader` test; `apps/docs/e2e` has no hit either. Heading level, `as="h2"`, icon hidden from AT, actions wrapping, and the 0 case are untested. **Fix:** add `packages/ui/test/page-header.test.tsx` covering those states.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: falsy 0 renders a stray "0" (`page-header.tsx:26`, `:35`, `:37`); description always wrapped in `<p>` (`page-header.tsx:35`); no test coverage (`packages/ui/test` has no page-header hits).

## pagination

Page buttons with previous/next, controlled by the caller or via links; the RTL fixes from the last change are correct, but the two round 2 findings are still open. Overall verdict: solid, minor fixes.

- **[medium][bug]** Ctrl/Cmd-click on a `renderLink` page also changes the page state — `packages/ui/src/pagination.tsx:73` — `onClick` calls `onPageChange(p)` for every click, so a Ctrl/Cmd-click (or middle-click) that opens the target in a new tab also moves the current tab's page. **Fix:** skip `onPageChange` when `e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0`, and add a test for it in `packages/ui/test/picker-extras.test.tsx`.
- **[low][docs]** `variant` row omits the automatic compact fallback — `packages/ui/docs/pagination.md:12` — the source (`packages/ui/src/pagination.tsx:34`) uses `compact` when `pageCount` is unknown, but the docs say only "Page X of Y". **Fix:** add "(also used when `pageCount` is omitted)" to that cell.
- **[low][completeness]** `labels` is typed as a bespoke `Partial<PaginationLabels>` instead of the convention `LabelsOf<'pagination'>` — `packages/ui/src/pagination.tsx:39` — the guard only checks for a `labels?:` prop, so this passes, but it drifts from the shared type. **Fix:** type it `labels?: LabelsOf<'pagination'>` (import from `./labels`) and keep `PaginationLabels` as the shape only if still exported.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: Ctrl/Cmd-click on `renderLink` also changes page state; `variant` row omits the compact fallback in docs.

## password-input

A small show/hide wrapper over `Input` with correct autocomplete defaults and a working RTL fix, but a caller's `trailing` is silently overwritten and the round 2 gaps (tests, docs, `labels.hide`) are still open.

- **[medium][bug]** Consumer `trailing` silently overwritten — `packages/ui/src/password-input.tsx:24` — `{...props}` at line 21 is spread before `trailing={...}`, so any `trailing` the caller passes (allowed by the inherited `InputProps` type) is replaced with no error. **Fix:** destructure `trailing` from props and render `<>{trailing}{toggle}</>` in the `trailing` slot, or add `'trailing'` to the `Omit` on line 8 so the type rejects it.
- **[medium][a11y]** Toggle target below 44px — `packages/ui/src/password-input.tsx:32` — the button is `h-control-sm` (36px, `packages/ui/src/theme.css:124`) by `w-10` (40px); AGENTS.md requires at least 44px touch targets. **Fix:** add `after:absolute after:-inset-2` (or similar) to the button and `relative` on it, so the hit area reaches 44px without changing layout.
- **[low][completeness]** `labels.hide` accepted but unused — `packages/ui/src/password-input.tsx:9` and `packages/ui/src/labels.tsx:173` — `LabelsOf<'passwordInput'>` includes `hide`, nothing reads it, and the docs say it is kept only for compatibility, so an override silently does nothing. **Fix:** type `labels` as `Partial<Pick<...'show'>>` or mark `hide` `@deprecated` with a comment that it has no effect.
- **[low][completeness]** Test covers only the default toggle — `packages/ui/test/password-input.test.tsx:8-21` — no test for `autoComplete="new-password"`, `disabled` on the button and input, the `labels.show` override, or the Field description/error wiring. **Fix:** add one `it` per behaviour in the same file.
- **[low][docs]** Docs omit props and the `trailing` caveat — `packages/ui/docs/password-input.md:5` and `apps/docs/src/examples/password-input.tsx:14-20` — no props table (`labels.show`, `labels.hide`, `disabled`, `invalid`), no note that `trailing` is overwritten, and the demo never shows `disabled` or `invalid`. **Fix:** add a props table and a disabled/invalid example to the demo.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: consumer `trailing` silently dropped; `labels.hide` has no effect; test covers only the default toggle; docs omit props and the trailing caveat.

## popover

A thin, correct wrapper over Base UI Popover with no default strings and no changes since round 2; verdict: usable as shipped, no new defects found.

No issues found.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: no dedicated popover test (`packages/ui/test/popover.test.tsx` does not exist; only form, motion and field tests render it); docs page still has no props table and no controlled-open API (`packages/ui/docs/popover.md:5`); `PopoverTitle` still drops non-string `className` (`packages/ui/src/popover.tsx:56`).

## progress-bar

Small, mostly sound determinate `role="progressbar"` wrapper; one medium defect (NaN values) and a few low-impact a11y and typing gaps remain.

- **[medium][bug]** NaN value produces an invalid width and aria value — `packages/ui/src/progress-bar.tsx:32` — `Math.min(Math.max(NaN, 0), max)` stays `NaN`, so `percent` is `NaN`, `aria-valuenow` is `"NaN"` (line 39) and the fill style is `width: NaN%` (line 45), which the browser drops. The showValue text then reads "NaN%". **Fix:** `const v = Number.isFinite(value) ? value : 0` and clamp `v` instead of `value`.
- **[low][a11y]** Custom `max` is announced as a bare number — `packages/ui/src/progress-bar.tsx:36-39` — no `aria-valuetext`, so "2 of 5" is read as "2". **Fix:** add `aria-valuetext` (e.g. `${clamped} of ${max}`) before `{...props}` so consumers can override it.
- **[low][a11y]** Caller props spread after ARIA attributes can replace them — `packages/ui/src/progress-bar.tsx:40` — `{...props}` comes after `role`, `aria-valuenow` and `aria-valuemax`, so a caller can silently override the semantics. **Fix:** move `{...props}` above the `role` line and keep the ARIA attributes and `className` after it.
- **[low][bug]** `minPercent` draws a fill at value 0 — `packages/ui/src/progress-bar.tsx:45` — `Math.max(minPercent, percent)` renders a sliver for `value={0}`, implying progress that does not exist. **Fix:** apply the minimum only when `clamped > 0`.
- **[low][docs]** Accessible name typed optional, contract not enforced — `packages/ui/src/progress-bar.tsx:27` — the comment says `aria-label` is required unless `aria-labelledby` is set, but the type does not enforce it, and `packages/ui/docs/progress-bar.md` does not mention that `className` goes to the wrapper when `showValue` is set. **Fix:** type the props as a union requiring one of `aria-label` / `aria-labelledby`, and document the `className` target.

**Round 2 follow-up:** 1 of 6 earlier findings fixed (the translation item is resolved: the percentage is the sole child of its span, so it is excluded by rule (b), and the template literal change at line 54 is kept). Still open: NaN width and aria value (line 32); no `aria-valuetext` for custom max; `{...props}` spread after ARIA attributes (line 40); `minPercent` at value 0 (line 45); accessible-name requirement not enforced and docs gap (line 27).

## qr-code-dialog

QR code dialog and standalone panel with light/dark tabs, transparent option and SVG/PNG download; the core works, but the PNG failure path is still silent, the accent is read during render, and there are no behaviour tests. Verdict: usable, not yet release-clean.

- **[medium][bug]** PNG export failure never reported — `packages/ui/src/qr-code-dialog/qr.ts:138` — `getContext('2d')!.drawImage(...)` throws inside `img.onload`, so the promise never settles, the click does nothing, and the `role="alert"` at `packages/ui/src/qr-code-dialog.tsx:171` never shows. **Fix:** wrap the `onload` body in `try { ... } catch (e) { reject(e) }` and replace the `!` with a null check that rejects.
- **[medium][bug]** Accent read during render, hydration mismatch — `packages/ui/src/qr-code-dialog.tsx:125` — `themeAccent()` reads `document` in the memo; the server renders `red`, the client the real accent, so the preview `src` (`:135` area) differs. The memo also never re-reads after a theme change, and AGENTS forbids `document` during render. **Fix:** resolve the accent in a `useEffect` into state (default `red`), or keep `logoColor` required for SSR.
- **[medium][test]** No behaviour tests for the component — `packages/ui/test/security.test.tsx:4` — the only QR tests cover `buildQrSvg` escaping. Mode switching, the disabled state while the logo loads, the transparent toggle and the PNG error alert are untested. **Fix:** add a `QrCodePanel` render test for those paths.
- **[low][bug]** PNG button has no pending guard — `packages/ui/src/qr-code-dialog.tsx:182` — rasterising at 2000px is async and the button stays enabled, so repeated clicks start several downloads. **Fix:** a `pngBusy` state that disables the button and resets in `finally`.
- **[low][bug]** Alt text breaks on `$` in the value — `packages/ui/src/qr-code-dialog.tsx:135` — `String.replace` with a string replacement interprets `$&`, `$'` and `$$`, so a URL containing `$&` gets a wrong alt. **Fix:** `labels.alt.replace('{value}', () => value)`.
- **[low][a11y]** Download buttons have bare names — `packages/ui/src/qr-code-dialog.tsx:177` and `:188` — the accessible names are just "SVG" and "PNG", with no action or context for a screen reader. **Fix:** add a `download` label (for example "Download {format}" as a function label) and use it for the button name.
- **[low][translate]** Format names not marked untranslatable — `packages/ui/src/qr-code-dialog.tsx:177` and `:188` — "SVG" and "PNG" are English file-format names with no `translate="no"`. **Fix:** add `translate="no"` to both, or move them into `labels`.
- **[low][docs]** Demo footer link points at the docs page itself — `apps/docs/src/examples/qr-code-dialog.tsx:64` — `href="#/qr-code-dialog"` is the current page, not a QR generator. **Fix:** link to a real generator or drop the link.
- **[low][docs]** Defaults missing from the props table — `packages/ui/docs/qr-code-dialog.md:14` and `:16` — `size` does not state its default of 2000, and `logoColor` does not state its default (trimmed `--t1-accent`, then `red`). **Fix:** add both defaults to the table.

**Round 2 follow-up:** 0 of 6 earlier findings fixed. Still open: PNG export failure swallowed in `qr.ts:138`; hydration mismatch from `themeAccent()` at `qr-code-dialog.tsx:125`; no behaviour tests; no pending state on PNG download; "SVG"/"PNG" not marked `translate="no"`; placeholder demo link at `examples/qr-code-dialog.tsx:64`. (The `value` `<p>` translate fix landed at `qr-code-dialog.tsx:166` but was not one of the six listed findings.)

## radio-group

Plain Base UI radio group with no translate or RTL problems and correct Field wiring; the open gaps are the accessible name including descriptions, duplicate-value keys and missing tests, so the verdict is acceptable with fixes.

- **[medium][a11y]** Option descriptions become part of each radio's accessible name - `packages/ui/src/radio-group.tsx:55` - the description span sits inside the `<label>` that names the radio, so the name reads "Pro For teams" and the description is not linked via `aria-describedby`. **Fix:** give the description span an `id` (from `useId`) and set `aria-describedby` on `Radio.Root`, rendering the label text alone as the label.
- **[low][bug]** Duplicate option values produce duplicate keys - `packages/ui/src/radio-group.tsx:43` - `key={o.value}` repeats for equal values, causing React key warnings and ambiguous checked state. **Fix:** a `warnOnce` in dev when values repeat, or document uniqueness on `RadioOption`.
- **[low][completeness]** No test for disabled options, controlled `value`, or horizontal layout - `packages/ui/test/radio-group.test.tsx:1` - the file covers Field naming, click, arrow keys and invalid styling only, though `orientation` changes the class list at `radio-group.tsx:41`. **Fix:** add three cases: a disabled option is skipped by arrow keys, a controlled `value` follows prop changes, and `orientation="horizontal"` yields `flex-row`.
- **[low][docs]** Docs props table omits `className` - `packages/ui/docs/radio-group.md:7` - the source accepts `className` (`radio-group.tsx:23`) and the AGENTS.md rule requires every prop listed. **Fix:** add a `className` row.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: option descriptions leak into each radio's accessible name (`radio-group.tsx:55`); `required` and `id` not typed on `RadioGroupProps` (`radio-group.tsx:18`); no tests for disabled options or controlled `value`; docs table omits `className` (`docs/radio-group.md:7`).

## recurrence-field

A working RRULE builder: the number-input and end-date fixes from round 2 landed and the summary now goes through `labels`, but the form integration, RRULE round-trip and split sentences are still open, so it is not ready for forms yet.

- **[medium][translate]** Interval and monthly sentences split around inputs — `packages/ui/src/recurrence-field.tsx:157-159` and `:176-177` — "Repeat every" + input + unit, and "On day" + input are separate flex items, so a translator cannot reorder them. **Fix:** add template labels (for example `everyTemplate: (unit) => ...` or `'Repeat every {n} {unit}'`) and render the input in the template position with `textRuns`-style keyed spans.
- **[medium][completeness]** No `disabled`, `invalid`, `name` or `ref` — `packages/ui/src/recurrence-field.tsx:103-111` and `:146-153` — a form cannot disable the control, mark it invalid, or submit the RRULE, and `ref` is not forwarded to the root div. **Fix:** add `disabled`, `invalid`, `name` and `ref` props, pass `disabled`/`invalid` to `Select`, `Input` and `ToggleChip`, and render `<HiddenInput name={name} value={value ?? ''} />` from `src/internal/hidden-input.tsx`.
- **[medium][bug]** Unknown RRULE parts are dropped on the first edit — `packages/ui/src/recurrence-field.tsx:140` (with `:31-61`) — `set()` rebuilds the rule from the parsed `Recurrence`, so `BYSETPOS`, `WKST`, `BYMONTH` and similar parts vanish as soon as any control is touched. **Fix:** keep the unrecognised `KEY=VALUE` parts of the input string and re-append them in `formatRRule`, or state the data loss in `docs/recurrence-field.md`.
- **[low][a11y]** Group and frequency select share one name — `packages/ui/src/recurrence-field.tsx:147` and `:150` — both are labelled `labels.frequency`, so "Repeat" is announced twice. **Fix:** drop `aria-label` from the `role="group"` div, or label it with `aria-labelledby` pointing at a visible heading.
- **[low][a11y]** Count input has no visible unit — `packages/ui/src/recurrence-field.tsx:196-198` — after "Ends: After" the bare number box shows no "times" text for sighted users. **Fix:** render visible text after the input from a label template (`times`).
- **[low][translate]** End-option labels are built from fragments — `packages/ui/src/recurrence-field.tsx:191-193` — `` `${labels.ends}: ${labels.never}` `` joins two translated strings with an English colon, which AGENTS.md forbids. **Fix:** add full option labels such as `endsNever`, `endsAfter`, `endsOnDate` to `RecurrenceFieldLabels` and `defaultLabels.recurrenceField`.
- **[low][docs]** Docs table and example incomplete — `packages/ui/docs/recurrence-field.md:7-12` and `apps/docs/src/examples/recurrence-field.tsx:14` — `className` is missing from the table, and the example never shows `locale` or `labels` (the `labels.summary`/`labels.unit` function labels are documented but not shown). **Fix:** add `className` to the table and a `locale="de-DE"` or custom `labels` example.

**Round 2 follow-up:** 4 of 10 earlier findings fixed (interval/count inputs no longer snap, summary uses `labels`, unit comes from `labels.unit`, cleared end date now clears). Still open: split sentences around inputs; no disabled/invalid/name/ref; unknown RRULE parts dropped; duplicate group and select name; count input has no visible unit; docs table and example incomplete.

## removable-chip

A small chip with a remove button that is safe inside clickable parents; the RTL padding and the `labels` prop are in place, but a text chip still ignores `labels.remove`, the remove target is below 44px, and there are still no tests. Verdict: usable, fix the medium items before wider use.

- **[medium][bug]** `labels.remove` is ignored for text chips — `packages/ui/src/removable-chip.tsx:26` — for string children the label is always `l.removeItem(children)`, so `labels={{ remove: 'Entfernen' }}` on a text chip still yields `Remove <name>`. **Fix:** use the `labels.remove` override when it is set, e.g. check it before the `removeItem` branch, or document that `labels.remove` applies only to non-text chips.
- **[medium][a11y]** Remove target is 40px, below the 44px minimum — `packages/ui/src/removable-chip.tsx:47` — the button is `size-6` (24px) and `after:-inset-2` adds 8px per side, giving 40px. **Fix:** use `after:-inset-2.5` (10px per side, 44px total).
- **[medium][a11y]** Focus is lost when the chip is removed — `packages/ui/src/removable-chip.tsx:43-45` — the focused button unmounts after `onRemove`, so focus drops to `body`. **Fix:** document that the consumer must move focus, or accept a focus-target or `onRemoved` prop.
- **[medium][completeness]** No test covers the component — `packages/ui/test` and `apps/docs/e2e` have no reference to `removable-chip` — the propagation stop, disabled state, default label and `labels` wiring are unguarded. **Fix:** add a Testing Library test that clicks the remove button inside a clickable parent and asserts `onRemove` fires and the parent does not, plus one for the `labels` override.
- **[low][completeness]** Default label only covers string children — `packages/ui/src/removable-chip.tsx:26` — numeric children such as `{42}` fall back to a bare `Remove`. **Fix:** also accept `typeof children === 'number'`.
- **[low][translate]** Truncated chip text has no full-text fallback — `packages/ui/src/removable-chip.tsx:36` — `truncate` cuts long, often translated, text with no `title` to reveal it. **Fix:** add `title` to the inner span when children is a string.
- **[low][docs]** Props reference still omits `className` — `packages/ui/docs/removable-chip.md:5` — `className` is accepted in the source but not listed. **Fix:** list it in the props sentence.
- **[low][docs]** Demo keys by value, so duplicate chips break — `apps/docs/src/examples/removable-chip.tsx:11` — `key={chip}` with `filter` removes every duplicate at once and gives duplicate-key warnings. **Fix:** key by index or a stable id, or dedupe the input in the demo.

**Round 2 follow-up:** 0 of 7 earlier findings fully fixed (the docs item is half done: `labels` keys are now listed at `packages/ui/docs/removable-chip.md:11`, `className` is still missing). Still open: `labels.remove` ignored for text chips; focus lost after removal; no test coverage; default label only for string children; no full-text title on truncated text; className missing from docs; demo duplicate keys.

## scroll-row

Snap-scrolling row with prev/next buttons; the RTL and `labels` wiring is correct, but the focus, overflow-staleness, re-render and test gaps from round 2 are still open, so it works for mouse and touch users but is not finished for keyboard users.

- **[medium][a11y]** Focused button is removed from focus order at the row edge — `packages/ui/src/scroll-row.tsx:55` — `disabled={!edges.prev}` (and `:58` for next) takes the button out of the tab order, so after clicking Next to the end the keyboard user's focus falls to `body`. Buttons also unmount (`:53`) when overflow ends on resize. **Fix:** use `aria-disabled` instead of `disabled`, make `scroll()` a no-op at the edge, and keep the buttons mounted while the row overflows.
- **[medium][bug]** Overflow state ignores child changes — `packages/ui/src/scroll-row.tsx:37` — the ResizeObserver watches only the container, so cards added, removed or loaded async without a container resize leave `edges` stale (buttons missing or wrong). **Fix:** add a `MutationObserver` (`childList`, `subtree`) on `node` that calls `update`, and disconnect it in the cleanup.
- **[low][bug]** Scroll state re-renders on every scroll event — `packages/ui/src/scroll-row.tsx:33` — `setEdges` always receives a new object, so React re-renders on each scroll frame even when neither edge changed. **Fix:** compare with the previous value and return it unchanged when equal, or store two booleans.
- **[medium][completeness]** No behaviour test for ScrollRow — no file under `packages/ui/test` references `scroll-row` — the overflow/edge logic, the RTL sign handling at `packages/ui/src/scroll-row.tsx:33` and `:47`, the reduced-motion branch and the ref merge are unverified. **Fix:** add a test that renders overflowing children, asserts both buttons appear, checks the disabled state at max scroll, and adds one `dir="rtl"` case.
- **[low][docs]** Labels line lists only `next` — `packages/ui/docs/scroll-row.md:13` — the `scrollRow` namespace also has `previous`, and the page has no props table (`className`, `ref`, `labels`, `aria-label`). **Fix:** list both keys and add a short props table.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: disabled focused button; overflow stale on child changes; scroll state re-renders on every scroll; no ScrollRow test; docs label keys and props table.

## search-input

Debounced `type="search"` box with icon, clear button and `labels`; the RTL classes and debounce cleanup are correct, but clear behaviour, touch target, readOnly and the demo's translation still have gaps. Verdict: usable, not yet ready for phone or readOnly use.

- **[medium][bug]** Clear does not fire `onChange` — `packages/ui/src/search-input.tsx:116` — the clear handler calls `set('', true)` only, so `onChange` (called on typing at line 96) is skipped on clear. **Fix:** call `onChange` with a synthetic-free path, e.g. invoke `onChange` from `set` or document that it is typing-only.
- **[medium][a11y]** Clear button is 32px — `packages/ui/src/search-input.tsx:113-114` — `size-8` is below the 44px touch target rule. **Fix:** keep the visual size and add `after:absolute after:-inset-3` to extend the hit area.
- **[medium][a11y]** Clear button disappears while loading — `packages/ui/src/search-input.tsx:105-108` — `loading` replaces the clear button with a spinner, so a user cannot clear a running query by pointer. **Fix:** render the spinner beside the clear button instead of in its place.
- **[medium][translate]** Demo text beside changing value — `apps/docs/src/examples/search-input.tsx:16` and `:62` — `Query: {query || 'empty'}` and `Searched for: {searched || ...}` put a changing text node next to a sibling text node in the same `<p>`. **Fix:** wrap the value in its own `<span>`.
- **[low][a11y]** Placeholder becomes the accessible name — `packages/ui/src/search-input.tsx:84` — `props.placeholder ?? …` makes a hint such as "Type to search" the input name. **Fix:** use `l.name` or the `noun` name and keep the placeholder visual only.
- **[low][bug]** Clear works on readOnly input — `packages/ui/src/search-input.tsx:113` — only `props.disabled` is passed, so a `readOnly` box still shows a clear button that edits the value. **Fix:** `disabled={props.disabled || props.readOnly}` and skip rendering when `props.readOnly`.
- **[low][completeness]** `labels` override has no test — `packages/ui/test/form-controls.test.tsx:100` — only the `noun` case exists; nothing asserts `labels={{ clear }}`, `labels.loading`, or that `clearLabel` beats the provider. **Fix:** add one test rendering `<SearchInput labels={{ clear: 'Vider' }} defaultValue="x" />` and asserting the button name.
- **[low][docs]** Docs omit the placeholder-as-name and wrapper-class behaviour — `packages/ui/docs/search-input.md:5` — it says "Props of Input" but `className` lands on the wrapper div, and the name rule (Field label, else placeholder, else `Search`) is not described. **Fix:** state both in the doc line.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: clear does not fire onChange (line 116); labels override untested (form-controls.test.tsx:100); placeholder becomes accessible name (line 84); clear works on readOnly input (line 113).

## search-select

Select-style button with a search popup on Base UI Combobox; the translation crash on the selected label is fixed, but the demo value line, the test gap for `labels`, and most round 2 items are still open. No high-severity issues in the current code.

- **[medium][bug]** Long selected label is clipped, not truncated — `packages/ui/src/search-select.tsx:93` — the `truncate` class sits on a flex container whose label is a direct flex child (anonymous flex item with `min-width: auto`), so the text does not shrink and no ellipsis is drawn; long values are cut off mid-word. **Fix:** wrap the label in `<span className="min-w-0 truncate">` (and keep `min-w-0` on the outer span).
- **[low][completeness]** SearchSelect is not in the translation test — `packages/ui/test/translate.test.tsx` — the file has no SearchSelect case, although the component changes text next to elements (trigger value, clear button). **Fix:** add a case that swaps the selected value and checks the trigger text updates on a translated page.

**Round 2 follow-up:** 1 of 8 earlier findings fixed (selected label is now the sole child of its span, so the translation crash is gone under the sole-child exclusion). Still open: demo value line `apps/docs/src/examples/search-select.tsx:26` not wrapped; no test for `labels` or deprecated aliases (`picker-extras.test.tsx` and `labels-precedence.test.tsx` do not cover SearchSelect); legacy aliases still override `labels` (`search-select.tsx:73`); raw unknown value lacks `translate="no"` (`search-select.tsx:102`); demo option value lacks `translate="no"` (`apps/docs/src/examples/search-select.tsx:41`); clear target still `size-7` (`search-select.tsx:130`); docs props table still missing (`packages/ui/docs/search-select.md`).

## secret-link-field

Shareable secret URL with copy, confirmed Regenerate and Disable, and a Create state; the labels and RTL wiring are clean, but the three round 2 findings are all still open, so the verdict is "usable, not yet done".

- **[medium][bug]** Stale error survives a successful Regenerate or Disable — `packages/ui/src/secret-link-field.tsx:68` — `onError` sets `failed` to true, but `onConfirm={onRegenerate}` (line 68) and `onConfirm={onDisable}` (line 79) never clear it, so after a failed attempt and a successful retry the "Something went wrong" line stays next to the new link, or next to the Create button after a successful disable. **Fix:** `onConfirm={() => { setFailed(false); return onRegenerate() }}` and the same wrapper for `onDisable`.
- **[low][test]** Failure paths are untested — `packages/ui/test/secret-link-field.test.tsx:6` — both tests use resolved promises only; nothing asserts that a rejected `onCreate`, `onRegenerate` or `onDisable` shows the `role="alert"` line, keeps the dialog open, or clears on retry. **Fix:** add `mockRejectedValue` cases that assert `screen.getByRole('alert')` after create and after regenerate.
- **[low][completeness]** No `disabled` prop for read-only viewers — `packages/ui/src/secret-link-field.tsx:24` — the Create button (line 56) and both ConfirmDialog triggers (lines 71, 82) cannot be made inactive, so a user without permission must have the component hidden. **Fix:** add `disabled?: boolean`, pass it to those three controls, and document it in `packages/ui/docs/secret-link-field.md:7`.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: stale error after a successful retry; failure paths have no test; no `disabled` prop.

## section-label

Tiny presentational eyebrow with no default strings, no physical classes and no dynamic text, so the labels, RTL and translate rules are satisfied; the open issues are the default heading level, the missing tests and the thin docs. Verdict: fine as a styled text element, not yet well-shaped as a default.

- **[medium][a11y]** Eyebrow defaults to a real `h2` — `packages/ui/src/section-label.tsx:10` — a decorative kicker above a section heading becomes a second heading in the outline and adds noise to heading navigation. The in-library consumer already overrides it (`packages/ui/src/multi-select-filter.tsx:155` uses `as="p"`), which shows the default is the wrong one. **Fix:** default `as` to `'p'` and keep `h2`–`h4` as explicit opt-ins.
- **[medium][completeness]** No tests for `as` rendering or prop passthrough — `packages/ui/test` has no hit for `section-label` — the tag switch, `className` merge through `cn()` and ref forwarding are untested. **Fix:** add one render test asserting `as="h3"` renders an `h3` and that a passed `className` is merged.
- **[low][docs]** Docs page has no props list and the demo never shows `as` — `packages/ui/docs/section-label.md:5` and `apps/docs/src/examples/section-label.tsx:6` — the page does not say that other `h2` props and `ref` pass through, and the heading-level choice is not explained. **Fix:** add a short props list (`as`, plus "extends `ComponentProps<'h2'>`") and a demo that shows `as="h3"` inside a section.
- **[low][completeness]** Props typed as `h2` for every `as` value — `packages/ui/src/section-label.tsx:4` — `as="p"` still accepts `h2`-typed props and the ref type is `HTMLHeadingElement` even when rendering a `p`. **Fix:** leave as-is unless a consumer hits a type problem; polish only.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: default `h2` heading level; no tests for `as` and passthrough; docs props list and `as` demo; h2-typed props for every `as` value.

## segmented-control

Solid Base UI ToggleGroup switch with working controlled, uncontrolled, disabled and form wiring; the open defects are an unnamed icon-only segment built with `label: null`, an unknown `defaultValue` that selects nothing, and docs and demo gaps. Overall verdict: usable, fix the a11y item first.

- **[medium][a11y]** Icon-only segment with `label: null` has no accessible name — `packages/ui/src/segmented-control.tsx:95` — the test is `option.label === undefined`, but the first union branch (`packages/ui/src/segmented-control.tsx:19`) accepts `label: ReactNode`, which includes `null`. The Toggle then renders an empty span and no Tooltip, so the button has no name. **Fix:** use `option.label == null` at line 95 and line 92, and exclude `null` from the first branch of `SegmentedOption` at line 19.
- **[low][bug]** Unknown `defaultValue` leaves nothing selected — `packages/ui/src/segmented-control.tsx:52` — `defaultValue ?? options[0]?.value` falls back only when `defaultValue` is nullish, so a value not in `options` presses no segment and the hidden input submits the stray value, contrary to the "always selected" doc comment at line 40. **Fix:** `options.some((o) => o.value === defaultValue) ? defaultValue : (options[0]?.value ?? '')`.
- **[low][completeness]** `className` is undocumented — `packages/ui/docs/segmented-control.md:7` — the props table has no `className` row, although the prop is declared at `packages/ui/src/segmented-control.tsx:37` and merged at line 73. **Fix:** add a `className` row to the table.
- **[low][translate]** Demo renders a bare dynamic value beside static text — `apps/docs/src/examples/segmented-control.tsx:22` — `Selected: {value}` changes a text node that shares its span with sibling text, the pattern that goes stale under browser translation. **Fix:** `<span>{value}</span>`.
- **[low][completeness]** No test for `label: null` or for an unknown `defaultValue` — `packages/ui/test/form-parity.test.tsx:84` covers only the icon-only case with `label` absent, so neither defect above is caught. **Fix:** add one case each to that describe block.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: null label has no accessible name (line 95 still `=== undefined`); unknown `defaultValue` fallback (line 52); `className` missing from docs; demo `Selected: {value}` not wrapped in its own span. Fixed: the bare label text is now wrapped in `<span>` (line 92).

## select

Thin native `<select>` wrapper with a chevron overlay; the common single-select case is solid and the RTL spacing is correct. Remaining gaps are `multiple` handling, duplicate option keys and a thin reference page. Verdict: usable, not yet complete.

- **[medium][bug]** Chevron and fixed height applied to `multiple` listbox — `packages/ui/src/select.tsx:52` — `h-control-*` and `appearance-none` are always applied and the chevron is always rendered (line 71), but a `multiple` select is a listbox with no dropdown affordance, so the chevron floats over the list and the fixed height clips it. **Fix:** either drop the chevron when `props.multiple` is set, or remove `multiple` from `SelectProps` and document it as unsupported.
- **[low][bug]** Duplicate option values produce duplicate React keys — `packages/ui/src/select.tsx:66` — `key={option.value}` warns and can mis-reconcile when two options share a value. **Fix:** key by index (`key={i}`) for this static list, or document that values must be unique.
- **[low][docs]** Reference page has no props table and omits the `multiple` limitation — `packages/ui/docs/select.md:5` — the page is a single paragraph, so a consumer cannot scan the props, and nothing says whether `multiple` is supported. **Fix:** add a props table (`size`, `options`, `placeholder`, `invalid`, `onValueChange`) and one line on `multiple`.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: `multiple` chevron and height; duplicate option keys; docs props table and `multiple` note.

## separator

Thin Base UI separator wrapper with horizontal and vertical orientation; the source is small and correct for horizontal use, but the vertical variant still depends on a flex parent and there is no behaviour test or props docs.

- **[medium][bug]** Vertical separator collapses to zero height outside a stretching flex row — `packages/ui/src/separator.tsx:12` — `self-stretch` only applies as a flex child and `w-px` sets no height, so in a block, grid or unsized parent the separator renders 1px wide and 0px tall. **Fix:** add a height that does not depend on the parent for the vertical branch, e.g. `min-h-4 self-stretch`, or document that the parent must be a sized flex row.
- **[medium][completeness]** No behaviour test for the component — `packages/ui/test` (no `separator` test file; the only hit is `packages/ui/test/data-table.test.tsx`) — orientation classes, `role="separator"`, and `aria-orientation` are untested. **Fix:** add `packages/ui/test/separator.test.tsx` covering both orientations and the `className` merge.
- **[low][docs]** Props are not listed — `packages/ui/docs/separator.md:3` — the page says "props of Base UI `Separator`" without a props table, so the `orientation` default and the `className` merge are not visible to consumers. **Fix:** add a props table (`orientation`, `className`, and the Base UI passthrough) and a sentence on the vertical parent requirement.

**Round 2 follow-up:** 0 of 1 earlier findings fixed. Still open: vertical separator collapses to zero height outside a flex row.

## share-dialog

Clean composition of Dialog, CopyField and a lazy QR panel, with the label wiring now forwarded; verdict: a few real defects in the native share path and the QR loading path remain, so it needs work before the next release, but nothing is broken for the common case.

- **[medium][bug]** Native share errors are swallowed and a sync throw is not caught — `packages/ui/src/share-dialog.tsx:99` — `.catch(() => {})` hides every failure (not only the user cancelling), so a real error gives no feedback, and a synchronous throw from `navigator.share` escapes the click handler. **Fix:** make the handler `async`, `try { await navigator.share(...) } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return; setShareError(...) }` and render the error in a `role="alert"` element.
- **[medium][bug]** `navigator` is read during render — `packages/ui/src/share-dialog.tsx:91` — `canShare` is computed in the render body, which AGENTS.md forbids. With `defaultOpen`, the server renders no share button and the client renders one, a hydration mismatch. **Fix:** compute it with `useSyncExternalStore` (server snapshot `false`) or in an effect into state.
- **[medium][bug]** QR peer failure has no fallback — `packages/ui/src/share-dialog.tsx:13` and `:118` — `Suspense` does not catch a rejected dynamic import. If `qrcode` is not installed, the chunk fails and the error reaches the nearest error boundary, which takes down the whole dialog after the user clicks "QR code". **Fix:** wrap `QrCodePanel` in a small error boundary that shows an inline `role="alert"` message, or show a text fallback.
- **[medium][completeness]** `title` cannot be typed through `labels` — `packages/ui/src/share-dialog.tsx:15-24` and `packages/ui/docs/share-dialog.md:15` — the runtime now forwards `labels` to `useLabels` (`:62`), so `title` works at runtime, but `ShareDialogLabels` has no `title` key, so TypeScript rejects `labels={{ title }}`, and the docs row omits it. **Fix:** add `title: string` to `ShareDialogLabels` and list `title` in the docs `labels` row.
- **[low][a11y]** QR toggle has no `aria-controls` — `packages/ui/src/share-dialog.tsx:104` — `aria-expanded` is set, but the button does not point at the panel it reveals (`:110-120`). **Fix:** give the panel a `useId()` id and set `aria-controls` on the toggle.
- **[low][test-coverage]** No tests for label overrides, share rejection, or QR error — `packages/ui/test/share-dialog.test.tsx:11-38` — the three tests cover default labels, the share payload and the `qr` toggle only. **Fix:** add a test passing `labels={{ link: 'X' }}` and asserting the field name, and a test where `share` rejects and asserts the error message is shown.

**Round 2 follow-up:** 1 of 3 earlier findings fixed. Still open: `title` missing from the labels type and docs (runtime wiring fixed at `share-dialog.tsx:62`); share rejection and sync throw not handled (`share-dialog.tsx:99`); label, rejection and QR-error tests missing (`test/share-dialog.test.tsx:11-38`).

## skeleton

Thin pulsing `div` placeholder: the code is sound and reduced motion is handled, but in forced-colors mode the blocks vanish, the loading state is never announced, and the component still has no tests or props table.

- **[medium][a11y]** Blocks disappear in forced-colors mode — `packages/ui/src/skeleton.tsx:10` — the only visual is `bg-surface-hover`, which forced colours strip, so the placeholder is invisible to Windows High Contrast users. **Fix:** add `forced-colors:outline forced-colors:outline-1` to the class list so each block keeps a visible edge.
- **[medium][a11y]** Loading state is silent to assistive tech — `packages/ui/src/skeleton.tsx:8` — every block is `aria-hidden="true"` and neither the docs nor the demo show a status wrapper, so a skeleton group exposes no busy signal. **Fix:** document and demo a wrapper with `role="status" aria-busy="true"` and a visually hidden label; the label goes through `useLabels('skeleton')` in `src/labels.tsx`.
- **[low][docs]** Demo uses a pill-rule violation — `apps/docs/src/examples/skeleton.tsx:18` — `rounded-full` is banned by AGENTS.md "Pill shapes", so the sharp preset will not reach this avatar placeholder. **Fix:** replace `rounded-full` with `rounded-pill`.
- **[low][completeness]** No tests for the component — `packages/ui/test` and `apps/docs/e2e` have no file mentioning skeleton, so the `aria-hidden` default, the spread override and the `motion-reduce:animate-none` class are unverified. **Fix:** one test rendering `<Skeleton className="h-4" />` that asserts `aria-hidden="true"`, `animate-pulse` and `motion-reduce:animate-none`.
- **[low][docs]** Reference page has no props or behaviour table — `packages/ui/docs/skeleton.md:5` says only "All `<div>` attributes", so consumers cannot tell it is hidden by default or how `className` merges over `rounded-control bg-surface-hover`. **Fix:** add a short table covering the className merge, the default tokens and the `aria-hidden` override.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: loading state silent to assistive tech; no tests for skeleton; docs lack props and behaviour table.

## skip-link

A visually hidden anchor that appears on focus; the component code is sound (`labels` is wired through `useLabels`, RTL uses `focus:start-2`), but the documented target setup and the tests still leave gaps.

- **[medium][a11y]** Skip target is not focusable in the documented setup - `packages/ui/docs/skip-link.md:9` and `apps/docs/src/examples/skip-link.tsx:10` - the docs use a plain `<main id="main">` and the demo a plain `<span id="skip-demo" />`. In browsers that do not move focus to a non-focusable hash target, activating the link scrolls but leaves focus on the link, so the next Tab returns to the top of the page. **Fix:** document `<main id="main" tabIndex={-1}>` and use `tabIndex={-1}` on the demo target.
- **[low][completeness]** Props not fully documented - `packages/ui/docs/skip-link.md:5-11` - `className` and the forwarded anchor props (`packages/ui/src/skip-link.tsx:13-17`) are not listed. **Fix:** add a short props table.
- **[low][test]** Override and reveal behaviour untested - `packages/ui/test/new-display-nav.test.tsx:64-70` - only the default href and label are asserted. Nothing checks that `children` or `labels={{ label }}` replaces the text, or that `focus:not-sr-only` is present. **Fix:** add one assertion for a `labels` override and one for the focus reveal classes.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: skip target focusability in the docs and demo; props table missing `className`; override and reveal test coverage.

## slider

Single and range slider over Base UI `Slider` with a `labels` prop wired; keyboard-operable and named, but the round 2 gaps (invalid state, range naming in a Field, hard-coded separator, docs, tests) are still open and the thumbs are below the 44px touch target.

- **[medium][a11y]** Thumb hit area is 20px — `packages/ui/src/slider.tsx:76` — `size-5` is the only hit area, far below the 44px touch minimum, and the 20px thumb is the element a finger must hit. **Fix:** add `after:absolute after:-inset-3` to the thumb className (keeps the 20px visual, extends the hit area).

**Round 2 follow-up:** 0 of 6 earlier findings fixed (the readout-translation item is not a defect: `BaseSlider.Value` renders the joined string as the only child of its own element, which the translation rule exempts). Still open: `aria-invalid` is not an invalid state (`slider.tsx:24`); range thumbs lose the field name inside a Field (`slider.tsx:74`); hard-coded en-dash separator (`slider.tsx:84`); docs labels keys and props table incomplete (`docs/slider.md`); no tests for `thumbLabels`, `name` submission or the `labels` override (none in `packages/ui/test`).

## social-handle-input

Normalize-on-blur input with a resolved profile link; the `onValueChange` rename is clean, but the round 2 gaps (labels, demo translation, link hint, docs) are all still open, so the verdict is not ready.

- **[medium][completeness]** Default strings hard-coded, no `labels` prop — `packages/ui/src/social-handle-input.tsx:51` — `requiredMessage = 'This field is required.'` and the English fallbacks at line 74 bypass `useLabels`; `src/labels.tsx` has no socialHandleInput namespace (only `socialLink` at line 246). **Fix:** add a `socialHandleInput` namespace to `src/labels.tsx` (`required`, `foreignLink`, `invalidHandle` as function labels), add `labels?: LabelsOf<'socialHandleInput'>`, and call `useLabels('socialHandleInput', labels, { requiredMessage, invalidMessage })`.
- **[medium][translate]** Demo has a bare text node beside a swapping value — `apps/docs/src/examples/social-handle-input.tsx:17` — `Stored: ` is a bare text node next to the `<span>` whose child swaps between `<code>` and `nothing`, and the `<code>` shows the user's handle without `translate="no"`. **Fix:** wrap `Stored:` in its own `<span>`, key the swapping span (`key={value ? 'set' : 'empty'}`), and add `translate="no"` to the `<code>`.
- **[low][a11y]** External profile link gives no new-window hint — `packages/ui/src/social-handle-input.tsx:86-95` — `target="_blank"` opens silently for screen-reader users. **Fix:** add a visually hidden " (opens in a new tab)" span inside the anchor, or an `aria-label` that includes it.
- **[low][layout]** Truncated profile URL has no full-text fallback — `packages/ui/src/social-handle-input.tsx:93` — the `truncate` span hides long URLs and the anchor has no `title`. **Fix:** add `title={href}` to the anchor at line 86.
- **[low][docs]** Props table omits supported props — `packages/ui/docs/social-handle-input.md:7-15` — `placeholder`, `required`, `disabled`, `className` and `ref` are not listed. **Fix:** add rows for them.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: hard-coded strings and missing `labels` prop; demo bare text node and missing `translate="no"` on the `<code>` (the `<span>` wrapper exists but is not keyed); new-window hint on the external link; `title` on the truncated URL; props table rows.

## social-icon

Small stateless icon with no user-visible strings and no translated text, so the labels and translate rules barely apply; the source is sound, and the remaining gaps are test coverage, prop forwarding and docs/demo polish. Verdict: no defects found, no high-severity issues.

- **[medium][completeness]** No render test for SocialIcon — `packages/ui/test/social-icon.test.ts:1` — the only test covers brand paths against simple-icons. Nothing checks that `label` gives `role="img"` with `aria-label`, that omitting `label` gives `aria-hidden`, that the brand `<svg>` and the lucide fallback both render, or that `platform={null}` draws the globe. **Fix:** add a Testing Library render test in `packages/ui/test` for those four branches.
- **[low][completeness]** Extra SVG props are not forwarded — `packages/ui/src/social-icon.tsx:72` — the signature takes only `platform`, `size`, `label`, `className`, so `style`, `data-*`, `ref` and `title` cannot reach the element. **Fix:** spread a rest prop onto the `<svg>` and the lucide `Icon`, and type it as `SVGProps` or `ComponentProps<'svg'>`.
- **[low][docs]** `className` missing from the props list — `packages/ui/docs/social-icon.md:5` — the prop line lists `platform`, `size` and `label` but not `className`, which the source accepts. **Fix:** add "`className` (merged with `cn`)" to that line.
- **[low][docs]** Demo prints raw camelCase ids — `apps/docs/src/examples/social-icon.tsx:38` — `{platform}` shows `buildersHub` and `x` instead of a display name. **Fix:** render `SOCIAL_PLATFORM_LABELS[platform]`, importing it from `@avalancheteam1/ui/social-icon`.
- **[low][translate]** Demo URL text lacks `translate="no"` — `apps/docs/src/examples/social-icon.tsx:69` — `{url}` is a copied value shown as text. React does not change it, so nothing breaks, but the convention marks URLs as untranslatable. **Fix:** add `translate="no"` to that `<li>` text span.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: render test for the label, aria-hidden and globe-fallback branches; SocialIconProps not forwarding extra props; className missing from the docs prop line; demo prints raw camelCase platform ids; demo URL text lacks translate="no".

## social-link

External profile link with icon, handle and copy button; the round-2 translate fix is in, but the component still has no `labels` prop, a platform-less accessible name and no tests for its new props, so the verdict is usable with medium gaps.

- **[medium][a11y]** Link name omits the platform — `packages/ui/src/social-link.tsx:44` — the platform `SocialIcon` is `aria-hidden`, so the anchor's accessible name is only the handle (e.g. "@team1"); a screen reader user cannot tell an X link from a GitHub link. **Fix:** inside the anchor add `<span className="sr-only">{platformName}</span>` beside the handle, with the name read from `useLabels('socialLink')`.
- **[medium][translate]** Default copy labels are hard-coded and there is no `labels` prop — `packages/ui/src/social-link.tsx:63` — `'Copy link'` / `'Copy'` are literals; `socialLink: { copy: 'Copy link' }` in `packages/ui/src/labels.tsx:246` is never read, so it is dead. **Fix:** add `labels?: LabelsOf<'socialLink'>`, call `useLabels('socialLink', labels, { copy: copyLabel })`, pass `l.copy` as the CopyButton `label`, and add a `Copy` key for the no-link case; keep `copyLabel` as a `@deprecated` alias.
- **[low][a11y]** New-tab links give no indication — `packages/ui/src/social-link.tsx:50` — `externalLinkAttrs` sets `target="_blank"` with no sr-only hint that the link opens a new tab. **Fix:** add sr-only " (opens in new tab)" text inside the anchor, from `defaultLabels`.
- **[low][docs]** Docs page omits `className` and the copy default — `packages/ui/docs/social-link.md:5` — `className` (`social-link.tsx:23`) is not mentioned, `copyLabel` has no default stated, and there is no props table as the docs convention expects. **Fix:** add a props table with `className`, `copyLabel` (default `Copy link` / `Copy`) and `labels` once it exists.
- **[low][completeness]** No tests for `label`, `copyLabel`, `platform="custom"` or unsafe URLs — `packages/ui/test/social-inputs.test.tsx:89` and `packages/ui/test/display-parity.test.tsx:27` only cover stored-value links and platform detection. **Fix:** add one render test each for a custom label (not `translate="no"`), the copy label override, and `javascript:` rendering nothing.

**Round 2 follow-up:** 1 of 6 earlier findings fixed (handle `translate="no"` now only on the handle). Still open: platform name missing for screen readers; hard-coded copy labels and unused `socialLink` namespace; new-tab hint; docs omit `className`; no tests for label, copy label, custom platform and unsafe URL.

## social-links-input

Paste-to-detect list of social accounts; the `onValueChange` rename is complete across source, docs, demo and tests, but none of the round 2 defects is fixed and the strings still bypass `useLabels`. Verdict: usable, not release-clean.

- **[medium][a11y]** Row open and remove buttons are 28px with no enlarged hit area — `packages/ui/src/social-links-input.tsx:180` and `:191` — `size="xs"` renders `size-7` (`packages/ui/src/icon-button.tsx:10`), below the 44px touch target rule, and nothing extends it. **Fix:** add `relative after:absolute after:-inset-2` to both IconButtons (or the row's actions) so the hit area reaches 44px.
- **[medium][convention]** Default strings are not in `defaultLabels` — `packages/ui/src/social-links-input.tsx:82`, `:87-91`, `:132` — `addPlaceholder`, the `labels` defaults (`Platform`, `Open link`, `Remove link`, `Add to`, the `: ${p}. Change platform` sentence) and the `'auto'` name are English literals built in the component, and `labels.tsx` has no `socialLinksInput` namespace. **Fix:** add the namespace to `defaultLabels` in `packages/ui/src/labels.tsx`, type the prop `labels?: LabelsOf<'socialLinksInput'>`, and read it with `useLabels('socialLinksInput', labels)`.
- **[low][test-coverage]** No behaviour test for the error state, the `max` limit or focus after removal — `packages/ui/test/social-inputs.test.tsx:40-95` — the tests cover paste, platform menu and removal, but none assert `aria-invalid`, the empty row vanishing at `max`, or the focus loss that round 2 reported. **Fix:** add one case each for `error` plus `aria-invalid`, `max={1}` with one row, and focus after the remove click.

**Round 2 follow-up:** 0 of 10 earlier findings fixed. Still open: multi-paste truncates existing rows at `max` (`:110`); multi-paste ignores the draft platform (`:107`); focus lost on row removal (`:197`); hard-coded `'auto'` (`:132`); no `name`, `disabled` or ref; `aria-invalid` becomes `""` (`:154`); new-tab links not announced (`:89`); platform names lack `translate="no"` (`:145`); `newRow` built with `toLowerCase()` (`:88`); docs `labels` table has no signatures or defaults.

## sparkline

Dependency-free inline SVG trend line; the happy path and accessible-name switch are correct, but non-finite values and very large arrays still break path generation, and the component render has no test. Verdict: usable for finite data, not hardened.

- **[medium][bug]** Non-finite values write `NaN` into the path data — `packages/ui/src/sparkline.tsx:11-16` — one `NaN` or `Infinity` in `data` makes `min` or `span` NaN, so the `d` attribute contains `NaN` and the line is lost or drawn wrong. **Fix:** filter with `Number.isFinite` at the top of `sparklinePaths` (or treat non-finite points as gaps) and document it.
- **[medium][bug]** Spread into `Math.min`/`Math.max` overflows on large arrays — `packages/ui/src/sparkline.tsx:12-13` — every element becomes a call argument, so arrays of roughly 100k+ points throw `RangeError` during render. **Fix:** compute min and max with a single loop or `reduce`.
- **[low][test-coverage]** Component render behaviour is untested — `packages/ui/src/sparkline.tsx:37-57` — `packages/ui/test/linkify-sparkline.test.tsx:44-59` only covers `sparklinePaths`; the `aria-label`/`aria-labelledby` → `role="img"` vs `aria-hidden` switch, `fillOpacity={0}` omitting the area path, and `className` merging have no test. **Fix:** add a render test for those branches, in a file named for `sparkline`.
- **[low][docs]** Accessible-name rule omits `aria-labelledby` — `packages/ui/docs/sparkline.md:5` — the page says it is decorative "unless you pass `aria-label`", but the code (`sparkline.tsx:39`) also treats `aria-labelledby` as labelled. **Fix:** mention `aria-labelledby` in that sentence.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: non-finite values produce NaN path data; spread into Math.min/Math.max on large arrays; no component render test; docs omit aria-labelledby.

## spinner

Small, correct loading indicator with the `labels` override wired; verdict: usable, but the behaviour test gap, the reduced-motion look, and the props spread order are still open.

- **[medium][completeness]** No behaviour test for the spinner — `packages/ui/test/item-polish.test.tsx:12` only renders `<Spinner className="size-3" />`, so `role="status"`, the `label` text, the `labels` override and the reduced-motion class are never asserted. **Fix:** add cases rendering `<Spinner label="Saving" />` (assert `role="status"` and the `Saving` text) and `labels={{ loading: 'Lädt' }}`.
- **[medium][a11y]** Reduced motion leaves a cropped ring — `packages/ui/src/spinner.tsx:25` keeps `border-t-transparent` and only adds `motion-reduce:animate-none`, so reduced-motion users see a static arc with a gap that looks broken. **Fix:** add `motion-reduce:border-t-current` to the inner span so the ring is whole when it stops.
- **[low][bug]** Caller props can override the status role and children are typed but ignored — `packages/ui/src/spinner.tsx:22` spreads `{...props}` after `role="status"`, and `SpinnerProps` (`packages/ui/src/spinner.tsx:10`) inherits `children` from `ComponentProps<'span'>` although the component never renders it. **Fix:** move `{...props}` before `role="status"` and declare `extends Omit<ComponentProps<'span'>, 'children'>`.
- **[low][docs]** Reference table omits `labels` and span pass-through — `packages/ui/docs/spinner.md:5-9` lists `size`, `className`, `label` but not `labels` as a row (it is only a trailing paragraph at line 15), and does not say that `id`, `data-*` and `ref` pass through. **Fix:** add a `labels` row to the table and one sentence on attribute pass-through.

**Round 2 follow-up:** 1 of 5 earlier findings fixed (the `labels` prop is now declared and wired, `packages/ui/src/spinner.tsx:12,19-20`). Still open: spinner test coverage; reduced-motion cropped ring; spread props after role and dropped children; docs span props and `labels` row. The sr-only remount finding is dropped: the sr-only span's text is its only child, which the translation rule excludes.

## stat-card

Dashboard metric card with value, trend, sparkline and optional link; the RTL and translate fixes from earlier rounds hold, but the link focus ring, NaN handling, label truncation and missing behaviour tests are still open. Verdict: not ready for round 3 sign-off.

- **[medium][a11y]** Link focus ring is clipped by the card — `packages/ui/src/stat-card.tsx:125` — the Card always gets `overflow-hidden`, and when `render` is set the link fills the whole card, so its `outline-offset-2` ring sits outside the clipped box. **Fix:** only add `overflow-hidden` when `!render`, or use an inset ring (`outline-offset-[-2px]`) on the link.
- **[medium][bug]** NaN and Infinity render as text — `packages/ui/src/stat-card.tsx:86` and `:105` — `NaN.toLocaleString()` gives "NaN", `Infinity` gives "∞", and a NaN trend makes `up` false so it shows the down colour and "Down NaN%". **Fix:** normalise first, e.g. `const safeTrend = Number.isFinite(trend) ? trend : null` and `const safeValue = typeof value === 'number' && !Number.isFinite(value) ? null : value`, then use those everywhere.
- **[medium][translate]** Label truncation hides text with no way to read it — `packages/ui/src/stat-card.tsx:81` — `truncate` on the label `<p>` cuts translated text (30 to 40 percent longer) with no `title` or other way to read the full label. **Fix:** replace `truncate` with `line-clamp-2 break-words`, or add `title={typeof label === 'string' ? label : undefined}`.
- **[medium][a11y]** Loading state is not announced — `packages/ui/src/stat-card.tsx:82` and `:99` — while loading, the value and trend are skeletons with no `aria-busy` and no status text, so a screen reader user gets no signal that data is pending. **Fix:** add `aria-busy={loading || undefined}` to the Card wrapper and a `loading` key in `defaultLabels.statCard` read as an sr-only `<span role="status">`.
- **[medium][completeness]** No behaviour tests for StatCard — `packages/ui/test` — the only test hit is `packages/ui/test/translate.test.tsx`; nothing covers `null` value, `labels.empty`, negative trend, zero trend, `valueSuffix` hidden when value is null, `helperText` fallback, or the `render` link (keyboard focus, accessible name). **Fix:** add `packages/ui/test/stat-card.test.tsx` with those cases.
- **[low][bug]** Zero trend is announced and coloured as up — `packages/ui/src/stat-card.tsx:64` and `:104` — `up = (trend ?? 0) >= 0` makes `trend === 0` green and reads the sr-only text "Up 0% from last month". **Fix:** when `trend === 0`, render a neutral tone (`text-fg-muted`) and no Up/Down sr text, or use `trend > 0` for up.
- **[low][rtl]** Trend arrow does not mirror — `packages/ui/src/stat-card.tsx:103` — `ArrowUpRight` / `ArrowDownRight` point toward the end of the line and have no `rtl:-scale-x-100`, unlike the decorative arrow at line 94. **Fix:** add `rtl:-scale-x-100` to the `Arrow` className.
- **[low][convention]** `labels` is typed as a flat object, not `LabelsOf<'statCard'>` — `packages/ui/src/stat-card.tsx:42` — AGENTS requires `labels?: LabelsOf<'namespace'>` so the type follows `defaultLabels`. **Fix:** `labels?: LabelsOf<'statCard'>` and import `LabelsOf` from `./labels`.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: link focus ring clipped by overflow-hidden; zero trend announced as Up; trend arrows not mirrored in RTL. (Round 1 items still open, re-raised above: label truncation, loading announcement, NaN/Infinity, missing tests.)

## stat

`StatGrid` + `Stat` key-figure pair with correct `dl`/`dt`/`dd` markup and logical RTL borders; overall verdict: sound, with only low-severity gaps left (visual order, long values, tests, docs).

- **[low][a11y]** Label is visually moved after its value — `packages/ui/src/stat.tsx:39` — `order-2` on the `dt` puts the label below the figure on screen, while the DOM and screen reader order is label then value, which fails WCAG 1.3.2 meaningful sequence. **Fix:** drop `order-2` and place the `dt` after the `dd` in source, or keep label-first visually and in the DOM.
- **[low][robustness]** Long unbroken figures overflow the cell — `packages/ui/src/stat.tsx:40` — the `dd` has no wrap rule, so a long value such as "1234567890123" at 4xl on a 320px phone runs past the column edge. **Fix:** add `break-words` (or `[overflow-wrap:anywhere]`) to the `dd` class list.
- **[low][completeness]** No behaviour tests for `StatGrid` or `Stat` — `packages/ui/test` has no import of `../src/stat`, so the "+" split (`stat.tsx:36-47`) and the 2/3/4-column divider selectors (`stat.tsx:21`) are unverified. **Fix:** one test that `600+` renders a `span.text-accent` with "+", and that `StatGrid columns={4}` gets `sm:grid-cols-2 lg:grid-cols-4`.
- **[low][docs]** `Stat` extra props are undocumented — `packages/ui/docs/stat.md:5` — the page says `Stat` takes `value` and `label`, but `stat.tsx:28` extends all `<div>` attributes and accepts `className`. **Fix:** add "and all `<div>` attributes and `className`" to the `Stat` sentence.

**Round 2 follow-up:** 2 of 6 earlier findings closed. Closed: the two bare-text translate findings (label at `stat.tsx:39` and plain value at `stat.tsx:47`) are not defects, because each is the only child of its element, which the round 3 rule exempts. Still open: `translate="no"` on the figure (dropped in this round as not a rule requirement, see above); `order-2` visual/DOM mismatch (`stat.tsx:39`); no tests; `Stat` props undocumented (`stat.md:5`). The "+" span wrap and the logical `border-s` fix were already applied in the current code.

## status-pill

A Badge with an optional status dot and pulse; the translation fix holds and no new defects were found, with only a test gap and the Badge no-wrap overflow still open.

- **[medium][test-coverage]** No behaviour test for dot, pulse, aria-hidden or reduced motion — `packages/ui/src/status-pill.tsx:12` — the only test hit is the `ROUND_BY_NATURE` list in `packages/ui/test/shape.test.ts:7`, so nothing checks that the dot renders, that `pulse` implies `dot`, that the dot span is `aria-hidden`, or that `motion-reduce:animate-none` is present. **Fix:** add `packages/ui/test/status-pill.test.tsx` with those four cases plus a child-text case that `textRuns` keeps as one span.
- **[low][bug]** Long translated labels cannot wrap inside the pill — `packages/ui/src/badge.tsx:6` — the base class has `whitespace-nowrap` with no max width or truncation, so a 40 percent longer translation overflows the pill and StatusPill inherits that. **Fix:** drop `whitespace-nowrap` from Badge, or add `max-w-full` plus `truncate` with a `title` fallback in StatusPill.

**Round 2 follow-up:** 2 of 4 earlier findings fixed. Still open: Badge `whitespace-nowrap` overflow on long translated labels; no behaviour test for dot, pulse, aria-hidden or reduced motion.

## stepper

Small read-only progress list; sound overall, with minor gaps in clamping, docs and tests.

- **[low][bug]** `current` is not clamped — `packages/ui/src/stepper.tsx:23-24` — a negative `current` marks every step upcoming, and a value past `steps.length` marks every step complete with no active step. **Fix:** clamp in the render, e.g. `const cur = Math.min(Math.max(current, -1), steps.length)`, and use `cur` for `done` and `active`.
- **[low][docs]** Reference page omits props and label keys — `packages/ui/docs/stepper.md:5` — it does not name the `labels` keys (`completed`, `current`, `upcoming`), the `description` rendering, or the `className`/`ref`/spread pass-through. `apps/docs/src/examples/stepper.tsx` never shows `labels`. **Fix:** list the keys and pass-through in the docs and add a `labels` example.
- **[low][completeness]** Thin test coverage — `packages/ui/test/new-display-nav.test.tsx:48-55` — only the horizontal default with `current={1}` is tested. Nothing covers `orientation="vertical"`, `description`, the completed check, out-of-range `current`, or the `labels` override. **Fix:** add cases for those.

**Round 2 follow-up:** 1 of 6 earlier findings fixed. Still open: accessible name on the `ol` (not a control; low, consumer can pass `aria-label`, docs still silent); `current` not clamped; docs incomplete; thin tests; number badge swap (code unchanged at `stepper.tsx:36`, but dropped as a finding: a bare digit that is the only child of its span is excluded by the translate rule).

## switch

On/off switch over Base UI with an optional visible label; the Field wiring, double dimming and labelled-test gaps from round 2 are fixed, and the only real remaining problems are a sub-44px touch target without a label and a prose-only docs page.

- **[medium][a11y]** Label-less track is 24px high — `packages/ui/src/switch.tsx:28` — `h-6` is the whole hit area when there is no `label` (the labelled row is clickable, the bare track is not), below the 44px touch target rule. **Fix:** add `relative after:absolute after:-inset-2.5` to the Root className so the hit area becomes 44px tall without changing the layout.

**Round 2 follow-up:** 3 of 4 earlier findings fixed. Still open: docs page is prose-only, with no props table and no `invalid` example (`packages/ui/docs/switch.md`, `apps/docs/src/examples/switch.tsx`). Fixed: labelled Switch now uses `wired` (`switch.tsx:22`); disabled labelled Switch no longer dims twice (`opacity-50` moved to the `!label` branch, `switch.tsx:29`); labelled Switch in a Field is tested (`packages/ui/test/review-round3.test.tsx:163`).

## tabs

Thin Base UI Tabs wrapper with no translate or RTL defects; it misses the 44px touch target, vertical orientation support and the test suite. Verdict: usable on desktop, not yet compliant with the touch and test rules.

- **[medium][a11y]** Tab hit area is 36px, under the 44px minimum — `packages/ui/src/tabs.tsx:21` uses `h-control-sm`, which is `--t1-h-sm: 36px` (`packages/ui/src/theme.css:124`). **Fix:** use `h-11` on the tab (or extend the hit area with `after:absolute after:-inset-y-1`).
- **[medium][completeness]** `orientation="vertical"` is accepted by Base UI but not styled — `packages/ui/src/tabs.tsx:12-13` keeps `flex gap-1` (a row) and `packages/ui/src/tabs.tsx:21` draws the indicator as a bottom border only. The list then announces `aria-orientation="vertical"` while looking horizontal, and arrow keys follow the wrong axis. **Fix:** add `data-[orientation=vertical]:flex-col` and a start-side border variant, or document horizontal-only and drop the prop from the type.
- **[medium][regression]** No behaviour tests for tabs — `packages/ui/test` has no `tabs` test; the only grep hit is the unrelated `NavTabs` import at `packages/ui/test/round2-buttons.test.tsx:5`. Arrow/Home/End, disabled tabs and `onValueChange` are unverified. **Fix:** add `packages/ui/test/tabs.test.tsx` covering those cases using the docs example.
- **[low][a11y]** TabsList has no name check — `packages/ui/src/tabs.tsx:12` relies on the docs to ask for `aria-label`, unlike `packages/ui/src/checkbox-list.tsx:88`, which calls `useNameCheck`. **Fix:** call `useNameCheck('Tabs', !!props['aria-label'] || !!props['aria-labelledby'])` in `TabsList`.
- **[low][docs]** Reference page has no props table and no controlled example — `packages/ui/docs/tabs.md:5-11` names the props but not `orientation`, `keepMounted`, or the `className` pass-through. **Fix:** add a props table for the four parts and a controlled `value` / `onValueChange` snippet.
- **[low][a11y]** Overflowing tab strip gives no scroll cue — `packages/ui/src/tabs.tsx:13` uses `overflow-x-auto` with `shrink-0` tabs, so later tabs on narrow screens are hidden with no fade. **Fix:** add a trailing fade mask or let the list wrap below a breakpoint.
- **[low][a11y]** Colour transition ignores reduced motion — `packages/ui/src/tabs.tsx:21` has `transition-colors duration-(--t1-duration)` with no `motion-reduce:` counterpart. **Fix:** add `motion-reduce:transition-none`.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: no tabs test; reference page has no props table; overflowing tab strip has no scroll cue; colour transition ignores reduced motion. (`git diff` for `tabs.tsx` and `tabs.md` is empty, so the source and docs are unchanged since round 2.)

## team1-logo

Brand-SVG logo components that render correctly and use `labels`, logical RTL classes and the `useLabels` precedence; the remaining items are small polish, so the verdict is ship.

- **[low][translate]** Product label not protected from translation — `packages/ui/src/team1-logo.tsx:93` — the `label` (e.g. `Hub`) is a product name rendered as bare text in its own span, so a translator may change it. **Fix:** add `translate="no"` to that span.
- **[low][completeness]** Flat `title` prop duplicates `labels.title` but is not marked `@deprecated` — `packages/ui/src/team1-logo.tsx:22` — the convention marks flat default-string overrides as deprecated aliases; this one is neither deprecated nor described as an alias. **Fix:** add a `@deprecated` note pointing to `labels.title`, or state in `packages/ui/docs/team1-logo.md` that `title` is the accessible-name shortcut.
- **[low][tests]** No test for the default `<Team1Symbol />` dark/light pair — `packages/ui/test/team1-logo.test.tsx:1` — only the wordmark default is asserted; the symbol default (`Main` / `Black_AvaRed`) is untested. **Fix:** add a case that renders `<Team1Symbol />` and checks the two `data-logo` values.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: product label translate="no" (`packages/ui/src/team1-logo.tsx:93`); flat `title` not marked deprecated (`packages/ui/src/team1-logo.tsx:22`). Also still open from round 1: docs say "Server-safe" for a `'use client'` module (`packages/ui/docs/team1-logo.md:5`); no test for the default symbol pair.

## textarea

Thin wrapper over `<textarea>` that wires into Field and adds `autoResize`, `invalid` and `onValueChange`; the code is sound, the open gaps are a missing dev name check and the docs and demo.

- **[medium][a11y]** No development name check on a standalone textarea — `packages/ui/src/textarea.tsx:14` — `Textarea` never calls `useNameCheck`, so a textarea without a Field, `aria-label` or `aria-labelledby` ships with no accessible name and no warning. AGENTS.md requires the warning. **Fix:** call `useNameCheck('Textarea', Boolean(props['aria-label'] || props['aria-labelledby'] || field))` the way `checkbox.tsx` does (check its exact argument first). Same gap exists in `input.tsx`.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: no `Textarea` test (only `markdown-field.test.tsx` touches it, value only); `autoResize` has no max height guidance; docs omit the standalone `aria-label` requirement; demo has no controlled or `onValueChange` example.

## text-link

Small, sound `<a>` wrapper with a safe external variant and a working `labels` prop; the component is correct, with one precedence bug and remaining docs and test gaps.

- **[medium][bug]** Deprecated `newTabLabel` overrides `labels.newTab` — `packages/ui/src/text-link.tsx:22` — `useLabels` applies its third argument last (`labels.tsx:308`), so the legacy alias wins over the `labels` prop even though the docs say `labels` takes precedence over defaults and provider. A consumer who moves to `labels` while a stale `newTabLabel` remains gets the wrong announced text. **Fix:** call `useLabels('textLink', labelOverrides, { newTab: newTabLabel })` with the legacy object as the third argument, which is what the call already does, so either reorder to `useLabels('textLink', { newTab: newTabLabel }, labelOverrides)` or document that the alias takes precedence.
- **[low][docs]** Props not tabled and demo omits `labels` and `render` — `packages/ui/docs/text-link.md:5` — `external`, `labels`, `render`, `className` and `ref` appear only in prose; the demo (`apps/docs/src/examples/text-link.tsx:8`) never shows `render={<RouterLink ... />}` or a `labels` override. **Fix:** add a props table (name, type, default, description) to the doc and a `render` and `labels` case to the example.
- **[low][test-coverage]** Only the external happy path is tested — `packages/ui/test/new-display-nav.test.tsx:14` is the only test touching `TextLink`; nothing covers the non-external output, the `labels` prop, the `newTabLabel` alias (or its precedence), a `render` element, or consumer `rel`/`target` overrides. **Fix:** add a small `text-link.test.tsx` for those cases.

**Round 2 follow-up:** 1 of 3 earlier findings fixed (`ml-1` to `ms-1` at `packages/ui/src/text-link.tsx:37`). Still open: props not documented as a table and no `render` example in the demo; only the external happy path is tested.

## theme-toggle

Light / Dark / System switcher (menu or segmented) on localStorage and `data-theme`; the core logic is sound, but none of the 7 earlier findings are fixed, and the hydration and per-instance theme writes are the ones that matter for users.

- **[medium][bug]** Hydration writes the wrong theme for a moment — `packages/ui/src/theme-toggle.tsx:72` — the effect sets `dataset.theme = resolved`, and during hydration `resolved` is the server snapshot `'dark'`, so a light-preference user gets `data-theme="dark"` after `ThemeScript` set light, then the real value on the next render. **Fix:** skip the effect until hydrated, or write `dataset.theme` only inside `setPreference` and the `subscribe` change path.
- **[medium][bug]** Two instances with different `storageKey` fight over one attribute — `packages/ui/src/theme-toggle.tsx:72-74` and `:83` — each instance's effect writes its own `resolved` to the single `<html data-theme>`, so the last render wins. **Fix:** document one key per page, or key the effect to the shared default key only.
- **[medium][a11y]** Trigger name omits the current choice — `packages/ui/src/theme-toggle.tsx:138` — `aria-label={t.theme}` is the only name, so a screen reader hears "Theme" without "System" or "Dark". **Fix:** use `aria-label={`${t.theme}: ${t[preference]}`}` via a function label, or put the choice in visually hidden text inside the trigger.
- **[low][bug]** Clearing storage in another tab is not synced — `packages/ui/src/theme-toggle.tsx:52` — `localStorage.clear()` fires a `storage` event with `key === null`, which the `e.key === storageKey` check ignores. **Fix:** `e.key === null || e.key === storageKey`.
- **[low][completeness]** No rest props or ref on `ThemeToggleProps` — `packages/ui/src/theme-toggle.tsx:101-108` — `className` is the only pass-through, so `data-*`, `id` and `ref` cannot reach the trigger. **Fix:** accept `ref` and spread the remaining props onto `IconButton` / `SegmentedControl`.
- **[low][docs]** `className` missing from the props table — `packages/ui/docs/theme-toggle.md:7` — the table lists `variant`, `storageKey` and `labels` only. **Fix:** add a `className` row.
- **[low][completeness]** Tests skip key behaviour — `packages/ui/test/theme-toggle.test.tsx:27-63` — three tests only; no cross-tab sync, no `labels` override, no segmented variant, no `null` storage key. **Fix:** add one test per case.

**Round 2 follow-up:** 0 of 7 earlier findings fixed (the 6 round 1 items and the round 2 storage-clear item). Still open: hydration theme write (`theme-toggle.tsx:72`); per-instance storageKey fight (`theme-toggle.tsx:72-83`); trigger name omits choice (`theme-toggle.tsx:138`); no ref or rest props (`theme-toggle.tsx:101`); `className` missing from docs (`docs/theme-toggle.md:7`); test gaps (cross-tab, labels, segmented); storage clear not synced (`theme-toggle.tsx:52`).

## tile-group

Radio group rendered as large tiles with solid Base UI and Field wiring, but the error wrapper still remounts the group, selection is shown by colour alone, and the round 2 issues are all unchanged. Verdict: usable, with the medium issues below still open.

- **[medium][bug]** Error toggle remounts the whole group, dropping focus - `packages/ui/src/tile-group.tsx:97` - the return switches between `<RadioGroup>` and `<div><RadioGroup>` when `error` changes, so React unmounts and remounts the radios and a focused tile loses focus. **Fix:** always render the same `<div>` wrapper and render the `<p role="alert">` only when `error` is set.
- **[medium][a11y]** Checked tile is signalled by colour and border only - `packages/ui/src/tile-group.tsx:72` - `data-checked:border-accent data-checked:bg-accent-soft` is the only selected cue; no check or radio mark is rendered. **Fix:** render an `aria-hidden="true"` check icon in the tile when checked, using `group-data-checked:` on a child span.
- **[medium][a11y]** Compact title is clipped to one line with no full text visible - `packages/ui/src/tile-group.tsx:83` - `truncate` cuts translated or ReactNode titles, and the hover `title` at line 68 is set only for string titles. **Fix:** use `line-clamp-2` for compact titles and keep the `title` fallback for truncated text.
- **[low][bug]** Duplicate option values produce duplicate React keys - `packages/ui/src/tile-group.tsx:63` - `key={option.value}` with two equal values warns and can drop a tile. **Fix:** document uniqueness in `packages/ui/docs/tile-group.md` or add a dev-only `warnOnce` for duplicates.
- **[low][a11y]** Compact tile title is announced twice - `packages/ui/src/tile-group.tsx:68` - the `title` attribute on a `Radio.Root` already named by `aria-labelledby` is exposed as a description, so screen readers repeat the title. **Fix:** drop the `title` attribute and rely on the visible title, or accept the repeat for hover only.
- **[medium][test-coverage]** No behaviour test for TileGroup itself - `packages/ui/test` - the only hits are `group-errors.test.tsx`, `form.test.tsx` and `form-controls.test.tsx`; nothing covers arrow-key selection, the compact variant, the error remount or the disabled option. **Fix:** add `packages/ui/test/tile-group.test.tsx` covering those states.

**Round 2 follow-up:** 0 of 5 earlier findings fixed. Still open: error toggle remounts the group; checked state conveyed by colour alone; compact title clipped; duplicate option values produce duplicate keys; compact title announced twice.

## time-input

Thin wrapper over native `<input type="time">` with the library control look; no default strings, no translation or direction issues. Verdict: usable, two medium gaps (seconds leak through `onValueChange`, no dev name check).

- **[medium][bug]** `HH:MM:SS` leaks through `onValueChange` — `packages/ui/src/time-input.tsx:25-28` — the handler forwards the raw `e.target.value`, and the browser reports `HH:MM:SS` once `step` is below 60, so the documented `'HH:MM'` contract breaks. **Fix:** pass `e.target.value.slice(0, 5)` (or normalise to `HH:MM`) in the handler, and document it.
- **[medium][a11y]** No dev warning for a missing accessible name — `packages/ui/src/time-input.tsx:21` — AGENTS requires `useNameCheck` on every control; outside a Field with no `aria-label` the input is silently unnamed. **Fix:** call `useNameCheck('TimeInput', Boolean(rest['aria-label'] || rest['aria-labelledby']))` from `./field`.
- **[low][docs]** Docs omit the pass-through `name`, `required`, `disabled` and the seconds case — `packages/ui/docs/time-input.md:12` — `step` is now named, but the row does not say these reach the input, and nothing says what `step` below 60 does to the value. **Fix:** list them and state the `HH:MM` truncation or the `step` caveat.
- **[low][test]** Missing behaviour tests — `packages/ui/test/date-range-picker.test.tsx:198-212` — only typing `09:30` in a Field is covered; clearing to `''`, controlled `value`, `invalid` to `aria-invalid`, and `step` seconds are untested. **Fix:** add those four cases.

**Round 2 follow-up:** 0 of 3 earlier findings fully fixed. Still open: `HH:MM:SS` value when `step` is below 60 (still at `packages/ui/src/time-input.tsx:25-28`); docs do not cover `name`/`required`/`disabled` (`step` now appears in the row at `packages/ui/docs/time-input.md:12`, so this is partly done); test gaps for clear, controlled value and `invalid` (`packages/ui/test/date-range-picker.test.tsx:198-212` still covers only `HH:MM` and the Field label).

## timeline

Small, clean feed; the round 2 crash on malformed dates is fixed, but an invalid date now shows a blank stamp and the formatter can still throw, so the verdict is usable with a few open gaps.

- **[medium][bug]** Invalid `at` shows an empty timestamp - `packages/ui/src/timeline.tsx:61-63` - `toIso` returns `undefined` and `formatDateTime` returns `''` for an Invalid Date, so the `<time>` is empty and the raw input is lost, even though the test at `packages/ui/test/review-round3.test.tsx:93` only checks the missing `datetime`. **Fix:** when `Number.isNaN(at.getTime())`, render `String(item.at)` as the text of the `<time>`.
- **[medium][bug]** `formatAt` is called with an Invalid Date - `packages/ui/src/timeline.tsx:62` - a consumer formatter such as `(d) => d.toISOString()` or an `Intl` call throws a `RangeError`, which unmounts the whole list, the same crash class as round 2. **Fix:** call `formatAt` only when the date is valid, otherwise use the fallback text from the finding above.
- **[low][a11y]** Tone is conveyed by colour only - `packages/ui/src/timeline.tsx:53` - `success`, `warning` and `danger` appear only as a tint on an `aria-hidden` tile, so the status never reaches assistive tech. **Fix:** add a visually hidden per-tone label inside the `li`, or document that the consumer must repeat the status in `title` or `body`.
- **[low][translate]** Formatted stamp is not protected - `packages/ui/src/timeline.tsx:61` - the locale date text is left open to page translators, and the round 2 `translate="no"` fix was not applied. **Fix:** add `translate="no"` to the `<time>` element.
- **[low][completeness]** Tests skip most branches - `packages/ui/test/timeline.test.tsx:6` - the only test covers `formatAt`; the default `Intl` format, `compact`, `tone`, `icon`, and the empty `items` list have no test. **Fix:** add one test for the default format, one for `compact` and `tone`, and one for `items={[]}`.
- **[low][docs]** Docs omit relative time and invalid input - `packages/ui/docs/timeline.md:5` - the page names `formatAt` for relative times but has no example, and it does not say what an unparseable `at` renders or that `items` may be empty. **Fix:** add a `formatAt` example and one sentence on invalid dates.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: translate="no" on the stamp; tone conveyed by colour only; empty state and untested branches; docs gap on `formatAt` and invalid dates.

## timezone-select

SearchSelect over IANA zones with hydration-safe offset labels; the translation and placeholder regressions from round 2 are fixed, the test and docs gaps are still open. Verdict: safe to ship for translation, not yet complete (tests and docs).

- **[medium][completeness]** The `labels` prop has no test — `packages/ui/test/filter-pickers.test.tsx:93-99` — the only TimezoneSelect test is SSR. Nothing checks that `labels={{ placeholder, empty, searchPlaceholder }}` win over the defaults, or that `onValueChange` receives the canonical id after selecting. **Fix:** add a client test rendering with `labels`, and one that selects an option and asserts `onValueChange('Asia/Kolkata')`-style canonical output.
- **[medium][docs]** No props table — `packages/ui/docs/timezone-select.md:5` — the page says "Props of SearchSelect without `options` and `renderOption`" and never lists `value`, `defaultValue`, `onValueChange`, `labels` keys together. **Fix:** add a short props table.
- **[low][docs]** Labels note omits the `placeholder` key — `packages/ui/docs/timezone-select.md:11` — lists `empty` and `searchPlaceholder` only; `timezoneSelect` in `packages/ui/src/labels.tsx:255` also has `placeholder`. **Fix:** list all three.
- **[low][docs]** Snippet and demo disagree — `packages/ui/docs/timezone-select.md:8` — `onValueChange={(v) => v && setTz(v)}` ignores clearing (the clear button yields `null`), while `apps/docs/src/examples/timezone-select.tsx:16` passes `setTz` directly. **Fix:** make the snippet match the demo and note that clearing yields `null`.
- **[low][bug]** Exported helper throws on an unknown zone — `packages/ui/src/timezone-select.tsx:31-34` — `utcOffset('Foo/Bar')` makes `formatToParts` throw a RangeError, and `.find(...)!` dereferences undefined for any unexpected name. **Fix:** wrap in try/catch and return `'UTC+00:00'`, or check `Intl.supportedValuesOf('timeZone')` first.

**Round 2 follow-up:** 3 of 9 earlier findings fixed (the trigger translation high is no longer reachable here because `renderOption` supplies the sole child; the placeholder regression and the zone-label translation). Still open: labels test; props table; placeholder key in docs; snippet vs demo; `utcOffset` throws on unknown id; offsets frozen by cache (acknowledged by the `ponytail:` comment, low).

## toast

Thin sonner wrapper with themed tones and a 10 s error default; the theming is sound, but the accessibility, reduced-motion and duration gaps from round 2 are unchanged in the code.

- **[medium][a11y]** Error toasts are announced politely like every other toast — `packages/ui/src/toast.tsx:12` — sonner sets `aria-live="polite"` on each toast, and `toast.error` only changes the duration, so a failed save is read with the same urgency as "Profile updated". **Fix:** for error toasts, put the message in an element with `role="alert"` (via `toast.custom`) or set `aria-live="assertive"`, and keep that inside `toast.error`.
- **[medium][a11y]** Hard-coded English accessible names on the toaster and its close buttons — `packages/ui/src/toast.tsx:56-58` — `Toaster` passes no `containerAriaLabel` or `closeButtonAriaLabel`, so sonner's English defaults are used, and `packages/ui/src/labels.tsx` has no `toast` namespace. **Fix:** add a `toast` namespace to `labels.tsx` with `region` and `close`, read it with `useLabels('toast', labels)` in `Toaster`, and pass both keys through; add `labels?: LabelsOf<'toast'>` to the props.
- **[low][bug]** The 10 s error default does not cover `toast.promise` failures — `packages/ui/src/toast.tsx:10-13` — only `error` is wrapped, so `toast.promise(p, { error: '...' })` (used in `apps/docs/src/examples/toast.tsx:29-33`) uses sonner's default duration, which contradicts `packages/ui/docs/toast.md:5`. **Fix:** wrap `sonnerToast.promise` the same way, or read the error duration from one shared constant.
- **[low][bug]** An explicit `duration: undefined` clears the error default — `packages/ui/src/toast.tsx:12` — the spread `{ duration: 10_000, ...data }` lets an `undefined` value overwrite the default. **Fix:** `duration: data?.duration ?? 10_000`, with `...data` spread first.
- **[low][a11y]** Enter and exit animations ignore reduced motion — `packages/ui/src/toast.tsx:63-64` — the `classNames.toast` entry adds no `motion-reduce:` override for sonner's keyframe animations. **Fix:** add `motion-reduce:animate-none` and `[&[data-mounted=true]]:motion-reduce:transition-none` to the `toast` class.
- **[low][completeness]** No test covers the wrapper defaults — `packages/ui/test/overlay-defaults.test.tsx:28-31` only asserts that `toast.error` and `toast.success` are functions. The 10 s default, the `closeButton` default on `Toaster` (`toast.tsx:57`) and the tone class map (`toast.tsx:64-68`) are untested. **Fix:** one test that mocks sonner and asserts `duration: 10000` on `toast.error('x')`, plus one render check that `Toaster` passes `closeButton`.

**Round 2 follow-up:** 0 of 6 earlier findings fixed. Still open: error toasts announced politely; hard-coded English accessible names (no `toast` label namespace); `toast.promise` error path skips the 10 s default; `duration: undefined` clears the error default; no reduced-motion override; no tests for the wrapper defaults.

## toggle-chip-group

Multi-select chip group over Base UI ToggleGroup; keyboard, labelling, the form-clear event and translate/RTL fixes are in place, but it still cannot take a ref or extra props, duplicate values are not deduped, and the docs demo readout is still a bare text node. Verdict: usable; the open items are polish-to-medium.

- **[medium][completeness]** No ref or rest-prop forwarding — `packages/ui/src/toggle-chip-group.tsx:35` — the signature destructures only named props, so `ref`, `id`, `data-*` and other ToggleGroup props cannot reach the group element. **Fix:** accept `ref` (React 19 prop) and spread the remaining props onto `ToggleGroup`.
- **[low][bug]** Duplicate values produce duplicate keys and chips — `packages/ui/src/toggle-chip-group.tsx:64` — duplicate option values, or duplicate entries in `value` (which feed the unlisted list at line 50), give duplicate React keys at line 65. **Fix:** dedupe `options` and `value` by `value` before rendering.
- **[low][translate]** Docs demo value readout updates a bare text node — `apps/docs/src/examples/toggle-chip-group.tsx:15` — `Value: {value.join(', ') || 'none'}` puts the expression next to the static "Value: " text in the same span, so after page translation the readout goes stale. **Fix:** wrap the dynamic part in its own `<span>`.
- **[low][docs]** Reference page omits className, ref and a `name`/form example — `packages/ui/docs/toggle-chip-group.md:5` — the props list does not mention `className`, which the source accepts, and there is no example of `name` or form submission. **Fix:** add `className`, ref behaviour once implemented, and a short form-submission example.

**Round 2 follow-up:** 1 of 5 earlier findings fixed. Still open: ref and rest-prop forwarding; duplicate values; docs demo readout translate gap; docs missing className, ref and name example. Fixed: clearing the selection now fires the form `input` event (`packages/ui/src/internal/hidden-input.tsx:19-20` renders a disabled empty input as the event target).

## toggle-chip

Thin, sound pill over Base UI `Toggle` with a non-colour check mark; verdict: solid, but the touch target is below 44px and the round 2 layout and test gaps are still open.

- **[medium][a11y]** Chip is below the 44px touch target — `packages/ui/src/toggle-chip.tsx:18` — `h-control-sm` is the only height and nothing extends the hit area, so on phone width the filter chip is a small tap target. **Fix:** add `after:absolute after:-inset-2` (or a `min-h-11` on a touch-width breakpoint) so the hit area reaches 44px without changing the visual pill.
- **[low][regression]** Chip width jumps on press — `packages/ui/src/toggle-chip.tsx:22` — the check icon is `hidden` until `data-pressed`, so every press inserts about 14px plus the `gap-2` into a pill inside a filter row, which reflows its neighbours. **Fix:** keep the icon in layout and hide it with `opacity-0 group-data-pressed:opacity-100` instead of `hidden`/`group-data-pressed:block`.
- **[low][regression]** Label cannot wrap — `packages/ui/src/toggle-chip.tsx:18` — `whitespace-nowrap` with no `max-w-full` or truncation means a long or translated label (30 to 40 percent longer) pushes the chip past its row. **Fix:** drop `whitespace-nowrap`, add `max-w-full`, and let the `<span>` wrap or `truncate` with the full value available.
- **[low][completeness]** Indicator and state wiring have no direct test — `packages/ui/test/filter-pickers.test.tsx:55` — the only tests that touch this file go through `ToggleChipGroup`, so the `indicator={false}` path and `aria-pressed` on a standalone `ToggleChip` are untested. **Fix:** add one test rendering `<ToggleChip defaultPressed>` and one with `indicator={false}`, asserting `aria-pressed` and the presence of the icon.
- **[low][docs]** Props reference is incomplete — `packages/ui/docs/toggle-chip.md:5` — the props are named only in one prose sentence, with no props table as AGENTS.md requires, and `className` and `ref` are not mentioned. **Fix:** replace the sentence with a props table listing each prop, its type and default.

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: check icon reflows the chip on press (`packages/ui/src/toggle-chip.tsx:22`); indicator and state wiring untested (`packages/ui/test/filter-pickers.test.tsx:55`).

## tooltip

Thin, mostly correct wrapper over Base UI Tooltip; Escape propagation and the IconButton context are sound, but the focusability warning does not work for disabled triggers and the API gaps from round 1 remain.

- **[medium][bug]** Focusability warning never fires for disabled buttons — `packages/ui/src/tooltip.tsx:31` — the check is `tabIndex < 0`, but a disabled `<button>` reports `tabIndex` 0, so the warning stays silent for the exact case the docs call out. **Fix:** also warn when `(ref.current as HTMLButtonElement).disabled` is true, or when the element is not `focusable` by the same test the example uses.
- **[medium][a11y]** No behaviour test for the tooltip itself — `packages/ui/test/` — tooltip is only touched by `motion.test.tsx:39` and `buttons-display.test.tsx:25`; nothing asserts open on focus, close on Escape, `side`/`align` wiring, or the focusability warning. **Fix:** add `packages/ui/test/tooltip.test.tsx` covering focus open, Escape close and the warning.
- **[low][bug]** Long unbroken content overflows the popup — `packages/ui/src/tooltip.tsx:47` — `max-w-xs` without a break rule lets a long token (URL, id) run past the box. **Fix:** add `break-words` to the Popup classes.
- **[low][completeness]** `sideOffset` is hard-coded — `packages/ui/src/tooltip.tsx:43` — consumers cannot adjust the gap (round 2). **Fix:** add `sideOffset?: number` default 8 and pass it through.
- **[low][completeness]** Trigger ref typed as a button — `packages/ui/src/tooltip.tsx:29` — `useRef<HTMLButtonElement>` is wrong for links and inputs, which the props doc says are valid triggers (round 2). **Fix:** type it `HTMLElement`.
- **[low][docs]** `className` and the Provider's delay behaviour are undocumented — `packages/ui/docs/tooltip.md:5-11` and `:15` — the props table omits `className`, and the Provider note does not say it shares delay state (round 2). **Fix:** add the `className` row and one sentence on the Provider.

**Round 2 follow-up:** 2 of 8 earlier findings fixed. Still open: focusability warning misses disabled buttons (`tooltip.tsx:31`); no controlled, disabled or closeDelay API (`tooltip.tsx:15-25`); `sideOffset` hard-coded (`tooltip.tsx:43`); `className` undocumented (`docs/tooltip.md:5-11`); trigger ref typed as HTMLButtonElement (`tooltip.tsx:29`); Provider delay override undocumented (`docs/tooltip.md:15`). Fixed: popup text staleness (`{content}` is the Popup's only child, so the translation rule does not apply); disabled-trigger pitfall (`examples/tooltip.tsx:40-48` documents it).

## turnstile

Cloudflare captcha wrapper with its own script loader and a load-error alert; the `labels` wiring is correct, but a render throw is unhandled, challenge failures are silent, and all four round 2 findings are still open.

- **[medium][bug]** A throw from `window.turnstile.render` is an unhandled rejection — `packages/ui/src/turnstile.tsx:129` — the render call sits in the first `.then` handler, and the `() => {…}` rejection handler on line 139 only covers the script load. If render throws (bad container, invalid options), no `onError` fires, no alert shows, and the console gets an unhandled rejection. **Fix:** wrap the `render` call in `try { … } catch { setLoadError(true); handlers.current.onError?.() }`, or move it into the error path.
- **[medium][a11y]** Challenge failure gives the visitor no message — `packages/ui/src/turnstile.tsx:133` — `error-callback` only calls `onError`; the `role="alert"` paragraph (line 162) appears only for script-load failure. A visitor whose challenge fails sees an empty box and no retry cue unless the consumer adds its own text. **Fix:** set a `challengeError` state in the `error-callback`, render it through the same `role="alert"` paragraph with a new `labels.challengeError` key in `defaultLabels`.
- **[low][bug]** Late script `error` after the timeout re-runs `fail()` — `packages/ui/src/turnstile.tsx:64` — once the 12 s timer has rejected and a retry has set a new `scriptPromise`, the old script's `error` listener calls `fail()` again, which sets `scriptPromise = null` and removes or flags the in-flight script. **Fix:** add a per-attempt `settled` flag set in `fail` and `resolve`, and return early from both listeners when it is set.

**Round 2 follow-up:** 0 of 4 earlier findings fixed. Still open: no tests for the labels override, `resetKey`, the verify, expire and error callbacks, or `remove` on unmount (`packages/ui/test/turnstile.test.tsx:10`, only the two script-retry tests exist); late script `load`/`error` after timeout re-runs `fail()` (`packages/ui/src/turnstile.tsx:59`); props table still lacks a `className` row and leaves `onExpire` / `onError` blank (`packages/ui/docs/turnstile.md:11`). The `labels` and deprecated `loadErrorMessage` rows were fixed. The round 1 bare-text status line in the example (`apps/docs/src/examples/turnstile.tsx:21`) is the only child of its `<p>`, so it is not a translation finding.

## visually-hidden

A 12-line `sr-only` span wrapper with an `as` tag switch. The code is correct and needs no change; the demo teaching the wrong accessible-name pattern and the thin docs/tests are still open from round 2. Verdict: code ships, demo and docs need fixing.

- **[medium][a11y]** Visible "x" glyph is read as part of the button name - `apps/docs/src/examples/visually-hidden.tsx:9` - the bare `x` sits outside the hidden span, so the accessible name is "x Close" (leading space included). The demo teaches consumers to put a visible glyph beside a hidden label. **Fix:** render the glyph as `<span aria-hidden="true">×</span>` (or an icon with `aria-hidden`) and keep only "Close" inside `VisuallyHidden`, without the leading space.
- **[low][docs]** Props table missing - `packages/ui/docs/visually-hidden.md:5` - `as` is described in prose only; `className` and the inherited span attributes (`id`, `aria-*`, `ref`) are accepted by the type but never mentioned. **Fix:** add a props table covering `as` (its five allowed values), `className`, and the span attributes.
- **[low][test-coverage]** Thin test coverage - `packages/ui/test/new-display-nav.test.tsx:65` - `VisuallyHidden` is only exercised incidentally inside the SkipLink/NotFound test, with `as="p"` and a `sr-only` class check; no test covers `span`, `div`, `h2`, `h3` or that `className` merges with `sr-only`. **Fix:** add a dedicated `VisuallyHidden` test that renders each allowed `as` and asserts the tag and `sr-only`, plus one `className` merge check.

**Round 2 follow-up:** 0 of 3 earlier findings fixed. Still open: demo "x" glyph read as part of the name; props table missing from docs; thin test coverage for the `as` mapping and `className` merge.

## vote-button

Upvote toggle pill with a count and `aria-pressed`; markup is sound, but a consumer `aria-label` is dropped, the voted state is colour-only under forced colours, and the count is neither localised nor covered by tests.

- **[medium][bug]** Consumer `aria-label` is silently overwritten — `packages/ui/src/vote-button.tsx:27` — `aria-label` is set after `{...props}` (line 24), so an `aria-label` passed by the consumer (allowed by `ComponentProps<'button'>`) is discarded and the name is always `${label} ${count}`. **Fix:** either omit `'aria-label'` from the accepted props in the interface, or use `aria-label={props['aria-label'] ?? \`${label} ${count}\`}`.
- **[medium][a11y]** Voted state is conveyed by background and border colour only — `packages/ui/src/vote-button.tsx:31` — under forced colours backgrounds and border colours are replaced by system colours, so pressed and unpressed pills look identical to sighted users (`aria-pressed` still reaches assistive tech). **Fix:** add a non-colour cue such as `font-bold` or a `forced-colors:` rule (`forced-colors:border-[ButtonText]` style via a theme token) on the voted state.
- **[medium][i18n]** Count and accessible name are not localised and the name is built from fragments — `packages/ui/src/vote-button.tsx:27` and `:36` — the count is rendered raw (no `Intl.NumberFormat` via `useLocale()`, so `1234` not `1,234`), and `${label} ${count}` is a fragment sentence a translation cannot reorder. **Fix:** format the count with `new Intl.NumberFormat(useLocale()).format(count)` in both places, and move the spoken name into a function label such as `voteButton.upvoteCount: (n: string) => string`.
- **[medium][completeness]** No tests for the new and existing behaviour — `packages/ui/test/vote-button.test.tsx:6` — only the pressed-toggle case is covered. Missing: `labels` and `label` override, `disabled` (no click, `disabled` attribute), a consumer `aria-label` (currently failing, see above), and `count={0}` or a large count. **Fix:** add one `it` per case.
- **[low][docs]** Docs describe `label` as the whole accessible name — `packages/ui/docs/vote-button.md:12` — the rendered name is `"<label> <count>"` (e.g. "Upvote 12"). **Fix:** change the note to "Prefix of the accessible name; the count is appended (`Upvote 12`)".

**Round 2 follow-up:** 0 of 2 earlier findings fixed. Still open: consumer `aria-label` silently overwritten (`vote-button.tsx:27`); docs describe `label` as the whole accessible name (`vote-button.md:12`).

## world-map

Dot or outline world map with value colouring, markers, tooltips, zoom and select; the pointer path is solid and the round 2 RTL and keyboard-pin items are fixed, but the locale, hydration, and labels-test gaps remain. Verdict: usable, not yet translation- or SSR-clean.

- **[medium][translate]** Default value text is English and hard-coded - `packages/ui/src/world-map.tsx:162` - `'No data'` is a user-visible string outside `defaultLabels` (no `noData` key in `src/labels.tsx`), and `toLocaleString('en-US')` ignores the page locale. **Fix:** add `noData` under `worldMap` in `defaultLabels`, read it with `useLabels`, and use `value.toLocaleString(locale)` with `locale` from `useLocale()`.
- **[medium][a11y]** A failed outline load is silent - `packages/ui/src/world-map.tsx:256` - `void loadShapes().then(setShapes)` has no rejection handler, so a failed chunk leaves an empty map with no message or announcement. **Fix:** catch the rejection into an error state rendered with `role="alert"`, and retry on the next render.
- **[low][a11y]** Zoom buttons lose focus at the limits - `packages/ui/src/world-map.tsx:673` and `:682` - `disabled={z >= ZOOM_MAX}` and `disabled={z <= 1}` remove a focused button from the focus order when the last step is taken from the keyboard. **Fix:** use `aria-disabled` plus an early return in the `onClick` handler.

**Round 2 follow-up:** 2 of 10 earlier findings fixed. Still open: pinned tooltip never receives focus (dialog at line 602); keyboard focus shows no country name or value; default value formatting hard-codes en-US (line 162); `isMac()` read during render causes a hydration mismatch (line 663); `labels` prop has no test and docs precedence at `packages/ui/docs/world-map.md:48` is unverified; marker labels truncate with no `title` (lines 593-594); hover tooltip `whitespace-nowrap` (line 607); docs demo uses `Intl.DisplayNames(['en'])` and a hard-coded plural (`apps/docs/src/examples/world-map.tsx:112` and `:128`). Fixed: keyboard pin path (the country picker now pins the tooltip); physical side classes now logical (`pe-9`, `end-1`, `focus:start-2`, `end-2`).

