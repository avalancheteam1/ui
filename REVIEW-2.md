# Team1 UI review, round 2

State reviewed: the uncommitted working tree on `feat/open-in-new-tab` (over `44e553b`), 2026-12-12, after the four fixes decided in round 1 and one follow-up pass. Round 1 is `REVIEW.md`.

## How to read this file

| Part | Author | Status |
| --- | --- | --- |
| 1. What changed and whether it holds | Main reviewer (Fable) | Checked by running the suite, the translation sweep and browser measurements myself |
| 2. Review of the fix diff | One reviewer over the whole diff | Written **before** the follow-up pass; part 1 says what happened to each finding |
| 3. Components A to Z | One Haiku reviewer per component (114) | Also written **before** the follow-up pass. Unverified except the 18 high findings, checked in part 1 |

## Summary

All four decisions are implemented, and each now has a test that keeps it that way. The first attempt at the translation fix introduced a visible spacing regression in `Button`; the diff review caught it and it is fixed. The defects from round 1 that were not part of this run are still open, and they are now the top of the list.

---

# Part 1. What changed and whether it holds

## The four fixes

| Decision | What landed | Kept in place by |
| --- | --- | --- |
| Value callbacks are `onValueChange` | Renamed in `SocialHandleInput`, `SocialLinksInput`, `RecurrenceField` and `InlineEdit`'s `renderInput` props; the old alias removed from `DateRangePicker` and `EvmAddressInput`. No alias kept | Guard in `packages/ui/test/guards.test.ts` |
| One way to override labels | Every component that calls `useLabels` takes `labels?: LabelsOf<'ns'>` (about 37 gained it). Flat props such as `closeLabel` still work and are marked `@deprecated`. Precedence: defaults, provider, `labels`, flat prop | Guard on every `useLabels(` call, plus `test/labels-precedence.test.tsx` |
| Right-to-left | Physical direction classes replaced with logical ones in about 60 files; directional icons and the switch thumb mirror; scroll, arrow-key and resize maths read the direction through `isRtl()`; `Drawer` gains `start` and `end` sides; `LabelsProvider` passes the direction to Base UI (`dir` prop, else `<html dir>`) | Guard with a line-level allow-list, plus `apps/docs/e2e/rtl.spec.ts` |
| Browser translation works | `Button` puts each run of text in one keyed span (`textRuns`); about 20 other components give dynamic text its own element; `translate="no"` on handles, shortcuts, timezone ids, code, QR and copied values | `test/translate.test.tsx`, plus `apps/docs/e2e/translate.spec.ts` on every docs page |

Size: 150 tracked files changed (856 insertions, 406 deletions) and 4 new test files. Nothing is committed.

## Checks, run independently of the fixers' reports

| Check | Result |
| --- | --- |
| `pnpm lint` | pass |
| `pnpm typecheck` | pass |
| `pnpm test` | 385 of 385 in `packages/ui` (68 files), 6 of 6 in `apps/docs` |
| `pnpm build` | pass |
| `pnpm --filter docs test:e2e` | 21 of 21, reported by the follow-up fixer; I did not re-run this one |
| Translation sweep on the final build | 117 pages, 413 clicks: 0 crashes, 18 stale texts (17 in example code, 1 an invisible character in Base UI's combobox status line) |
| `Button` text spacing | Measured: `Open right`, `Open left`, `Open bottom` each render one span |
| `SegmentedControl` icon-only option | Measured: 48px wide, icon centred, no empty span |

## Translation, measured

| | Round 1 | After the fixes | Final build |
| --- | --- | --- | --- |
| Pages swept | 117 | 117 | 117 |
| Pages with a crash | 4 | 0 | 0 |
| Crash events | 5 | 0 | 0 |
| Stale texts | 22 | 18 | 18 |

The stale texts that remain are in hand-written example code (`<p>Value: {value}</p>`), which is the pattern DESIGN.md now tells app authors to avoid. Round 1's complete figures are 117 pages and 407 clicks with crashes on 4 pages (`copy-button`, `modal-footer`, `social-handle-input`, `data-table`); `REVIEW.md` quotes 116 pages and 385 clicks because it was written just before the last page of that sweep finished.

## What the diff review found, and what happened to it

The review of the whole diff (part 2) reported 25 findings: 1 high, 7 medium, 17 low. A follow-up pass addressed all of them, grouped as 17 items.

- **High, fixed:** the first `Button` change wrapped every string child separately, so `Open {side}` became two flex items 8px apart and an icon gap doubled. Runs of text are now joined into one span and whitespace-only runs are dropped. That first version was the snippet I proposed in round 1, so the mistake was in the brief, not in how it was carried out.
- **Medium, fixed:** empty span in `SegmentedControl`; `translate="no"` on the wrong element in `TimezoneSelect`; `AppShell` mobile drawer on the wrong side in right-to-left; Base UI not following `<html dir>`; `labels.title` ignored by `ShareDialog` and `QrCodeDialog`; deprecation notes pointing at the wrong key in `RemovableChip`, `CountrySelect` and `TimezoneSelect`.
- **Low, fixed:** the 17 smaller items (guard gaps, doc tables, a dead `onChange` in `InlineEdit`, `dir="ltr"` on code-like values, stacked JSDoc, and others).

Left open by the follow-up pass, by its own report:

- `CopyField` still exposes `copiedLabel` and `failedLabel` and has no `labels` keys for them, so there is no non-deprecated way to set those two.
- `ConfirmDialog` and `BulkActionModal` still expose `closeLabel`.
- `MultiSelectFilter` `labels.empty` is now typed `string`; it used to accept a node.
- Ten docs pages have no props table, so `labels` is described there in a paragraph only.

Not done by design in the translation fix: `RecurrenceField`'s summary sentence is still hard-coded English, and `useCopy` only fixes consumers that render through `Button`.

## The second review's 18 high findings, checked

| Component | Finding | Verdict |
| --- | --- | --- |
| number-input | No focus indicator | **Open** from round 1, confirmed in the browser then. Not part of this run |
| detail-list | Grid never two columns | **Open** from round 1 (the reviewer labelled it a regression; it is not, the file did not change) |
| month-calendar | Events unreachable below `sm` | **Open** from round 1 |
| recurrence-field | Interval snaps back to 1 | **Open** from round 1 |
| timeline | Invalid `at` crashes the list | **Open** from round 1 |
| data-table | Row click fires for inner controls | **Open** from round 1, medium |
| world-map | Pinned tooltip not reachable by keyboard | **Open** from round 1, medium |
| checkbox | Labelled checkbox drops the Field wiring | **Open** from round 1, medium |
| date-tile | Invalid `Date` throws in render | **New, confirmed in code** (`date-tile.tsx:24-28`). Same class as timeline. Medium |
| notification-bell | Invalid `Date` throws in render | **New, confirmed in code** (`notification-bell.tsx:78`). Medium |
| recurrence-field | Summary is hard-coded English | **Open** from round 1, a localisation gap |
| date-picker | Typing clears the value | Low, as in round 1 |
| form | Double submit | Low, as in round 1 |
| list-state | `Error` object crashes | Rejected, as in round 1 (a type error in the caller) |
| evm-address-input | Removed `onChange` alias "silently drops callbacks" | **Rejected.** That is the intended breaking change; TypeScript reports it |
| evm-address-input | Description swaps between a span and text | **Rejected.** The text is the only child of its element, so React sets `textContent` and never holds a text node. No crash in the sweep |
| search-select, timezone-select | Selected label is a bare text node | **Rejected**, same reason |

So the second review found two new confirmed defects (both the invalid-date class) and no regression that survived the follow-up pass.

Counts, for what they are worth: 512 findings (18 high, 181 medium, 313 low) against 614 in round 1. Translation findings fell from 104 to 60, accessibility from 127 to 80, docs from 137 to 104. Bug and completeness counts did not move (111 to 117, 108 to 111), which is expected: this run did not touch them. The reviewers judged 78 of the 614 round 1 findings fixed.

## Breaking changes for apps that use the library

- `onChange` is now `onValueChange` on `SocialHandleInput`, `SocialLinksInput`, `RecurrenceField`, `DateRangePicker`, `EvmAddressInput`, and in the props `InlineEdit` passes to `renderInput`.
- `Button` text is inside a `<span>`. CSS or tests that target the button's direct text node need the span. `BackLink`, `StatusPill`, `ToggleChip`, `SegmentedControl` and a few others gained inner spans too.
- Class names changed from physical to logical (`ml-` to `ms-` and so on). This only matters to an app that targets those classes in its own CSS.
- Nothing else breaks: the flat label props still work.

## Still open, in order

These were in round 1's "fix first" list and were not part of this run:

1. `NumberInput` shows no focus ring (WCAG 2.4.7).
2. `DetailList layout="grid"` never becomes two columns.
3. A nested `data-theme="dark"` wrapper resets the sharp shape and size overrides (`theme.css`).
4. The ESLint preset names entries that do not exist and flags text like `'Order #1234'`.
5. `MonthCalendar` events are hidden from screen readers on phones; `KanbanBoard` keyboard drop moves the wrong card; `RecurrenceField` interval cannot be cleared.
6. Invalid dates crash `Timeline`, `DateTile` and `NotificationBell`. One guard at the point each formats a date fixes all three.
7. `HiddenInput` fires no `input` event when a list becomes empty; labelled `Checkbox` and `Switch` drop the Field's error and description.
8. No CI. There are now 385 unit tests and 21 end-to-end tests that only run when someone runs them.
9. Packaging: `engines.node >= 24` in the published package, no `prepack`, `import`-only export condition.

---

# Part 2. Review of the fix diff

Written before the follow-up pass. Every finding below was then addressed, except where part 1 says otherwise.


Scope: 143 changed files plus 2 new test files (`git status --short`: 149 entries). Reviewed every changed file under `packages/ui/src`, the test and guard changes, the docs-app changes and a sample of the `docs/*.md` pages.

### Verdict per concern

| Concern | Verdict |
| --- | --- |
| Callback naming | **Done.** No value callback is called `onChange` in `src`, docs, examples or tests. The guard is real. |
| Label overrides | **Mostly done.** Every file that calls `useLabels` declares `labels`, and precedence is right. Four deprecation notes point at a key that does not do the same thing or does not exist, two components ignore part of `labels`, and the guard is file-level. |
| Right-to-left | **Mostly done.** The utility sweep is correct and the pages look right in RTL. Two real gaps: the AppShell mobile drawer opens on the wrong side, and Base UI components only follow `LabelsProvider dir`, not `<html dir>`. |
| Browser translation | **Crashes are gone (5 to 0).** The Button fix is not layout-neutral: it adds visible gaps in three places. `TimezoneSelect` marks the wrong element. |
| Regressions | Three visible layout regressions, all from the new text spans. No test was weakened or deleted. |

### Findings

- **[high][regression]** Button splits interpolated text into separate flex items — `packages/ui/src/button.tsx:90` — `Children.map` wraps each string and number child in its own span. Button is `inline-flex gap-2`, so `Open {side}` becomes two flex items 8px apart instead of one text run with a normal space, and a whitespace-only child becomes an empty flex item that doubles the gap. Measured in the browser: `Open right/left/bottom` on `#/drawer` and `Browse 15 plugins` on `#/apps/marketplace` have 8px between the parts; the "QR code" button in ShareDialog (`packages/ui/src/share-dialog.tsx:104`, same pattern at `:99`) has 16px between icon and label instead of 8px. `<Button>Delete {count} items</Button>` is the most common pattern in app code. **Fix:** join each run of consecutive string and number children into one keyed span, and drop a run that is only whitespace.
- **[medium][regression]** SegmentedControl icon-only options are off-centre — `packages/ui/src/segmented-control.tsx:92` — `<span>{option.label}</span>` renders an empty span when `label` is undefined, and the `gap-2` then adds 8px. Measured on `#/segmented-control` and `#/theme-toggle` (ThemeToggle uses it): the button is 56px wide and the icon sits 4px left of centre. **Fix:** `{option.label !== undefined && <span>{option.label}</span>}`.
- **[medium][translate]** TimezoneSelect protects the trigger, not the list — `packages/ui/src/timezone-select.tsx:70` — the `translate="no"` wrapper sits around `SearchSelect`, but the options render in a portal outside it. Measured: the trigger is inside `[translate=no]`, the options (`UTC-11:00 Pacific/Midway`) are not. The wrapper also blocks translation of the placeholder, which should be translated, and adds a `display: contents` span around the control. **Fix:** remove the wrapper and put `translate="no"` on the option content through `renderOption` and on the selected-value span.
- **[medium][rtl]** AppShell mobile drawer opens on the wrong side in RTL — `packages/ui/src/app-shell.tsx:135` — `side="left"` is hard-coded. In RTL the sidebar and the menu button are on the right, and the drawer slides in from the left (measured at 600px wide: `data-side="left"`, x 0 to 320; screenshot `rtl-app-shell-mobile-drawer.png`). **Fix:** add logical `start` and `end` sides to Dialog/Drawer and use `side="start"` here.
- **[medium][rtl]** Two sources of direction — `packages/ui/src/labels.tsx:279`, `packages/ui/src/utils.ts:83` — the library's own code reads the DOM (`isRtl`), Base UI reads `DirectionProvider`, which is only mounted when `LabelsProvider` gets `dir`. With only `<html dir="rtl">` the Slider draws RTL but calculates LTR: a click at 10% from the left set the value to 10 (the thumb jumps to the other end), and ArrowLeft decreased the value. DESIGN.md says to set both, but nothing warns when they differ. **Fix:** in `LabelsProvider`, when `dir` is not passed, read `document.documentElement.dir` on the client and feed that to `DirectionProvider`; or warn once in development when the two differ.
- **[medium][labels]** `removeLabel` is deprecated in favour of a key that behaves differently — `packages/ui/src/removable-chip.tsx:16`, `:26` — `removeLabel` always wins, but `labels.remove` is only used when `children` is not a string; text chips use `labels.removeItem(children)`. Migrating `removeLabel="Remove tag"` to `labels={{ remove: 'Remove tag' }}` silently changes the button name back to "Remove <children>". `packages/ui/docs/removable-chip.md:11` also lists only the key `removeItem`. **Fix:** say `Use labels.removeItem (text chips) and labels.remove` in the note and the doc.
- **[medium][labels]** Deprecation notes on composed components point at keys that do not exist — `packages/ui/src/country-select.tsx:20`, `packages/ui/src/timezone-select.tsx:8` — both `Omit` the inner `labels` and type their own namespace, but still expose `clearLabel`, `openLabel`, `removeLabel`, `searchLabel` marked "Use `labels.clear`" and so on (`combobox.tsx:80`, `:83`, `:96`; `search-select.tsx:27`, `:34`). `labels.clear` is a type error on `CountrySelect` and `TimezoneSelect`, so the deprecated prop is the only per-instance way. **Fix:** type `labels` on the wrappers as the union of both namespaces (`LabelsOf<'countrySelect'> & LabelsOf<'combobox'>`) and forward it.
- **[medium][labels]** `labels.title` is ignored by ShareDialog and QrCodeDialog — `packages/ui/src/share-dialog.tsx:61`, `packages/ui/src/qr-code-dialog.tsx:70` — the outer component calls `useLabels('<ns>')` with no overrides, so `labels={{ title: '...' }}` type-checks and does nothing. The guard misses it because it checks the file, not the call. **Fix:** pass `labels` at both call sites, and make the guard check every `useLabels(` call for a second argument (`packages/ui/test/guards.test.ts:248`).
- **[low][labels]** `wheelHintLabel` maps to two keys, the note names one — `packages/ui/src/world-map.tsx:72` (and `packages/ui/docs/world-map.md:47`) — the prop sets `wheelHintMac` and `wheelHintOther` (`:232-233`). **Fix:** "Use `labels.wheelHintMac` and `labels.wheelHintOther`".
- **[low][labels]** The library still uses its own deprecated props — `packages/ui/src/share-dialog.tsx:93`, `secret-link-field.tsx:61`, `confirm-dialog.tsx:91`, `bulk-action-modal.tsx:97`, `combobox.tsx:300`, `timezone-select.tsx:73`, `data-table.tsx:492`. **Fix:** pass `labels={{ ... }}` instead.
- **[low][labels]** The header comment contradicts the code — `packages/ui/src/labels.tsx:6` — it says components call `useLabels('<ns>', { ...labels, ...legacy flat props })`. That spread is exactly what lets an `undefined` flat prop erase a `labels` value; the code uses the third argument. **Fix:** change the comment to `useLabels('<ns>', labels, { key: flatProp })`.
- **[low][labels]** No behaviour test for the precedence — `packages/ui/test/guards.test.ts:248` only checks that `labels?:` appears in the file. **Fix:** one test: provider, `labels`, flat prop and an `undefined` flat prop on one component.
- **[low][labels]** Inconsistent shapes left behind — `packages/ui/src/image-crop-dialog.tsx:121` and `multi-select-filter.tsx:82` still use the two-argument form with manual merging (correct, but not the pattern); `password-input.tsx:9`, `stepper.tsx:13` and `multi-select-filter.tsx:47` hand-type `labels` instead of `LabelsOf`. **Fix:** switch to `LabelsOf<'ns'>` and the three-argument call.
- **[low][labels]** Stacked JSDoc blocks drop the description — `packages/ui/src/combobox.tsx:79-80`, `:82-83`, `packages/ui/src/dialog.tsx:50-51` — TypeScript keeps only the last block, so the tooltip shows the deprecation without the description. **Fix:** merge into one block.
- **[low][regression]** StatusPill wrap breaks Badge's icon sizing — `packages/ui/src/status-pill.tsx:22` — Badge sizes direct `svg` children (`badge.tsx:6`, `[&>svg]:size-3`) and spaces them with `gap-1`. An icon passed as a StatusPill child is now inside the span and loses both. No caller in the repo does this. **Fix:** wrap only string and number children.
- **[low][translate]** SocialLink blocks translation of a human label — `packages/ui/src/social-link.tsx:55`, `:60` — `text` is the `label` prop when given (`:37`), for example "Blog". **Fix:** `translate={label ? undefined : 'no'}`.
- **[low][translate]** DESIGN.md overstates — `packages/ui/DESIGN.md:84` — it says copied values and addresses carry `translate="no"`. They do not; they are `<input>` values, which translators leave alone. **Fix:** reword, or add the attribute to `CopyField` and `EvmAddressInput`.
- **[low][rtl]** The guard has gaps and one inexact exemption — `packages/ui/test/guards.test.ts:263`, `:275` — the pattern misses `left-full`, `right-px`, `float-left`, `origin-left` and `-translate-x-*` (none in `src` today). `world-map.tsx` is exempt as a whole file, but four of its physical classes are UI chrome, not the map (`world-map.tsx:607`, `:622`, `:634`, `:658`). The `dialog.tsx` exemption is honest: only the two Drawer side lines (`:30`, `:32`) are physical. **Fix:** exempt by line pattern, convert the four world-map classes, extend the pattern.
- **[low][rtl]** No behaviour test for `isRtl` paths — scroll-row, data-table resize, calendars, kanban. I checked scroll-row and month-calendar in a browser; data-table resize and kanban were read only. **Fix:** one Playwright RTL spec next to `translate.spec.ts`.
- **[low][rtl]** Submenu doc recommends a physical side — `packages/ui/src/menu.tsx:99` — `side="right"`, while the chevron now mirrors. **Fix:** `side="inline-end"`.
- **[low][rtl]** Code-like values have no `dir="ltr"` — `packages/ui/src/copy-field.tsx:29`, `evm-address-input.tsx:83`, `qr-code-dialog.tsx:166` — URLs and addresses with leading or trailing punctuation reorder in RTL (the docs import line shows it: the quote moves to the front). **Fix:** `dir="ltr"` with `text-end` on these values.
- **[low][rtl]** `LabelsProvider` remounts its subtree when `dir` goes from unset to set — `packages/ui/src/labels.tsx:279`. **Fix:** always render `DirectionProvider` (`direction={dir ?? 'ltr'}` or the inherited value).
- **[low][callback]** Dead override in InlineEdit — `packages/ui/src/inline-edit.tsx:141` — `inputProps` now carries `onValueChange`, which `Input` supports, so the extra `onChange` calls `setDraft` a second time. `packages/ui/docs/inline-edit.md:14` says "spread them on your editor", which works for library controls but not for a native `<textarea>`. **Fix:** delete line 141 and name the library controls in the doc.
- **[low][labels]** Docs tables still present the flat props as the API — for example `packages/ui/docs/inline-edit.md:15` lists `editLabel`, `saveLabel`, ... with no marker, and `labels` appears only in a paragraph at the end (`:22`). **Fix:** move `labels` into the table and mark the flat rows deprecated.

Checked and found correct:

- **Callback naming.** `grep` over `src`, `docs/*.md`, `apps/docs/src`, tests and e2e finds no old name. The guard regex flags all six files at `HEAD` (run against `git show HEAD:...`).
- **Label precedence.** `useLabels` applies `overrides` then `legacy` and skips `undefined`, so an unset flat prop cannot erase a `labels` value. All 31 three-argument call sites pass the flat props as the third argument. The content props (`confirmLabel` on ModalFooter, `label` on Spinner, `placeholder`, `emptyText`) were correctly left alone.
- **RTL classics.** No `start-1/2` with `-translate-x-1/2` (Dialog keeps `left-1/2`). Only directional icons are mirrored (breadcrumb, pagination, scroll-row, calendar and submenu chevrons, link arrows); trend arrows and expand chevrons are not. The `rtl:` translate variants come later in the built CSS than their base rule, so they win. `space-x` is logical in Tailwind 4. `DirectionProvider` takes `direction` in Base UI 1.9.0.
- **Tests.** `buttons-display` and `markdown-field` assertions were adapted, not weakened. `translate.test.tsx` and `translate.spec.ts` are real.

### Translation numbers

Source: the JSON written by `translate-sweep.mjs`. Round 1 is `.local/review/translate-results.json`, round 2 is `.local/review/round2/translate-results.json`.

| | Round 1 | Round 2 |
| --- | --- | --- |
| Pages | 117 | 117 |
| Clicks | 407 | 413 |
| Pages with a crash | 4 | 0 |
| Crash events | 5 | 0 |
| Pages with stale text | 10 | 8 |
| Stale texts | 22 | 18 |

- Round 1 crashes were `copy-button` (2), `social-handle-input`, `modal-footer` and `data-table`. All gone.
- Stale text gone: `collapse-toggle` ("Show 4 more") and `hooks` ("Copy email"), both through the Button change, and two of five on `data-table`.
- Of the 18 that remain, 17 are in hand-written example code (`<p>Value: {value}</p>` on `checkbox-list`, `combobox`, `country-select`, `search-input`, `segmented-control`, `tile-group`, `toggle-chip-group`, `data-table`). One is Base UI's combobox status line, where only an invisible word-joiner character differs.
- "Copy for AI" in the docs shell is outside the sweep's selector. I clicked it under simulated translation on `#/button`, `#/copy-button` and `#/data-table`: no error, page intact.

### RTL screenshots

All in `/home/armin/git/team1/ui/.local/review/round2/`, taken with `document.documentElement.dir = 'rtl'` at 1280x900 unless noted.

| File | What it shows |
| --- | --- |
| `rtl-button.png` | Variants and sizes flow from the right. Correct. The docs import line shows the quote moved to the front (bidi, docs shell). |
| `rtl-input.png` | Labels, placeholders and descriptions start at the right. Correct. |
| `rtl-pagination.png` | Previous is rightmost and points right, next is leftmost and points left, page 1 on the right. Correct. |
| `rtl-breadcrumbs.png` | Home on the right, chevrons point left. Correct. |
| `rtl-scroll-row.png` | First card on the right, buttons on the left, "previous" disabled at the start. Clicking next moved `scrollLeft` from 0 to -816 and enabled previous; previous returned to 0. Correct. |
| `rtl-switch.png` | Unchecked thumb on the right, checked thumb on the left. Correct. |
| `rtl-data-table.png` | Columns mirrored, search on the right, column menu on the left. Correct. |
| `rtl-stat-card.png` | Icon on the right, link arrow mirrored on the left, trend arrows not mirrored. Correct. |
| `rtl-app-shell.png` | Sidebar on the right, border on its left, active marker on the right. Correct. |
| `rtl-app-shell-mobile-drawer.png` | 600px wide. Menu button on the right, drawer opens from the **left**. Wrong (finding above). |
| `rtl-dialog-open.png` | Title on the right, close button on the left. Correct. |
| `rtl-copy-field.png` | Values right-aligned, copy button on the left. Correct for these values. |
| `rtl-combobox.png` | Chips from the right, clear and chevron on the left. Correct. |
| `rtl-labels.png` | The new RTL example with `LabelsProvider dir="rtl"`: Arabic label, "(optional)" on its left, pagination mirrored. Correct. |
| `ltr-segmented-control.png`, `ltr-share-dialog.png`, `ltr-drawer-buttons.png` | Left-to-right evidence for the spacing regressions. |

Also taken, not inspected: `rtl-dialog.png`, `rtl-menu.png`, `rtl-progress-bar.png`, `rtl-slider.png`, `rtl-social-links-input.png`, `rtl-stepper.png`.

### What was run and what was only read

Run:

- `pnpm --filter docs build`: pass.
- `pnpm -r test`: ui 67 files, 381 tests; docs 2 files, 6 tests; all pass.
- The translation sweep against the built site (numbers above).
- Playwright checks: RTL screenshots, scroll-row scrolling, month-calendar arrow keys (ArrowLeft goes to the next day), Slider under `<html dir="rtl">`, the AppShell mobile drawer, Button and SegmentedControl spacing, the TimezoneSelect `translate` scope, "Copy for AI" under translation.
- The three new guard patterns against the pre-change sources: all flag them.

Read only:

- Lint, typecheck and the full e2e suite (taken from the verifier's report).
- Data-table column resize and kanban arrow keys in RTL.
- Slider, Tabs and Menu with `LabelsProvider dir="rtl"`: the wiring is correct by the Base UI types, but no docs page mounts these under the provider.
- The 60-odd `docs/*.md` pages beyond the ones cited.
- The pre-change layout: I did not build `HEAD`, so "8px before" for the Button gaps is from CSS reasoning, and the after-values are measured.

The preview server I started on port 4319 is stopped. No source file was edited.

---

# Part 3. Components A to Z

One section per component, written by a Haiku reviewer before the follow-up pass. Each ends with a tally of its round 1 findings. Not verified beyond part 1.

## access-denied

Small, correct block with working `labels` wiring and no translate or RTL problems; remaining issues are docs precision and test coverage, verdict: ship after the docs fixes.

- **[medium][completeness]** Docs list the wrong `labels` keys — `packages/ui/docs/access-denied.md:19` — the paragraph names only `description` and `back`, but `title` is also a `labels` key (defaults in `packages/ui/src/labels.tsx:15`, used at `packages/ui/src/access-denied.tsx:45`). **Fix:** change the list to `title`, `description`, `back`.
- **[low][bug]** `backLabel` silently beats `labels.back` — `packages/ui/src/access-denied.tsx:44` — `useLabels` applies the legacy argument after the overrides (`packages/ui/src/labels.tsx:286`), so `backLabel="Home" labels={{ back: 'Return' }}` shows "Home", contrary to the documented precedence. **Fix:** document that `backLabel` wins, or pass it as overrides before `labels`.
- **[low][bug]** Falsy `description` values are dropped — `packages/ui/src/access-denied.tsx:57` — `{description && ...}` hides `description={0}`. **Fix:** use `description != null && description !== false && description !== ''` or `typeof description === 'number' || description` style check.

**Round 1 follow-up:** 0 of 4 earlier findings fully fixed (the test finding is partly addressed: `titleAs` is now tested at `packages/ui/test/buttons-display.test.tsx:37`). Still open: back-link precedence and `backRender` rules undocumented; `className` and `div` props missing from the docs table; demo uses `#/access-denied` and no-op `onBack`, with no `titleAs` example; no tests for default title, `backHref` link, `onBack` click, `backRender` or icon.

## accordion

Thin Base UI wrapper with theme styling, a heading-level prop and a translation-safe title span; no new defects found, verdict: usable, with the round 1 gaps (disabled look, docs props, tests, controlled demo) still open.

No issues found.

**Round 1 follow-up:** 2 of 7 earlier findings fixed (`text-left` changed to `text-start`; `title` wrapped in `<span>`). Still open: disabled items look clickable (`packages/ui/src/accordion.tsx:31`); docs have no props table (`packages/ui/docs/accordion.md:5`); multiple, h3 default and controlled value untested (`packages/ui/test/new-display-nav.test.tsx:21`); conflicting `focus-visible:outline-offset-2` and `-outline-offset-2` on the trigger (`packages/ui/src/accordion.tsx:31`); demo shows only uncontrolled use (`apps/docs/src/examples/accordion.tsx:5`).

## app-shell

Layout and active-state handling work, and the RTL fixes from round 1 landed, but the `main` nav label is still hard-coded and the collapse toggle has contradictory ARIA; verdict: usable, with a few open gaps.

- **[medium][regression]** `SidebarNav` default label bypasses labels, and the `mainNav` key is dead — `packages/ui/src/app-shell.tsx:38` — `'aria-label': label = 'Main'` hard-codes the string, while `src/labels.tsx:17` defines `appShell.mainNav` that nothing reads, and `AppShellLabels` (line 73) has no such key, so `LabelsProvider` cannot translate the nav landmark name. **Fix:** read `useLabels('appShell', ...)` in `SidebarNav`, use `l.mainNav` as the default, and add `mainNav` to `AppShellLabels` and `docs/app-shell.md`.
- **[medium][a11y]** Collapse toggle exposes contradictory state — `packages/ui/src/app-shell.tsx:119` — `aria-expanded={!collapsed}` is set on a button whose label already flips between "Collapse sidebar" and "Expand sidebar", and it is not tied to the `<aside>` with `aria-controls`, so a screen reader reads "Collapse sidebar, expanded". **Fix:** remove `aria-expanded` and keep the flipping label (the test at `test/app-shell.test.tsx:17` must be updated to match).
- **[low][completeness]** Badges disappear in the collapsed rail with no indication — `packages/ui/src/app-shell.tsx:61` — `item.badge` is hidden whenever `collapsed`, so unread counts or alerts are lost and the rail gives no sign that a count exists. **Fix:** show a dot or a count on the icon when `badge` is set, or document that badges are hidden in the rail.
- **[low][translate]** Long translated labels are truncated with no full text on hover — `packages/ui/src/app-shell.tsx:60` — the label span uses `truncate` and `title` is only set in the collapsed rail (line 51), so expanded truncated labels cannot be read. **Fix:** set `title={item.label}` on the label span when it is truncated, or let it wrap.
- **[low][bug]** Drawer copy duplicates `sidebar` and `footer` — `packages/ui/src/app-shell.tsx:138` — the same ReactNodes render in the aside and in the drawer, so ids and stateful children appear twice in the DOM. **Fix:** document that `sidebar`/`footer` must not contain ids, or accept a render function so each copy is independent.
- **[low][bug]** Drawer closes only for anchor clicks — `packages/ui/src/app-shell.tsx:137` — `closest('a')` misses a `renderLink` that renders a `<button>` or a non-anchor router element, so the drawer stays open after navigation. **Fix:** close on any click inside the wrapper whose target is a navigation element, or document that `renderLink` must render an `<a>`.
- **[low][completeness]** Tests do not cover `labels`, the footer, or custom `renderLink` — `packages/ui/test/app-shell.test.tsx:1` — only the collapse toggle and drawer-close paths are tested, so the labels wiring (and the `mainNav` gap above) would go unnoticed. **Fix:** add a case that passes `labels` and `aria-label` and asserts the rendered names.
- **[low][docs]** Docs omit `AppShellLabels` and the drawer duplication — `packages/ui/docs/app-shell.md:12` — the labels row lists the keys but not the exported type, and nothing says `sidebar`/`footer` also render in the mobile drawer. **Fix:** name `AppShellLabels` in the types line and add one sentence on the drawer duplication.

**Round 1 follow-up:** 1 of 7 earlier findings fixed. Still open: aria-expanded on the collapse toggle; hard-coded "Main" nav label (no `mainNav` wiring); truncated labels with no tooltip; drawer duplicating sidebar and footer; drawer closing only for anchor clicks; docs omit `AppShellLabels` and the drawer behaviour. (The physical `border-r` and `before:left-0` were fixed to `border-e` and `before:start-0`.)

## avatar-group

Overlapping avatar row with a "+N" bubble and one group name; the `labels` prop is wired and the translation fix works, but the docs describe the wrong `labels` key and the edge-case, empty-list and test gaps from round 1 remain. Verdict: usable for normal lists, not yet robust.

- **[medium][docs]** `labels` documented under the wrong key — `packages/ui/docs/avatar-group.md:9` — the new paragraph says the override keys are `more`, but the only key in `avatarGroup` is `label` (`packages/ui/src/labels.tsx:18`); a consumer following the docs passes `labels={{ more: ... }}` and it is silently ignored. **Fix:** change the sentence to say the key is `label` (a function `(names, more) => string`).
- **[medium][bug]** Edge `max` values produce a wrong collapse — `packages/ui/src/avatar-group.tsx:22` — `people.slice(0, max)` with `max=-1` shows all but the last person, `max=0` or `NaN` shows nobody and the name becomes " and N more". **Fix:** `const limit = Math.max(0, Math.floor(max) || 0)` and `people.slice(0, limit)`.
- **[medium][a11y]** Empty list renders a nameless group — `packages/ui/src/avatar-group.tsx:26` — with `people=[]` the default label is `''` (`labels.tsx:18`, `ListFormat.format([])`), so an empty `role="group"` with no name is exposed. **Fix:** return `null` when `people.length === 0`.
- **[low][completeness]** Redundant `label` prop not deprecated — `packages/ui/src/avatar-group.tsx:16` — `label` duplicates `labels.label`, yet it is not marked `@deprecated` as the flat-prop convention requires, so there are two equal ways to set one string. **Fix:** add `/** @deprecated Use labels.label. */` to `label`.
- **[low][translate]** "+N" bubble lacks `translate="no"` — `packages/ui/src/avatar-group.tsx:39` — `<span key={more}>+{more}</span>` is now remounted on change (stale-node bug fixed), but the count is still exposed to browser translation as text. **Fix:** add `translate="no"` to the span and render it as one string: `{`+${more}`}`.
- **[low][a11y]** Group name exists only in `aria-label` — `packages/ui/src/avatar-group.tsx:26` — browser translation does not translate `aria-label`, so on a translated page the group name stays English unless the app sets `labels`/`LabelsProvider`. **Fix:** note this in `docs/avatar-group.md` and recommend `LabelsProvider` for localisation.
- **[low][completeness]** Avatars keyed by array index — `packages/ui/src/avatar-group.tsx:28` — `key={i}` reuses image state across reorders while images load. **Fix:** key by `p.src ?? p.name`, deduplicating if names repeat.
- **[low][test-coverage]** No tests for empty list, edge `max`, count update or the `labels` override — `packages/ui/test/new-display-nav.test.tsx:57` — the only test covers the default name and `+3` at `max={2}`. **Fix:** add cases for `people={[]}`, `max={0}`, a rerender that changes the overflow count, and `labels={{ label: ... }}`.
- **[low][docs]** No props table and the demo omits main options — `packages/ui/docs/avatar-group.md:5`, `apps/docs/src/examples/avatar-group.tsx:8` — `size`, `label`, `labels`, `className` and `max` are not listed or shown. **Fix:** add a props table and a second demo with `max`, `size="sm"` and a custom `label`.

**Round 1 follow-up:** 1 of 7 earlier findings fixed (the "+N" stale-node bug, now handled by the keyed span; `translate="no"` is still missing and is carried above). Still open: edge `max` values; empty list nameless group; group name only in aria-label; test coverage for edge cases; docs props table and demo; index keys.

## avatar

Small, sound component: image with initials fallback, `translate="no"` on the initials, and a correct size map (20/32/40/56/80 px). No high or medium problems; the findings are prop-merge edge cases and doc/test gaps, all carried over from round 1.

- **[low][bug]** Consumer `aria-label` silently dropped — `packages/ui/src/avatar.tsx:45` — `{...props}` is spread first, then `role="img"` and `aria-label={alt ?? name}` are hard-set, so an `aria-label` passed through `AvatarProps` (which extends `BaseAvatar.Root.Props`) is ignored with no warning. **Fix:** destructure `'aria-label': ariaLabel` and use `aria-label={ariaLabel ?? alt ?? name}`.
- **[low][bug]** `imageProps.className` and `style` overwritten — `packages/ui/src/avatar.tsx:52` — `{...imageProps}` comes before `className="size-full object-cover"`, and `imageProps` is typed `Omit<ComponentProps<'img'>, 'src' | 'alt'>`, which still allows `className`; a consumer's `className` is dropped silently. **Fix:** `className={cn('size-full object-cover', imageProps?.className)}` (or remove `className` from the type and document it).
- **[low][a11y]** Empty or whitespace-only `name` gives an unnamed `role="img"` — `packages/ui/src/avatar.tsx:16,45` — `initials('  ')` returns `''`, so the root has an empty accessible name. **Fix:** return `'?'` from `initials` when the result is empty and keep the name-derived label.
- **[low][docs]** Props table incomplete and `render` type vague — `packages/ui/docs/avatar.md:7` — the table omits `className` and the other root props forwarded by `...props`, and `render` is listed as `ReactElement` though the source types it `BaseAvatar.Image.Props['render']` (a render function or element). **Fix:** add `className` and "other `Avatar.Root` props" rows, and write the `render` type as in the source.
- **[low][completeness]** No direct test for `Avatar` — `packages/ui/src/avatar.tsx:40` — the component is only exercised indirectly through `AvatarUpload` (`packages/ui/test/avatar-upload.test.tsx:8`) and `AvatarGroup`; nothing asserts the image-to-initials switch or the `aria-label`. **Fix:** add one test rendering `<Avatar name="Ada Lovelace" src="/broken.png" />` and asserting the `AL` fallback and `aria-label="Ada Lovelace"`.

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: consumer `aria-label` dropped; `imageProps.className` overwritten; empty `name` gives unnamed img; docs props table incomplete; no direct Avatar test. (Round 1 line numbers were stale; the same defects are present in the current file at the lines above.)

## avatar-upload

Avatar with a Change button that picks, crops round and uploads an image; the core flow is sound, but crop errors ignore the `labels` prop and the main upload path has no test.

- **[medium][translate]** Crop read/process errors cannot be localised through `labels` — `packages/ui/src/avatar-upload.tsx:68` — `ImageCropDialog` reports its own `readError`/`processError` strings (`packages/ui/src/image-crop-dialog.tsx:158`, `:183`), and `AvatarUpload` passes no labels through, so a consumer's `labels` override never reaches them; processing failures also show raw `err.message` instead of `labels.error`. **Fix:** map both crop failures to `labels.error` in `onError` (`setFailed(labels.error)`) or forward a labels subset to `ImageCropDialog`.
- **[medium][completeness]** Upload success and rejection are untested — `packages/ui/test/avatar-upload.test.tsx:6` — the only tests cover Remove failure and decode failure; nothing asserts that `onUpload` receives the cropped blob, that the dialog closes on success, or that a rejected upload shows `labels.error`. **Fix:** add one test per path, using a stubbed `Image` plus a mocked `onUpload`.
- **[low][completeness]** No `disabled`, `className` or `name` pass-through — `packages/ui/src/avatar-upload.tsx:18` — consumers cannot disable the control or style it from outside. **Fix:** add `disabled` (feed into both buttons' `disabled`) and `className` via `cn()`, or skip until a consumer asks.
- **[low][docs]** Props table omits the crop-failure path — `packages/ui/docs/avatar-upload.md:10` — it says "Reject to show the error" but not that a rejected `onUpload` shows `labels.error` and a decode failure shows the read error. **Fix:** state both outcomes in the table notes.
- **[low][docs]** Demo leaks an object URL on every upload — `apps/docs/src/examples/avatar-upload.tsx:12` — `URL.createObjectURL(blob)` is never revoked, so each save keeps the previous blob alive. **Fix:** revoke the previous `src` in a `useEffect` cleanup, or use the server URL returned by `onUpload`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: no disabled/className pass-through; docs omit the crop-failure path; demo leaks object URL. (Fixed: Change label translation, now safe because `Button` wraps string children in a keyed span at `packages/ui/src/button.tsx:83`.)

## back-link

Small `<a>`/`<button>` wrapper with a back arrow; the `labels` prop is wired and the text is now in its own span, but the arrow still does not mirror in RTL and the docs and demo are still thin. Verdict: usable, with a few open polish items.

- **[medium][rtl]** Back arrow does not mirror in RTL — `packages/ui/src/back-link.tsx:25` — `&larr;` is a fixed glyph, so on `dir="rtl"` the arrow points away from the start of the page. **Fix:** add `rtl:scale-x-[-1]` to the arrow span (`<span aria-hidden="true" className="rtl:scale-x-[-1]">`).
- **[medium][completeness]** The `labels` override has no test — `packages/ui/test/round2-buttons.test.tsx:16` — the only back-link test covers button vs. link. Nothing checks that `labels={{ back: '...' }}` changes the default text or that it beats `LabelsProvider`. **Fix:** add a render test with `labels` and one with `LabelsProvider`.
- **[low][a11y]** Touch target is only the text line height — `packages/ui/src/back-link.tsx:20` — the base classes have no padding or `min-h`, so the hit area on touch is well under 24px. **Fix:** add `min-h-6` (or `py-1`) to the class list.
- **[low][docs]** Props still undocumented — `packages/ui/docs/back-link.md:8` — the new `labels` line is there, but `className`, `ref`, `href`, and `onClick` are not described, and the snippet uses `<Link>` without importing it. **Fix:** add a short props list and an import line for `Link`.
- **[low][docs]** Demo never shows the `render` or `onClick` usage — `apps/docs/src/examples/back-link.tsx:6` — both examples use `href="#/back-link"`, so the button form and the router-link form the page describes are not demonstrated. **Fix:** add a `BackLink` with `onClick` and one with `render={<a href="#/members" />}`.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: arrow not mirrored in RTL; touch target too small; props not documented (only the `labels` line was added); demo does not show `render` or `onClick`.

## badge

Small tone/variant `<span>` label that is correct for static text, but it passes string children through unwrapped, has no tests, and still carries the round 1 nowrap and icon gaps.

- **[medium][translate]** String children not wrapped — `packages/ui/src/badge.tsx:31` — `Badge` spreads `children` straight into the span, unlike `Button` which wraps string children in a keyed span. A consumer who renders `<Badge><Repeat /> {label}</Badge>` and swaps `label` during browser translation hits the sibling-text DOM mismatch the translate rule guards against. **Fix:** when `typeof children === 'string'`, wrap it in `<span key={children}>` as Button does.
- **[medium][regression]** Nowrap label with no max width — `packages/ui/src/badge.tsx:6` — `whitespace-nowrap` with no `max-w-full` means a translated label 30-40% longer overflows its flex or grid parent rather than wrapping. **Fix:** remove `whitespace-nowrap`, or keep it and add `max-w-full truncate` plus a `title` fallback.
- **[medium][completeness]** No tests for Badge — `packages/ui/test` (grep for "badge" returns no hits) — tone and variant class mapping, the `variant="outline"` override, and `className` winning over the tone are untested; docs-props.test.ts only checks docs. **Fix:** add one render test asserting default `neutral`/`soft` classes, an outline case, and a `className` tone override.
- **[low][a11y]** Leading icon not hidden by the component — `packages/ui/src/badge.tsx:6` — `[&>svg]:size-3` sizes a leading icon but does not hide it; the docs example adds `aria-hidden="true"` by hand (`apps/docs/src/examples/badge.tsx:27`) and docs/badge.md does not state the requirement. **Fix:** add `[&>svg]:aria-hidden` to the base class, or document that icons must carry `aria-hidden="true"`.
- **[low][completeness]** No `render` prop — `packages/ui/src/badge.tsx:31` — the element is hard-wired to `<span>`, so a badge that must be a link or another element cannot be built without losing the wrapper. **Fix:** accept `render` through Base UI `useRender`, or document `badgeVariants` as the escape hatch in docs/badge.md.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: nowrap with no max width; no tests for Badge; icon not hidden by the component; no `render` prop.

## banner

Inline message strip with five tones, correct role per tone and a dismiss button; the code is sound and the `labels` wiring is correct, but the round 1 focus, live-region, and docs gaps are still open.

- **[low][docs]** Docs call `dismissLabel` the current way to rename the button — `packages/ui/docs/banner.md:5` — the prose still says "`dismissLabel` renames it" while line 9 and `packages/ui/src/banner.tsx:29-31` mark it `@deprecated`, so the page contradicts itself. **Fix:** change line 5 to point to `labels.dismiss` and drop `dismissLabel` from the prop list.
- **[low][test]** No test covers the `labels` override — `packages/ui/test/new-display-nav.test.tsx:38` — the only Banner test checks role and dismiss, so a regression in `labels.dismiss` precedence (defaults, provider, `labels`) would not be caught. **Fix:** render `<Banner labels={{ dismiss: 'Close' }} onDismiss={fn}>` and assert the button's accessible name is "Close".

**Round 1 follow-up:** 1 of 7 earlier findings fixed (the physical `-mr-2` is now `-me-2`, `banner.tsx:55`). Still open: focus lost on dismiss (`banner.tsx:55`); `role="status"` live-region announcement for info/success banners that mount with content; falsy `0` leaking from `{title && ...}` and `{children && ...}` (`banner.tsx:50-51`); no props table in docs/banner.md; demo never shows `icon`, `icon={false}` or `action`, and its `onDismiss` is a no-op (`apps/docs/src/examples/banner.tsx:12`); docs give no focus guidance after dismiss.

## breadcrumbs

Small, sound `<nav>`/`<ol>` trail: `aria-current="page"` on the last item, separators hidden from assistive tech, and the round 1 RTL chevron fix is in place. Verdict: ready; only a test gap and one docs inaccuracy remain.

- **[low][completeness]** `labels` prop has no test — `packages/ui/test/new-display-nav.test.tsx:30` — the only Breadcrumbs test checks the default landmark name, so a regression that drops the `labels` wiring at `packages/ui/src/breadcrumbs.tsx:23-24` would pass. **Fix:** render `<Breadcrumbs labels={{ label: 'Trail' }} items={...} />` and assert `getByRole('navigation', { name: 'Trail' })`.
- **[low][docs]** Label precedence is misstated — `packages/ui/docs/breadcrumbs.md:14` — the doc says precedence is defaults, `LabelsProvider`, `labels`, but `aria-label` is passed as the legacy argument to `useLabels` (`packages/ui/src/breadcrumbs.tsx:24`), and `useLabels` applies legacy last (`packages/ui/src/labels.tsx:286`), so `aria-label` beats `labels.label`. **Fix:** add "`aria-label` (deprecated alias) still wins over `labels.label`" to line 14, or mark `aria-label` as deprecated in the prop docs.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: `renderLink` path untested; no props table (`className`, `aria-label` undocumented); demo omits `renderLink`. Fixed: RTL chevron now `rtl:-scale-x-100` (`packages/ui/src/breadcrumbs.tsx:40`).

## bulk-action-modal

Small Dialog wrapper (count summary, children field, Cancel/Apply footer, async apply with error state); the logic is sound, the gaps are in labels wiring, test coverage and docs.

- **[medium][completeness]** Close-button label cannot be localised through `labels` — `packages/ui/src/bulk-action-modal.tsx:41` — `closeLabel` is a flat prop with no `@deprecated` marker, and `BulkActionModalLabels` (lines 9-16) has no `close` key, so the Dialog's close label has no `labels` route. **Fix:** add `close` to `BulkActionModalLabels`, pass it as `labels={{ close: labels.close }}` to `Dialog` (line 97), and mark `closeLabel` `@deprecated Use labels.close.`
- **[medium][completeness]** Key behaviour still untested — `packages/ui/test/bulk-action-modal.test.tsx:6` — `onError` is now covered (line 33), but nothing covers: `loading` blocking dismissal (`bulk-action-modal.tsx:76-78`), controlled `open` with `onOpenChange`, `tone="danger"`, or `labels` overrides (`:65`). **Fix:** one short case per behaviour.
- **[low][bug]** Labels type-checking disabled — `packages/ui/src/bulk-action-modal.tsx:65` — `labelOverrides as never` silences the type check, so a typo'd key or a wrong `summary` signature compiles silently. **Fix:** remove the cast and type the overrides against `useLabels`'s `LabelsOf<'bulkActionModal'>`, or narrow the cast to the named type.
- **[low][docs]** `noun` default is a label the types and docs omit — `packages/ui/src/bulk-action-modal.tsx:9-16` and `:98` — `labels.noun` is read at line 98 but is not in `BulkActionModalLabels`, and `packages/ui/docs/bulk-action-modal.md:19` lists only `summary`, `apply`, `cancel`, `error`. **Fix:** add `noun` to the interface and the docs `labels` row, or document that `noun` is localised via `LabelsProvider` `bulkActionModal.noun`.
- **[low][translate]** Default plural is English-only — `packages/ui/src/labels.tsx:27` — `selected ${noun}${count === 1 ? '' : 's'}.` assumes an English plural suffix; other locales need a different form. The docs say nothing about it. **Fix:** note in `docs/bulk-action-modal.md` that the default summary is English-only and that `labels.summary` should be overridden for other languages.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: test coverage (onError is now tested, the rest is not); `labels as never` cast at `bulk-action-modal.tsx:65`; `noun` label missing from docs. The translate finding is fixed: the dynamic count and noun now sit in their own `<span>`s in `labels.tsx:26-27`, and only the static `{' '}` remains a bare text node.

## button

Shared action button on Base UI `useRender` with cva variants; the round 1 translate crash is fixed, but the loading focus loss, the new-tab cue and the props table are still open. Verdict: sound for translated pages now, fix the focus issue before relying on `loading` in forms.

- **[medium][a11y]** Loading drops keyboard focus — `packages/ui/src/button.tsx:71` — `disabled` is set while `loading`, so a keyboard user who presses Enter to save loses focus to `body`, and `aria-busy` alone is not announced. **Fix:** for `loading`, use `aria-disabled` (keep focusable, `onClick` already guards) and add a polite status text such as "Saving" for screen readers.
- **[low][test-coverage]** Loading test locks in focus loss — `packages/ui/test/button.test.tsx:23` — `expect(button).toBeDisabled()` asserts the behaviour the a11y finding above wants changed, so the fix must update this assertion too. **Fix:** assert `aria-disabled="true"` and that the button still has focus after a click, and add a test that a label survives the loading toggle (string children are wrapped in keyed spans at `button.tsx:90`).

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: loading drops keyboard focus (`button.tsx:71`); new-tab link has no cue (`apps/docs/src/examples/button.tsx:60`); props table incomplete (`packages/ui/docs/button.md:5`). Fixed: translate crash on spinner toggle (children now in keyed span, `button.tsx:89-90`).

## card-footer-link

A small "See all" link row for Cards; the markup and RTL handling are now correct, but the default label still bypasses `useLabels` and the docs page still lacks a props table, so it needs minor fixes before it is done.

- **[medium][completeness]** Default label is hard-coded English — `packages/ui/src/card-footer-link.tsx:8` — `children = 'See all'` is a user-visible default that does not go through `useLabels`, and `src/labels.tsx` has no footer namespace, so `LabelsProvider` cannot localise it and there is no `labels` prop. **Fix:** add a `cardFooterLink` namespace in `src/labels.tsx` with `seeAll: 'See all'`, read it with `useLabels('cardFooterLink')`, and default `children` to `labels.seeAll`.
- **[low][docs]** Reference page omits the props it supports — `packages/ui/docs/card-footer-link.md:5` — it says "Accepts all `<a>` attributes" but has no props table, and the `render` routing example is only in prose, not in the code block. **Fix:** add a props table (`render`, `children` default `See all`, `className`, `ref`) and a `render={<RouterLink to="/invoices" />}` example.
- **[low][test-coverage]** No test for the default label, the wrapped text span, or the RTL arrow — `packages/ui/test/card-footer-link.test.tsx:6` — the only test checks the link name and the `render` button; nothing guards the `<span>` wrapper or the `rtl:-scale-x-100` class that the round-1 fixes added. **Fix:** assert `getByRole('link')` contains a `span` with the children text and that the svg has the `rtl:-scale-x-100` class.

**Round 1 follow-up:** 2 of 4 earlier findings fixed. Still open: hard-coded "See all" default label (no `labels` prop); reference page missing props table and router example.

## card

Surface containers (`Card`, `GlassCard`) and a `CardHeader` row: small, RTL-safe (logical classes only, no default strings to label), motion-safe. No new defects found in round 2; the open gaps are the same as round 1. Verdict: solid, with the same small gaps.

- **[medium][completeness]** Linked cards need a wrapper `<a>` — `packages/ui/src/card.tsx:16` — `Card` and `GlassCard` render only a `div`, and `interactive` is a hover class. The docs and demo wrap the card in an `<a>`, so the link's accessible name is the whole card body and the lift and the focus ring sit on different elements. **Fix:** accept a `render` prop so `<Card render={<a href=... />} interactive>` produces one focusable element.
- **[medium][completeness]** No direct tests for the card exports — `packages/ui/test/` — only `card-footer-link.test.tsx` exists and it covers a different component; nothing imports `Card`, `GlassCard` or `CardHeader`. The `interactive` classes, the `variant` classes and the `icon`/`action` layout are untested. **Fix:** add one test file that renders each variant, asserts `interactive` adds the hover classes, and checks `CardHeader` renders the title at the `as` level with the icon marked `aria-hidden`.
- **[low][translate]** Title and description are bare text children — `packages/ui/src/card.tsx:68` and `packages/ui/src/card.tsx:69` — the text sits directly in the heading and `<p>`, so a translator-wrapped title that later changes can be reset by React. **Fix:** wrap `{title}` and `{description}` in their own `<span>`.
- **[low][docs]** Demo links to a placeholder — `apps/docs/src/examples/card.tsx:51` — `InteractiveExample` uses `href="#/card"` and shows the wrapping-`<a>` pattern that the first finding argues against. **Fix:** switch the example to the `render` prop once it exists, or describe the focus behaviour of the wrapper in `docs/card.md`.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: no `render` prop for linked cards; no card tests; title and description not isolated in spans; demo uses placeholder link.

## chart-card

A thin `Card` wrapper with a title, description and actions above a chart body. Verdict: small and correct, with one a11y gap (the title heading level cannot be changed) and thin docs and test coverage.

- **[medium][a11y]** Heading level is hard-coded to h3 — `packages/ui/src/chart-card.tsx:16` — `CardHeader` accepts `as?: 'h2' | 'h3' | 'h4'` (`packages/ui/src/card.tsx:52`), but `ChartCard` always passes `as="h3"` and `ChartCardProps` offers no way to override it. On a page whose section headings are h2, the card title skips a level. **Fix:** add `as?: 'h2' | 'h3' | 'h4'` to `ChartCardProps`, destructure it with default `'h3'`, and pass it to `CardHeader`. Add a row for it to the props table in `packages/ui/docs/chart-card.md`.
- **[low][docs]** Props table omits the fixed heading level — `packages/ui/docs/chart-card.md:7` — the table lists only title, description and actions. It does not say the title is always an h3, nor that all other props (including `className`, merged via `cn`) pass through to `Card`. **Fix:** state the fixed heading level and the Card pass-through in the intro line, or add the `as` row once the medium finding is fixed.
- **[low][completeness]** The `actions` slot has no test — `packages/ui/test/chart.test.tsx:26` — the only ChartCard test covers title, description and chart rendering. Actions placement and the no-description case are unverified. **Fix:** add one assertion that an `actions` node renders inside the card header.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: heading level hard-coded to h3 (now still at `packages/ui/src/chart-card.tsx:16`); props table incomplete (`packages/ui/docs/chart-card.md:7`); no test for the `actions` slot (`packages/ui/test/chart.test.tsx:26`).

## chart

Responsive recharts LineChart/BarChart with theme colours and a screen-reader data table; the core is sound, but none of the nine round 1 findings were addressed (chart.tsx is unchanged since round 1), so the component still has no legend, shows "NaN" for missing values and ignores reduced motion.

- **[medium][a11y]** No legend for multi-series charts — `packages/ui/src/chart.tsx:122` — series are told apart only by colour, and the tooltip that names them is hover-only. **Fix:** render a recharts `<Legend />` with text labels in both chart bodies.
- **[medium][bug]** Missing values render as "NaN" — `packages/ui/src/chart.tsx:78` — `Number(row[s.key])` is `NaN` for an absent or `null` value and is passed straight to `formatValue`, so the table shows `NaN$`. **Fix:** map non-finite values to `null`, show an em dash in the table, and skip the formatter.
- **[medium][a11y]** X column header shows the raw data key — `packages/ui/src/chart.tsx:65` — `{xKey}` (e.g. `month`, `ts_ms`) is announced as the column name and cannot be localised. **Fix:** add an optional `xLabel` prop (default `xKey`) and render it here.
- **[low][a11y]** Animations ignore reduced motion — `packages/ui/src/chart.tsx:123` — `Area`, `Line` and `Bar` keep recharts' default entry animation with no `prefers-reduced-motion` check. **Fix:** pass `isAnimationActive` from a media-query hook that is read in an effect, not during render.
- **[low][bug]** Gradient ids built from raw series keys — `packages/ui/src/chart.tsx:114` — `` `${id}${s.key}` `` is used in `url(#…)`, so a key with spaces or other special characters breaks the fill reference. **Fix:** use the index or `s.key.replace(/[^\w-]/g, '_')`.
- **[low][completeness]** No empty state — `packages/ui/src/chart.tsx:56` — with `data={[]}` the frame is a blank box and the sr-only table has headers only. **Fix:** when `data.length === 0`, render a message from `useLabels('chart')` in place of the chart.
- **[low][docs]** Reference page is incomplete — `packages/ui/docs/chart.md:1` — the title says only LineChart, `className` is not documented, there is no note that `xKey` becomes the table header, and `ChartCard` (used by the test) is not mentioned. **Fix:** retitle to Charts, add the missing rows and a BarChart example.
- **[low][completeness]** Test coverage is only the happy path — `packages/ui/test/chart.test.tsx:23` — the single test checks labels and one cell; gradient, stacked, `formatX`, custom tones and missing values are untested. **Fix:** add one assertion each, starting with a null value rendering as an em dash.

**Round 1 follow-up:** 0 of 9 earlier findings fixed. Still open: no legend; missing values render as NaN; x header shows raw key; no empty state; no reduced-motion handling; gradient ids unsanitised; docs incomplete; demo has no gap or empty case; test covers only the happy path.

## checkbox-list

A labelled checkbox group with search, count line and error; the new `labels` override is wired correctly, but empty-state handling, announcements, the example and the docs table still carry the round 1 gaps.

- **[medium][completeness]** Empty state only renders when searchable — `packages/ui/src/checkbox-list.tsx:105` — `{searchable && visible.length === 0 && ...}` means `options={[]}` with the default `searchable: 'auto'` renders an empty group with no text. **Fix:** drop the `searchable &&` guard so `emptyNode` shows whenever `visible.length === 0`.
- **[medium][a11y]** Filter no-match text is not announced — `packages/ui/src/checkbox-list.tsx:105` — the no-match paragraph appears silently while typing; the only live region (line 125) reports the selection count, not matches. **Fix:** give the empty paragraph `role="status"`, or announce the match count when `query` changes.
- **[medium][docs]** Stale duplicate `searchable` row — `packages/ui/docs/checkbox-list.md:16` — a second `searchable (old)` row with type `boolean` and no default contradicts line 15. **Fix:** delete line 16.
- **[medium][translate]** Dynamic selection text shares a `<p>` with literal text — `apps/docs/src/examples/checkbox-list.tsx:17` — `Selected: {value.join(', ') || 'none'}` puts a static text node beside a changing one, so after browser translation the next update can detach and stop. **Fix:** wrap the dynamic part in `<span key={value.join()} translate="no">`, or render the whole line as one string.
- **[low][bug]** Duplicate option values give duplicate React keys — `packages/ui/src/checkbox-list.tsx:107` — `key={option.value}` with repeated values triggers the duplicate-key warning and can drop or reorder rows when the filter changes. **Fix:** document that values must be unique, or key by `${index}:${option.value}` for static lists.
- **[low][translate]** Count text is the bare child of the live region — `packages/ui/src/checkbox-list.tsx:126` — `{l.selected(current.length)}` is replaced on each change; a translated page can end up with untranslated English on the next update. **Fix:** wrap it in `<span key={current.length}>` inside the `aria-live` paragraph.
- **[low][completeness]** No `id` or `ref` on the component — `packages/ui/src/checkbox-list.tsx:19` — the props interface has `className` but no `id` or `ref`, so consumers cannot target the group outside a `Field` for linking or focus. **Fix:** accept `id`/`ref`, forward them to `CheckboxGroup`, and list them in `packages/ui/docs/checkbox-list.md`.
- **[low][docs]** Props table omits `labels` and marks the deprecated alias as current — `packages/ui/docs/checkbox-list.md:17` — `labels` is only described in prose below the table, and `searchPlaceholder` is listed without `@deprecated`. **Fix:** add a `labels` row, and change the `searchPlaceholder` note to "deprecated, use `labels.search`".

**Round 1 follow-up:** 0 of 8 earlier findings fixed. Still open: empty state not announced; example text translation (`checkbox-list.tsx` example line 17); no empty state when not searchable; stale duplicate `searchable` row; duplicate keys; count text not wrapped; no `id`/`ref`; error message not demonstrated in the example.

## checkbox

Base UI checkbox with an optional label row; the bare variant is fine, but the labelled variant still drops all Field context, and no round 1 finding has been fixed.

- **[high][bug]** Labelled checkbox ignores Field context (disabled, invalid, description, required) — `packages/ui/src/checkbox.tsx:22` — with `label` set the code spreads `ownProps` and discards `wired` from `useFieldGroupProps`, so `<Field disabled>`, `<Field invalid>`, the Field description and `required` never reach the control, while the docs say to put it in a `<Field>`. A `<Field disabled>` leaves a labelled checkbox toggleable and an invalid Field does not set `aria-invalid`. **Fix:** merge the Field-derived props in both branches, e.g. `const { disabled, ...props } = { ...wired, ...ownProps, name: ownProps.name ?? wired.name, disabled: disabledProp ?? wired.disabled, 'aria-labelledby': undefined }` (keep the Field's `aria-labelledby` out of the labelled branch only), and add a test with `<Field disabled>` around a labelled Checkbox.
- **[medium][bug]** Disabled state is dimmed twice, so the box is nearly invisible — `packages/ui/src/checkbox.tsx:45` — the wrapping `<label>` gets `opacity-50` and the box also gets `data-disabled:opacity-50` (line 29), so the box renders at about 25% opacity while the text is at 50%. **Fix:** drop `opacity-50` from the label branch and keep only `cursor-not-allowed`; let the box and text dim themselves.
- **[low][a11y]** Bare checkbox hit area is 20px, under the 24px target minimum — `packages/ui/src/checkbox.tsx:29` — `size-5` is the only hit area when no `label` is given (the labelled row is larger). **Fix:** use `size-6` for the bare variant, or add a 24px transparent hit area around the box.
- **[low][docs]** Docs omit the Field usage the component relies on and do not warn about the current gap — `packages/ui/docs/checkbox.md:9` — the table says "put it in a `<Field>` whose label then names it" but there is no Field example, and nothing says Field `disabled`/`invalid`/description are ignored when `label` is set. **Fix:** add a `<Field>` example to the doc (and to `apps/docs/src/examples/checkbox.tsx`) and note the behaviour until the high finding is fixed.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: labelled checkbox ignores Field context (checkbox.tsx:22); double-dimmed disabled state (checkbox.tsx:29, 45); 20px bare hit area (checkbox.tsx:29); docs omit Field usage (docs/checkbox.md). The checkbox diff since round 1 is empty.

## collapse-toggle

"Show N more / Show less" ghost button for `useCollapsedList`. The translation problem from round 1 is fixed, but the label and `aria-expanded` still conflict, so the verdict is needs-work.

- **[medium][a11y]** Label and `aria-expanded` both change — `packages/ui/src/collapse-toggle.tsx:25` — when expanded, the button is announced as "Show less, expanded", so the state is conveyed twice and the two cues contradict each other. **Fix:** keep one disclosure mechanism; either drop `aria-expanded` and rely on the label, or keep a fixed label and let `aria-expanded` carry the state. Document the chosen pattern.
- **[low][bug]** Expanded state survives the list shrinking — `packages/ui/src/collapse-toggle.tsx:38` — if `items.length` drops to `<= collapsedCount` while expanded, the toggle unmounts (`canToggle` is false) but `expanded` stays `true`, so when the list grows again it opens fully in the expanded state. **Fix:** reset `expanded` when `canToggle` turns false, or derive it as `expanded && canToggle`.
- **[low][completeness]** Direct render shows "Show 0 more" — `packages/ui/src/collapse-toggle.tsx:30` — the `canToggle` guard lives only in the caller, so `hiddenCount={0}` renders a useless button. **Fix:** return `null` when `hiddenCount <= 0 && !expanded`, or state the caller-side guard in the doc comment.
- **[low][completeness]** Hook has no test — `packages/ui/src/collapse-toggle.tsx:37` — `packages/ui/test/translate.test.tsx:53` covers the label swap, but nothing tests `useCollapsedList` (slice, `canToggle`, `hiddenCount` clamp, or the shrink case above). **Fix:** add a small test for the hook's `visible`, `canToggle` and `hiddenCount` for an empty array, a length equal to `collapsedCount`, and a longer list.
- **[low][docs]** Markdown snippet omits `aria-controls` — `packages/ui/docs/collapse-toggle.md:9` — the prose says to pass `aria-controls`, and the demo does, but the snippet does not, so copied code ships an unlinked toggle. **Fix:** add `aria-controls="chapters"` to the snippet and an `id="chapters"` on the list.

**Round 1 follow-up:** 2 of 6 earlier findings fixed. Fixed: dynamic label not translate-safe (the `Button` keyed span now wraps the string child at `packages/ui/src/button.tsx:90`); no test for the component (`packages/ui/test/translate.test.tsx:53`). Still open: label and `aria-expanded` double announce; shrink keeps `expanded` true; `hiddenCount` 0 direct render; markdown snippet missing `aria-controls` (the demo example is fixed, the docs snippet is not).

## color-picker

Swatch grid plus hex input and native colour input; the `labels` prop is wired correctly and no physical or hard-coded strings remain, but the docs are behind the code and round 1 is untouched.

- **[medium][completeness]** Docs omit the `hex` label key and the `labels` row — `packages/ui/docs/color-picker.md:7` — the props table has no `labels` row, and the note at line 21 lists only `pick` and `swatches` as keys although `colorPicker` also has `hex` (src/labels.tsx:36). **Fix:** add a `labels` row to the table, list `hex`, `pick`, `swatches` as keys, and mark the three flat props as deprecated in the table.
- **[low][bug]** Invalid swatch matches an invalid value — `packages/ui/src/color-picker.tsx:68` — when `value` is not valid hex, `current` is `null`, and a swatch that is also invalid (for example `"red"`) gives `normalizeHex(color) === null`, so `null === null` marks it `aria-pressed="true"`. Clicking it at line 77 also passes the raw string through `?? color`. **Fix:** write `selected = current !== null && current === normalizeHex(color)` and only emit normalised swatch values, filtering invalid ones out of `swatches`.
- **[low][completeness]** No test covers the `labels` prop or the blur reset — `packages/ui/test/color-picker.test.tsx:12` — the suite has two tests and neither passes `labels`, so the precedence (defaults, `LabelsProvider`, `labels`) and the deprecated aliases are unverified. **Fix:** add one test that renders with `labels={{ hex: 'Kleur' }}` and checks the accessible name, and one that checks a legacy `hexLabel` still works.
- **[medium][a11y]** `aria-label` overrides the Field label — `packages/ui/src/color-picker.tsx:90` — the hex input always sets `aria-label={l.hex}`, which takes precedence over a `<label for>` from a surrounding Field, so the docs claim (docs line 5, component line 29) is false. **Fix:** omit `aria-label` when a Field context is present, or wire `aria-labelledby` to the Field label id.

**Round 1 follow-up:** 0 of 10 earlier findings fixed. Still open: maxLength 7 truncates pasted hex with spaces (src/color-picker.tsx:93); aria-label overrides the Field label (:90); no name, disabled, readOnly or id props (:18-44); docs props table incomplete (docs/color-picker.md:7); invalid stored value leaks into the native picker fallback (:106); external value change hidden by stale draft (:60); invalid state has no linked message (:92); swatch buttons read raw hex with low-contrast checkmark (:73, :82); 32px swatch targets and no roving keyboard (:80); duplicate swatch values give duplicate React keys (:71).

## combobox

Searchable single and multi picker on Base UI Combobox; the round 1 RTL and labels work landed cleanly, but the shortlist label lookup, the demo translate-safety, the loading state and the docs props table are still open.

- **[medium][bug]** Shortlist items missing from `options` show their raw value — `packages/ui/src/combobox.tsx:219` — `ComboboxPopup` builds its label lookup only from `options`, so a `defaultOptions` entry that is not also in `options` falls back to `{ value, label: value }` and shows the code instead of its label. **Fix:** pass `defaultOptions` into `ComboboxPopup` and build the lookup from `[...options, ...(defaultOptions ?? [])]` in both `useComboboxItems` and `ComboboxPopup`.
- **[medium][bug]** Create row is offered while server results are still pending — `packages/ui/src/combobox.tsx:146` — with `filter={false}` the `canCreate` check only looks at the current `options`, which have not yet been replaced by the server response, so `Add “text”` appears for a value that the in-flight search may return. **Fix:** make `canCreate` false while `loading` is true, or only offer create after the server results have arrived.
- **[medium][completeness]** Server search and form submission still untested — `packages/ui/test/combobox.test.tsx:20` — the create row is now covered (`picker-extras.test.tsx:31`), but nothing asserts that `filter={false}` + `onSearchChange` fires after `searchDelay`, or that `name` submits through the hidden input. **Fix:** add two small tests next to the existing ones.
- **[medium][a11y]** Loading state is invisible when results already exist — `packages/ui/src/combobox.tsx:237` — `loadingText` renders only inside `BaseCombobox.Empty`, which shows only when there are no items. With `filter={false}`, stale results stay on screen with no pending indicator and nothing is announced. **Fix:** render a `role="status"` line above the list while `loading` is true, independent of the item count.
- **[medium][translate]** Demo value text updated next to static text — `apps/docs/src/examples/combobox.tsx:28` — `<p>Value: {city ?? 'none'}</p>` leaves a static text node and a changing text node as siblings, so page translation can break React's later updates. **Fix:** `<p>Value: <span translate="no">{city ?? 'none'}</span></p>`.
- **[low][translate]** User-typed text inside the create row is translated — `packages/ui/src/combobox.tsx:216` — `(createLabel ?? l.create)(query)` places the typed text inside the sentence with no `translate="no"`, so a typed name or code may be translated. **Fix:** wrap the query in `<span translate="no">` in the default create label, or render it as its own node.
- **[low][a11y]** Clear and open buttons are 32px — `packages/ui/src/combobox.tsx:327` — `size-8` is below the 44px touch target for mobile users. **Fix:** `size-11 sm:size-8`, or an enlarged hit area on `iconButtonClasses`.
- **[low][docs]** Props table is wrong and incomplete — `packages/ui/docs/combobox.md:10` — `multiple` is listed as `boolean` but the type is `multiple: true`; `className` (`combobox.tsx:48`) is missing; the Field auto-labelling from the source doc comment (`combobox.tsx:263`) is not mentioned. **Fix:** change the row to `true`, add a `className` row, and add a sentence on Field labelling.
- **[low][bug]** Remote-search demo has no race guard — `apps/docs/src/examples/combobox.tsx:134` — each `onSearchChange` starts an un-cancelled `setTimeout`, so a slower earlier response can land after a newer query and overwrite its results. **Fix:** keep a request id ref (or `AbortController`), ignore stale results, and clear the timer on unmount.

**Round 1 follow-up:** 1 of 9 earlier findings fixed (RTL physical classes now `pe-`/`ps-`/`end-`, `combobox.tsx:308-310`). Partly fixed: the create-row test exists now (`picker-extras.test.tsx:31`), but server-search and form-submission tests are still missing. Still open: shortlist raw-value label lookup; demo value text not translate-safe; create row translates typed text; 32px clear/open buttons; loading state invisible with existing results; docs props table (`multiple` type, `className`, Field labelling); remote-search demo race; test coverage for server search and `name`.

## command-palette

Cmd/Ctrl+K search dialog with groups, keyboard navigation, IME guard and link-aware items; the core works, but the round 1 a11y, translate, completeness and docs gaps are still open and the new findings are small.

- **[low][translate]** Shortcut label in the demo is not marked `translate="no"` — `apps/docs/src/examples/command-palette.tsx:20` — `{label}` renders "⌘K" or "Ctrl K" in a `<kbd>` without `translate="no"`, while the component's own `<kbd>` in `packages/ui/src/command-palette.tsx:166` has it. The demo copies the pattern the docs recommend, so it should show the same guard. **Fix:** add `translate="no"` to the `<kbd>` on line 20.
- **[low][completeness]** Shift+Cmd/Ctrl+K also toggles the palette — `packages/ui/src/command-palette.tsx:66` — the shortcut check only compares `e.key.toLowerCase()`, so with Shift held `e.key` is "K", which matches, and `shiftKey` is never excluded. **Fix:** add `&& !e.shiftKey && !e.altKey` to the condition on line 66.
- **[low][completeness]** No tests for `shortcut={false}`, the `labels` override, or group ordering — `packages/ui/test/command-palette.test.tsx:16-76` — the suite covers Ctrl+K open, filtering, arrows, empty state, IME and href clicks, but not the three behaviours that the docs and the `groups` sort at `packages/ui/src/command-palette.tsx:89` depend on. **Fix:** add one test each: render with `shortcut={false}` and press Ctrl+K (stays closed); pass `labels={{ empty: 'x' }}` and check the empty text; put an ungrouped item after a grouped one and check it is listed first.

**Round 1 follow-up:** 1 of 8 earlier findings fixed. Still open: status message inside the listbox and hidden when results exist (`command-palette.tsx:172`); no `disabled` flag on items (`command-palette.tsx:11-21`); docs say the search field has a "name" that does not exist (`docs/command-palette.md:12`); truncated label has no `title` (`command-palette.tsx:165`); shortcut effect has no dependency list (`command-palette.tsx:63-73`); active index not reset when `items` changes (`command-palette.tsx:85`); demo `Ran: {last}` shares a text node with a sibling (`apps/docs/src/examples/command-palette.tsx:22`). The `kbd` `translate="no"` finding is fixed.

## comment-thread

Threaded comments with composer, inline replies and confirmed delete; the RTL indent fix landed, but the round 1 a11y, translate and orphan-reply gaps are still open. Verdict: usable, fix the medium items before release.

- **[medium][a11y]** Reply composer does not receive focus — `packages/ui/src/comment-thread.tsx:131` — clicking Reply only sets `replyTo`, so focus stays on the Reply button and keyboard/screen-reader users must tab past the comment to reach the new textarea. **Fix:** `autoFocus` on the Textarea inside `Composer` when `onCancel` is set.
- **[medium][a11y]** Submit error not associated with the textarea — `packages/ui/src/comment-thread.tsx:73-78` — the `role="alert"` paragraph is not linked to the field and the textarea is not marked invalid (`Textarea` supports `invalid`, unused here). **Fix:** pass `invalid={failed}` to `Textarea` and give the `<p>` an id referenced by `aria-describedby`.
- **[medium][bug]** Replies whose parent is not in `comments` are silently dropped — `packages/ui/src/comment-thread.tsx:114-115` — `render` only walks from `parentId === undefined`, so a reply that arrives before its parent (paginated or streamed data) or whose parent was removed never appears, with no signal. **Fix:** treat a comment as a root when its `parentId` is not in the id set, or document that the list must be complete.
- **[medium][translate]** Author name and Intl date fallback are translatable — `packages/ui/src/comment-thread.tsx:123-125` — the name is user data and the `toLocaleDateString` fallback is a formatted date; page translation rewrites both. **Fix:** `translate="no"` on the author `<span>` and on the `<time>`.
- **[low][a11y]** Every Reply button has the same name — `packages/ui/src/comment-thread.tsx:131-134` — with several comments on screen, the accessible names are all "Reply" with no target. **Fix:** add a visually hidden `<span>` with the author name, or `aria-label` built from `labels.reply` and the author name.
- **[low][bug]** Relative timestamps go stale and can read "60 minutes ago" — `packages/ui/src/comment-thread.tsx:99-105` — `relative()` is computed once per render and never re-ticks, and `Math.round` turns 3599 s into "60 minutes ago". **Fix:** `Math.floor` on the magnitude, plus a shared minute-interval refresh, or document the static text.
- **[low][completeness]** No `className`, `ref`, or empty state — `packages/ui/src/comment-thread.tsx:22-32` — the props interface has no `className` (other components merge it with `cn()`), no ref, and an empty list renders only the composer with no empty-state text. **Fix:** add `className` merged onto the root div and an `emptyLabel` in `labels`.
- **[low][docs]** Demo can generate duplicate ids — `apps/docs/src/examples/comment-thread.tsx:19` — `id: String(c.length + 1)` collides after a delete (seed `1`, `2`; delete `1`; next reply gets `2`), giving duplicate React keys and a delete that removes both. **Fix:** `crypto.randomUUID()` or a counter ref.
- **[low][docs]** Delete semantics for parents are undocumented — `packages/ui/docs/comment-thread.md:11` — deleting a comment with replies hides the children, and the table does not say `onDelete` fires only for the clicked id or that the app must remove descendants. **Fix:** add that note under `onDelete`.
- **[low][completeness]** One test covers the whole component — `packages/ui/test/comment-thread.test.tsx:8` — nothing covers `maxDepth`, `canPost={false}`, `labels` overrides, nested reply rendering, or the orphan case. **Fix:** add one test each for `maxDepth` and `labels`.

**Round 1 follow-up:** 1 of 9 earlier findings fixed (RTL indent at line 117 now uses `ms-`/`ps-`/`border-s`). Still open: reply focus; submit error association; translate on author and date; orphan replies dropped; relative time staleness; no className or empty state; demo duplicate ids; undocumented parent delete.

## confirm-dialog

Confirmation prompt on Base UI AlertDialog; pending, error and cancel logic is sound and the round 1 translation crash is fixed, but the docs and the `labels` coverage are behind the code. Verdict: no high-severity issues.

- **[medium][docs]** Docs list the wrong `labels` keys — `packages/ui/docs/confirm-dialog.md:21` — the note says `labels` takes `cancel` only, but the type (`packages/ui/src/confirm-dialog.tsx:13`, `LabelsOf<'confirmDialog'>`) and the demo (`apps/docs/src/examples/confirm-dialog.tsx:17`) use `confirm` too. The table at line 13 also lists `confirmLabel`/`cancelLabel` without a deprecated note. **Fix:** write "keys `confirm` and `cancel`", and mark the two flat props deprecated in the table.
- **[medium][completeness]** The close button text cannot be set through `labels` — `packages/ui/src/confirm-dialog.tsx:40` — `closeLabel` is forwarded to `DialogPanel` and is not marked `@deprecated`, while `labels` (`confirm`, `cancel` only) has no `close` key. The only per-instance route is the flat prop. **Fix:** accept `close` in `labels`, pass it to `DialogPanel` as `labels`, and add `@deprecated Use labels.close` to `closeLabel`.
- **[low][completeness]** `labels` and its precedence are untested — `packages/ui/test/confirm-dialog.test.tsx:11` — every test uses the deprecated `confirmLabel`, so nothing covers the `labels` prop or its override order over the provider. **Fix:** add a test rendering `labels={{ confirm: 'Go' }}` and asserting the button name is `Go`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed (the bare confirm label is now safe because `Button` wraps string children in a keyed span, `packages/ui/src/button.tsx:90`). Still open: loading is described as manual-only in the docs table; demo manages `loading` by hand (`apps/docs/src/examples/confirm-dialog.tsx:36-50`); Escape and `onCancel` while pending are untested.

## copy-button

Sound core (clipboard failure is caught and announced, the reset timer is cleared on unmount, clicks do not bubble), but the `onCopy` ordering, the overlapping-click race, the narrow prop type, thin tests and the docs table still need work.

- **[medium][bug]** `onCopy` runs inside the `try` — `packages/ui/src/copy-button.tsx:70-71` — if a consumer's `onCopy` throws after a successful write, the catch sets `failed` and calls `onError` with an unrelated error. **Fix:** move `onCopy?.()` after the try/catch, guarded by `next === 'copied'`.
- **[medium][bug]** Overlapping clicks race — `packages/ui/src/copy-button.tsx:64-79` — there is no request id, so a slow earlier `writeText` that rejects after a later success sets `failed` and restarts the timer. **Fix:** a ref counter incremented per click; apply `setStatus` and the timer only when the id is still current.
- **[medium][completeness]** Props narrowed to `Pick<ButtonProps, 'variant' | 'disabled' | 'className'>` — `packages/ui/src/copy-button.tsx:12` — `id`, `form`, `name`, `aria-*`, `data-*` are spread via `...rest` (line 97, 102) but not typed, so consumers get type errors. **Fix:** extend `ButtonProps`/`IconButtonProps` (Omit the picked props) instead of the narrow Pick.
- **[medium][completeness]** Behaviour tests cover only the success path — `packages/ui/test/display-parity.test.tsx:81-90` (plus one copied-label check in `packages/ui/test/translate.test.tsx:42`) — nothing exercises the failure state, `onError`, the reset timer, `stopPropagation` in a clickable row, or unmount cleanup. **Fix:** one test file with a fake `writeText` covering those cases.
- **[low][bug]** Timer scheduled after unmount — `packages/ui/src/copy-button.tsx:77-78` — if the component unmounts while `writeText` is pending, the cleanup has already run, so the timer created afterwards is never cleared. Harmless but leaves a stray timer. **Fix:** a mounted ref checked before scheduling.
- **[low][docs]** Docs promise a tooltip — `packages/ui/docs/copy-button.md:11` — "Accessible name (and tooltip) when icon-only", but the component only sets `aria-label` (`packages/ui/src/copy-button.tsx:102`) and renders no tooltip. **Fix:** drop "and tooltip" or wrap in `Tooltip`.
- **[low][docs]** Props table omits `labels` and marks the flat aliases as current — `packages/ui/docs/copy-button.md:13` — `copiedLabel`/`failedLabel` appear without a deprecation note, and the `labels` row is only in the prose below the table. **Fix:** add a `labels` row and label the two aliases "deprecated, use `labels.copied` / `labels.failed`".

**Round 1 follow-up:** 1 of 7 earlier findings fixed. Still open: `onCopy` inside the try; overlapping-click race; narrow `Pick` prop type; no failure/timer/propagation tests; docs tooltip claim; timer scheduled after unmount. (The bare-text translate issue is fixed: `Button` now wraps string children in keyed spans, `packages/ui/src/button.tsx:90`.)

## copy-field

A thin read-only Input plus CopyButton; the `labels` wiring is correct, but form integration (name, ref) and docs are still incomplete from round 1.

- **[medium][completeness]** No `name` or ref forwarding — `packages/ui/src/copy-field.tsx:9` — the props interface has no `name`, so the value never submits with a form. `ref` is not declared; it lands in `...copy` (line 24) and is spread onto CopyButton, not the input. **Fix:** add `name?: string` and a `ref` that goes to `Input`, and keep only the copy props on CopyButton.
- **[low][docs]** Docs omit `className` and the in-Field label behaviour, and the `labels` note lists only `copy` — `packages/ui/docs/copy-field.md:5` and `:11` — `className` is accepted (`copy-field.tsx:20`) but not listed. `labels.value` also exists (`labels.tsx:58`) but the note says only `copy`. Inside a Field the Field label names the input and `label` is ignored (`copy-field.tsx:29`), which the docs do not say. **Fix:** list `className`, document `labels.value` alongside `labels.copy`, and add: "Inside a Field the Field label names the input and `label` is ignored."
- **[low][completeness]** No CopyField-level test — `packages/ui/test/field.test.tsx:23` — the only coverage is the two aria-label checks in field tests. Nothing tests the `labels` prop wiring, select-on-focus (`copy-field.tsx:29`), or that `onCopy` reaches CopyButton through `...copy`. **Fix:** add a small test in `packages/ui/test` that checks `labels={{ copy }}` names the button, focusing the input selects its value, and `onCopy` fires on click.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: no name/ref forwarding; docs missing className and in-Field note; no CopyField test.

## country-select

Thin Combobox wrapper that builds country options; the new `labels` prop is wired correctly, but an invalid `locale` still crashes render and none of the round 1 items were touched. Verdict: ship-ready apart from the locale crash.

- **[medium][bug]** Malformed `locale` throws during render — `packages/ui/src/country-select.tsx:42` — `new Intl.DisplayNames([locale], ...)` sits outside the try/catch in `countryName`, so an invalid BCP 47 tag (e.g. `locale="en_US"`) throws a RangeError inside `useMemo` and unmounts the tree. **Fix:** wrap the constructor in try/catch and fall back to `null`, or validate with `Intl.getCanonicalLocales` first.
- **[low][bug]** Sort depends on the runtime default locale when `locale` is unset — `packages/ui/src/country-select.tsx:45` — `localeCompare(b.label, locale)` passes `undefined`, so English labels can sort differently on different machines. **Fix:** pass `locale ?? 'en'`.
- **[low][bug]** Inline `codes` arrays defeat the memo — `packages/ui/src/country-select.tsx:46` — `useMemo` depends on `codes` identity, so `codes={['AT','BR']}` rebuilds and re-sorts on every parent render. **Fix:** depend on `codes?.join(',')` instead.
- **[low][test-coverage]** No test for the `labels` override or `locale` — `packages/ui/test/combobox.test.tsx` and `packages/ui/test/picker-extras.test.tsx` reference CountrySelect but nothing asserts `labels.placeholder` / `placeholderMultiple` precedence or the `locale` sort. **Fix:** add one test each, including the invalid-locale case.
- **[low][docs]** Reference page has no props table — `packages/ui/docs/country-select.md:5` — still says "Props of Combobox" and does not mention that `locale` also drives sort order or that unknown codes render as the raw code. **Fix:** add a props table (`codes`, `locale`, `labels`) and one sentence on fallbacks.
- **[low][docs]** Demo does not show `labels` and uses flat overrides — `apps/docs/src/examples/country-select.tsx:48` — `LocalisedExample` passes `placeholder` and `emptyText` directly, and nothing demonstrates the `labels` prop the reference page now documents. **Fix:** switch the example to `labels={{ placeholder: 'Land wählen', ... }}` and note that `LabelsProvider` is the app-wide route.

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: malformed locale throws during render; sort ignores English default; inline `codes` defeats memo; reference page lacks props table and fallback notes; demo German strings unexplained (the `labels` docs paragraph was added, so the "no labels prop" concern is resolved).

## data-table

Sortable, searchable, paginated table with selection, resizable and hideable columns; the RTL fix landed, but clicks from interactive cells still open the row, so it is not yet clean.

- **[high][bug]** Row `onClick` fires for controls inside the row — `packages/ui/src/data-table.tsx:658` — `onClick` on the `<tr>` calls `onRowClick` for every click, including a `Button` or link rendered by a column's `render`. Only the keyboard handler (`onRowKeyDown`, line 404) checks `event.target === event.currentTarget`, so a "Delete" button in a clickable row also opens the row. **Fix:** in the row `onClick`, return early when `event.target !== event.currentTarget && (event.target as HTMLElement).closest('a,button,input,select,label,[role=checkbox]')` matches.
- **[low][bug]** `pageSize={0}` shows a broken range — `packages/ui/src/data-table.tsx:368-370, 462-463` — `pageSize ? … : …` treats 0 as "no pagination" (all rows render), but `rangeShown` is true because `pageSize !== undefined`, so the header reads "1–0 of N". **Fix:** normalise once (`const size = pageSize && pageSize > 0 ? pageSize : undefined`) and use `size` everywhere.
- **[low][completeness]** No test for the RTL resize direction — `packages/ui/test/data-table.test.tsx:366` — the new `isRtl` branches in `resizeByKey` (line 422) and `startResize` (line 436) are untested; only the LTR arrow-key resize is covered, so a sign regression would pass. **Fix:** add a test that sets `dir="rtl"` on an ancestor and checks ArrowLeft grows the column.
- **[low][docs]** Demo button does not do what its label says — `apps/docs/src/examples/data-table.tsx:131-132` — `selectionActions` renders "Approve {ids.length}" wired to `onClick={clear}`, so the demo clears the selection instead of approving. Readers will copy it as the bulk-action pattern. **Fix:** wire it to a real handler with state, or label it "Clear" and show the handler shape.
- **[low][translate]** Typed search text sits inside a translatable sentence — `packages/ui/src/data-table.tsx:704` — `t.noResults(search.trim())` puts the user's query into a sentence, so browser translation can translate the query itself. **Fix:** render the query in its own `<span translate="no">` (pass it as a separate node, or have the label take a node).
- **[low][translate]** Uppercase, letter-spaced headers on translated labels — `packages/ui/src/data-table.tsx:551` and `:563` — translated headers are often longer and harder to read all-caps, and the sortable button has no wrap guard. **Fix:** drop `uppercase tracking-wider` or allow wrapping, then test with a 40% longer label.
- **[low][docs]** Props table omits `className` and `autoLayoutKey` — `packages/ui/docs/data-table.md:7` — `className` (`src/data-table.tsx:~280`) has no row, and the exported `autoLayoutKey(pathname, columnKeys)` (`src/data-table.tsx:181`) is not mentioned under `layoutKey`. **Fix:** add a `className` row and one line on `autoLayoutKey` in the `layoutKey` note.
- **[nit][completeness]** Misplaced JSDoc — `packages/ui/src/data-table.tsx:179-180` — the comment about `layoutKey` storage sits above `autoLayoutKey` and the `useLayout` hook loses its doc. **Fix:** move the first comment line onto `useLayout` (line 187) and give `autoLayoutKey` only its own comment.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (physical RTL classes now logical: `text-start`, `-end-1.5`, `end-0`, `text-end`, `ms-auto`). Still open: row click fires from nested controls; demo "Approve" button clears selection; query inside translatable `noResults` sentence; uppercase translated headers; docs omit `className` and `autoLayoutKey`.

## date-picker

Single-date picker (calendar popover plus a typed native date input). Works for picking with the mouse, but typing over a date empties it and an invalid Date crashes render, so it is not ready.

- **[high][bug]** Typing a date clears the value mid-entry — `packages/ui/src/date-range-picker/calendar.tsx:259` — `DateInput` calls `onClear` whenever the native input reports `''`, and browsers report `''` for every incomplete intermediate state. `DatePicker` passes `onClear={() => set(null)}` (`packages/ui/src/date-picker.tsx:99`), so typing over an existing date empties the trigger and fires `onValueChange(null)`. **Fix:** only call `onClear` for a complete, empty commit (for example on `blur`, or when `e.target.validity.valid` and the value is empty), and keep clearing through the Clear button.
- **[medium][bug]** Invalid Date throws at render — `packages/ui/src/date-picker.tsx:80` — `new Intl.DateTimeFormat(...).format(value)` throws `RangeError: Invalid time value` for `new Date(NaN)`, which unmounts the whole tree. **Fix:** treat `!value || isNaN(value.getTime())` as no value for the trigger text, `hasValue` and `formValue`.
- **[medium][completeness]** Key interactions have no tests — `packages/ui/test/date-range-picker.test.tsx:186` — the only DatePicker test picks a day by click. Nothing covers typed entry (where the bug above lives), the Clear button, `min`/`max` rejection in `DateInput`, `disabled`, or controlled `value={null}`. **Fix:** add one test each for partial typing keeping the value, Clear, and out-of-range typing.
- **[low][bug]** Value with a time part never shows as selected — `packages/ui/src/date-picker.tsx:117` — `sameDay` compares `getTime()` and the value is not normalised, so a consumer passing `new Date()` shows the right trigger text but no highlighted day and no `aria-selected`. The docs promise local midnight, so this is a contract gap rather than a crash. **Fix:** normalise once, `const day = value && startOfDay(value)`, and use `day` in `dayState` and the `formValue`.
- **[low][a11y]** Out-of-range typed dates are silently dropped — `packages/ui/src/date-range-picker/calendar.tsx:257` — `if (... date < min ...) return` leaves the text the user typed with no `aria-invalid`, message, or announcement. **Fix:** set `aria-invalid` on the input and show a short message in a `role="status"` node.
- **[low][translate]** Date in the accessible name stays in the source language and the trigger text is cut off without a tooltip — `packages/ui/src/date-range-picker/calendar.tsx:310` and `:322` — standalone, `aria-label` is `${ariaLabel}: ${text}`, so the name keeps the formatted date after browser translation. The `<span className="truncate">` has no `title`, so a longer translated date can be clipped with no way to read it. **Fix:** add `title={text}` to the span and point `aria-describedby` at the visible span rather than baking the date into `aria-label`.
- **[low][docs]** Reference page omits `className` and the Clear behaviour — `packages/ui/docs/date-picker.md:7` — `className` is accepted (`packages/ui/src/date-picker.tsx:39`) but has no row, and the page does not say that Clear exists or that it calls `onValueChange(null)`. **Fix:** add a `className` row and one sentence on clearing and `null`.
- **[low][completeness]** No way to clear from the closed trigger — `packages/ui/src/date-picker.tsx:121` — the Clear button renders only inside the open popover, so a closed picker with a value can only be cleared by opening it or by typing to empty (which is the buggy path above). **Fix:** document this on the reference page, or add a clear control on the trigger.

**Round 1 follow-up:** 1 of 8 earlier findings fixed (the physical `text-left` is now `text-start` at `calendar.tsx:315`). Still open: typed date clears the value mid-entry; invalid Date throws at render; no tests for typed entry, Clear, min/max, disabled or `value={null}`; out-of-range typing is silent; translated date in accessible name and no `title` on the truncated span; docs omit `className` and Clear; no clear on the closed trigger.

## date-range-picker

Trigger plus popover range calendar with typed from/to fields; keyboard and grid semantics are solid, but the hidden-input submit, the wrong name in a warning, and the removed `onChange` need fixing before release. Verdict: usable, no high-severity defects.

- **[medium][bug]** Half-finished range submits one form value — `packages/ui/src/date-range-picker.tsx:122` — `filter(Boolean)` drops an unset `to`, so while the second click is pending the form posts a single `YYYY-MM-DD` under `name`. The server cannot tell it is the start date, and the prop comment at line 43 ("once a range is set") and the docs say two entries. **Fix:** submit only when both edges are set: `formValue={value.from && value.to ? [toInputValue(value.from), toInputValue(value.to)] : []}`, and keep the docs wording.
- **[medium][regression]** Warning names the wrong component — `packages/ui/src/date-range-picker/calendar.tsx:299` — `useNameCheck('DatePicker', …)` is hard-coded in the shared `PickerShell`, so a DateRangePicker with no `aria-label` and no Field warns "DatePicker has no accessible name". **Fix:** add a `component` prop to `PickerShellProps`, pass `'DateRangePicker'` from `date-range-picker.tsx` and `'DatePicker'` from date-picker.
- **[medium][regression]** `onChange` removed without an alias — `packages/ui/src/date-range-picker.tsx:37` (removed in the round-2 diff) — consumers still passing `onChange` get no error at runtime and never receive values, so the change is silent. The rule allows a `@deprecated` alias. **Fix:** restore `onChange?: (value: DateRange) => void` marked `@deprecated`, call it next to `onValueChange` in the `useControlled` callback, and list the removal as breaking if you keep it removed.
- **[low][bug]** Presets bypass `min`/`max` — `packages/ui/src/date-range-picker.tsx:134` — a preset such as "Last 7 days" is committed as-is, so it can select days the grid shows as disabled. **Fix:** clamp the preset range to `min`/`max` before `commit`, or document that presets are not bounded.
- **[low][completeness]** Out-of-bounds typed dates vanish silently — `packages/ui/src/date-range-picker/calendar.tsx:257` — `DateInput` returns early for dates outside `min`/`max`, React restores the old value, and nothing tells the user why. **Fix:** set `aria-invalid` on the input and show the Field error, or clamp the typed value to the bound.
- **[low][layout]** Trigger label cannot truncate — `packages/ui/src/date-range-picker/calendar.tsx:322` — the `<span className="truncate">` is a flex item without `min-w-0`, so its min-width stays at the text width and long ranges overflow instead of ellipsing. **Fix:** `<span className="min-w-0 truncate">`.
- **[low][completeness]** Labels and keyboard branches untested — `packages/ui/test/date-range-picker.test.tsx` — no test passes `labels` (the German demo's wiring is unchecked), none covers clearing a typed field, and none covers the RTL ArrowLeft/ArrowRight swap in calendar.tsx:129. **Fix:** add one case each.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: typed date fields cannot be cleared (`date-range-picker.tsx:155`, `:163`, `onClear` never passed); hard-coded " – " separator and "…" pending marker (`date-range-picker.tsx:105`); truncated trigger text has no `title` (`calendar.tsx:322`); `className` missing from the docs props table (`docs/date-range-picker.md`). Fixed: `text-left` is now `text-start` (`calendar.tsx:315`).

## date-tile

Small presentational tile that works for the common case, but an invalid Date still crashes the render and nothing from round 1 has been changed (the source is untouched since the last commit), so the verdict is still "needs fixes" before it is safe to ship in lists.

- **[high][bug]** Invalid Date crashes the subtree — `packages/ui/src/date-tile.tsx:28` — `fmt({ dateStyle: 'full' })` calls `Intl.DateTimeFormat.format()` during render, which throws `RangeError: Invalid time value` for `new Date('')` or a failed parse, so one bad row takes down its parent. **Fix:** early-return a placeholder when `Number.isNaN(date.getTime())`, or guard all three `fmt` calls behind one check.
- **[medium][rtl]** Day number ignores locale numerals — `packages/ui/src/date-tile.tsx:36` — `date.getDate()` always prints Western digits while the month and weekday are localised, so `ar` or `fa` shows mixed scripts. **Fix:** use `fmt({ day: 'numeric' })`, which keeps the locale's numbering system.
- **[medium][bug]** Hydration mismatch when `locale` is omitted — `packages/ui/src/date-tile.tsx:24` — with no `locale`, the server and browser can resolve different default locales, so the month text and `aria-label` differ between server and client render. **Fix:** document that SSR callers must pass `locale`, or read it from a context the app already provides.
- **[medium][completeness]** Unknown `size` crashes — `packages/ui/src/date-tile.tsx:23` — `sizes[size]` is `undefined` for a value outside `'sm' | 'md'` from untyped JS, then `s.box` throws. **Fix:** `const s = sizes[size] ?? sizes.md`.
- **[low][translate]** Month can overflow the fixed box silently — `packages/ui/src/date-tile.tsx:32` — the month is `uppercase tracking-wider` inside `size-12` or `size-16` with `overflow-hidden`, so a long localised abbreviation is clipped with no ellipsis or title. **Fix:** add `whitespace-nowrap max-w-full truncate` to the month span.
- **[low][a11y]** Accessible name stays in the runtime locale under page translation — `packages/ui/src/date-tile.tsx:28` — the visible month is translated by the browser but `aria-label` is generated once from `Intl`, so a translated page can announce an English full date. **Fix:** pass `locale` from the app's language, as in the hydration fix.
- **[low][completeness]** `weekday` silently does nothing on `sm` — `packages/ui/src/date-tile.tsx:38` — the `size === 'md'` guard drops the weekday with no feedback, and the docs call this a rule but no test asserts it. **Fix:** keep the rule and add a test, or narrow the prop type with a union so `size="sm" weekday` fails to type-check.
- **[low][docs]** Reference table omits forwarded props and the timezone trap — `packages/ui/docs/date-tile.md:7` — `DateTileProps` extends `ComponentProps<'div'>`, so `className` and `ref` work, but the table lists neither; the page also says "local calendar date" without warning that `new Date('2025-06-12')` (UTC) shows June 11 in negative-offset zones. **Fix:** add a line that other `div` props and `className` are forwarded, and a note showing `new Date(y, m, d)` for API date strings.
- **[low][docs]** Demo never shows `locale` or the `sm` weekday rule — `apps/docs/src/examples/date-tile.tsx:9` — the only example is sizes, so consumers do not learn the tile is locale-driven. **Fix:** add a `locale="de-DE"` example and a `size="sm" weekday` example.
- **[low][completeness]** Test covers one happy path only — `packages/ui/test/date-tile.test.tsx:6` — there is no test for `sm`, `accent`, a missing `weekday`, an invalid Date or an unknown size. **Fix:** add one `it` per branch; a single `it.each` over size/weekday is enough.

**Round 1 follow-up:** 0 of 10 earlier findings fixed (the source and docs are unchanged since the last commit). Still open: Invalid Date throws during render; hydration mismatch when `locale` is omitted; day number ignores locale numerals; localised month can overflow the fixed box; accessible name stays in runtime locale; unknown `size` crashes; `weekday` silently ignored on `sm`; timezone caveat missing in docs; reference table omits forwarded props; demo does not show `locale` or the `sm` weekday rule.

## detail-list

Small, sound description-list wrapper, but the `grid` layout never becomes two columns, so the component is not ready for `layout="grid"` consumers.

- **[high][regression]** Grid layout never becomes two columns — `packages/ui/src/detail-list.tsx:29` — `@container` and `@md:grid-cols-2` sit on the same `<dl>`. A container query only matches ancestor containers, so the `@md:` rule is evaluated against an outer container rather than the list's own width, and `layout="grid"` stays single-column while the docs say two columns at 28rem. **Fix:** remove `@md:grid-cols-2` from the `<dl>`; put the two-column behaviour on the child (`itemClass.grid` in `packages/ui/src/detail-list.tsx:11`, e.g. `@md:w-[calc(50%-0.75rem)]` with `flex flex-wrap gap-x-6 gap-y-3` on the `<dl>`), since the `rows` layout already does this correctly on the child at line 10.
- **[low][bug]** Index keys on `items` — `packages/ui/src/detail-list.tsx:33` — `key={i}` reuses DOM by position if a consumer reorders or filters `items`. The rows are stateless, so there is no visible bug today. **Fix:** accept an optional `key` on the item, or use `String(item.label)` only where labels are guaranteed unique.
- **[low][translate]** Email example not marked non-translatable — `apps/docs/src/examples/detail-list.tsx:11` — `ada@example.com` is plain text and browser page translation may alter it. **Fix:** render the value as `<span translate="no">ada@example.com</span>` in the example, and note in `packages/ui/docs/detail-list.md` that emails, IDs and codes should carry `translate="no"`.
- **[low][docs]** Unclear `DetailItem` description — `packages/ui/docs/detail-list.md:5` — "`DetailItem` children (`label`, children are the value)" is garbled, and the page does not document `DetailItem`'s props (`label`, `className`, the value as children). **Fix:** rewrite the sentence as "`DetailItem` takes `label` and its value as children" and list the props.
- **[low][completeness]** Layout classes have no test — `packages/ui/test/display-parity.test.tsx:69` — the only DetailList test checks `dt`/`dd` pairs, so the broken `grid` two-column behaviour went unnoticed. **Fix:** add a test asserting the `rows` item and `grid` list class names (`itemClass`, the `<dl>` grid classes) for each layout.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: grid layout never two columns; index keys on `items`; email example not `translate="no"`.

## dialog

Modal/drawer on Base UI with a dirty guard; the RTL close-button and title fixes landed, but the discard prompt can go stale, the `labels` prop is missing from the docs table, and the `labels` override path has no test. Verdict: solid, with a few medium gaps.

- **[medium][docs]** Props table omits `labels` and marks the old aliases as current — `packages/ui/docs/dialog.md:16-18` — the table has no `labels` row, and `closeLabel` and `discardLabels` are listed as normal props. Both are `@deprecated` in `packages/ui/src/dialog.tsx:51,127`. **Fix:** add a `labels` row (keys `close`, `discardTitle`, `discardDescription`, `discardConfirm`, `discardCancel`) and mark `closeLabel` and `discardLabels` as deprecated.
- **[medium][bug]** Stale "Discard changes?" alert survives a clean form — `packages/ui/src/dialog.tsx:164-181` — `confirming` is cleared only by the Cancel and Discard buttons. If `dirty` turns false while the alert is open (for example the form was saved elsewhere), the alert stays up and offers to discard already-saved state. **Fix:** derive `open={confirming && dirty}` on the AlertDialog root, or reset `confirming` in an effect when `dirty` clears.
- **[low][docs]** Size row omits drawer widths — `packages/ui/docs/dialog.md:15` — only the centred widths are listed. The drawer widths (`sm` 20rem, `md` 24rem, `lg` 32rem) appear only in the JSDoc at `packages/ui/src/dialog.tsx:48`. **Fix:** add them to the `size` row.
- **[low][docs]** Precedence statement does not match the code — `packages/ui/docs/dialog.md:31` — the docs say `labels` overrides the defaults and provider. The legacy argument is applied last in `useLabels` (`packages/ui/src/labels.tsx:286`), so `closeLabel="A"` with `labels={{ close: 'B' }}` shows "A". **Fix:** either give `labels` precedence over the legacy aliases, or document that the aliases win.
- **[low][test-coverage]** No test for the `labels` prop — `packages/ui/test/dialog.test.tsx` has no case for `labels.close`, `labels.discard*`, or the deprecated `closeLabel` alias. The existing "labelled close button" test (line 45) covers only the default name. **Fix:** add one test that passes `labels={{ close: 'Schließen' }}` and checks the button name, plus one that checks the discard texts in a `dirty` Dialog.

**Round 1 follow-up:** 2 of 3 earlier findings fixed. Fixed: the close button now uses `end-4` (`dialog.tsx:99`) and the title uses `pe-8` (`dialog.tsx:92`). The drawer's physical `left`/`right` classes are allowed because the drawer side is physical by nature. Still open: stale discard prompt (see the medium bug above); drawer widths missing from the docs size row (see the low docs item above).

## drawer

Thin Dialog wrapper that docks the panel to an edge; the logic is inherited from Dialog and the code is sound, with one low-severity docs gap.

- **[low][docs]** Docs page omits the `labels` prop that Dialog exposes — `packages/ui/docs/drawer.md:5` — the page says "Props of Dialog" but never names `labels`, the current way to override the close and `dirty` discard strings, so consumers will reach for the deprecated `closeLabel`. **Fix:** add "plus `labels` (`close`, and the `discard*` strings of a `dirty` drawer)" to the sentence on line 5.

**Round 1 follow-up:** 2 of 2 earlier findings fixed. Still open: none.
- Close button physical `right-4` is now `end-4` (`packages/ui/src/dialog.tsx:99`).
- Demo "Open {side}" label: `Button` now wraps string children in keyed spans (`packages/ui/src/button.tsx:90`), so the text-to-Button case is covered and the demo needs no change.

## empty-state

Small, correct wrapper with no regressions from the recent changes; the remaining gaps are missing tests, the translation-unsafe title node, the falsy-value leak, and missing icon docs.

- **[medium][completeness]** No tests for EmptyState — `packages/ui/src/empty-state.tsx:19` — `grep -rl "empty-state" packages/ui/test` returns nothing, so `titleAs` heading tags, the `dashed` frame and the `action` wrapper have no regression coverage. **Fix:** add a small test rendering each prop combination and asserting the heading tag from `titleAs`.
- **[low][translate]** Title is a bare text node inside Heading — `packages/ui/src/empty-state.tsx:34-36` — if the browser translator wraps the title text in `<font>` and the `title` prop later changes, React overwrites the heading's text and the new English title appears untranslated. **Fix:** wrap the title in `<span>{title}</span>` inside the Heading.
- **[low][bug]** Falsy `0` renders as a literal "0" — `packages/ui/src/empty-state.tsx:29`, `:37`, `:38` — `icon && …`, `description && …` and `action && …` leak the number 0 into the DOM because `0` is valid under `ReactNode`. **Fix:** use `icon != null && icon !== false` style checks (or `!= null` for `description` and `action`).
- **[low][docs]** Icon usage is not documented — `packages/ui/docs/empty-state.md:5` and `apps/docs/src/examples/empty-state.tsx:1-23` — `icon` is a main prop but neither the reference nor the demo shows it. **Fix:** add an example with `icon={<InboxIcon />}` to the docs page and the demo.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: no tests for EmptyState; bare title text node (translation); falsy `0` leak; no icon example in docs or demo.

## error-banner

Small, mostly sound inline `role="alert"` strip; the round 1 gaps in layout robustness, role handling, retry state, docs and tests are all still open, and the round 2 label, callback and RTL changes are wired correctly.

- **[medium][bug]** Long unbroken message overflows the strip — `packages/ui/src/error-banner.tsx:32` — the message wrapper is `min-w-0` but has no word-breaking class, so a long URL, hash or token in a server error overflows the banner instead of wrapping. **Fix:** add `break-words` (or `[overflow-wrap:anywhere]`) to `<div className="min-w-0">`.
- **[low][a11y]** Consumer props can override the alert role — `packages/ui/src/error-banner.tsx:25-26` — `role="alert"` is set before `{...props}`, so a consumer passing `role="status"` silently drops the assertive announcement. **Fix:** move `{...props}` before `role="alert"`, or remove `role` from the public prop surface.
- **[low][completeness]** Retry has no pending or disabled state — `packages/ui/src/error-banner.tsx:36-39` — there is no `retrying`/`disabled` prop, so a slow retry can fire `onRetry` repeatedly. **Fix:** add an optional `retrying?: boolean` that sets `disabled` and `aria-busy` on the button.
- **[low][docs]** Reference page omits the props surface — `packages/ui/docs/error-banner.md:5` — there is no props table, and it does not say that extra `div` props (`className`, `id`, ref) pass through or that the element only announces when mounted with content. **Fix:** add a props table (`children`, `onRetry`, `labels`, `retryLabel`, `className`) and one sentence on the alert behaviour.
- **[low][test-coverage]** Retry behaviour is untested — `packages/ui/test/display-parity.test.tsx:55` — the only ErrorBanner test is "renders nothing without a message"; the retry button, `onRetry` callback, and the `labels.retry` / `retryLabel` overrides have no test. **Fix:** add one test that clicking the button calls `onRetry` and that `labels.retry` replaces "Retry".

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: long unbroken text overflow; role overridable by consumer props; no retry pending state; docs lack props table; retry behaviour untested.

## evm-address-input

Labelled `0x` + 40-hex input that trims on blur and validates after first blur; the rename work is mostly done, but removing the `onChange` alias silently breaks old consumers and the description swap is translation-unsafe.

- **[high][regression]** Removed `onChange` alias now silently drops callbacks — `packages/ui/src/evm-address-input.tsx:12` — `onChange` is omitted from the props type and no longer destructured, so a consumer still passing `onChange={setAddress}` gets a type error, and at runtime `{...props}` is overridden by the explicit `onChange` at line 91, so the callback never fires and form state silently goes stale. **Fix:** restore `onChange?: (value: string) => void` marked `@deprecated`, destructure it, and call it alongside `onValueChange` in the `useControlled` callback (the component-wide rule is that old flat props still work).
- **[high][translate]** Description slot swaps between a `<span>` and a bare text node — `packages/ui/src/evm-address-input.tsx:66` — `valid ? <span>…</span> : description` replaces a raw text node when `valid` flips; after browser translation that node is wrapped in a `<font>`, so React's `removeChild` fails and the Field crashes. **Fix:** wrap the description in a keyed element, e.g. `<span key={valid ? 'valid' : 'description'}>`, so React never reuses the translated node.
- **[medium][bug]** Error check uses untrimmed value while the confirmation uses trimmed — `packages/ui/src/evm-address-input.tsx:59` — a parent-set value with surrounding whitespace after first blur shows "Enter a valid EVM address" while line 60 treats the same value as valid. **Fix:** compute `const trimmed = current.trim()` once and use it in both the line 59 test and line 60.
- **[low][docs]** Props table omits `className` placement and common props — `packages/ui/docs/evm-address-input.md:7` — `className` lands on the Field wrapper (`evm-address-input.tsx:79`), not the `<input>`; `name`, `placeholder`, `required`, `disabled` and the case-insensitive hex match (`:10`) are undocumented. **Fix:** add rows for these, noting `className` targets the wrapper.
- **[low][test-coverage]** `error` override is untested — `packages/ui/test/evm-address-input.test.tsx:17` — the file covers valid/empty/trim/controlled only; `validMessage` is covered only in `form-parity.test.tsx:100`, and nothing exercises `error`, `invalidMessage` or `requiredMessage` overriding built-in text. **Fix:** add one case where `error="Taken"` replaces the built-in message and `invalidMessage` replaces the default invalid text.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: description swap translation risk; untrimmed vs trimmed validation; docs props table gaps; error and message-override tests (validMessage now covered in form-parity only).

## field

Wires label, description and error to one control; the core path is sound and the `labels` prop is wired correctly, but the hint feature and docs still lag. Verdict: good, with minor fixes, no high-severity issues.

- **[medium][completeness]** Hint feature and `labels` prop have no tests — `packages/ui/test/field.test.tsx:13` — no test clicks the info button (`aria-expanded`, hidden panel), covers the `hintLabel` alias, or checks that `labels={{ optional, hint }}` overrides the defaults. **Fix:** add one test per path, e.g. click the button and assert `aria-expanded="true"` and the hint text is visible; render `<Field labels={{ optional: 'fakultativ' }} optional>` and assert the marker.
- **[medium][translate]** Label text sits beside a conditional sibling — `packages/ui/src/field.tsx:143` and `packages/ui/src/field.tsx:197-198` — `{children}` is a bare text node in `FieldLabel`, next to the `optional` `<span>` that appears and disappears. Browser translation wraps the bare text, after which React's text-node updates and sibling removals can throw or leave stale text. **Fix:** render `{label}` inside its own `<span>` in `Field` (`field.tsx:197`).
- **[low][a11y]** Hint panel is not referenced by the control — `packages/ui/src/field.tsx:194` — `describedBy` only lists description and error. The info button's `aria-controls` and `aria-expanded` do expose the panel, so this is a gap rather than a blocker; adding `hintId` would announce the hint even while collapsed. **Fix:** leave as is, or document the choice in `docs/field.md`.
- **[low][completeness]** Docs props table omits `labels` and `className` — `packages/ui/docs/field.md:7-19` — both are real props (`field.tsx:104`, `field.tsx:127`); only a prose paragraph mentions `labels`. **Fix:** add `labels` and `className` rows to the table.
- **[low][docs]** Snippet uses an undefined variable — `packages/ui/docs/field.md:22` — `error={error}` has no `error` in scope, so the snippet is not copy-pasteable. **Fix:** use `error="That username is taken."`.
- **[low][docs]** Example app has no `labels` or `hint` override demo — `apps/docs/src/examples/field.tsx:1-109` — `HintExample` shows the default button name only; the per-instance `labels` prop, the main new API, is not demonstrated. **Fix:** add a `LabelsExample` passing `labels={{ hint: '...', optional: '...' }}`.
- **[low][bug]** New context object on every render — `packages/ui/src/field.tsx:202` — the `FieldContext` value is an inline object, so every wired control re-renders when the Field re-renders (for example on each hint toggle). **Fix:** wrap the value in `useMemo` keyed on id, describedBy, invalid, required, disabled, labelId, name and claim.

**Round 1 follow-up:** 1 of 7 earlier findings fixed. Still open: hint not in describedBy; hint has no tests; label text translation (not wrapped); className missing from docs table; undefined `error` in docs snippet; context value not memoized. Fixed: optional marker `ml-1` changed to `ms-1` (`field.tsx:198`).

## file-upload

A dropzone on a real `<input type="file">` with a solid keyboard and Field core; the open issues are a dropped `ref`, a props type that hides real props, and thin docs. Verdict: usable, not yet complete.

- **[medium][completeness]** Props type omits props the body reads — `packages/ui/src/file-upload.tsx:13-33` — `required`, `id` and `aria-describedby` are read from `...props` (lines 73-81) but are not in `FileUploadProps`, so a consumer outside a `Field` cannot pass them without a type error. **Fix:** add `id?`, `required?` and `aria-describedby?` to `FileUploadProps` and pass them to `useFieldControlProps` directly instead of the cast.
- **[low][bug]** Files dropped outside the label open in the browser — `packages/ui/src/file-upload.tsx:164` — only the `<label>` handles `onDrop`; the file list below it has no handlers, so dropping a file there makes the browser navigate to the file. **Fix:** put `onDragOver` (with `preventDefault`) and `onDrop` on the wrapper `div` at line 130.
- **[low][a11y]** Repeated rejection is not announced — `packages/ui/src/file-upload.tsx:183` — the `role="alert"` node stays mounted when the next rejection has the same text, so screen readers do not hear the second identical message. **Fix:** key the alert container by a rejection counter so it remounts on every rejection.
- **[low][translate]** Hard-coded unit strings — `packages/ui/src/file-upload.tsx:36-43` — `'B'`, `'KB'`, `'MB'`, `'GB'` are user-visible and bypass `useLabels`, and the size span at line 169 has no `translate="no"`. **Fix:** move the unit names into the `fileUpload` labels namespace (or mark the size span `translate="no"`, since units are not prose).
- **[low][completeness]** No tests for labels, drop or rejection paths — `packages/ui/test/file-upload.test.tsx:7` — the suite covers click selection, remove, single-mode rejection and native-input reset only. Nothing checks the `labels` overrides, a drop onto the zone, or `onReject` for the `count` reason. **Fix:** add one test each for `labels.prompt` override, a `drop` event with a rejected file, and `maxFiles` rejection.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: single-mode drop ignores extra files (`slice(0, 1)` at line 100); `ref` not forwarded to the input; docs omit `className`, `required`, `id`, `aria-describedby` and the `aria-label` visible-prompt behaviour; file name and size lack `translate="no"`; drag-over flickers on `onDragLeave` (line 137); index-based key in the file list (line 166).

## form-group

Thin `<fieldset>` wrapper with a legend and optional visual asterisk; the code is sound, with one possible spacing quirk and a small test gap left over from round 1.

- **[low][bug]** `space-y-4` also spaces the `<legend>` — `packages/ui/src/form-group.tsx:16` — `space-y-4` applies `margin-block-end` to every child except the last, and the legend is a child, so the first control sits an extra 1rem below the legend on top of `p-4`. This is probably unintended and visible as a larger gap than the other sections use. **Fix:** move the spacing onto a wrapper around `{children}` (e.g. `<div className="space-y-4">{children}</div>`), or add `[&>legend]:mb-0` to the fieldset class string.

**Round 1 follow-up:** 0 of 1 earlier findings fixed. Still open: required asterisk and className merge are untested (only the `disabled` case is covered in `packages/ui/test/markdown-field.test.tsx`).

## form

`Form` is a schema-validating `<form noValidate>` wrapper that routes issues to `Field` and tracks submitting and dirty state. Verdict: usable for simple cases, but a double-submit path and dirty-state bugs need fixing before relying on it for saves.

- **[high][bug]** Double submit while a save is pending — `packages/ui/src/form.tsx:64` — `handleSubmit` never checks `submitting` before validating and calling `onSubmit`, so pressing Enter in an input (native implicit submit, which bypasses the disabled-looking button) starts a second save while the first is pending. **Fix:** keep a ref (`inFlight.current`) set at start and cleared in `finally`, and return early when it is set.
- **[medium][bug]** Edits made during a pending submit are wiped from dirty state — `packages/ui/src/form.tsx:92` — `markDirty(false)` runs after `onSubmit` resolves even if the user typed again meanwhile, so `warnOnUnsavedChanges` and `onDirtyChange(false)` report clean with unsaved input. **Fix:** count input events, capture the count at submit start, and clear dirty only if the count is unchanged.
- **[medium][bug]** Native form reset leaves the form dirty — `packages/ui/src/form.tsx:107` — `reset` fires no input or change events, so `dirty` stays true and the `beforeunload` prompt stays on after a reset. **Fix:** add `onReset={(e) => { props.onReset?.(e); markDirty(false) }}`.
- **[medium][completeness]** Dirty and unsaved-change behaviour is untested — `packages/ui/test/form.test.tsx:35` — the suite covers schema issues, pending state, custom controls and types, but nothing exercises `warnOnUnsavedChanges`, `onDirtyChange`, `useUnsavedChangesWarning`, server `errors` focus, or double submit. **Fix:** add one test per behaviour, including the reset and double-submit cases above.
- **[low][completeness]** `onDirtyChange` fires on every keystroke — `packages/ui/src/form.tsx:58` — `markDirty(true)` runs from both `onInput` and `onChange` on each edit, so callers get repeated identical `true` calls. **Fix:** only call `onDirtyChange` when the value changes (`if (d !== dirty)` against a ref), and drop one of the two handlers.
- **[low][completeness]** Server-side errors do not move focus — `packages/ui/src/form.tsx:98` — focus management runs only for schema issues, so an error from `errors` after a failed save is neither focused nor announced by the form. **Fix:** run the same `requestAnimationFrame` focus on the first `aria-invalid` control when `serverErrors` changes, or document that the caller must do it.
- **[low][completeness]** Server errors are never cleared by editing — `packages/ui/src/form.tsx:111` — the `onInput` handler only removes entries from `issues`, so a field's `errors` entry stays after the user fixes it until the parent clears it. **Fix:** document that the caller owns `errors` and must clear it, or track dismissed keys locally.
- **[low][docs]** Props table omits the element props — `packages/ui/docs/form.md:9` — `Form` forwards all `<form>` attributes (`id`, `className`, `action`, `ref`) but the table lists only the five custom props, and it does not say that `onSubmit` replaces the native handler and runs only after `preventDefault`. **Fix:** add a sentence saying other `<form>` props are forwarded and describing the `onSubmit` contract.
- **[low][docs]** Demo never shows the unsaved-changes warning clearing — `apps/docs/src/examples/form.tsx:20` — the example enables `warnOnUnsavedChanges` but has no comment or reset, so readers cannot see that a successful submit clears the prompt. **Fix:** add a comment in the example, or reset the form on save to demonstrate it.

**Round 1 follow-up:** 1 of 9 earlier findings fixed. Still open: double submit while pending; dirty cleared after edits made during submit; native reset leaves form dirty; dirty and unsaved-change behaviour untested; `onDirtyChange` fires per keystroke; server errors do not move focus; docs props table incomplete; demo does not show the unsaved-changes warning clearing. (Fixed: demo button label translation, since `Button` now wraps string children.)

## grouped-select

Searchable single select with grouped options and descriptions, a thin wrapper over SearchSelect. Verdict: usable, but the closed trigger still renders the two-line description and the docs, demo and tests lag behind.

- **[medium][layout]** Two-line description rendered inside the fixed-height trigger — `packages/ui/src/grouped-select.tsx:22` — The default `renderOption` is also used for the closed trigger (`packages/ui/src/search-select.tsx:96`), so the label plus `text-xs` description stacks inside a control whose height is fixed by `sizes[size]` (`search-select.tsx:12,90`). Two lines may clip or overflow the control. **Fix:** in the trigger render only the label (pass a separate trigger renderer or a flag) and keep the description for the popup only.
- **[low][layout]** Long label without a description does not ellipsize — `packages/ui/src/search-select.tsx:93` and `packages/ui/src/grouped-select.tsx:37` — When the option has no description the label is a bare text node directly inside the flex container that carries `truncate`. `text-overflow` does not apply to flex items, so a long label overflows the trigger instead of truncating. **Fix:** wrap the label in `<span className="min-w-0 truncate">` at `grouped-select.tsx:37` (and the matching plain-label path in SearchSelect).
- **[low][translate]** Truncated text has no full-text fallback — `packages/ui/src/grouped-select.tsx:33-34` — `truncate` hides overflow with no `title`, and translated text is often longer, so users cannot read the cut-off option or description. **Fix:** add `title={typeof description === 'string' ? description : undefined}` to the spans, or drop `truncate` in the popup and allow wrapping.
- **[low][docs]** Props table omits inherited props and the `labels` prop — `packages/ui/docs/grouped-select.md:7-12` — The table lists five props, but the component accepts all of `SearchSelectProps` (`labels`, `searchLabel`, `clearLabel`, `size`, `name`, `invalid`, `loading`, `onSearchChange`). Consumers cannot discover the per-instance string override from this page. **Fix:** add a row for `...SearchSelectProps` and list `labels`, `size` and the deprecated `searchLabel` and `clearLabel` (marked deprecated, pointing to `labels.search` and `labels.clear`).
- **[low][docs]** Demo has no form wiring — `apps/docs/src/examples/grouped-select.tsx:21` — The example uses only `aria-label` and never shows `name`, `required` or `invalid`, so the form-submission path is undocumented. **Fix:** add `name="plan"` to the example, or a one-line note on form submission in the reference page.
- **[low][test-coverage]** Only the happy path is tested — `packages/ui/test/grouped-select.test.tsx:12-23` — The single test covers selection and clear. Nothing covers the description rendered in the trigger, a custom `renderOption`, `clearable={false}` (no Clear button), or a value missing from `options`. **Fix:** add one test each for `clearable={false}` (no Clear button) and for a custom `renderOption`.

**Round 1 follow-up:** 0 of 5 earlier findings fixed (the diff for this component is empty). Still open: two-line description in the trigger; truncated text with no full-text fallback; props table omits inherited props; demo has no name or form wiring; only the happy path is tested.

## heading

Small Kanit heading wrapper with a decorative red stop; sound for static text, with a translate gap for dynamic children and a few punctuation and size-precedence edge cases. Verdict: usable, minor fixes.

- **[medium][translate]** Dynamic children are a bare text node next to the stop span when `muted` is not set — `packages/ui/src/heading.tsx:43` — the `<span>` wrap only applies when `muted` is passed, so `<Heading>{count} items</Heading>` renders a loose text node beside the element sibling. When the page is machine-translated and the text changes, React can fail to find the moved node. **Fix:** always render `{children}` inside its own `<span>` (keyed when it swaps) and drop the conditional.
- **[low][bug]** `size` is silently ignored when `display` is set — `packages/ui/src/heading.tsx:41` — the ternary checks `display` first, so `<Heading display size="sm">` drops the size with no warning, and the docs do not say so. **Fix:** let `size` win when both are passed, or document that `display` takes precedence.
- **[low][bug]** Stop-dot heuristic misses non-ASCII and localised punctuation — `packages/ui/src/heading.tsx:37` — the regex only matches `. ? ! :`, so a title ending in `。 ？ ！ ：` or Arabic `؟` gets a second red dot. **Fix:** extend the class to `[.?!:。？！：؟]`.
- **[low][bug]** Stop heuristic is skipped for non-string children — `packages/ui/src/heading.tsx:37` — `<Heading><em>now!</em></Heading>` renders `now!.` because only plain strings are inspected. **Fix:** document it as a known limit, or pass `stop={false}` in that case in the docs.
- **[low][docs]** Docs omit the `display`/`size` precedence and that other element props are forwarded — `packages/ui/docs/heading.md:10` — the `display` row says it replaces the `as` size but not that it wins over `size`, and `className`/`ref`/other props pass through without a note. **Fix:** add "takes precedence over `size`" to the `display` row and a line that other element props are forwarded.

**Round 1 follow-up:** 0 of 5 earlier findings fully fixed. Still open: translate for children without `muted` (only the muted path was wrapped in `<span>`, at `packages/ui/src/heading.tsx:43`); `size` ignored with `display`; stop regex ASCII-only; stop skipped for non-string children; docs omit `display`-over-`size` precedence.

## hooks

Small, well-scoped React hooks with sound core logic and basic tests; no regressions from round 1 changes (the diff is empty), and the remaining issues are one async race in `useCopy`, a docs gap on `useDiscardGuard`, and the round-1 polish items, none fixed yet.

- **[medium][bug]** `useCopy` can show a stale result when copies overlap — `packages/ui/src/hooks.tsx:51-53` — `copy()` writes the status after each `await` with no request ordering. If copy A is still pending when copy B succeeds, and A then rejects, the status flips to `'failed'` and the reset timer restarts even though the latest copy worked. **Fix:** keep a counter ref, increment it per call, and only set status and the timer when the call's id is still the latest.
- **[medium][docs]** `useDiscardGuard` docs imply more coverage than it has — `packages/ui/docs/hooks.md:16` and `packages/ui/src/hooks.tsx:62-63` — the guard only uses `beforeunload`, so in-app navigation (Next.js or other client routers, link clicks) is not blocked, but the docs only say "leaving the page". **Fix:** state in the docs and JSDoc that in-app route changes are not intercepted and need the app's own router guard.
- **[medium][translate]** Dynamic text is a sibling of static text in the demo — `apps/docs/src/examples/hooks.tsx:18` — `Searching for: {query || 'nothing yet'}` puts two text nodes in one `<p>`; after browser translation the static part is wrapped and the dynamic node can go stale. **Fix:** `<p className="text-sm">Searching for: <span key={query}>{query || 'nothing yet'}</span></p>` or one span around the whole sentence.
- **[medium][a11y]** Copy result is never announced — `apps/docs/src/examples/hooks.tsx:32` — the button label changes to "Copied" or "Copy failed", but focus stays on the button and no live region exists, so screen-reader users get no feedback. **Fix:** render the status in a visually hidden `role="status"` element beside the button.
- **[low][bug]** Reset timer is scheduled after unmount — `packages/ui/src/hooks.tsx:52-53` — if the component unmounts while `writeText` is pending, the cleanup on line 41 has already run, so the timer set on line 53 is never cleared. **Fix:** track mounted state in a ref and skip scheduling when unmounted.
- **[low][bug]** Media query subscription is recreated every render — `packages/ui/src/hooks.tsx:24-28` — the inline subscribe function changes identity on each render, so `useSyncExternalStore` unsubscribes and resubscribes every time. **Fix:** `useCallback((notify) => {...}, [query])`.
- **[low][a11y]** "All" checkbox has no indeterminate state — `apps/docs/src/examples/hooks.tsx:44` — with a partial selection it shows unchecked. **Fix:** set `indeterminate` through a ref when `0 < selected.size < ids.length`.
- **[low][docs]** Demo metadata lists `useDiscardGuard` and `toggleIn`, but no example uses them — `apps/docs/src/examples/hooks.tsx:9` — **Fix:** add a small dirty-form example, or drop the names from the description.
- **[low][completeness]** No test for overlapping copies or unmount during copy — `packages/ui/test/hooks.test.tsx:39` — the race above would pass the current test. **Fix:** add a test that resolves two copies out of order and checks the final status.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: demo sibling text breaks translation (`examples/hooks.tsx:18`); copy result not announced (`examples/hooks.tsx:32`); reset timer scheduled after unmount (`hooks.tsx:47-53`); media query subscription recreated per render (`hooks.tsx:24-28`); "All" checkbox lacks indeterminate state (`examples/hooks.tsx:44`); metadata lists examples that do not exist (`examples/hooks.tsx:9`).

## icon-button

A thin Button wrapper with a required `aria-label` and an automatic tooltip; the code is small and has no RTL, colour or default-string issues, but the disabled/loading tooltip gap and the docs and test gaps from round 1 are still open.

- **[medium][bug]** Tooltip cannot open on a disabled or loading IconButton — `packages/ui/src/icon-button.tsx:37` — the tooltip trigger is the Button, and Button sets the native `disabled` attribute when `loading` or `disabled` is true (`packages/ui/src/button.tsx:63`, `:71`). Disabled buttons get no pointer events and are skipped by Tab, so neither a sighted mouse user nor a keyboard user gets the label. **Fix:** when `props.disabled || props.loading`, wrap the trigger in a focusable `<span>` (or use `aria-disabled` instead of `disabled` for this case), or document that disabled icon buttons show no tooltip.
- **[low][completeness]** Tooltip placement and delay cannot be set — `packages/ui/src/icon-button.tsx:34-37` — `IconButton` swallows `tooltip` and renders `<Tooltip content=...>` with defaults, so a consumer near a screen edge or in a toolbar cannot pass `side`, `align` or `delay`, which `Tooltip` accepts (`packages/ui/src/tooltip.tsx:28`). **Fix:** add `tooltipSide` / `tooltipAlign` props (or accept a `tooltipProps` object) and forward them to `Tooltip`.
- **[low][test-coverage]** Disabled, loading, `size="xs"` and `tone="danger"` are untested — `packages/ui/test/buttons-display.test.tsx:21` — the only IconButton test checks the absent `title` and the `tooltip` wrapping. **Fix:** add one test that a disabled IconButton still exposes its name, and one class check each for `xs` and `tone="danger"`.
- **[low][docs]** `size="xs"` and `loading` are not shown in the demo — `apps/docs/src/examples/icon-button.tsx:39` — `SizesExample` shows only sm, md and lg, while `packages/ui/docs/icon-button.md:5` documents `xs` as the 28px table action. **Fix:** add an `xs` IconButton to `SizesExample` and a `LoadingExample` note in the reference page.
- **[low][translate]** Tooltip text is taken from `aria-label`, so it is not translated with the page source — `packages/ui/src/icon-button.tsx:37` — `props['aria-label']` is an attribute and translators do not rewrite it, so the popup text is translated only if the translator catches the popup after it opens. **Fix:** document that translated apps must pass a translated `aria-label` or a `tooltip` node.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: tooltip on disabled or loading IconButton; loading and disabled test coverage; `xs` and `loading` missing from the demo; tooltip text from `aria-label` not translatable.

## icon-picker

Searchable icon dialog with a working `labels` prop and deprecated aliases; the core is sound, but round 1 a11y, docs and perf items are all still open. Verdict: usable, needs the round 1 fixes plus the brand-loading fix below.

- **[medium][bug]** Failed brand chunk is cached and never reported — `packages/ui/src/icon-picker.tsx:83-84` and `:129`. `brands` caches the rejected promise and `void loadBrands().then(setBrandSet)` has no `catch`, so a failed chunk load leaves an unhandled rejection and the picker silently shows only lucide icons until a full reload. **Fix:** in `loadBrands`, `.catch(() => { brands = undefined })` and rethrow or swallow it in the effect.
- **[low][bug]** Punctuation-only search matches everything — `packages/ui/src/icon-picker.tsx:137` and `:142`. `normalize` strips non-alphanumerics, so a query like `"+"` or `"-"` normalizes to `""`, and `"".includes` is true for every option. **Fix:** return no matches when `q` is empty but `query` is non-empty.

**Round 1 follow-up:** 0 of 7 earlier findings fixed. Still open: lucide aria-labels are raw export names (`label()` at `icon-picker.tsx:135`); empty text and "Showing X of Y" are not in a persistent live region (`:169`, `:204-208`); no `disabled`, `className` or `name` props; docs still say "lucide icons only" and list `moreText` under Strings (`docs/icon-picker.md:5,15`); brand captions lack `translate="no"` (`:195`); the trigger still has a bare `{l.trigger}` text node beside an element (`:160`); catalogue rebuilt every render without memo (`:139-141`).

## image-crop-dialog

Crop, zoom and re-encode dialog on react-easy-crop; the save path and labels wiring are sound, but the reopen-with-same-file bug and the missing behaviour tests from round 1 are still open.

- **[medium][bug]** Reopen with the same file reuses a revoked object URL — `packages/ui/src/image-crop-dialog.tsx:161` — the effect cleanup revokes `url`, but `loaded` (set at line 151) is never cleared, so `ready` (line 170) stays true when `open` flips back on with the same `File`. The Cropper gets the dead `loaded.src` and the previous `areaPixels` keeps Save enabled until the new load resolves; a Save in that window fails with `loadError`. **Fix:** call `setLoaded(null)` and `setAreaPixels(null)` at the top of the load effect so `ready` is false until the fresh URL has loaded.
- **[low][completeness]** `title` and `hint` are flat overrides but not marked deprecated — `packages/ui/src/image-crop-dialog.tsx:38-39` — the three siblings at lines 41-51 carry `@deprecated` and point to `labels`, while the doc comment at line 54 says all five flat props override `labels`. The API is inconsistent about which flat props are the preferred form. **Fix:** mark `title` and `hint` `@deprecated` (use `labels.title` / `labels.hint`), or document them as the primary API and drop the deprecations on the others.
- **[low][docs]** Reference table presents deprecated props as primary — `packages/ui/docs/image-crop-dialog.md:15` — `confirmLabel`, `cancelLabel` and `zoomLabel` sit in the main table with no deprecation mark, and the table still omits defaults (`aspect` 1, `cropShape` 'round', `maxDimension` 1000, `maxBytes` 1 MiB, `outputType` 'image/jpeg', `outputFileName` 'image.jpg', `minZoom` 1, `maxZoom` 3). **Fix:** mark those three rows deprecated in the table and add a Default column.
- **[low][bug]** Load effect reads labels without listing them as deps — `packages/ui/src/image-crop-dialog.tsx:148-165` — `l.loadError` and `l.readError` are read inside the effect while the `eslint-disable` at line 165 hides the missing deps, so a later locale or label change is ignored until the file changes. **Fix:** store the labels in a ref like `onErrorRef`, or add them to the deps with memoised labels.

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: reopen with same file uses a revoked object URL; core save/error behaviour has no test (the only test in `packages/ui/test/picker-dialogs.test.tsx:22` renders and checks labels); reference table omits defaults; result live regions in `apps/docs/src/examples/image-crop-dialog.tsx:32-40` are mounted conditionally; load effect captures stale labels.

## image-tile

Square image with initial-letter fallback and optional upload overlay; the `labels` wiring is correct and the fallback logic is sound, but there are a few gaps. Round 1 items are all still open. Overall verdict: usable, with minor gaps.

- **[medium][bug]** A failed `src` is never retried — `packages/ui/src/image-tile.tsx:33` — `failed` stores the URL and `showImage` (line 35) compares against it, so once an URL errors it stays on the initial even if the same URL becomes available later (e.g. after a re-upload to the same storage path). **Fix:** clear the failure when `src` changes or when `onUpload` fires, or key the image on a cache-busting value the consumer controls.
- **[low][completeness]** The `labels` prop has no test — `packages/ui/test/image-tile.test.tsx:5` — the only test uses neither `labels` nor the deprecated `uploadLabel`, so the new per-instance override and its precedence over `LabelsProvider` are unverified. **Fix:** add a case that passes `labels={{ upload: 'Change logo' }}` and asserts the button's accessible name.
- **[low][a11y]** Small tiles give a 32px upload target — `packages/ui/src/image-tile.tsx:9` — with `size="sm"` the whole tile is the button at `size-8` (32px), below the 44px touch-target guidance that the rest of the library tends to follow. **Fix:** for `sm`, either document that touch users should use a larger size or enlarge the hit area with a padding/pseudo-element that does not change the visual size.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: upload overlay hidden until hover (`image-tile.tsx:69`); empty name gives an unnamed `role="img"` (`image-tile.tsx:48`); no disabled/busy state on upload; only one test; docs props table omits `className`, `accept="image/*"` and hover-only overlay; demo lacks `src={null}`/broken-URL example.

## inline-edit

Click-to-edit text with Save/Cancel; the round-1 rename (`onValueChange`) and `labels` prop landed cleanly, but none of the six round-1 defects are fixed, so the verdict is still "usable, with translation and focus gaps".

- **[medium][a11y]** Edit button invisible on touch tablets — `packages/ui/src/inline-edit.tsx:114` — the pencil is `opacity-0` and only revealed by `group-hover`, `focus-visible`, or `max-sm:opacity-100`. On tablets (640px and up) without hover, the button stays invisible while still clickable, so users cannot discover how to edit. **Fix:** replace `max-sm:opacity-100` with `[@media(hover:none)]:opacity-100` (or `pointer-coarse:opacity-100`) so touch devices always show it.
- **[medium][completeness]** Key behaviours have no test — `packages/ui/test/inline-edit.test.tsx:7` — the file has only three tests (Enter/Escape, error stays open, IME). Nothing covers the `labels` prop or its precedence, the deprecated aliases (`editLabel`, `saveLabel`, `cancelLabel`, `errorText`), `renderInput` receiving `InlineEditInputProps`, the disabled-while-pending state, or the Edit button's accessible name. **Fix:** add one test per item: render with `labels={{ save: 'Speichern' }}`, a `renderInput` spy asserting the props, and a pending promise asserting disabled controls.
- **[low][docs]** Documented `labels` keys omit `placeholder` — `packages/ui/docs/inline-edit.md:22` — the paragraph lists keys `edit`, `save`, `cancel`, `error`, but `packages/ui/src/labels.tsx:133` also defines `inlineEdit.placeholder`, and the table row for `placeholder` (line 12) does not mention it. **Fix:** add `placeholder` to the key list and state which of the `placeholder` prop or `labels.placeholder` wins.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: error text is a bare text child under `role="alert"` (now `inline-edit.tsx:152-154`, not 137), so browser translation can break React's removal; focus is lost to `<body>` after Save, Cancel or Escape; no `disabled` or `name` prop; truncated value has no `title` (`inline-edit.tsx:108`); Save calls `onSave` even when the draft is unchanged (`inline-edit.tsx:81`); docs do not mention the textarea Enter exception.

## input

Text input wrapper over native `<input>` with type presets, leading/trailing adornments and Field wiring; the `labels` prop is wired correctly, but none of the three round-1 findings has been addressed and the docs note for `labels` is incomplete.

- **[medium][a11y]** Adornment text is not in the accessible name — `packages/ui/src/input.tsx:78-82` — `leading`/`trailing` render as plain sibling spans outside the `<input>`, so the docs' own example (`apps/docs/src/examples/input.tsx:51`, `aria-label="Amount"` with `trailing="USD"`) is announced as "Amount" only; the unit is never read. **Fix:** document that units belong in the label or `aria-describedby`, and change the example to `aria-label="Amount in USD"`.
- **[low][docs]** `labels` note omits the email key — `packages/ui/docs/input.md:20` lists only `urlPlaceholder`, but `packages/ui/src/labels.tsx:103` also defines `emailPlaceholder`, which `input.tsx:39` reads. **Fix:** list both keys, `emailPlaceholder` and `urlPlaceholder`, and state that the `email`/`url` placeholders in the table at `packages/ui/docs/input.md:14` come from them.
- **[low][completeness]** No test for the `labels` prop or the preset placeholders — `packages/ui/test/form-controls.test.tsx:80-115` covers `autoComplete` and adornments but never asserts that `labels={{ urlPlaceholder }}` changes the `type="url"` placeholder or that `LabelsProvider` is overridden by it. **Fix:** add one render test asserting the placeholder from `labels` wins over the provider.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: adornment text missing from accessible name (medium); docs placeholder drift, now partly updated but still hard-coded in the table at `packages/ui/docs/input.md:14`; bare `USD` text in the example at `apps/docs/src/examples/input.tsx:51` not marked `translate="no"`.

## kanban-board

Controlled drag-and-drop columns with a keyboard pick-up mode and a per-card move menu; the round 2 fixes for RTL arrows, logical positioning and the column title are in, but the keyboard pick-up still acts on the wrong card and self-drop still moves a card to the end, so it is not ready to ship.

- **[medium][a11y]** Card group has no accessible name — `packages/ui/src/kanban-board.tsx:198` — `role="group"` with only `aria-roledescription` and `aria-describedby` gives screen readers "draggable item" with no name, so a user tabbing across cards cannot tell which card is focused until they read the content. **Fix:** Add `aria-label` from the item (a `label` or `title` field on `T`, or a new optional `getLabel` prop) and keep the hint in `aria-describedby`.
- **[medium][a11y]** Move-menu button is 28px on touch — `packages/ui/src/kanban-board.tsx:218` — `IconButton size="xs"` renders the compact 28px row action (`packages/ui/src/icon-button.tsx:23`), below the 44px touch target, and it is the only pointer-coarse affordance for moving a card. **Fix:** Use `size="sm"` or add `pointer-coarse:size-11` on the trigger.
- **[medium][completeness]** No test for the keyboard and drop edge cases — `packages/ui/test/kanban-board.test.tsx:17-56` — the suite covers one keyboard move, Escape, meta, the move menu and `moveMenu={false}`. Nothing checks the pick-up-then-focus-another-card bug, dropping a card on itself, RTL arrow mapping, or the `ref` forwarding. **Fix:** Add a case for each; the first two will fail today and document the round 1 bugs.

**Round 1 follow-up:** 2 of 7 earlier findings fixed (RTL physical classes at lines 186 and 213 now `ms-auto` / `end-1`; column title wrapped in `<span>` at line 185; the arrow-key RTL mapping at lines 115-117 is also done, which was not in round 1). Still open: keyboard drop acts on the focused card (line 105, `item.id` instead of `kb.id`); dropping a card on itself moves it to the end (line 141, no `stopPropagation`); consumer `ref` is overridden (line 149); hard-coded "draggable item" roledescription (line 200, no `cardRole` label); pending refocus can steal focus later (lines 72-76).

## labels

Central default-string dictionary with `LabelsProvider`, `useLabels` and `dir` support; the mechanism is sound, but the round 1 translation and i18n gaps are mostly still open and the docs demo lags the new per-instance `labels` rule.

- **[low][docs]** Header comment describes the wrong call shape — `packages/ui/src/labels.tsx:7` — it says components call `useLabels('<ns>', { ...labels, ...legacy flat props })` as one object, but the signature is `useLabels(ns, overrides, legacy)`. Readers copying the comment will pass the wrong arguments. **Fix:** change the comment to `useLabels('<ns>', labels, { ...legacyFlatProps })`.
- **[low][docs]** Example never shows the per-instance `labels` prop — `apps/docs/src/examples/labels.tsx:13` — the docs now name `labels` on each component as the main per-instance override, but the demo only uses a provider and a hard-coded `'optional (de)'` string. **Fix:** add one example with `<Field label="Company" optional labels={{ optional: 'optional' }}>` (or another component that takes `labels`) so the second override path is visible.
- **[low][completeness]** Provider keeps `undefined` overrides, unlike `useLabels` — `packages/ui/src/labels.tsx:275` — the provider loop spreads `strings` without skipping `undefined`, while `useLabels` (line 287) skips them. **Fix:** add `if (value !== undefined)` in the provider loop as well.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: avatar group label uses `Intl.ListFormat('en')` and English "and N more" (`packages/ui/src/labels.tsx:16`); dataset count pluralisation hard-codes English (`packages/ui/src/labels.tsx:69`); provider keeps `undefined` values (`packages/ui/src/labels.tsx:275`); docs do not list function-label signatures or the `{value}` convention; English plural still inside the bulk summary (`packages/ui/src/labels.tsx:24`). The bulk summary's mixed text-node problem is fixed (wrapped in spans), and `qrCodeDialog.alt` still uses string `.replace('{value}', ...)` (`packages/ui/src/qr-code-dialog.tsx:135`).

## linkify

Small, safe plain-text linkifier (http(s) URLs and emails only, no unsafe hrefs) that is sound; the open items are a translate-safety gap on link text, one URL-trimming edge case, and docs/test gaps, all low to medium.

- **[low][bug]** Trimming can leave an empty-host URL — `packages/ui/src/linkify.tsx:27` — `trimUrl` (lines 11-19) strips trailing punctuation down to the scheme, so `https://.` or `https://)` becomes a link with `href="https://"`. The match is an http(s) URL, so no unsafe scheme gets through, but the output is a broken link. **Fix:** after `trimUrl`, if `value` is no longer longer than `https://` (or `http://`), push it as a text part instead of a link.
- **[low][translate]** URL and email link text is not protected from browser translation — `packages/ui/src/linkify.tsx:53` — the `<a>` has no `translate="no"`, so a translator can rewrite addresses and handles inside the link. **Fix:** add `translate="no"` to the `<a>` element.
- **[low][completeness]** Trimming edge cases have no test — `packages/ui/test/linkify-sparkline.test.tsx:17` — the tests cover balanced and unbalanced parentheses but not `https://.`, `https://)`, or `linkClassName` being applied. **Fix:** add one assertion each for the empty-host case and for `linkClassName` on the rendered `<a>`.
- **[low][docs]** Demo does not show `linkClassName` — `apps/docs/src/examples/linkify.tsx:8` — the documented prop has no example. **Fix:** add a second example that passes `linkClassName`.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (plain-text parts now render as `<span>`, `linkify.tsx:51`). Still open: `translate="no"` on link text; middle-click (`auxclick`) not stopped from bubbling to clickable rows (`linkify.tsx:57`, only `onClick` stops propagation; row code not checked here); empty-host URL trimming; no wrapper or className option on the plain-text parts (documented as a consumer concern, so low); demo lacks `linkClassName`.

## list-state

Small state switcher plus selection bar, mostly sound, but the `error` Error-object crash from round 1 is still there and the new `labels` prop is wired without tests. Verdict: needs fixes before use.

- **[high][bug]** Error objects still crash the error state — `packages/ui/src/list-state.tsx:52` — `typeof error === 'boolean' ? undefined : error` passes an `Error` instance as `message`, and `LoadError` renders it as a child (`packages/ui/src/load-error.tsx:79`), so React throws on the first failed fetch. **Fix:** `error instanceof Error ? error.message : typeof error === 'boolean' ? undefined : error`.
- **[medium][a11y]** Selection count is not announced on 0→1 — `packages/ui/src/list-state.tsx:90` — the `aria-live="polite"` span mounts together with the bar, and live regions that appear with their content are not reliably announced. **Fix:** keep a `role="status"` container mounted and render the bar content inside it (or hide the bar visually instead of unmounting it).
- **[medium][completeness]** No behaviour tests — `packages/ui/test/coverage.test.ts:77` — the only hit is a sibling-import pair assertion; nothing covers loading/error/empty precedence, the `Error` message mapping, the `floating` class, the 0-count null render, or the new `labels` override. **Fix:** add a small test file for those branches.
- **[medium][completeness]** `ListState` has no `className` and cannot be styled — `packages/ui/src/list-state.tsx:28` and `:56`/`:58` — the frame wrapper has hard-coded classes, while `SelectionBar` accepts `className`. **Fix:** add `className?: string` and merge it with `cn()` onto the frame wrapper.
- **[low][bug]** `emptyState={null}` cannot suppress the default — `packages/ui/src/list-state.tsx:55` — `??` treats `null` as absent and renders the default EmptyState. **Fix:** `emptyState !== undefined ? emptyState : <EmptyState title={emptyTitle ?? l.emptyTitle} />`.
- **[low][a11y]** Clear button is a text-only target — `packages/ui/src/list-state.tsx:94` — no padding or min height, so the tap area is about one text line on touch screens. **Fix:** add `px-2 py-1.5` or `min-h-8` to the button class.
- **[low][docs]** Docs example passes an Error as `error` — `packages/ui/docs/list-state.md:8` — `error={error}` (typical query error) hits the crash above, and the prop text says only "string or node" is accepted. **Fix:** document `error={error?.message}` or accept Error objects (see the high finding).
- **[low][docs]** Docs page still describes the old `labels` shape — `packages/ui/docs/list-state.md:12` — line 12 lists `labels` as `{ selected, clear }`, while line 20 says the keys are `emptyTitle`, `loading`, `selected`, `clear`; the prop list on line 5 does not mention `labels` at all, and the demo in `apps/docs/src/examples/list-state.tsx` never shows it. **Fix:** make line 12 point to the full key list and add `labels` to the line-5 prop list.

**Round 1 follow-up:** 0 of 7 earlier findings fixed. Still open: Error objects crash the error state; selection count live region lost on mount; no behaviour tests; no className on ListState; Clear button small target; `emptyState={null}` cannot suppress default; docs example passes Error object.

## load-error

Small, correct block and inline "could not load" state with optional retry; the `labels` wiring is sound, but the compact separator is still hard-coded English, the docs list of label keys is incomplete, and tests cover only the compact variant.

- **[medium][docs]** `labels` key list omits `title` — `packages/ui/docs/load-error.md:5` — the doc says keys are `message`, `retry`, yet `useLabels('loadError', ...)` also supplies `title` (`packages/ui/src/labels.tsx:150`) and `LoadError` reads `l.title` (`packages/ui/src/load-error.tsx:39`). Users will not know they can override the default title per instance. **Fix:** change the key list to `title`, `message`, `retry` and add a `labels={{ title: '...' }}` example.
- **[medium][translate]** Hard-coded `:` separator in compact mode — `packages/ui/src/load-error.tsx:47` — the literal `: ` joins title and message with English punctuation and word order, which translates poorly and cannot be overridden via `labels`. **Fix:** add a `separator` key to the `loadError` namespace (or drop the join and document that `title` and `message` are full sentences), then render it through `l.separator`.
- **[medium][completeness]** Block mode and label overrides untested — `packages/ui/test/display-parity.test.tsx:60` — only the compact variant is tested (text, `role="alert"`, retry click). Nothing asserts block-mode retry rendering, `retryLabel` or `labels.retry` overriding the button text, or that `title` falls back to the namespace default. **Fix:** add one render test each for the block variant and for `labels={{ retry: '...' }}`.
- **[low][a11y]** Compact retry target is small — `packages/ui/src/load-error.tsx:56` — the inline `text-xs` underlined button has no minimum hit area, which is hard to tap on touch screens. **Fix:** add `inline-flex min-h-6 items-center` to the button class.
- **[low][bug]** Caller `role` overrides the live region — `packages/ui/src/load-error.tsx:43` and `:67` — `{...props}` is spread after `role="alert"`, so passing `role` silently removes the announcement. **Fix:** move `role="alert"` after `{...props}` in both branches.
- **[low][docs]** `LabelsProvider` default mechanism not documented — `packages/ui/docs/load-error.md:5` — the page says the labels precedence is defaults, provider, `labels`, but gives no provider example and no note that defaults come from the `loadError` namespace. **Fix:** add one sentence and a short `LabelsProvider` snippet.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (bare text nodes now wrapped in spans at `load-error.tsx:46-48`; the docs `labels` paragraph was added but the LabelsProvider item is still open). Still open: hard-coded `:` separator; tests cover only compact (retry override and block mode untested); compact retry hit area; `role` overridable by props; LabelsProvider not documented.

## markdown-field

Write/Preview Markdown textarea with a length counter; the round 1 translation break is fixed and the tests cover the main paths, but the live region still chatters and an invalid submit from Preview can leave the user with no focus or message.

- **[medium][a11y]** Invalid submit from Preview does not move focus — `packages/ui/src/markdown-field.tsx:65` — `onInvalid` only calls `setTab('write')`. The textarea is hidden while Preview is open, so the browser cannot focus it and shows no message; after the re-render the Write tab appears with nothing focused or announced. **Fix:** after the tab switch, focus the textarea once it is visible (e.g. a ref plus `useEffect`/`requestAnimationFrame` that calls `focus()`), and keep the native validation message reachable.
- **[medium][a11y]** Counter announces every keystroke — `packages/ui/src/markdown-field.tsx:83` — the counter span is `aria-live="polite"`, so each character typed re-announces `n/max`. **Fix:** remove `aria-live` from the counter and render the over-limit message once in a visually hidden `role="status"` element when `over` flips to true.
- **[low][translate]** Count digits are not marked `translate="no"` — `packages/ui/src/markdown-field.tsx:84` — the `${length}/${max}` string is a text node a browser may translate or reformat. **Fix:** add `translate="no"` to the inner `<span>` on line 84.
- **[low][docs]** Empty `<p>` when help is hidden — `packages/ui/src/markdown-field.tsx:81` — `<p>{l.help}</p>` renders unconditionally, so `labels={{ help: '' }}` leaves an empty paragraph in the flex row. **Fix:** render the `<p>` only when `l.help` is truthy.
- **[low][test-coverage]** No test for `labels.help: ''` or for `previewProps` — `packages/ui/test/markdown-field.test.tsx:1` — the docs advertise both, but nothing asserts the syntax line disappears or that `previewProps` reaches the Markdown preview. **Fix:** add two small assertions to the existing test file.

**Round 1 follow-up:** 1 of 3 earlier findings fixed. Still open: counter `aria-live` noise (now medium, line 83); empty help paragraph (line 81). Fixed: counter text nodes not wrapped (line 84 and 85 now in their own spans).

## markdown

Safe GFM renderer (raw HTML off, remote images blocked by default, off-site links get `noopener noreferrer nofollow`) with four open defects and one docs gap. Verdict: security posture is sound; needs a small fix pass before it meets the round-2 rules.

- **[medium][bug]** Image renderer is a new component type on every render — `packages/ui/src/markdown.tsx:113` (factory at `:89`) — `imageRenderer(allowImagesFrom)` runs inside `Markdown` each render, so React sees a new `img` component type and remounts every image whenever the parent re-renders (flicker, re-decode, lost load state). **Fix:** `useMemo(() => ({ ...components, img: imageRenderer(allowImagesFrom), ...overrides }), [allowImagesFrom, overrides])`, or hoist the renderer as a module-level function that reads the allow-list from a prop-independent source.
- **[medium][a11y]** Hard-coded English task-list names — `packages/ui/src/markdown.tsx:40` — `aria-label={props.checked ? 'Done' : 'Not done'}` bypasses `useLabels`, and `src/labels.tsx` has no `markdown` namespace (only `markdownField` at `:151`). Consumers must replace the whole `input` renderer to localise it. **Fix:** add a `markdown` namespace with `taskDone` / `taskNotDone` in `src/labels.tsx`, read it via `useLabels('markdown')`.
- **[medium][a11y]** New-tab links give no cue to screen-reader users — `packages/ui/src/markdown.tsx:25` — `target="_blank"` is set silently, so the change of window is not announced (WCAG 3.2.5). **Fix:** when `target` is set, render `<span className="sr-only">{labels.opensInNewTab}</span>` after the children, with the string from the `markdown` labels namespace.
- **[medium][layout]** Wide GFM tables overflow the column — `packages/ui/src/markdown.tsx:53` — `table` is `w-full` with no scroll container, and `break-words` on the root (`:115`) does not constrain table cells, so wide tables push past the reader on narrow screens. Code blocks already scroll (`:48`). **Fix:** wrap the table in `<div className="max-w-full overflow-x-auto">` inside the `table` renderer.
- **[medium][completeness]** Root wrapper accepts no extra props or ref — `packages/ui/src/markdown.tsx:58-73` and `:115` — a consumer cannot pass `id`, `aria-labelledby`, `aria-describedby` or `data-*` to the wrapping `div`. **Fix:** extend `ComponentProps<'div'>` (omit `children`) in `MarkdownProps` and spread the rest onto the root `div` before `className`.
- **[low][docs]** Empty-state demo splits one sentence around nothing — `apps/docs/src/examples/markdown.tsx:57-63` — `<Markdown content="  " />` sits between two text runs, so the page reads "Empty content renders nothing: (nothing here)" and the fragments translate badly. **Fix:** replace with a plain `<p>` describing the behaviour, or a bordered box whose empty output is visibly labelled.

**Round 1 follow-up:** 1 of 7 earlier findings fixed (RTL: blockquote, lists and table headers now use `border-s-2`, `ps-5`, `text-start`). Still open: image renderer recreated each render; hard-coded task-list labels; no new-tab cue for screen readers; wide tables overflow; root takes no extra props; empty-state demo wording.

## menu

Thin styling wrapper over Base UI Menu; sound overall, with two small docs/test gaps and no RTL or translate defects left in the current code.

- **[medium][docs]** Props table omits `className` on MenuContent and `disabled` on MenuItem — `packages/ui/docs/menu.md:11` — the table lists only `side`/`align`/`sideOffset` for MenuContent and only `tone`/`onClick` for MenuItem, while the demo at `apps/docs/src/examples/menu.tsx:83` uses `<MenuItem disabled>`, so consumers cannot discover the disabled item state from the docs. **Fix:** add `className` to the MenuContent row and `disabled` to the MenuItem row (`packages/ui/docs/menu.md:12`).
- **[medium][test-coverage]** Checkbox, radio, submenu and link items have no dedicated test — `packages/ui/src/menu.tsx:69` — menu coverage is incidental (`test/motion.test.tsx`, `theme-toggle`, `social-inputs`, `data-table`), so `onCheckedChange`, `onValueChange`, the indicators and `side="right"` submenus are unverified. **Fix:** add `packages/ui/test/menu.test.tsx` covering those parts through `menuitemcheckbox`/`menuitemradio` roles.

**Round 1 follow-up:** 2 of 4 earlier findings fixed. Still open: menu test coverage gap; docs props table missing `className`/`disabled`.

## modal-footer

Cancel + confirm action row with a working `labels` override and the round-1 translate fix in place; the mobile tab-order issue, the null-label edge case and the demo are still open.

- **[medium][a11y]** Mobile visual order differs from tab order — `packages/ui/src/modal-footer.tsx:57` — `flex-col-reverse` puts the confirm button on top on small screens, but the DOM (and Tab order) is Cancel then confirm, so keyboard users move bottom-to-top relative to what they see. **Fix:** keep DOM order and use `flex-col` with `order-*` on the buttons, or document the trade-off.
- **[medium][completeness]** The new `labels` prop has no test — `packages/ui/src/modal-footer.tsx:37` — `packages/ui/test/modal-footer.test.tsx` never references `labels`, so the wiring `useLabels('modalFooter', labelOverrides)` and the `cancel` override are untested. **Fix:** add a test that renders `<ModalFooter onCancel={() => {}} labels={{ cancel: 'Zrušit' }} />` and asserts the button name.
- **[low][bug]** `confirmLabel={null}` renders an empty confirm button — `packages/ui/src/modal-footer.tsx:65` — the check is `confirmLabel !== undefined`, so `null` still renders a button with no text. **Fix:** use `confirmLabel != null && confirmLabel !== ''`.
- **[low][docs]** Demo error shows before any save and never clears on success — `apps/docs/src/examples/modal-footer.tsx:26` — `error={saving ? undefined : 'Could not save. Try again.'}` shows the error on first render, and `saving` is set true and never reset after a success. **Fix:** add a `failed` state, set it in `onConfirm`, and pass `error={failed ? '…' : undefined}`.

**Round 1 follow-up:** 2 of 5 earlier findings fixed. Still open: mobile tab order vs visual order; `confirmLabel={null}` renders an empty button; demo error shows on first render. (Fixed: confirm label is now wrapped via Button's keyed span; the Cancel default is now documented as the `labels` key `cancel`.)

## month-calendar

Keyboard-navigable month grid with RTL-aware arrow keys and a fixed translate fix; the component is usable on desktop, but event information is still unreachable on small screens and the docs and dot view still disagree with the code.

- **[high][a11y]** Events are invisible to screen readers and touch users below `sm` — `packages/ui/src/month-calendar.tsx:242` — the chip list sits in `hidden ... sm:flex` (display:none below sm, so it leaves the accessibility tree), and the dot view at `:271` is `aria-hidden="true"`. On phones the day button only reads the date, so event labels and `onSelectEvent` are unreachable. **Fix:** put the event count and labels into the day button's `aria-label`, or render a visually hidden event list per day below `sm`, and give the dot view a touch-selectable list (sheet or list) so `onSelectEvent` works on mobile.
- **[medium][rtl]** Previous/next glyphs do not mirror — `packages/ui/src/month-calendar.tsx:188` and `:194` render `‹` and `›` with no `rtl:` variant, so in RTL the "previous" arrow points left, against the reading direction. **Fix:** add `rtl:rotate-180` to both `<span aria-hidden="true">` elements.
- **[medium][bug]** SSR hydration mismatch from render-time `new Date()` — `packages/ui/src/month-calendar.tsx:113` (default month) and `:153` (`today`) run during render. A server in UTC and a viewer in another zone can pick different months or days near a boundary, so the markup differs and hydration warns. **Fix:** accept a caller-supplied default month, or compute `today` and the default month in an effect after mount.
- **[medium][bug]** Dot view ignores `maxEvents` — `packages/ui/src/month-calendar.tsx:272` hard-codes `dayEvents.slice(0, 3)`, so `maxEvents={1}` still renders three dots per day. **Fix:** slice to `maxEvents` (or a documented dot cap constant).
- **[medium][docs]** Docs contradict the code on the default cap and omit props — `packages/ui/docs/month-calendar.md:5` says "up to two event chips", but `month-calendar.tsx:105` defaults `maxEvents` to 3 (the table at line 11 is right). The props table (lines 7-16) has no `className` row (`month-calendar.tsx:52`) and does not say chips are hidden and the dots are not selectable below `sm`. **Fix:** change the sentence to "up to three (`maxEvents`, default 3)", add a `className` row, and add a note on the mobile dot view.
- **[low][bug]** Fragile sort comparator — `packages/ui/src/month-calendar.tsx:148-149` maps all-day events to `-Infinity`, so two all-day entries subtract to NaN, which the sort happens to treat as 0. **Fix:** `(a.allDay === false) - (b.allDay === false) || a.date.getTime() - b.date.getTime()`.
- **[low][completeness]** No test for controlled `month` or the mobile dot view — `packages/ui/test/month-calendar.test.tsx:6-46` covers the default `maxEvents` (line 14 comment), arrow keys and timed sort, but not controlled `month` with `onMonthChange` or the dot view. **Fix:** add one test each.

**Round 1 follow-up:** 1 of 9 earlier findings fixed. Still open: mobile events unreachable (high); docs say two chips per day; docs omit `className` and mobile behaviour; SSR `new Date()` in render; dot view hard-codes 3; event-time/label truncation has no `min-w-0`/`translate="no"` on the time span; comparator relies on `-Infinity` NaN; controlled-month and mobile tests missing. (Fixed: bare event label next to a conditional span is now wrapped in `<span>` at `month-calendar.tsx:256`.)

## multi-select-filter

Checkbox-popover filter with presets, search and a Field wiring; usable and well tested for toggle, count, clear, search and presets, but a few state edge cases and the round 1 items are still open.

- **[low][bug]** Preset with an empty value claims the trigger when nothing is selected — `packages/ui/src/multi-select-filter.tsx:95` — `sameSet([], [])` is true, so a preset such as `{ label: 'None', value: [] }` replaces the `label` trigger text with "None" while the selection is empty. **Fix:** `const preset = active ? presets.find((p) => sameSet(current, p.value)) : undefined`.
- **[low][bug]** `sameSet` ignores duplicates — `packages/ui/src/multi-select-filter.tsx:51` — `sameSet(['a','a'], ['a','b'])` returns true because it only checks membership, so a duplicated value can mark the wrong preset as active and show its label. **Fix:** compare sorted copies, e.g. `const s = (x: string[]) => [...new Set(x)].sort().join('\u0000')` and `s(a) === s(b)`.

**Round 1 follow-up:** 2 of 7 earlier findings fixed (text-left changed to text-start in both places; presets are now covered by a test in filter-pickers.test.tsx). Still open: count text shares a text node with the label (line 128); no `invalid` prop outside a Field; `aria-pressed` on one-shot preset buttons (line 144); demo "All chapters" omits `__none__`; docs props table omits `className`; form submission and disabled are still untested.

## nav-tabs

Tab-styled nav landmark with NavTab links or buttons; small, correct logical classes, no regressions from round 1, and no high-severity defects. Verdict: acceptable, with the same docs and test gaps as before.

No issues found.

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: docs page has no props table (`packages/ui/docs/nav-tabs.md:1`); button/anchor switch has no dedicated test (`packages/ui/src/nav-tabs.tsx:27`); active state is colour-only (`packages/ui/src/nav-tabs.tsx:37`); long translated labels clip in the scroller (`packages/ui/src/nav-tabs.tsx:15`, `:37`); demo `active` is hard-coded (`apps/docs/src/examples/nav-tabs.tsx:8`).

## not-found

A small, correct 404 block; the `labels` prop is wired, but the docs and public types still carry the round 1 gaps. Verdict: fine to ship after the docs fixes.

- **[medium][docs]** Docs list the wrong label keys — `packages/ui/docs/not-found.md:9` — the new line says keys are `description`, `back`, but `title` is a third key used at `packages/ui/src/not-found.tsx:41`, so a consumer cannot discover that the heading is overridable. **Fix:** change the line to list `title`, `description`, `back`.
- **[medium][docs]** No props table — `packages/ui/docs/not-found.md:5` — the page still says "same API as AccessDenied" and never lists `description`, `onBack`, `backRender`, `icon`, `className` or the spread div props; the rule that `backRender` only applies when `backHref` is set is only in a source comment (`packages/ui/src/not-found.tsx:18`). **Fix:** add a props table and state that `backRender` needs `backHref`.
- **[low][completeness]** `children` leaks into the public type — `packages/ui/src/not-found.tsx:9` — `ComponentProps<'div'>` includes `children`, but the JSX children override it, so anything passed as children is silently dropped. **Fix:** `Omit<ComponentProps<'div'>, 'title' | 'children'>`.
- **[low][docs]** Demo uses a dead placeholder link — `apps/docs/src/examples/not-found.tsx:6` — `backHref="#"` shows a back button that goes nowhere, so the demo does not show a real way back. **Fix:** `backHref="/"`.
- **[low][completeness]** No test for the new `labels` prop or the `backLabel` alias — `packages/ui/test/new-display-nav.test.tsx:65` only renders `<NotFound backHref="/" />`, so the override precedence (defaults, provider, `labels`, deprecated `backLabel`) and the `onBack` path are untested. **Fix:** add one assertion that `labels={{ back: 'X' }}` changes the button text and that `onBack` renders a button.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: no props table in docs; `children` leaks into the public type; demo uses `backHref="#"`.

## notification-bell

Bell button with unread badge and popover list; the RTL fixes landed, but the crash on invalid dates, the dropped consumer props on links and the missing open control remain. Verdict: usable for basic cases, needs fixes before wide use.

- **[high][bug]** Invalid `Date` crashes the whole bell — `packages/ui/src/notification-bell.tsx:78` — `item.at.toISOString()` throws `RangeError` for an invalid Date, which unmounts the popover render. **Fix:** guard with `Number.isNaN(item.at.getTime())` and omit the `<time>` (or render the raw string) for invalid dates.
- **[medium][bug]** Link items drop the consumer's own `className` and `onClick` — `packages/ui/src/notification-bell.tsx:86` — `cloneElement` replaces `className` and `onClick` on the `renderLink` element, so a router link's styling or analytics `onClick` is lost. No test covers the `renderLink` path beyond `onSelect` (`packages/ui/test/notification-bell.test.tsx:15`). **Fix:** merge `className` with `cn(cls, el.props.className)` and chain `onClick` (call the element's own handler, then `onSelect`); add a test.
- **[medium][completeness]** Popover cannot be controlled — `packages/ui/src/notification-bell.tsx:39` — only `onOpenChange` is forwarded; no `open`/`defaultOpen`, so a router `renderLink` cannot close the list after navigation from `onSelect`. **Fix:** add `open?`/`defaultOpen?` props, pass them to `<Popover>`, document them, and test closing via `open={false}`.
- **[medium][a11y]** Unread state is conveyed only by a decorative dot and font weight — `packages/ui/src/notification-bell.tsx:74-75` — the dot is `aria-hidden` and no text says "unread", so screen-reader users cannot tell new items apart. **Fix:** add `<span className="sr-only">{labels.unread}</span>` inside the item when `!item.read` and add the `unread` key to `notificationBell` in `packages/ui/src/labels.tsx:163`.
- **[low][a11y]** Count changes are not announced and the count label is English-only — `packages/ui/src/notification-bell.tsx:43` — the count exists only in the button `aria-label` built from a hard-coded `` `${labels.bell} (${unread})` `` pattern, with no live region when it changes while closed. **Fix:** add a `bellWithCount` label with a `{count}` placeholder for the aria-label, and a visually hidden `role="status"` region for changes.
- **[low][translate]** Intl-formatted date is translatable — `packages/ui/src/notification-bell.tsx:78` — the `<time>` text from `toLocaleString` is a formatted value that browser translation can rewrite. **Fix:** add `translate="no"` to the `<time>` element.
- **[low][docs]** Docs omit the `href`-without-`renderLink` fallback and the no-`open` limitation — `packages/ui/docs/notification-bell.md:13` — items with `href` but no `renderLink` silently render as buttons and the `href` is ignored; the page does not say so. **Fix:** document the fallback, and document the controlled-open gap or add the prop.
- **[low][completeness]** No `className` or ref passthrough — `packages/ui/src/notification-bell.tsx:34` — consumers cannot style the wrapper span or reach the trigger for focus or layout. **Fix:** accept `className` for the wrapper span, forward a ref to the `IconButton`, and list both in `docs/notification-bell.md`.

**Round 1 follow-up:** 1 of 10 earlier findings fixed (RTL: `-end-1` and `text-start` now in place). Still open: renderLink drops consumer className/onClick; popover cannot be controlled; unread state not conveyed to screen readers; count aria-label not localisable and no live announcement; `<time>` lacks `translate="no"`; invalid Date crashes; docs omit href fallback and open limitation; no className/ref passthrough.

## number-input

Numeric field with step buttons over Base UI NumberField; logic is sound and the Field wiring and `labels` are correct, but keyboard focus is invisible and the test and docs coverage is thin.

- **[high][a11y]** Text input has no visible focus indicator — `packages/ui/src/number-input.tsx:66` — the input carries `outline-none` and the only focus styling (`focus-visible:outline-focus` in `controlClasses`, field.tsx:46) sits on the Group `div`, which is never focused, so keyboard users cannot see where focus is. **Fix:** remove `outline-none` from the input and add `focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus` (or `has-focus-visible:`) to the Group, or use `focus-visible:outline-none` on the input plus a Group-level ring keyed on `has-[:focus-visible]:`.
- **[low][a11y]** `aria-invalid` on a role-less div — `packages/ui/src/number-input.tsx:57` — `aria-invalid` is not a supported attribute on a generic `div`, so the Group sends a meaningless attribute; the Input at line 65 already carries the real one. The Group's `aria-invalid:border-tone-danger` styling depends on it. **Fix:** pass a `data-invalid` or `invalid` class from the component (`invalid && 'border-tone-danger'`) instead, and drop `aria-invalid` from the Group.
- **[medium][completeness]** Only one test covers the component — `packages/ui/test/number-input.test.tsx:8` — there is no coverage for controlled `value` with `null`, `min`/`max` clamping, `format`, `disabled`, `invalid` (aria-invalid on Input), or `name` submission. **Fix:** add one test each for controlled null, min/max clamping on the buttons, and `invalid` setting `aria-invalid` on the input.
- **[low][docs]** Reference table omits `className`, `aria-label` and the `invalid` semantics — `packages/ui/docs/number-input.md:7` — `aria-label` is required for standalone use but only mentioned in prose, and `className` (applied to the bordered group, not the input) is not documented. **Fix:** add rows for `aria-label` (required outside a Field) and `className`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: input focus indicator (now high, see above); test coverage; docs table rows for `aria-label` and `className`. (RTL step borders fixed: `border-e`/`border-s` at lines 59 and 68.)

## page-header

Small, correct header wrapper with no regressions from the recent changes (the diff is empty and the docs and example use the current prop names); verdict: fine to ship, with one medium completeness gap and the round 1 issues still open.

- **[medium][completeness]** Trailing red full stop cannot be turned off — `packages/ui/src/page-header.tsx:31` — `Heading` defaults to `stop = true`, and PageHeader passes no `stop` prop, so every title renders as "Ada Lovelace." with no opt-out. `docs/page-header.md` does not mention the stop either. **Fix:** add `stop?: boolean` to `PageHeaderProps` and forward it to `Heading` (default true), and note the behaviour in the docs.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: falsy `0` renders a stray "0" (`page-header.tsx:26`, `:35`, `:37` still use `{x && ...}`); description is always wrapped in `<p>` (`page-header.tsx:35`); no test coverage (`packages/ui/test` has no `page-header` or `PageHeader` hits).

## pagination

Page buttons with previous/next, controlled by the caller or via links; the core logic and RTL handling are sound, with one modifier-click defect and one docs gap. Overall verdict: solid, minor fixes.

- **[medium][bug]** Ctrl/Cmd-click on a `renderLink` page also changes the page state — `packages/ui/src/pagination.tsx:73` — `onClick` calls `onPageChange(p)` unconditionally, so a Ctrl/Cmd-click that opens the target in a new tab also moves the current tab's page. **Fix:** in the `onClick` handler, skip `onPageChange` when `e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0`, or call it only when `renderLink` is absent.
- **[low][docs]** `variant` row omits the automatic compact fallback — `packages/ui/docs/pagination.md:12` — the source comment (`packages/ui/src/pagination.tsx:34`) says `compact` is also used when `pageCount` is unknown, but the docs Notes cell only says `compact` is "Page X of Y". **Fix:** add "(also used when `pageCount` is omitted)" to that cell.

**Round 1 follow-up:** 1 of 3 earlier findings fixed. Still open: Ctrl/Cmd-click on `renderLink` also changes page state; `variant` row omits the compact fallback in docs.

## password-input

A small, correct show/hide wrapper over `Input` with sensible autocomplete defaults; the RTL fix landed, but a caller's `trailing` is still silently dropped and the new `labels` contract is only partly tested and documented.

- **[medium][bug]** Consumer `trailing` silently dropped — `packages/ui/src/password-input.tsx:21` — `{...props}` is spread before `trailing={...}` at line 24, so any caller-supplied `trailing` is overwritten with no error, while the type (inherited from `InputProps`) allows it. **Fix:** destructure `trailing` and render `<>{trailing}{toggle}</>`, or use `Omit<InputProps, 'type' | 'trailing'>` in `PasswordInputProps` so the type rejects it.
- **[low][regression]** `labels.hide` is accepted but never rendered — `packages/ui/src/password-input.tsx:9` and `:14` — the type and `useLabels` merge carry `hide`, but nothing reads `labels.hide`; the docs say it is "kept for compatibility", so a consumer overriding it gets no effect. **Fix:** remove `hide` from the type and docs, or mark it `@deprecated` with a comment that it is unused.
- **[low][completeness]** Test covers only the default toggle — `packages/ui/test/password-input.test.tsx:8-21` — nothing checks the `autoComplete="new-password"` override, `disabled` (button and input), the `labels.show` override, or Field-provided description/error wiring. **Fix:** add one `it` per behaviour in the same file.
- **[low][docs]** Docs omit props and the trailing caveat — `packages/ui/docs/password-input.md:5` and `apps/docs/src/examples/password-input.tsx:14-20` — the page says "Props of `Input` except `type`" with no props table and no note on `trailing`; the demo never shows `labels`, `disabled` or `invalid`. **Fix:** add a props table (`labels.show`, `disabled`, `invalid`) and a disabled/invalid example to the demo.

**Round 1 follow-up:** 1 of 4 earlier findings fixed (physical `-mr-3` is now `-me-3` at line 32). Still open: consumer `trailing` silently dropped; test covers only the default toggle; docs omit props and the trailing caveat.

## popover

A thin, correct wrapper over Base UI Popover with no default strings and no changes since round 1; verdict: usable as shipped, the open items are test and docs gaps.

No issues found.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: no dedicated popover test (`packages/ui/test/popover.test.tsx` does not exist; only form, motion and field tests render it); docs page has no props table and no controlled-open API (`packages/ui/docs/popover.md:5`); `PopoverTitle` drops non-string `className` (`packages/ui/src/popover.tsx:56`).

## progress-bar

Small, mostly sound determinate `role="progressbar"` wrapper; the main open defects are NaN handling and translation safety of the percentage text, and the round-1 RTL fix is done.

- **[medium][bug]** NaN value produces an invalid width and aria value — `packages/ui/src/progress-bar.tsx:32` — `Math.min(Math.max(NaN, 0), max)` stays `NaN`, so `percent` is `NaN`, `aria-valuenow` is `"NaN"`, and the fill style is `width: NaN%`, which the browser drops (the fill then looks full or empty depending on layout). **Fix:** `const v = Number.isFinite(value) ? value : 0` and clamp `v` instead of `value`.
- **[medium][translate]** Percentage text is a React-owned text node with no `translate="no"` — `packages/ui/src/progress-bar.tsx:53-54` — when browser translation wraps `42%` in `<font>`, later React updates to the text no longer reach the DOM and the shown percentage goes stale. The switch to a template literal does not change this. **Fix:** add `translate="no"` to the span and render the value as its own child span keyed by the rounded value.
- **[low][a11y]** Custom `max` is announced as a bare number — `packages/ui/src/progress-bar.tsx:36-40` — no `aria-valuetext`, so "2 of 5" is read as "2". **Fix:** add `aria-valuetext` (e.g. `${clamped} of ${max}` or a percent) placed before `{...props}` so consumers can override it.
- **[low][a11y]** Caller props spread after ARIA attributes can break semantics — `packages/ui/src/progress-bar.tsx:40` — `{...props}` comes after `role`, `aria-valuenow` and `aria-valuemax`, so a caller can silently replace them. **Fix:** move `{...props}` to before the `role` line and keep the ARIA attributes and `className` after it.
- **[low][bug]** `minPercent` draws a fill at value 0 — `packages/ui/src/progress-bar.tsx:45` — `Math.max(minPercent, percent)` renders a sliver for `value={0}`, implying progress that does not exist. **Fix:** apply the minimum only when `clamped > 0`.
- **[low][docs]** Accessible name is typed optional and docs omit inherited props — `packages/ui/src/progress-bar.tsx:27` and `packages/ui/docs/progress-bar.md:5` — the comment says `aria-label` is required unless `aria-labelledby` is set, but the type does not enforce it; the docs do not mention `className` (which goes to the wrapper when `showValue` is set) or `ref`. **Fix:** type the props as a union requiring one of `aria-label` / `aria-labelledby`, and document the `className` and `ref` targets.

**Round 1 follow-up:** 1 of 7 earlier findings fixed. Still open: NaN width (now a fresh bug at line 32); translation hazard on the percentage text (`translate="no"` still missing); no `aria-valuetext` for custom max; `{...props}` spread after ARIA attributes; `minPercent` at value 0; accessible-name requirement not enforced and docs gaps. Fixed: physical `text-right` changed to `text-end`.

## qr-code-dialog

Dialog plus standalone panel that renders a QR code with light/dark modes and SVG/PNG download; the core works and the translate fix landed, but the PNG failure path is still silent and the SSR accent read is still open.

- **[medium][bug]** PNG export failure inside `img.onload` is never reported — `packages/ui/src/qr-code-dialog/qr.ts:138` — `getContext('2d')!.drawImage(...)` throwing inside `onload` never rejects the promise, so the click does nothing and the `role="alert"` at `qr-code-dialog.tsx:170` never shows. **Fix:** wrap the `onload` body in `try { ... } catch (e) { reject(e) }` and replace the `!` with a null check that rejects.
- **[medium][bug]** Hydration mismatch when `QrCodePanel` is server-rendered — `packages/ui/src/qr-code-dialog.tsx:125` — `themeAccent()` reads `--t1-accent` from the DOM during render. The server renders `red` and the client renders the real accent, so the preview `img` `src` at `:134` differs. The memo also never re-reads the accent after a theme change. **Fix:** resolve the accent in a `useEffect` into state (default `red` on first render), or require `logoColor` when server-rendering.
- **[medium][test]** No behaviour tests for the component — `packages/ui/test/security.test.tsx:4` — the only QR tests are `buildQrSvg` escaping and the guards test. Mode switching, the disabled state while the logo loads, and the PNG error alert have no test. **Fix:** add a `QrCodePanel` render test covering those three paths.
- **[low][bug]** No pending state on PNG download — `packages/ui/src/qr-code-dialog.tsx:185` — rasterising at `size` (default 2000) is async and the button stays enabled, so repeated clicks start several downloads. **Fix:** track a `pngBusy` state, disable the button while it is true, and reset it in `finally`.
- **[low][translate]** Format names are not marked untranslatable — `packages/ui/src/qr-code-dialog.tsx:177` and `:188` — "SVG" and "PNG" are English text next to an icon, with no `translate="no"`. **Fix:** add `translate="no"` to the two format names, or move them into `labels` if they should be localised.
- **[low][docs]** Demo footer link is a placeholder hash — `apps/docs/src/examples/qr-code-dialog.tsx:64` — `href="#/qr-code-dialog"` points at the docs page itself, not a QR generator, so the example's "Open the QR generator" link goes nowhere useful. **Fix:** link to a real generator URL or drop the link from the demo.

**Round 1 follow-up:** 1 of 6 earlier findings fixed. Still open: PNG export failure swallowed in `qr.ts:138`; hydration mismatch from `themeAccent()` at `qr-code-dialog.tsx:125`; no behaviour tests for the panel; no pending state on PNG download; "SVG"/"PNG" text not marked `translate="no"`. (Fixed: the `value` `<p>` now has `translate="no"` at `qr-code-dialog.tsx:166`.)

## radio-group

Plain Base UI radio group that is functionally sound and has no translate or RTL problems (no physical classes, no default strings); round 1 gaps are all still open, so the verdict is acceptable with the a11y and test gaps to close.

- **[low][bug]** Duplicate option values break the group — `packages/ui/src/radio-group.tsx:43` — `key={o.value}` is reused for every option, so two options with the same `value` trigger a React duplicate-key warning and produce ambiguous checked state (both rows match the same value). **Fix:** dedupe `options` by value in dev with a `warnOnce`, or document that values must be unique in the `RadioOption` type comment.
- **[low][completeness]** Horizontal layout is not covered by tests or the docs page — `packages/ui/docs/radio-group.md:15` — `orientation="horizontal"` changes the class list at `radio-group.tsx:41` but the only example is in `apps/docs/src/examples/radio-group.tsx:20`, and no test asserts the `flex-row` class or arrow-key movement in that layout. **Fix:** add a one-line horizontal example to the md and one class assertion in `packages/ui/test/radio-group.test.tsx`.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: option descriptions leak into each radio's accessible name (`radio-group.tsx:55`, no `aria-describedby` at line 48); `required` and `id` not typed on `RadioGroupProps` (`radio-group.tsx:18`); no tests for disabled options or controlled `value`; docs table omits `className` (`docs/radio-group.md:7`).

## recurrence-field

A usable RRULE builder whose rule logic is sound, but not ready to ship: the number inputs fight the user while typing, the summary sentence is English-only and ignores `labels`, and the form integration (disabled, invalid, name) is missing.

- **[high][bug]** Clearing the interval input snaps it to 1 — `packages/ui/src/recurrence-field.tsx:115` (with `:135`) — `number('')` evaluates to `Math.max(1, 0 || 1)` = 1, and the input is controlled by `value={r.interval}`, so deleting the last digit immediately re-renders "1" and typing "5" afterwards gives "15". The same applies to the count input at `:182`. **Fix:** keep a local draft string for the two number inputs and only call `onValueChange` for a valid integer (commit on blur, or clamp on blur instead of on every change).
- **[high][translate]** Summary is hard-coded English and ignores `labels` — `packages/ui/src/recurrence-field.tsx:67-78` and `:196-198` — "Does not repeat", "Every", "on", "day", "time(s)", "until" are built inside `summarizeRRule` and never go through `useLabels`. `labels.none` already holds the same "Does not repeat" text, so overriding it changes the select but not the summary, and the summary is the only text in the `aria-live` region. **Fix:** add summary templates to `RecurrenceFieldLabels` (e.g. `everyUnit`, `onWeekdays`, `times`, `until`), read them in the component and pass them into `summarizeRRule` as an options argument.
- **[medium][translate]** Unit text and plural are hard-coded — `packages/ui/src/recurrence-field.tsx:137` — `<span>{`${units[r.freq]}(s)`}</span>` builds "day(s)" in English, the unit names come from the `units` constant rather than `labels.daily/weekly/...`, and the span has no `key`, so when the frequency swaps the text is updated in place next to the translated node. **Fix:** map each frequency to a plural label from `labels`, and render `<span key={r.freq}>` so a swap remounts the node.
- **[medium][translate]** Sentences split around inputs — `packages/ui/src/recurrence-field.tsx:127-138` and `:153-164` — "Repeat every [N] [unit]" and "On day [N]" are split into separate elements around an `Input`, so translators cannot reorder words. **Fix:** add template labels such as `everyTemplate: 'Repeat every {n} {unit}'` and `onDayTemplate: 'On day {n}'`, render the parts from the template, and keep the input in the template position.
- **[medium][completeness]** No `disabled`, `invalid`, `name` or ref support — `packages/ui/src/recurrence-field.tsx:98-109` — a form consumer cannot disable the field, mark it invalid (no Field context wiring), or submit the RRULE (no hidden input). `ref` is not forwarded to the root `div`. The docs table lists none of these. **Fix:** add `disabled`, `invalid` and `name` props passed to `Select`, `Input` and `ToggleChip`, render `<input type="hidden" name={name} value={value ?? ''}>`, and forward `ref` to the root.
- **[medium][bug]** Clearing the end date is silently ignored — `packages/ui/src/recurrence-field.tsx:190` — `e.target.value && set(...)` drops the empty value, so React restores the old `untilInput` and the user cannot clear the date with no feedback. **Fix:** when the value is empty, call `set({ until: undefined })` (which moves `end` to `'never'`) instead of ignoring the change.
- **[medium][bug]** Unknown RRULE parts are dropped on the first edit — `packages/ui/src/recurrence-field.tsx:31-61` and `:112` — `set()` rebuilds the rule from the parsed `Recurrence`, so consumer parts such as `BYSETPOS`, `WKST` or `BYMONTH` are removed as soon as any control is touched. The docs say "unknown parts are dropped" in passing only. **Fix:** keep the unrecognised parts from the input string and append them in `formatRRule` output, or state the data loss prominently in the docs page.
- **[low][a11y]** Group and select share the same accessible name — `packages/ui/src/recurrence-field.tsx:118` and `:120` — the `role="group"` and the frequency `Select` are both labelled `labels.frequency`, so the name "Repeat" is announced twice. **Fix:** drop `aria-label` from the group and keep it on the select, or label the group with a visible heading via `aria-labelledby`.
- **[low][a11y]** Count input has no visible unit — `packages/ui/src/recurrence-field.tsx:181-183` — after "Ends: After" the bare number box has only an `aria-label`, so sighted users do not know it counts occurrences. **Fix:** render visible text after the input (for example "times") from a label template.
- **[low][docs]** Docs table is incomplete — `packages/ui/docs/recurrence-field.md:7-12` and `apps/docs/src/examples/recurrence-field.tsx:14` — `className` is missing from the table, the English-only summary is not mentioned, and the example never shows `locale` or `labels`. **Fix:** add `className`, note the summary limitation (or fix the high finding above), and add a `locale="de-DE"` example.

**Round 1 follow-up:** 0 of 10 earlier findings fully fixed. Partial: the unit text (round-1 "bare text node") is now in a span (`:137`) but still lacks a `key` and keeps English "(s)"; the docs prop was renamed to `onValueChange` but still lacks `className` and the `locale` example. Still open: interval input snaps back to 1; hard-coded English summary; sentence fragments around inputs; unknown RRULE parts dropped; no disabled/invalid/name/ref; duplicate group and select name; cleared end date ignored; count input has no visible unit; test gap for clearing number and date inputs (only `packages/ui/test/recurrence-field.test.tsx` exists, no case for them).

## removable-chip

A small chip with a remove button that is safe in clickable parents, and the RTL padding is now fixed; the `labels` prop is wired but silently ignored for text chips, and focus management, tests and a few docs gaps remain. Verdict: usable, fix the medium items before wider use.

- **[medium][bug]** `labels.remove` is ignored for text chips — `packages/ui/src/removable-chip.tsx:26` — the label is `removeItem(children)` whenever children is a string, so a consumer passing `labels={{ remove: 'Entfernen' }}` to a text chip gets `Remove <name>` instead. **Fix:** build the default as `l.removeItem` only when no `labels.remove` override is set, or document that `labels.remove` applies only to non-text chips.
- **[medium][a11y]** Focus is lost when the chip is removed — `packages/ui/src/removable-chip.tsx:43-45` — the focused button unmounts after `onRemove`, so focus falls to `body` and keyboard or screen-reader users lose their place. **Fix:** document that the consumer must move focus, or accept an `onRemoved` / focus-target prop.
- **[medium][completeness]** No test covers the component — `packages/ui/test` has no reference to `removable-chip` — the propagation stop, disabled state, default label and the new `labels` wiring are all unguarded. **Fix:** add one test that clicks the remove button inside a clickable parent and asserts `onRemove` fires and the parent does not.
- **[low][completeness]** Default label only works for string children — `packages/ui/src/removable-chip.tsx:26` — numeric children such as `{42}` fall back to a bare `Remove`, so the accessible name is not specific. **Fix:** also accept `typeof children === 'number'`.
- **[low][translate]** Truncated chip text has no full-text fallback — `packages/ui/src/removable-chip.tsx:36` — `truncate` cuts long (often translated) text with no `title` or tooltip to reveal it. **Fix:** add `title` to the inner span when children is a string.
- **[low][docs]** Props reference omits `className` and `labels.remove` — `packages/ui/docs/removable-chip.md:5-11` — `className` is accepted in the source, and the new `labels` note lists only `removeItem`, although the type exposes `remove`. **Fix:** list `className`, and list both `labels` keys.
- **[low][docs]** Demo keys by value, so duplicate chips break — `apps/docs/src/examples/removable-chip.tsx:11` — `key={chip}` with `filter` removes every duplicate at once and produces duplicate-key warnings. **Fix:** key by index or a stable id, or dedupe the input in the demo.

**Round 1 follow-up:** 1 of 8 earlier findings fixed (RTL padding now `pe-1 ps-3`, `removable-chip.tsx:30`). Still open: focus lost after removal; no test coverage; default label only for string children; no full-text title on truncated text; disabled button inside Tooltip (not re-verified, left as is); className missing from docs; demo duplicate keys.

## scroll-row

Snap-scrolling row with optional prev/next buttons; the round 1 RTL fix and the `labels` wiring are correct, but the focus, stale-overflow and test gaps are still open, so it is usable but not finished.

- **[medium][a11y]** Focused button is disabled at the row edge — `packages/ui/src/scroll-row.tsx:55` — `disabled={!edges.prev}` (and `:58` for next) removes the focused button from focus order, so keyboard users lose focus to `body` after clicking Next to the end. Buttons also unmount (`:53`) if overflow ends on resize while focused, with the same effect. **Fix:** use `aria-disabled` instead of `disabled`, make `scroll()` a no-op at the edge, and keep the buttons mounted while the row overflows.
- **[medium][bug]** Overflow state ignores child changes — `packages/ui/src/scroll-row.tsx:37` — the ResizeObserver only watches the container, so cards added, removed or loaded async without the container resizing leave `edges` stale (buttons missing or wrong). **Fix:** also observe each child, or add a `MutationObserver` (`childList`, `subtree`) on `node` that calls `update`.
- **[medium][completeness]** No test covers ScrollRow — `packages/ui/test` has no reference to `scroll-row` — the overflow/edge logic, the RTL sign handling at `packages/ui/src/scroll-row.tsx:33` and `:47`, the reduced-motion branch and the ref merge are unverified. **Fix:** add a test that renders overflowing children, asserts both buttons appear, checks the disabled state at max scroll, and adds one `dir="rtl"` case.
- **[low][docs]** Labels line lists only `next` — `packages/ui/docs/scroll-row.md:13` — the `scrollRow` namespace has `previous` and `next` (`packages/ui/src/labels.tsx:234`), and the page still has no props table (`className`, `ref`, `labels`). **Fix:** list both keys and add a short props table.
- **[low][bug]** Scroll state re-renders on every scroll event — `packages/ui/src/scroll-row.tsx:33` — `setEdges` always passes a new object, so React re-renders on each scroll frame even when prev/next did not change. **Fix:** bail out when unchanged, or store two booleans and only update when they differ.

**Round 1 follow-up:** 1 of 5 earlier findings fixed (RTL edge detection, scroll direction and chevron mirroring). Still open: overflow stale on child changes; disabled focused button; no ScrollRow test; docs props table and label keys (the new `labels` line is only partial).

## search-input

Debounced `type="search"` box with a leading icon, clear button and `labels` support; the RTL fix landed and the core debounce and Enter handling are sound, but clear behaviour and loading state still have gaps. Verdict: usable, fix the medium items before relying on it in loading or RTL-heavy UIs.

- **[medium][bug]** Clear does not fire `onChange` — `packages/ui/src/search-input.tsx:116` — the clear button calls `set('', true)`, which runs `setCurrent` and `onSearch` but never `onChange`, while typing does call it (line 96). Consumers that listen on `onChange` miss the clear. **Fix:** call `onChange` from the clear path too, or document that `onChange` is typing-only.
- **[medium][completeness]** `labels` prop is untested — `packages/ui/test/form-controls.test.tsx:100` — the only `noun` test exists; nothing checks that `labels={{ clear }}` / `labels.loading` override the defaults, nor that the deprecated `clearLabel` still wins over the provider. **Fix:** add one test rendering `<SearchInput labels={{ clear: 'Vider' }} defaultValue="x" />` and asserting the button name.
- **[low][a11y]** A passed placeholder becomes the accessible name — `packages/ui/src/search-input.tsx:84` — `props.placeholder ?? …` makes an instruction such as "Type to search" the name of the input, so screen readers announce the hint instead of "Search". **Fix:** use `l.name` (or `noun`-based name) and keep `placeholder` as visual hint only, or document the behaviour in `docs/search-input.md`.
- **[low][bug]** Clear button works on read-only inputs — `packages/ui/src/search-input.tsx:113` — only `props.disabled` is forwarded, so a `readOnly` search box still shows a clear button that edits the value. **Fix:** `disabled={props.disabled || props.readOnly}` and hide the button when `readOnly`.

**Round 1 follow-up:** 1 of 7 earlier findings fixed (physical RTL classes now logical, lines 82, 102, 104, 106). Still open: clear button unmounted while `loading` (line 105); 32px clear target (`size-8`, line 114); default placeholder and name only in attributes, not translatable text; `className` lands on wrapper while docs say "Props of Input"; docs omit Field-label and placeholder-as-name behaviour; demo text nodes next to changing values (`apps/docs/src/examples/search-input.tsx:16`, `:62`).

## search-select

Select-style button with a search popup on Base UI Combobox; the RTL fix landed, but the translation crash on the selected label is still open and labels/deprecated aliases have no test.

- **[high][translate]** Selected label is a bare text node, so clearing or changing the value can crash after browser translation — `packages/ui/src/search-select.tsx:98` — `selected.label` (and the placeholder text at line 102) sit as direct text children of the span; React later swaps that text for an element, and once the translator wraps the text in `<font>` the removeChild throws NotFoundError. **Fix:** render the label inside its own `<span key={selected.value}>` so React only swaps element nodes.
- **[medium][translate]** Value/placeholder fallback is a text sibling of the static label — `apps/docs/src/examples/search-select.tsx:26` — `Value: {role ?? 'none'}` puts the dynamic value next to static text, so after translation the update lands on a detached node and the display freezes. **Fix:** wrap the dynamic value in a keyed `<span>`.
- **[medium][completeness]** No test for the `labels` prop or the deprecated flat aliases — `packages/ui/test/picker-extras.test.tsx:62` — the new `labels` wiring (`labelOverrides`, `useLabels` at `search-select.tsx:73`) and the precedence of `searchPlaceholder`/`searchLabel`/`clearLabel` are untested. **Fix:** add one test asserting `labels={{ clear: 'X' }}` and a legacy alias each set the accessible name.
- **[low][bug]** Flat aliases override the `labels` prop, contrary to the documented precedence — `packages/ui/src/search-select.tsx:73` — `useLabels` (`src/labels.tsx:286`) applies the legacy argument last, so `clearLabel="A" labels={{ clear: 'B' }}` yields "A", while `packages/ui/docs/search-select.md:13` says `labels` wins over defaults and provider only. **Fix:** document the order as-is or pass the aliases as the overrides' lower-priority layer.
- **[low][translate]** Raw unknown value shown without `translate="no"` — `packages/ui/src/search-select.tsx:102` — an ID/code that is not in `options` is rendered as translatable text. **Fix:** add `translate="no"` to that span when `current` is shown raw.
- **[low][translate]** Option value in the custom-option demo is an ID but not protected — `apps/docs/src/examples/search-select.tsx:41` — `{o.value}` in monospace is translatable. **Fix:** add `translate="no"` to that span.
- **[low][a11y]** Clear target is 28px — `packages/ui/src/search-select.tsx:130` — `size-7` is below the 44px (or at least 40px) touch target on mobile. **Fix:** use `size-9` or add padding to reach 40px+.
- **[low][docs]** Reference omits most SearchSelect props — `packages/ui/docs/search-select.md:5` — `size`, `disabled`, `required`, `name`, `placeholder`, and `renderOption` are not described; the page only says "props of Combobox". **Fix:** add a props table for SearchSelect-specific props.

**Round 1 follow-up:** 1 of 7 earlier findings fixed (physical-side classes now `end-8`, `ms-7`, `text-start`). Still open: bare selected label crash after translation; demo value line stale after translation; raw value missing `translate="no"`; demo option value missing `translate="no"`; clear target below 40px; docs props missing.

## secret-link-field

Shareable secret URL with copy, confirmed Regenerate/Disable and a Create state; the labels wiring, RTL classes and translation are clean, but the round 1 stale-error bug, the missing failure tests and the missing `disabled` prop are all still open, so the verdict is "usable, not yet done".

- **[medium][bug]** Stale error survives a successful Regenerate or Disable — `packages/ui/src/secret-link-field.tsx:69` — `onError` sets `failed` to true, but `onConfirm={onRegenerate}` (line 68) and `onConfirm={onDisable}` (line 79) never clear it, so a failed attempt followed by a successful retry keeps "Something went wrong. Try again." visible next to the new link, and after a successful disable the stale message shows in the Create state. **Fix:** wrap the calls, e.g. `onConfirm={() => { setFailed(false); return onRegenerate() }}` and the same for `onDisable`.
- **[low][test]** Failure paths are untested — `packages/ui/test/secret-link-field.test.tsx:7` — both tests only cover resolved promises; nothing checks that a rejected `onCreate`, `onRegenerate` or `onDisable` shows the `role="alert"` line, keeps the dialog open, or clears on retry. **Fix:** add a `mockRejectedValue` test that asserts `screen.getByRole('alert')` after create and after regenerate.
- **[low][completeness]** No `disabled` prop for read-only consumers — `packages/ui/src/secret-link-field.tsx:24` — the Create, Regenerate and Disable controls cannot be inactive, so a viewer without permission has to hide the component. **Fix:** add `disabled?: boolean`, pass it to the Create `Button` (line 56) and both `ConfirmDialog` triggers (lines 71, 82), and document it in `packages/ui/docs/secret-link-field.md:7`.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: error alert never cleared after a successful retry; failure paths have no test; no `disabled` prop.

## section-label

Tiny presentational eyebrow with no default strings, no physical classes and no dynamic text, so the labels, RTL and translate rules are satisfied; the open issues are the default heading level and the missing tests. Verdict: fine as a styled text element, not yet well-shaped as a default.

- **[medium][a11y]** Eyebrow defaults to a real `h2` — `packages/ui/src/section-label.tsx:10` — a decorative kicker above a section heading becomes a second heading in the outline, which adds noise to heading navigation. The in-library consumer already overrides it (`packages/ui/src/multi-select-filter.tsx:158` uses `as="p"`), which shows the default is the wrong one. **Fix:** change the default to `'p'` and keep `h2`–`h4` as explicit opt-ins.
- **[medium][completeness]** No tests for `as` rendering or prop passthrough — `packages/ui/test` (grep for `section-label` returns no hits) — the tag switch, `className` merge through `cn()` and ref forwarding are untested. **Fix:** add one render test asserting `as="h3"` renders an `h3` and that a passed `className` is merged.
- **[low][docs]** Docs page has no props table and the demo never shows `as` — `packages/ui/docs/section-label.md:5` and `apps/docs/src/examples/section-label.tsx:6` — the page does not say other `h2` props and `ref` pass through, and the heading-level choice is not explained. **Fix:** add a short props list (`as`, plus "extends `ComponentProps<'h2'>`") and a demo that shows `as="h3"` inside a section.
- **[low][completeness]** Props typed as `h2` for every `as` value — `packages/ui/src/section-label.tsx:4` — `as="p"` still accepts `h2`-typed props and the ref type is `HTMLHeadingElement` even when rendering a `p`. **Fix:** leave as-is unless a consumer hits a type problem; polish only.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: default `h2` heading level; no tests for `as` and passthrough; docs props table and `as` demo; h2-typed props for every `as`.

## segmented-control

Single-choice Base UI ToggleGroup switch with solid controlled, uncontrolled, disabled and form wiring; the remaining defects are an unnamed icon-only segment and a fallback that ignores an unknown `defaultValue`. Overall verdict: usable, fix the medium a11y item first.

- **[medium][a11y]** Icon-only segment built with `label: null` has no accessible name — `packages/ui/src/segmented-control.tsx:95` — the first union branch (line 19) takes `label: ReactNode`, so `null` type-checks without an `aria-label`. The test `option.label === undefined` is then false, so no Tooltip wraps the Toggle and the button is unnamed. **Fix:** use `option.label == null` at line 95 and exclude `null` from the first branch of `SegmentedOption` (line 19).
- **[low][bug]** Unknown `defaultValue` leaves nothing selected — `packages/ui/src/segmented-control.tsx:52` — `defaultValue ?? options[0]?.value` only falls back when `defaultValue` is nullish, so a value not in `options` presses no segment and submits the stray value, contrary to the "one segment is always selected" doc comment at line 40. **Fix:** `options.some(o => o.value === defaultValue) ? defaultValue : (options[0]?.value ?? '')`.
- **[low][completeness]** `className` is undocumented — `packages/ui/docs/segmented-control.md:7` — the props table omits `className`, which is declared at `packages/ui/src/segmented-control.tsx:37` and merged at line 73. **Fix:** add a `className` row to the table.
- **[low][translate]** Demo renders a bare dynamic value — `apps/docs/src/examples/segmented-control.tsx:22` — `Selected: {value}` puts the changing text node beside static text in one span, the stale-update pattern under browser translation. **Fix:** `<span>{value}</span>`.
- **[low][completeness]** Icon-only option rule and the no-label fallback have no direct test — `packages/ui/test/form-parity.test.tsx:84` covers the icon-only case, but nothing covers `label: null` or an unknown `defaultValue`, which are the two defects above. **Fix:** add one case each to that describe block.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: null label has no accessible name (line 95 still `=== undefined`); unknown defaultValue fallback (line 52); className missing from docs; demo `Selected: {value}` not wrapped. Fixed: bare label text node now wrapped in `<span>` (line 92).

## select

Thin native `<select>` wrapper with a chevron overlay; solid for the common single-select case, and the round 1 RTL fix landed cleanly. Remaining gaps are `multiple` support, duplicate option keys and a thin reference page. Verdict: usable, not yet complete.

- **[medium][bug]** Chevron and fixed height applied to `multiple` listbox — `packages/ui/src/select.tsx:52` — `h-control-*` and `appearance-none` are always applied and the chevron is always rendered (line 71), but a `multiple` select is a listbox with no dropdown affordance, so the chevron floats over the list and the fixed height clips it. **Fix:** either drop the chevron when `props.multiple` is set, or remove `multiple` from `SelectProps` and document it as unsupported.
- **[low][bug]** Duplicate option values produce duplicate React keys — `packages/ui/src/select.tsx:66` — `key={option.value}` warns and can mis-reconcile when two options share a value. **Fix:** key by index (`key={i}`) for this static list, or document that values must be unique.
- **[low][docs]** Reference page has no props table and omits the `multiple` limitation — `packages/ui/docs/select.md:5` — the page is a single paragraph, so a consumer cannot scan the props, and nothing says whether `multiple` is supported. **Fix:** add a props table (`size`, `options`, `placeholder`, `invalid`, `onValueChange`) and one line on `multiple`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: `multiple` chevron and height; duplicate option keys; docs props table and `multiple` note. (RTL physical spacing is fixed: `pe-10 ps-3` at line 54 and `end-3` at line 71.)

## separator

Thin Base UI separator wrapper with horizontal and vertical orientation; the code is small and clean, with one real layout gap in the vertical variant and still no tests or props docs.

- **[medium][bug]** Vertical separator is invisible outside a stretching flex row — `packages/ui/src/separator.tsx:12` — `self-stretch` only takes effect as a flex child, and `w-px` gives no height, so in a block, grid or unsized parent a `orientation="vertical"` separator renders 1px wide and 0px tall. **Fix:** add a default height that does not depend on the parent, e.g. `min-h-4 self-stretch` for the vertical branch, or document that the parent must be a sized flex row.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: vertical separator collapses to zero height outside a flex row; no test covers the separator; reference page has no props table or vertical example.

## share-dialog

Sound structure (CopyField, optional native share, lazy QR panel), but the title cannot be translated through `labels`, the native share path has a sync-throw gap, and the four round 1 defects are all still present; verdict: needs work before the next release.

- **[medium][completeness]** `title` default cannot be overridden through `labels` — `packages/ui/src/share-dialog.tsx:61` — `ShareDialog` reads `useLabels('shareDialog')` with no overrides and uses `l.title` (`:68`), and `ShareDialogLabels` (`:15-24`) has no `title` key, so a consumer's `labels={{ title }}` is silently ignored by the type and the runtime. The docs table (`packages/ui/docs/share-dialog.md:15`) also omits it. **Fix:** add `title: string` to `ShareDialogLabels`, call `useLabels('shareDialog', body.labels)` at `:61` (take `labels` out of `...body` or read it from there), and list `title` in the docs row.
- **[low][bug]** Synchronous throw from `navigator.share` is not caught — `packages/ui/src/share-dialog.tsx:98` — `.catch(() => {})` only handles rejections; if `navigator.share(...)` throws synchronously (e.g. a non-HTTPS or invalid-argument TypeError), the click handler throws and React reports an uncaught error with no UI feedback. **Fix:** wrap the call, e.g. `onClick={async () => { try { await navigator.share(...) } catch {} }}`.
- **[low][test-coverage]** Tests cover neither label overrides nor the QR peer/`qrLabels` path nor share rejection — `packages/ui/test/share-dialog.test.tsx:11-38` — the three tests check only default labels, the share payload, and the `qr` toggle. **Fix:** add one test that passes `labels={{ link: 'X' }}` and asserts the field name, and one that rejects `share` and asserts no unhandled error.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: native share swallows all errors (`share-dialog.tsx:98`); `canShare` read during render, hydration mismatch (`:90`); QR peer `qrcode` has no fallback when missing (`:13`, `:117`); QR toggle lacks `aria-controls` (`:103`).

## skeleton

Thin pulsing `div` placeholder: the implementation is correct (cn-merged classes, `aria-hidden` overridable, `motion-reduce:animate-none`), but the loading state is never announced and the component has no tests.

- **[medium][a11y]** Loading state is silent to assistive tech — `packages/ui/src/skeleton.tsx:8` — every block is `aria-hidden="true"` and nothing in the docs or demo shows a status wrapper, so a region made only of skeletons exposes no busy signal while content loads. **Fix:** document and demo wrapping the skeleton group in `role="status" aria-busy="true"` with a visually hidden label; if the label is a default string, route it through `useLabels('skeleton')` in `src/labels.tsx`.
- **[low][completeness]** No tests for the component — `packages/ui/test` has no file mentioning skeleton — so the `aria-hidden` default, the spread override, and the `motion-reduce:animate-none` class are unverified. **Fix:** one test that renders `<Skeleton className="h-4" />` and asserts `aria-hidden="true"` and the `animate-pulse` and `motion-reduce:animate-none` classes.
- **[low][docs]** Reference page has no props or behaviour table — `packages/ui/docs/skeleton.md:5` says only "All `<div>` attributes", so consumers cannot tell the block is hidden by default, that `className` merges over the baked-in `rounded-control bg-surface-hover`, or how to override either. **Fix:** add a short table covering the className merge, default radius and background tokens, and the `aria-hidden` default with its override.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: loading state silent to assistive tech; no tests for skeleton; docs lack props and behaviour table.

## skip-link

A visually hidden anchor that appears on focus; the round 1 RTL placement bug is fixed and the `labels` override is wired correctly, but the docs still leave the skip target unfocusable and the tests do not cover the new behaviour.

- **[medium][a11y]** Skip target is not focusable in the documented setup — `packages/ui/docs/skip-link.md:9` and `apps/docs/src/examples/skip-link.tsx:10` — the docs and demo use a plain `<main id="main">` or `<span id="skip-demo" />`. In browsers that move focus only to focusable targets, activating the link scrolls but leaves focus on the link, so the next Tab goes back to the top of the page. **Fix:** document and show `<main id="main" tabIndex={-1}>` (and `tabIndex={-1}` on the demo target).
- **[low][completeness]** Props not documented — `packages/ui/docs/skip-link.md:5` — the page covers `href`, `children` and `labels` only. `className` and the spread anchor props are forwarded (`packages/ui/src/skip-link.tsx:13-17`) but not listed. **Fix:** add a short props table.
- **[low][test]** Override and reveal behaviour untested — `packages/ui/test/new-display-nav.test.tsx:64-70` — only the default href and label are asserted. Nothing checks that `children` or `labels={{ label }}` replaces the text, or that the focus reveal classes are present. **Fix:** add one assertion for a `labels` override and one for `focus:not-sr-only`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: skip target focusability in docs; props table; override and reveal test coverage.

## slider

Single or range slider over Base UI `Slider` with a `labels` prop added; solid and keyboard-operable, but the round 1 gaps (invalid state, readout translation, range naming in a Field, docs and tests) are all still open.

- **[medium][completeness]** `aria-invalid` is not an invalid state — `packages/ui/src/slider.tsx:24` (spread via `...props` at `:56` onto `BaseSlider.Root`) — the prop is named `aria-invalid` rather than the library's `invalid`, it lands on the group rather than the `role="slider"` thumbs, and no class in the file reads it, so an invalid slider shows no error styling. **Fix:** accept `invalid?: boolean`, pass `aria-invalid` to each `BaseSlider.Thumb`, and style `data-invalid` on the Control (e.g. `data-invalid:outline-danger`).
- **[medium][translate]** Value readout is a bare text node that changes on every drag step — `packages/ui/src/slider.tsx:83-85` — browser translation wraps that text in `<font>`, so React's later updates hit a detached node and the readout stops updating (sighted users only, since it is `aria-hidden`). **Fix:** wrap the joined string in a `<span key={…} translate="no">` inside the `BaseSlider.Value` render function.
- **[low][a11y]** Range thumbs lose the field name inside a Field — `packages/ui/src/slider.tsx:69-78` — for `count > 1` the thumbs get only `names[i]` (`Minimum`/`Maximum`) and no `aria-labelledby`, so the group label ("Price") is never announced with them. **Fix:** when `labelledBy` is set and `count > 1`, compose `aria-label` as `${fieldLabel} ${names[i]}` or otherwise reference the group label from each thumb.
- **[low][translate]** English-only range separator — `packages/ui/src/slider.tsx:84` — `join(' – ')` hard-codes the joiner, which translation cannot localise. **Fix:** add a `rangeSeparator` key to the `slider` namespace in `packages/ui/src/labels.tsx:231` and read it via `l.rangeSeparator`.
- **[low][docs]** Labels key list and props table are incomplete — `packages/ui/docs/slider.md:21` says keys `maximum` only, but `packages/ui/src/labels.tsx:231` also defines `minimum`; the props table (`:5-15`) omits `labels` and `className`, and does not say that `name` submits the value(s) through a hidden input. **Fix:** list both keys, add `labels` and `className` rows, and document `name` submission.
- **[low][completeness]** No test for range naming, `name` submission or `labels` override — `packages/ui/test/form-controls.test.tsx:24-59` and `packages/ui/test/form-parity.test.tsx:59-62` cover only a single named slider, the range thumb count and `formatValue`; `grep -rn thumbLabels packages/ui/test` finds nothing. **Fix:** add assertions that `thumbLabels` names the thumbs, that `name` renders a hidden input, and that `labels={{ maximum: … }}` overrides the default.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: `aria-invalid` not wired to invalid state; readout stale after browser translation; range thumbs lose field name inside a Field; hard-coded en-dash separator; docs props table incomplete; no tests for range naming and `name`.

## social-handle-input

Labelled input that normalizes on blur and shows the resolved profile link; core logic is sound, but it still has no `labels` prop and a few translate and docs gaps from round 1.

- **[medium][completeness]** Default strings hard-coded, no `labels` prop — `packages/ui/src/social-handle-input.tsx:51` — `requiredMessage = 'This field is required.'` and the `invalidMessage` fallbacks on line 74 are English literals, and `src/labels.tsx` has no social-handle namespace (only `socialLink`), so they cannot be translated or overridden. **Fix:** add a `socialHandleInput` namespace to `src/labels.tsx` with `required`, `foreignLink` and `invalidHandle` keys, add a `labels` prop, and call `useLabels('socialHandleInput', labels, { requiredMessage, invalidMessage })`.
- **[medium][translate]** Demo mixes a bare text node with a swapping value — `apps/docs/src/examples/social-handle-input.tsx:17` — `Stored: ` is a bare text node beside the `<span>` whose child swaps between `<code>` and the text `nothing`, and the `<code>` lacks `translate="no"` even though it shows the user's handle. **Fix:** wrap `Stored:` in its own `<span>`, key the swapping `<span>` on `value ? 'set' : 'empty'`, and add `translate="no"` to the `<code>`.
- **[low][a11y]** External profile link gives no new-window hint — `packages/ui/src/social-handle-input.tsx:85-95` — `target="_blank"` opens silently for screen-reader users, and the visible text is only the stripped URL. **Fix:** add a visually hidden " (opens in a new tab)" span inside the anchor, or include it in an `aria-label`.
- **[low][layout]** Truncated profile URL has no full-text fallback — `packages/ui/src/social-handle-input.tsx:93` — `truncate` hides long URLs with no `title`, so sighted users cannot read the full link they are asked to check. **Fix:** add `title={href}` to the anchor on line 87.
- **[low][docs]** Props table omits supported props — `packages/ui/docs/social-handle-input.md:7-15` — `placeholder`, `required`, `disabled`, `className` and `ref` (via the `...props` spread and `Field`) are not listed. **Fix:** add rows for them.

**Round 1 follow-up:** 1 of 5 earlier findings fixed. Still open: demo text node and missing `translate="no"` on the `<code>` (the `<span>` wrapper was added but not keyed); new-window hint on the external link; `title` on the truncated URL; props table rows.

## social-icon

Small stateless icon with no user-visible strings of its own, so the labels and translate rules do not apply; the source is sound, but the five round-1 items are all still open (tests, docs, demo, translate). Verdict: no new defects, round-1 gaps remain.

No issues found.

**Round 1 follow-up:** 0 of 5 earlier findings fixed. Still open: render test for the label and aria-hidden branches and the globe fallback; SocialIconProps not forwarding extra SVG props (no ref, style, data-*); className missing from the docs prop line; demo prints raw camelCase platform ids instead of SOCIAL_PLATFORM_LABELS; demo URL text lacks translate="no".

## social-link

Small, correct link + copy component with the round-1 translate fix in place; still missing its `labels` prop and a platform name for screen readers, so the verdict is usable with medium gaps.

- **[medium][a11y]** Link name omits the platform — `packages/ui/src/social-link.tsx:44` — `SocialIcon` without `label` renders `aria-hidden`, so the anchor's accessible name is only the handle (e.g. "@team1"); a screen reader user cannot tell an X link from a GitHub link. **Fix:** inside the anchor add `<span className="sr-only">{platformName}</span>` next to the handle, with the name read from `useLabels('socialLink')` (or the platform's display name).
- **[medium][translate]** Consumer `label` is also marked `translate="no"` — `packages/ui/src/social-link.tsx:55` and `:60` — `translate="no"` is applied to `text`, which is the consumer's `label` as well as the handle, so a human-written label such as "Team handbook" or "Blog" will not be translated. **Fix:** `translate={label ? undefined : 'no'}` on both spans.
- **[medium][translate]** Default copy labels are hard-coded and there is no `labels` prop — `packages/ui/src/social-link.tsx:63` — `'Copy link'` / `'Copy'` are literals, and `socialLink: { copy: 'Copy link' }` in `packages/ui/src/labels.tsx:233` is never read. **Fix:** add `labels?: LabelsOf<'socialLink'>`, call `useLabels('socialLink', labels, { copy: copyLabel })`, and use `l.copy` / a `copied`-free `Copy` key for the no-link case; keep `copyLabel` as a `@deprecated` alias.
- **[low][a11y]** New-tab links give no indication — `packages/ui/src/social-link.tsx:50` — `externalLinkAttrs` sets `target="_blank"` with no visible or sr-only hint that the link opens a new tab. **Fix:** add sr-only " (opens in new tab)" text inside the anchor, or document that consumers must add it.
- **[low][docs]** Docs page omits `className`, `labels` and the copy default — `packages/ui/docs/social-link.md:5` — `className` (present at `social-link.tsx:23`) is not mentioned, `copyLabel` is listed with no default, and there is no props table as the docs convention expects. **Fix:** add a short props table with `className`, `labels` and the defaults.
- **[low][completeness]** No test for `label`, `copyLabel`, `platform="custom"` or unsafe URLs — `packages/ui/test/social-inputs.test.tsx:89` and `packages/ui/test/display-parity.test.tsx:27` only cover stored-value links and platform detection. **Fix:** add one render test each for a custom label (not `translate="no"`), the copy label override, and `javascript:` rendering nothing.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (handle `translate="no"`). Still open: platform name missing for screen readers; hard-coded copy labels; new-tab hint; docs omit `className`. The round-1 "truncate never truncates" finding is withdrawn, not open: `truncate` sets `overflow: hidden`, which makes the flex item's automatic minimum size 0, so the span does shrink inside the `min-w-0` anchor.

## social-links-input

Paste-to-detect list of social accounts with a dashed empty row; the rename to `onValueChange` and the `labels` wiring are complete and consistent across source, docs, demo and tests, but a few defects and localisation gaps remain. Verdict: usable, not yet release-clean.

- **[medium][bug]** Pasting several links drops existing rows when the list is already over `max` — `packages/ui/src/social-links-input.tsx:110` — `[...kept, ...rows].slice(0, max)` truncates the whole list, so with 5 saved rows and `max={3}` a two-link paste silently deletes the last existing entries. **Fix:** cap only the pasted rows, e.g. `[...kept, ...rows.slice(0, Math.max(0, max - kept.length))]`.
- **[medium][bug]** Multi-paste ignores the platform chosen in the empty row — `packages/ui/src/social-links-input.tsx:107` — `toRow(t, null, ...)` never reads `draftPlatform`, and `setDraftPlatform` is not reset after the paste, so bare handles fall back to Website and the stale choice lingers. **Fix:** pass `draftPlatform` into `toRow` and call `setDraftPlatform(null)` in `pasteMany`.
- **[medium][a11y]** Focus is lost when a row is removed — `packages/ui/src/social-links-input.tsx:197` — the focused remove button unmounts and focus falls to `body`; index keys (line 126) also make the next row inherit the old row's state. **Fix:** after removal, focus the input of the next row (or the draft input when the last row goes) via a ref.
- **[medium][translate]** The draft trigger's accessible name hard-codes English `'auto'` — `packages/ui/src/social-links-input.tsx:132` — it bypasses `labels` and cannot be localised. **Fix:** add `labels.auto` (default `'auto'`) and use it here.
- **[medium][completeness]** No `name`, `disabled`, `id` or ref — `packages/ui/src/social-links-input.tsx:75` — the list cannot be submitted with a form or disabled as a group; the props interface (lines 33-54) and docs table do not mention this. **Fix:** add `disabled` and `name` (hidden inputs per row), forward `ref` to the fieldset, or document that the component is not form-integrated.
- **[low][bug]** `aria-invalid` becomes `""` when `error` is an empty string — `packages/ui/src/social-links-input.tsx:154` — `error && !draft` short-circuits to `''`, which React renders as an empty attribute value. **Fix:** use `aria-invalid={!!error && !draft ? true : undefined}`.
- **[low][a11y]** Open-link buttons open in a new tab without saying so — `packages/ui/src/social-links-input.tsx:89` — the default `open` label is `Open link ${n}` and gives screen reader users no hint of the `target="_blank"` at line 184. **Fix:** default to `Open link ${n} (opens in a new tab)`.
- **[low][translate]** Platform names in the menu are translatable text — `packages/ui/src/social-links-input.tsx:145` — `SOCIAL_PLATFORM_LABELS[p]` (X, Telegram, Bluesky) is rendered without `translate="no"`. **Fix:** wrap it in `<span translate="no">`.
- **[low][completeness]** Default `newRow` is English grammar built by lowercasing the label — `packages/ui/src/social-links-input.tsx:88` — `Add to ${label.toLowerCase()}` cannot be translated and lowercases proper nouns in the label. **Fix:** default to a fixed string such as `Add link`, or require `labels.newRow`.
- **[low][docs]** The `labels` row omits signatures and defaults — `packages/ui/docs/social-links-input.md:20` — `platform` takes `(n, platform)`, `open`/`remove` take `(n)`, and no default is stated for any key, while `addPlaceholder` has no default either. **Fix:** write the signatures and defaults in the table.

**Round 1 follow-up:** 1 of 9 earlier findings fixed (physical `pr-` classes now `pe-`, `social-links-input.tsx:128` and `:133`). Still open: no form integration (`name`, `disabled`, ref); hard-coded `'auto'` label; focus lost on row removal; per-row inputs not linked to the error via `aria-describedby`; silent new-tab open links; brand names not `translate="no"`; `newRow` default built with `toLowerCase()`; docs `labels` table lacks signatures.

## sparkline

Dependency-free inline SVG trend line; the happy path is correct, but path generation still breaks on non-finite values and very large arrays, and the component has no render test. Verdict: usable for finite data, not hardened.

- **[medium][bug]** Non-finite values write `NaN` into the path data — `packages/ui/src/sparkline.tsx:12-16` — one `NaN` or `Infinity` in `data` makes `min` or `span` NaN, so the `d` attribute contains `NaN` and the line disappears or renders wrong. **Fix:** filter with `Number.isFinite` at the top of `sparklinePaths` (or treat non-finite points as gaps) and document it.
- **[medium][bug]** Spread into `Math.min`/`Math.max` overflows on large arrays — `packages/ui/src/sparkline.tsx:12-13` — every element becomes an argument, so arrays of roughly 100k+ points throw `RangeError` during render. **Fix:** compute min and max with a single loop or `reduce`.
- **[low][test-coverage]** Component render behaviour is untested — `packages/ui/src/sparkline.tsx:37-57` — `packages/ui/test/linkify-sparkline.test.tsx` only covers `sparklinePaths`; the `aria-label`/`aria-labelledby` → `role="img"` vs `aria-hidden` switch, `fillOpacity={0}` omitting the area path, and `className` merging have no test. **Fix:** add a render test for those branches.
- **[low][docs]** Accessible-name rule omits `aria-labelledby` — `packages/ui/docs/sparkline.md:5` — the page says it is decorative "unless you pass `aria-label`", but the code (`sparkline.tsx:39`) also treats `aria-labelledby` as labelled. **Fix:** mention `aria-labelledby` in that sentence.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: non-finite values produce NaN path data; spread into Math.min/Math.max on large arrays; no component render test; docs omit aria-labelledby.

## spinner

Small, correct loading indicator with a `labels` override now wired; verdict: usable, but the test gap, reduced-motion look and prop spread order from round 1 are still open.

- **[medium][completeness]** No test covers the spinner's behaviour — `packages/ui/test/item-polish.test.tsx:12` only renders `className="size-3"`, so `role="status"`, the `label` text, the `labels` override and the reduced-motion class are untested. **Fix:** add a case that renders `<Spinner label="Saving" />` and asserts `role="status"` and the `Saving` text, plus one for `labels={{ loading: 'Lädt' }}`.
- **[low][a11y]** Reduced motion leaves a cropped ring — `packages/ui/src/spinner.tsx:25` keeps `border-t-transparent` and only adds `motion-reduce:animate-none`, so reduced-motion users see a static arc with a gap that looks broken. **Fix:** add `motion-reduce:border-t-current` to the inner span so the ring stays whole when it stops.
- **[low][bug]** Spread props can override the status role and children are silently dropped — `packages/ui/src/spinner.tsx:22` places `{...props}` after `role="status"`, and `SpinnerProps` (line 10) inherits `children` from `ComponentProps<'span'>` even though the component ignores it. **Fix:** move `{...props}` before `role="status"` and type it as `extends Omit<ComponentProps<'span'>, 'children'>`.
- **[low][translate]** Sole sr-only text is replaced wholesale on label change — `packages/ui/src/spinner.tsx:27` renders `{l.loading}` directly in the sr-only span; if a browser translator has wrapped that text in `<font>`, a later React text update can reset it to English. **Fix:** render `<span key={l.loading} className="sr-only">` so a changed string remounts cleanly.
- **[low][docs]** Reference table still omits `labels` and extra span props — `packages/ui/docs/spinner.md:5-9` documents `label` but not `labels` as a table row (only a trailing paragraph), and does not say that `id`, `data-*` and `ref` pass through. **Fix:** add a `labels` row to the table and one sentence on span attribute pass-through.

**Round 1 follow-up:** 1 of 5 earlier findings fixed (docs: `LabelsProvider` and `labels` path now described, span pass-through still missing). Still open: spinner test coverage; reduced-motion cropped ring; spread props after role and dropped children; sr-only text remount on label change; docs span props.

## stat-card

Dashboard metric card with value, trend, sparkline and optional link; the round 1 translate and RTL problems are fixed, and the remaining issues are a clipped link focus ring and a zero-trend announcement.

- **[medium][a11y]** Link focus ring is clipped by the card — `packages/ui/src/stat-card.tsx:125` — the Card has `overflow-hidden` and the link fills the whole card, while the link's focus outline is `outline-2 outline-offset-2` (line 71). The outline sits outside the link box, so the card's `overflow-hidden` clips it and keyboard users get no visible focus. **Fix:** when `render` is set, drop `overflow-hidden` from the Card, or use an inset focus ring (`focus-visible:outline-inset` / no offset) on the link.
- **[low][bug]** Zero trend is announced as "Up" — `packages/ui/src/stat-card.tsx:64` — `up = (trend ?? 0) >= 0` treats `0` as up, so a 0% change gets the success colour and the screen-reader text "Up" (line 104). **Fix:** use a neutral state for `trend === 0` (no arrow, no "Up"/"Down" sr text), or only use `labels.up` / `labels.down` when `trend !== 0`.
- **[low][rtl]** Trend arrows do not mirror — `packages/ui/src/stat-card.tsx:103` — `ArrowUpRight` / `ArrowDownRight` are directional icons but have no `rtl:` mirror, so in RTL the growth arrow points toward the start of the line. **Fix:** add `rtl:-scale-x-100` to the `Arrow` at line 103 (the decorative arrow at line 94 already does this).

**Round 1 follow-up:** 4 of 8 earlier findings fixed (value and trend spans at lines 86 and 105, focus outline at line 71, `ms-1.5` and the arrow mirror at lines 87 and 94). Still open: label `truncate` clipping translated text (line 81); loading state not announced, no `aria-busy` (line 82); NaN/Infinity values and trend render as "NaN"/"∞" (lines 64, 86, 105); tests cover only the translate value/trend case, not null, negative trend or the `render` link (test/translate.test.tsx).

## stat

`StatGrid` + `Stat` key-figure pair with sound `dl`/`dt`/`dd` semantics; the RTL border fix landed, but translation safety, the label/value order mismatch, test coverage and docs remain open.

- **[medium][translate]** Label is a bare text node in `dt` — `packages/ui/src/stat.tsx:39` — browser translation wraps it in `<font>`, after which React updates to `{label}` land on a detached node and the label stops changing. **Fix:** render `{label}` inside its own `<span>` (keyed by the label where it swaps) or move the label into a keyed element.
- **[medium][translate]** Plain value is a bare text node in `dd` — `packages/ui/src/stat.tsx:47` — the non-"+" branch renders `{value}` directly, so a changed figure can stop updating after translation. The "+" branch now wraps its number in a span, so only the plain case is affected. **Fix:** wrap `{value}` in a `<span>` as well.
- **[low][translate]** Figure is not marked non-translatable — `packages/ui/src/stat.tsx:40` — locale translators can rewrite "1,284" or "600+" separators and digits, misstating the figure. **Fix:** add `translate="no"` to the `<dd>`, or to the value span, and keep the label translatable.
- **[low][a11y]** Visual order differs from DOM order — `packages/ui/src/stat.tsx:39` — `order-2` moves the `dt` label below the `dd` value on screen, so sighted users read value first while screen readers announce the label first. **Fix:** drop `order-2` and put the label below the value in source order (or keep the label first in both).
- **[low][completeness]** No tests for `StatGrid` or `Stat` — `packages/ui/test` has no hit for `StatGrid` or `Stat` from `../src/stat`, so the "+" split, the 2/3/4-column divider selectors and the `columns` default are unverified. **Fix:** add one render test that `600+` yields a `span.text-accent` containing `+` and that `StatGrid columns={4}` gets the 4-up grid class.
- **[low][docs]** `Stat` extra props are undocumented — `packages/ui/docs/stat.md:5` — the page says `Stat` takes only `value` and `label`, but `packages/ui/src/stat.tsx:35` spreads all `<div>` attributes and `className`. **Fix:** add "and all `<div>` attributes and `className`" to the `Stat` sentence.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (physical RTL borders now `border-s`/`border-s-0`; the "+" span part of the translate finding is also fixed). Still open: label and plain-value bare text nodes; missing `translate="no"` on the figure; `order-2` DOM/visual mismatch; no tests; `Stat` props undocumented.

## status-pill

A Badge with an optional status dot and pulse; the round 1 translation bug is fixed and no new defects were found, with only the earlier test and docs gaps still open.

No issues found.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: Badge `whitespace-nowrap` overflow on long translated labels (`packages/ui/src/badge.tsx:6`); no test for dot, pulse, aria-hidden or reduced-motion (`packages/ui/test/shape.test.ts:7` is the only hit); docs props table missing `dot` and `pulse` (`packages/ui/docs/status-pill.md:5`).

## stepper

Read-only progress indicator (`ol` of steps with check/number badges). Overall verdict: small and mostly sound; the translate-sensitive number/check swap, the unclamped `current`, and the docs/tests gaps remain.

- **[medium][translate]** Number badge swaps between text and icon — `packages/ui/src/stepper.tsx:36` — `{done ? <Check className="size-4" /> : i + 1}` makes React remove the bare digit text node when a step completes. If the browser translator has wrapped that node in an element, React's removal of the node can throw NotFoundError and crash on step advance. Digits are usually left unwrapped, so impact is limited. **Fix:** `{done ? <Check className="size-4" /> : <span key="n">{i + 1}</span>}`.
- **[low][bug]** `current` is not clamped — `packages/ui/src/stepper.tsx:23-24` — a negative value marks every step upcoming, and a value past `steps.length` marks every step complete with no active step. **Fix:** clamp to `[-1, steps.length]` or document the behaviour.
- **[low][a11y]** Ordered list has no accessible name — `packages/ui/src/stepper.tsx:21` — the `ol` has no label and the docs never tell consumers to pass `aria-label` through the spread props. **Fix:** document `aria-label` in `packages/ui/docs/stepper.md` and show it in `apps/docs/src/examples/stepper.tsx`.
- **[low][docs]** Reference page is incomplete — `packages/ui/docs/stepper.md:5` — it does not list the `labels` keys (`completed`/`current`/`upcoming`), the `description` rendering, `className`/`ref`/`aria-label` pass-through, or the out-of-range `current` behaviour. The demo (`apps/docs/src/examples/stepper.tsx`) never shows `labels`.
- **[low][completeness]** Thin test coverage — `packages/ui/test/new-display-nav.test.tsx:48` — one test checks state text for `current={1}` only. Nothing covers vertical orientation, `description`, the completed check icon, or the `labels` override.

**Round 1 follow-up:** 1 of 6 earlier findings fixed. Still open: number badge swap (translate); accessible name on the `ol`; `current` not clamped; docs incomplete; thin tests. (The hidden state word at `stepper.tsx:40` is now one text node inside its own span, which resolves the stale-word finding; the step label is wrapped in its own span at `stepper.tsx:41`.)

## switch

On/off switch over Base UI with an optional visible label; the standalone and label-less paths are sound, but the `label` branch still drops Field wiring and dims disabled switches twice, so it needs a fix before use inside a `Field`.

- **[medium][bug]** Labelled Switch ignores Field context — `packages/ui/src/switch.tsx:21` — when `label` is set the code spreads `ownProps` and takes only `name` from `wired`, so the Field's `id`, `aria-describedby` (description and error), `aria-invalid`, `required` and `disabled` are all discarded; `<Field label="..." description="..."><Switch label="..." /></Field>` gets no description link and ignores a disabled Field. **Fix:** always use `wired` for the control props, and only let the Field's `aria-labelledby` apply when no `label` is given, e.g. `const { disabled, ...props } = label ? { ...wired, 'aria-labelledby': undefined, name: wired.name ?? ownProps.name, disabled: disabledProp ?? wired.disabled } : wired`.
- **[low][bug]** Disabled labelled Switch is dimmed twice — `packages/ui/src/switch.tsx:40` — the wrapping `<label>` gets `opacity-50` and the button also gets `data-disabled:opacity-50` (line 28), so the track and thumb render at 25% opacity while the text is at 50%. **Fix:** drop `opacity-50` from the label (keep `cursor-not-allowed`) and apply `opacity-50` only to the `<span>` label when `disabled`.
- **[low][test]** No test for a labelled Switch — `packages/ui/test/form-controls.test.tsx:41` — the only Field test renders a label-less Switch, and no test covers clicking the visible label to toggle, `invalid`, or disabled styling, so the Field-context bug above is not caught. **Fix:** add a case rendering `<Field label description>` around `<Switch label>` asserting `aria-describedby` and disabled state, plus one clicking the label text and asserting `aria-checked` flips.
- **[low][docs]** Reference page is a single prose sentence with no props table — `packages/ui/docs/switch.md:5` — it does not say what `label`, `invalid` or `labelClassName` do in a Field, and the demo `apps/docs/src/examples/switch.tsx` has no `invalid` example. **Fix:** add a props table and an `invalid` example, and state the Field behaviour once the first finding is fixed.

**Round 1 follow-up:** 1 of 4 earlier findings fixed (RTL thumb: `rtl:data-checked:-translate-x-5` added at `packages/ui/src/switch.tsx:32`). Still open: Field context dropped when `label` is set; no test for a labelled Switch inside a Field; docs page is prose-only and omits Field behaviour.

## tabs

Thin, translate-safe and rtl-clean wrapper over Base UI Tabs; the remaining gaps are test coverage, the docs page, and two small a11y polish items. Verdict: usable, no blocking issues.

- **[medium][regression]** No test for tabs — `packages/ui/test` has no tabs test; the only "tabs" hit is the unrelated `NavTabs` import at `packages/ui/test/round2-buttons.test.tsx:5`. — Keyboard selection, disabled tabs and panel switching are unverified. **Fix:** add `packages/ui/test/tabs.test.tsx` that renders the docs example, checks arrow/Home/End navigation, that a `disabled` tab cannot be selected, and that `onValueChange` fires.
- **[low][docs]** Reference page has no props table — `packages/ui/docs/tabs.md:5` names the props but does not state `orientation`, `keepMounted`, or the `className` pass-through, and shows no controlled example. **Fix:** add a props table for Tabs, TabsList, TabsTab and TabsPanel, plus a controlled `value`/`onValueChange` snippet.
- **[low][a11y]** Overflowing tab strip has no scroll cue — `packages/ui/src/tabs.tsx:13` sets `overflow-x-auto` with `shrink-0` tabs, so on narrow screens later tabs are hidden with no fade or affordance. **Fix:** add a trailing fade mask, or let tabs wrap on small widths.
- **[low][a11y]** Colour transition ignores reduced motion — `packages/ui/src/tabs.tsx:21` uses `transition-colors duration-(--t1-duration)` with no `motion-reduce:` override. Impact is minor (colour only). **Fix:** add `motion-reduce:transition-none` to the tab class.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: no tabs test; reference page has no props table; overflowing tab strip has no scroll cue; colour transition ignores reduced motion. (The `git diff` for `tabs.tsx` and `tabs.md` is empty, so nothing changed since round 1.)

## team1-logo

Brand-SVG logo components (Wordmark, Symbol, AppIcon) that are correct and now use `labels`, logical RTL classes and the `useLabels` precedence; only minor polish is left, so the verdict is ship with small fixes.

- **[low][translate]** Product name not protected from translation — `packages/ui/src/team1-logo.tsx:93` — the `label` (e.g. `Hub`) is a product name rendered as bare text in its own span, so browser translation may change it. **Fix:** add `translate="no"` to the label span.
- **[low][completeness]** Flat `title` prop is a legacy alias of `labels.title` but is not marked `@deprecated` — `packages/ui/src/team1-logo.tsx:22` — the convention marks flat default-string overrides as deprecated; here both `title` and `labels.title` exist with no deprecation note. **Fix:** keep `title` as the accessible-name prop but document it as an alias, or mark it `@deprecated` in favour of `labels`, and say so in `packages/ui/docs/team1-logo.md`.

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: product label translate="no"; docs say "Server-safe" for a `'use client'` module (`packages/ui/docs/team1-logo.md:5`); no test for the default `<Team1Symbol />` dark/light pair (`packages/ui/test/team1-logo.test.tsx`).

## textarea

Thin wrapper over `<textarea>` that wires into Field and adds `autoResize`, `invalid` and `onValueChange`; no bugs, regressions or translate/RTL hazards found in the current code. Verdict: solid, the remaining gaps are tests and docs.

No issues found.

**Round 1 follow-up:** 0 of 4 earlier findings fixed. Still open: no `Textarea` test (only `markdown-field.test.tsx` touches it, value only); `autoResize` has no max height guidance; docs omit the standalone `aria-label` requirement; demo has no controlled or `onValueChange` example.

## text-link

Small, sound `<a>` wrapper with a safe external variant and a working `labels` prop; the component is correct, and the remaining issues are docs, test and precedence polish.

- **[low][completeness]** Deprecated `newTabLabel` silently beats `labels.newTab` — `packages/ui/src/text-link.tsx:22` — `useLabels` applies its third argument last, so the legacy flat alias wins over the `labels` prop, while the docs state the precedence as defaults, provider, `labels`. A consumer who migrates to `labels` while a stale `newTabLabel` remains gets the wrong text. **Fix:** pass `newTabLabel` as the `overrides` argument and `labelOverrides` as the third, or document that the deprecated alias takes precedence.
- **[low][docs]** Props are not tabled and the demo omits `labels` and `render` — `packages/ui/docs/text-link.md:5` and `apps/docs/src/examples/text-link.tsx:8` — `external`, `labels`, `render`, `className` and `ref` appear only in prose, and the demo never shows a `render={<RouterLink ... />}` or a `labels` override. **Fix:** add a props table (name, type, default, description) to the doc and a `render` and `labels` example to the demo.
- **[low][test-coverage]** Only the external happy path is tested — `packages/ui/test/new-display-nav.test.tsx:14` is the only test that touches `TextLink`; nothing covers the non-external output, the `labels` prop, the `newTabLabel` alias, a `render` element, or consumer `rel`/`target` overrides. **Fix:** add a small test file for those cases.

**Round 1 follow-up:** 1 of 3 earlier findings fixed (`ml-1` to `ms-1` at `packages/ui/src/text-link.tsx:37`). Still open: props not documented as a table and no `render` example in the demo; only the external happy path is tested.

## theme-toggle

Light / Dark / System switcher (menu or segmented) backed by localStorage and `data-theme`; the core logic is sound, and the round 1 items are all still open, so the verdict is unchanged with one new low-severity edge case.

- **[low][bug]** Clearing storage in another tab is not synced — `packages/ui/src/theme-toggle.tsx:52` — the `storage` listener only fires `onChange` when `e.key === storageKey`, but `localStorage.clear()` dispatches an event with `key === null`, so this tab keeps the old preference until reload. **Fix:** treat `e.key === null || e.key === storageKey` as a change.

**Round 1 follow-up:** 0 of 6 earlier findings fixed. Still open: hydration fallback writes `dataset.theme = 'dark'` from the effect (`theme-toggle.tsx:72`); no ref or rest props on `ThemeToggleProps` (`theme-toggle.tsx:101`); trigger accessible name omits the current choice (`theme-toggle.tsx:138`); `className` missing from the docs props table (`docs/theme-toggle.md:7`); per-instance `storageKey` values fight over one `data-theme` attribute (`theme-toggle.tsx:72-83`); test gaps for cross-tab sync, `labels` overrides and the segmented variant.

## tile-group

Radio group rendered as large tiles with solid Base UI wiring and the `useFieldGroupProps`/`useNameCheck` Field integration; the remaining problems are the error-wrapper remount, colour-only selection, and compact title clipping, all carried over from round 1. Verdict: usable, with three medium issues still open.

- **[medium][bug]** Error toggle remounts the whole group, dropping focus — `packages/ui/src/tile-group.tsx:98` — when `error` is set or cleared the returned tree switches between `<RadioGroup>` and `<div><RadioGroup>`, so React unmounts and remounts the radio group and a focused tile loses focus. **Fix:** always render the same `<div>` wrapper and render the `<p role="alert">` only when `error` is set.
- **[medium][a11y]** Checked tile is signalled by colour alone — `packages/ui/src/tile-group.tsx:72` — `data-checked:border-accent data-checked:bg-accent-soft` is the only selected indicator; no check or radio mark is rendered. **Fix:** render an `aria-hidden` check icon inside the tile for `data-checked`, using `group-data-checked` or `data-checked` on a child span.
- **[medium][a11y]** Compact title clipped with no full text visible — `packages/ui/src/tile-group.tsx:84` — `truncate` cuts a translated or ReactNode title at one line; the hover `title` at line 69 is only set for string titles. **Fix:** use `line-clamp-2` instead of `truncate` for compact titles.
- **[low][bug]** Duplicate option values produce duplicate React keys — `packages/ui/src/tile-group.tsx:64` — `key={option.value}` with two options sharing a value triggers a duplicate-key warning and can drop a tile. **Fix:** document uniqueness in `docs/tile-group.md` or add a dev-only `warnOnce` for duplicates.
- **[low][a11y]** Compact tooltip text is read twice — `packages/ui/src/tile-group.tsx:69` — the `title` attribute on a `Radio.Root` that is already named by `aria-labelledby` is exposed as a description, so screen readers repeat the title. **Fix:** drop the `title` attribute, or keep it and accept the repeat for sighted hover only.

**Round 1 follow-up:** 2 of 6 earlier findings fixed. Still open: error toggle remounts the group; checked state conveyed by colour alone; compact titles clipped after translation; duplicate option values produce duplicate keys. (`text-left` is now `text-start`; the docs page now describes `error`, `variant` and the `className` grid override in prose.)

## time-input

Thin wrapper over native `<input type="time">` with the library control look; no default strings, no RTL or translate issues, and the round-1 gaps are still there. Verdict: usable, no new defects found.

No issues found.

**Round 1 follow-up:** 0 of 3 earlier findings fully fixed. Still open: `HH:MM:SS` value when `step` is below 60 (`packages/ui/src/time-input.tsx:25-28` still forwards the raw `e.target.value`); docs do not mention `step` or the pass-through `name`/`required`/`disabled` (`packages/ui/docs/time-input.md:9-12`); test coverage is partial (`packages/ui/test/date-range-picker.test.tsx:198-212` covers `HH:MM` and the Field label only, not clear to `''`, controlled `value`, or `invalid` to `aria-invalid`).

## timeline

Clean, small vertical feed with a logical-property connector (RTL fixed), but one crash path on malformed dates is still open, so it is not safe for untrusted input yet.

- **[high][bug]** Malformed `at` crashes the whole list — `packages/ui/src/timeline.tsx:42` and `:61` — `new Date(item.at)` yields an Invalid Date for a bad string; `at.toISOString()` on line 61 then throws `RangeError`, and the default `Intl` formatter on line 34 would throw too. One bad item unmounts the entire feed. **Fix:** compute `const valid = !Number.isNaN(at.getTime())` and, when invalid, render the raw `String(item.at)` in the `<time>` without `dateTime`, or skip the stamp.
- **[low][translate]** Formatted timestamp not protected — `packages/ui/src/timeline.tsx:61` — the `<time>` holds locale-formatted date text that a page translator will rewrite. **Fix:** add `translate="no"` to the `<time>` element.
- **[low][a11y]** Tone is conveyed only by tile colour — `packages/ui/src/timeline.tsx:53` — `success`/`warning`/`danger` appear only as tint on an `aria-hidden` tile, so the status is invisible to assistive tech unless the consumer repeats it in `title` or `body`. **Fix:** document that tone must be backed by text, or add a visually hidden per-tone label.
- **[low][completeness]** Empty list and untested branches — `packages/ui/src/timeline.tsx:41` and `packages/ui/test/timeline.test.tsx:6` — `items=[]` renders an empty `<ol>` with no fallback or docs note, and the only test does not cover the default `Intl` format, `compact`, `tone`, or `icon`. **Fix:** add one test for the default format and `compact`, and document the empty behaviour.
- **[low][docs]** Docs omit relative-time and invalid-input guidance — `packages/ui/docs/timeline.md:5` — the page says to "pass `formatAt` for relative times" but shows no example and does not say what an unparseable `at` does. **Fix:** add a `formatAt` relative-time example and state that `at` must be a valid date.

**Round 1 follow-up:** 1 of 6 earlier findings fixed (connector `left-3`/`left-4` changed to `start-3`/`start-4`). Still open: invalid date crashes the list; Intl timestamp not protected with `translate="no"`; tone conveyed by colour only; empty state and untested branches; docs gap on `formatAt` and invalid dates.

## timezone-select

A thin SearchSelect wrapper over IANA zones with hydration-safe offset labels; the core is sound, but the new `translate="no"` wrapper over-reaches onto the trigger placeholder, the new `labels` prop is untested, and the shared SearchSelect trigger still has the translation hazard. Verdict: needs changes before it is safe under browser translation.

- **[high][translate]** Selected label is a bare text node that React swaps out — `packages/ui/src/search-select.tsx:97-99` — the trigger renders `selected.label` as a raw text child in a ternary whose other branch is a `<span>`. Browser translation wraps that text in `<font>`, so the next value change makes React remove or replace a node it no longer owns (`removeChild` NotFoundError or a stale label). TimezoneSelect hits this on every value change. **Fix:** render `<span key={selected.value} translate="no">{selected.label}</span>` so the dynamic text sits in its own keyed element.
- **[medium][regression]** `translate="no"` covers the trigger placeholder — `packages/ui/src/timezone-select.tsx:70` — the span wraps the whole SearchSelect, so the trigger's `placeholder` ("Select a timezone…", passed at line 72) is also marked untranslatable and shows English in translated locales. **Fix:** drop the wrapper and put `translate="no"` only on the selected value (in the search-select keyed span above, or via `renderOption`), leaving the placeholder translatable.
- **[medium][completeness]** The new `labels` prop has no test — `packages/ui/test/filter-pickers.test.tsx:93-99` — the only TimezoneSelect test is SSR. Nothing checks that `labels={{ placeholder }}` / `empty` / `searchPlaceholder` win over defaults, nor that `onValueChange` receives the canonical id (`Asia/Kolkata`, not the legacy alias). **Fix:** add one test rendering with `labels` and one asserting `onValueChange` after selecting an option.
- **[medium][docs]** Props table still missing — `packages/ui/docs/timezone-select.md:5` — the page says "Props of SearchSelect without `options` and `renderOption`" and never lists the `labels` keys or the flat `placeholder` / `searchPlaceholder` / `emptyText` props. **Fix:** add a short props table (value, defaultValue, onValueChange, labels, plus the SearchSelect props inherited).
- **[low][docs]** Labels note omits the `placeholder` key — `packages/ui/docs/timezone-select.md:11` — it lists keys `empty` and `searchPlaceholder`, but `timezoneSelect` in `packages/ui/src/labels.tsx:242` also has `placeholder`. **Fix:** list all three keys.
- **[low][docs]** Snippet and demo disagree — `packages/ui/docs/timezone-select.md:8` vs `apps/docs/src/examples/timezone-select.tsx:16` — the snippet uses `onValueChange={(v) => v && setTz(v)}`, which silently ignores clearing (SearchSelect's clear button yields `null`), while the demo passes `setTz` directly. **Fix:** make the snippet match the demo and say clearing yields `null`.
- **[low][translate]** Zone labels are translatable text — `packages/ui/src/timezone-select.tsx:47` — option labels like `UTC+01:00 Europe/Vienna` render in the portalled popup, which the span at line 70 does not cover, so city names can be rewritten. **Fix:** set `translate="no"` on the option label rendering (for example via `renderOption` in TimezoneSelect).
- **[low][bug]** Exported helper throws on unknown zone — `packages/ui/src/timezone-select.tsx:31-34` — `utcOffset('Foo/Bar')` makes `formatToParts` throw a RangeError, and `.find(...)!` would dereference undefined for any unexpected name. **Fix:** wrap in try/catch and return `'UTC+00:00'`, or validate against `Intl.supportedValuesOf('timeZone')` first.
- **[low][bug]** Offsets frozen for the page lifetime — `packages/ui/src/timezone-select.tsx:54-55` — the module cache keeps DST-era offsets, so a tab left open across a DST switch shows wrong labels until reload. Acknowledged by the `ponytail:` comment. **Fix:** key the cache by the current UTC hour, or drop it if long-lived tabs matter.

**Round 1 follow-up:** 0 of 7 earlier findings fixed. Still open: selected label bare text node in search-select; props table missing; zone labels not `translate="no"`; `utcOffset` throws on unknown id; offsets frozen by cache; docs snippet vs demo mismatch; SSR-only test coverage.

## toast

Thin wrapper over sonner 2.0.8 that adds themed tones and a 10 s error default; the theming and tone wiring is sound, but the accessible names are still English and the error path is only partly covered.

- **[medium][a11y]** Error toasts announced politely like every other toast — `packages/ui/src/toast.tsx:12` — sonner 2.0.8 sets `aria-live="polite"` on every toast (`node_modules/sonner/dist/index.js:1152`), so a failed save is read with the same urgency as "Profile updated". The wrapper has no way to change this for `toast.error`. **Fix:** for error toasts, render the description/message inside an element with `role="alert"` (via `toast.custom`) or set `aria-live="assertive"` on it, and keep `toast.error` as the only call site that does this.
- **[medium][a11y]** Hard-coded English accessible names on the toaster and its close button — `packages/ui/src/toast.tsx:54` and `packages/ui/src/toast.tsx:58` — `Toaster` passes no `containerAriaLabel` or `closeButtonAriaLabel`, so sonner's `'Notifications'` and `'Close toast'` (every dismiss button, always visible via `closeButton`) are used. `labels.tsx` has no `toast` namespace, so `LabelsProvider` cannot reach them. **Fix:** add a `toast` namespace to `src/labels.tsx` with `region` and `close` keys, read it with `useLabels('toast')` in `Toaster`, and pass them as `containerAriaLabel` and `closeButtonAriaLabel`.
- **[low][bug]** The 10 s error default does not cover `toast.promise` failures — `packages/ui/src/toast.tsx:12` — only `error` is wrapped, so `toast.promise(p, { error: '...' })` (used in `apps/docs/src/examples/toast.tsx:29-33`) falls back to sonner's default duration, contradicting `packages/ui/docs/toast.md:5`. **Fix:** wrap `sonnerToast.promise` the same way, or set the error duration in one place that both paths read.
- **[low][completeness]** No test covers the defaults that are the reason the wrapper exists — `packages/ui/test/overlay-defaults.test.tsx:28` only asserts `typeof toast.error === 'function'`. The 10 s default, the `closeButton` default on `Toaster` (`toast.tsx:58`) and the tone-class map (`toast.tsx:64-68`) are untested. **Fix:** one test that mocks sonner and asserts `duration: 10000` on `toast.error('x')`, plus one render check that `Toaster` passes `closeButton`.
- **[low][a11y]** Enter and exit animations ignore reduced motion — `packages/ui/src/toast.tsx:63-64` — sonner's keyframe animations (`node_modules/sonner/dist/styles.css`) have no `prefers-reduced-motion` rule, and the wrapper adds none. **Fix:** add `motion-reduce:` transition/animation overrides to the `toast` class in `classNames` (`toast.tsx:64`), e.g. `[&[data-mounted=true]]:motion-reduce:transition-none` and `motion-reduce:animate-none`.
- **[low][bug]** Explicit `duration: undefined` clears the error default — `packages/ui/src/toast.tsx:12` — the object spread `{ duration: 10_000, ...data }` lets an `undefined` value overwrite the default, so the toast falls back to sonner's 4 s. **Fix:** `duration: data?.duration ?? 10_000`, with `data` spread first.

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: hard-coded English aria names (no `toast` label namespace in `src/labels.tsx`); `toast.promise` error path skips the 10 s default; no tests for the wrapper defaults.

## toggle-chip-group

Multi-select chip group over Base UI ToggleGroup; keyboard and labelling work, and the round 1 translate and RTL fixes landed, but clearing the selection does not notify forms and the component still cannot take a ref or extra props. Verdict: usable, fix the form-clear bug before wider use.

- **[medium][bug]** Clearing the last chip does not fire the form input event — `packages/ui/src/internal/hidden-input.tsx:7` — the effect dispatches `input` on `ref.current` (line 16), but when `values` becomes `[]` the only `<input>` unmounts (line 19), so `ref.current` is null and no event fires; a `Field` or form listener keeps the old value. **Fix:** render one always-present hidden element as the event target (for example an empty `<input type="hidden" name>` when `values` is empty), or dispatch from a stable wrapper ref. Add a test that clears the selection and checks the listener fires.
- **[medium][completeness]** No ref or rest-prop forwarding — `packages/ui/src/toggle-chip-group.tsx:35` — the signature destructures only named props, so consumers cannot pass `ref`, `id`, `data-*` or other ToggleGroup props, and the ref cannot reach the group element. **Fix:** accept `ref` (React 19 prop) and spread the remaining props onto `ToggleGroup`.
- **[low][bug]** Duplicate values produce duplicate keys and chips — `packages/ui/src/toggle-chip-group.tsx:50` — duplicate option values, or duplicate entries in `value`, give duplicate React keys (line 65) and duplicate unlisted chips. **Fix:** dedupe `value` and `options` by `value` before rendering.
- **[low][translate]** Docs demo value readout updates a bare text node — `apps/docs/src/examples/toggle-chip-group.tsx:15` — `Value: {value.join(', ') || 'none'}` is sibling text nodes, so after page translation the readout goes stale. **Fix:** wrap the dynamic part in `<span>`.
- **[low][docs]** Reference page omits ref, className and a `name`/form example — `packages/ui/docs/toggle-chip-group.md:5` — the props list does not mention `className` or ref forwarding, and there is no example of `name` or form submission. **Fix:** add those props and a short form-submission example.

**Round 1 follow-up:** 3 of 8 earlier findings fixed. Still open: form clear event (hidden-input.tsx); no ref or rest-prop forwarding; duplicate values; docs demo readout translate gap; docs missing className, ref and name example. Fixed: unlisted chips now `translate="no"` (toggle-chip-group.tsx:65); chip label wrapped in `<span>` (toggle-chip.tsx:23); check icon uses `-ms-0.5` (toggle-chip.tsx:22).

## toggle-chip

Thin, sound pill over Base UI `Toggle` with a non-colour check mark; verdict: solid, with one layout-shift polish issue and no direct test.

- **[low][regression]** Chip width jumps on press — `packages/ui/src/toggle-chip.tsx:22` — the check icon is `hidden` until `data-pressed`, so every press inserts about 14px plus the `gap-2` into a pill inside a filter row, which reflows its neighbours. **Fix:** keep the icon in layout and hide it with `opacity-0 group-data-pressed:opacity-100` instead of `hidden`/`group-data-pressed:block`.
- **[low][completeness]** Indicator and state wiring have no direct test — `packages/ui/src/toggle-chip.tsx:22` — the only tests that touch this file go through `ToggleChipGroup` (`packages/ui/test/filter-pickers.test.tsx:55`), so the `indicator={false}` path and the check mark appearing on `aria-pressed="true"` are untested. **Fix:** add one test rendering `<ToggleChip defaultPressed>` and one with `indicator={false}`, asserting `aria-pressed` and the presence of the icon.

**Round 1 follow-up:** 1 of 3 earlier findings fixed. Still open: label cannot wrap (`packages/ui/src/toggle-chip.tsx:18`, `whitespace-nowrap` with no `max-w-full`); props reference incomplete (`packages/ui/docs/toggle-chip.md:5`, no props table, `render` not mentioned).

## tooltip

Thin, mostly correct wrapper over Base UI Tooltip; the Escape handling and the IconButton context are sound, and I found no new defects in this round. The round 1 gaps are all still present.

No issues found.

**Round 1 follow-up:** 0 of 8 earlier findings fixed. Still open: popup text goes stale after browser translation (`tooltip.tsx:51`); focusability warning misses disabled buttons (`tooltip.tsx:31`); no controlled, disabled or closeDelay API (`tooltip.tsx:15-25`); `sideOffset` hard-coded (`tooltip.tsx:43`); `className` undocumented (`docs/tooltip.md:5-11`); trigger ref typed as HTMLButtonElement (`tooltip.tsx:29`); Provider delay override undocumented (`docs/tooltip.md:15`); disabled-trigger pitfall not in docs (`examples/tooltip.tsx:40-48`).

## turnstile

Cloudflare captcha wrapper with its own script loader and load-error alert; the load path works, but challenge failures are still silent and the tests and docs lag behind the new `labels` prop.

- **[medium][completeness]** No tests for the new and error paths — `packages/ui/test/turnstile.test.tsx:10` — the two tests only cover script retry and host-script handling. Nothing checks `labels.loadError` override, `resetKey` re-render, `onVerify`/`onExpire`/`onError` wiring, or widget `remove` on unmount. **Fix:** add a test per path using the existing mocked `window.turnstile` (render mock captures `callback` / `error-callback`, assert handlers are called and `remove` runs on unmount).
- **[low][bug]** Late script `load` after timeout re-runs `fail()` — `packages/ui/src/turnstile.tsx:59` — when the 12 s timer already fired `fail()` and a later attempt set a new `scriptPromise`, the old script's `load` listener calls `fail()` again (line 41-43), which sets `scriptPromise = null` and clobbers the in-flight retry, so a third caller appends another script. **Fix:** guard the listeners with a per-attempt `settled` flag (set in `fail` and `resolve`), and return early in the listener if it is already set.
- **[low][docs]** Props table omits `labels` and `className`, and does not mark `loadErrorMessage` deprecated — `packages/ui/docs/turnstile.md:7` — the table lists the flat alias as a normal prop, and `className` (`packages/ui/src/turnstile.tsx:94`) is missing entirely. The `labels` prop is only described in a trailing paragraph. **Fix:** add `labels` and `className` rows and change the `loadErrorMessage` note to "deprecated, use `labels.loadError`".
- **[low][docs]** `onExpire` and `onError` rows have no description — `packages/ui/docs/turnstile.md:11` — the props table leaves them blank, but `onError` fires on both challenge failure and script-load failure (`packages/ui/src/turnstile.tsx:133` and `:142`), which a consumer cannot tell from the docs. **Fix:** describe `onError` as "challenge or script failed" and `onExpire` as "token expired; clear it on your side".

**Round 1 follow-up:** 0 of 3 earlier findings fixed. Still open: challenge failure shows no message (`packages/ui/src/turnstile.tsx:133`, `error-callback` only calls `onError`, no visible alert); live status is a bare text node (`apps/docs/src/examples/turnstile.tsx:21-23`, no keyed span); `className` undocumented (`packages/ui/docs/turnstile.md`, still no row).

## visually-hidden

A 12-line `sr-only` span wrapper with an `as` tag switch; the logic is correct, but the demo still teaches the wrong pattern and the docs and tests are thin. Verdict: fine to ship the code, fix the demo and docs.

- **[medium][a11y]** Demo's visible "x" glyph is read aloud as part of the button name — `apps/docs/src/examples/visually-hidden.tsx:9` — the bare `x` text sits outside the hidden span, so the accessible name is "x  Close". The demo teaches consumers to put visible glyphs next to hidden labels. **Fix:** render the glyph as `<span aria-hidden="true">×</span>` (or an icon with `aria-hidden`) and keep only "Close" inside `VisuallyHidden`, with no leading space.
- **[low][docs]** Props table missing — `packages/ui/docs/visually-hidden.md:5` — `as` is described in prose only; `className` and the inherited `ComponentProps<'span'>` attributes (`id`, `aria-*`, `ref`) are accepted by the type but never mentioned. **Fix:** add a props table covering `as` (with its five allowed values), `className`, and the span attributes.
- **[low][test-coverage]** Thin test coverage — `packages/ui/test/new-display-nav.test.tsx:64` — the only assertion renders `as="p"` and checks `sr-only`; no test covers the other `as` values or that `className` merges with `sr-only`. **Fix:** add one test that renders each of `span`, `div`, `p`, `h2`, `h3` and asserts the tag and the `sr-only` class, plus one `className` merge check.

**Round 1 follow-up:** 0 of 4 earlier findings fixed (`src/visually-hidden.tsx` and `docs/visually-hidden.md` are unchanged in the diff; the demo at line 9 is unchanged). Still open: demo "x" glyph read aloud as part of the name; props table missing from docs; no focusable/skip-link variant documented or added; thin test coverage for `as` mapping and `className` merge.

## vote-button

Upvote toggle pill with a count; sound markup (icon hidden, count alone in its span, pressed state via `aria-pressed`), with one real gap: a consumer `aria-label` is silently dropped.

- **[medium][bug]** Consumer `aria-label` is silently overwritten — `packages/ui/src/vote-button.tsx:27` — `aria-label` is set after `{...props}` (line 24), so any `aria-label` passed by a consumer (it is allowed by `ComponentProps<'button'>`) is discarded and the name is always `${label} ${count}`. **Fix:** either remove `aria-label` from the accepted props (`Omit<..., 'onClick' | 'children' | 'aria-label'>`) so the type says so, or honour it with `aria-label={props['aria-label'] ?? \`${label} ${count}\`}`.
- **[low][docs]** Docs describe `label` as the whole accessible name — `packages/ui/docs/vote-button.md:12` — the rendered name is `"<label> <count>"` (e.g. "Upvote 12"), so the table row is misleading. **Fix:** change the note to "Prefix of the accessible name; the count is appended (`Upvote 12`)".

**Round 1 follow-up:** 1 of 4 earlier findings fixed. Still open: no tests for `label` override or `disabled`; count not locale-formatted (`vote-button.tsx:34`); count change not announced (optional, undocumented). The docs localisation gap is fixed (the `labels` note now names `LabelsProvider` and the `upvote` key), though `className` is still not listed.

## world-map

Dot or outline world map with value colouring, markers, tooltips, zoom and select; well tested for pointer use, but keyboard and screen-reader users still cannot reach the pinned tooltip, and none of the round 1 fixes landed. Verdict: usable with a mouse, needs a keyboard fix before wide use.

- **[high][a11y]** Pinned tooltip cannot be opened from the keyboard — `packages/ui/src/world-map.tsx:462` — `pinOnClick` is set only in the pointer `onClick`; `onKeyDown` (line 435) handles Escape and zoom keys but never Enter or Space, so the tooltip's links and buttons are reachable only by mouse or touch. **Fix:** track a keyboard-focused country (arrow keys or the picker) and on Enter/Space pin it, moving focus into the dialog.
- **[medium][a11y]** Pinned dialog never receives focus — `packages/ui/src/world-map.tsx:602` — the `role="dialog"` tooltip opens without moving focus into it, so a screen-reader user is not told it opened and Tab order does not enter it. **Fix:** focus the first control in the dialog on pin, and return focus to the map on close.
- **[medium][a11y]** Keyboard focus shows no country name or value — `packages/ui/src/world-map.tsx:240` — `hover` is set only by pointer events, so a focused map announces just the `aria-label`; the current country and its value are visible only after a pointer hover. **Fix:** when `selected` changes or the view pans, expose the country name and value in a visually hidden live region.
- **[medium][translate]** Default value formatting hard-codes `en-US` — `packages/ui/src/world-map.tsx:162` — `value.toLocaleString('en-US')` ignores the page language, so translated pages still show US number grouping. **Fix:** `value.toLocaleString()` with no argument, or take the locale from `useLocale()`.
- **[medium][bug]** Hint text depends on the client platform, causing a hydration mismatch — `packages/ui/src/world-map.tsx:653` — `isMac()` reads `navigator` during render, so server HTML shows the non-Mac hint and a Mac client renders the Mac hint, which React reports as a mismatch. **Fix:** read `isMac` in a `useEffect` into state defaulting to the non-Mac label, or render both labels and hide one with CSS.
- **[medium][completeness]** The `labels` prop has no test, and the docs get the precedence wrong — `packages/ui/src/world-map.tsx:225` and `packages/ui/docs/world-map.md:46` — the docs say precedence is defaults, provider, `labels`, but `useLabels` applies the flat aliases last (`packages/ui/src/labels.tsx:286`), so `zoomInLabel` beats `labels.zoomIn`. **Fix:** state that flat aliases win in the docs, or drop the aliases from the merge order, and add a test that passes `labels` and checks the rendered `aria-label`.
- **[low][rtl]** Physical side classes sit next to text in the tooltip and zoom controls — `packages/ui/src/world-map.tsx:607`, `:622`, `:634`, `:658` — `pr-9`, `right-1`, `focus:left-2` and `right-2` are not mirrored, although `world-map.tsx` is on the guard allow-list as "a map has no reading direction" and the tooltip has text. **Fix:** use `pe-9`, `end-1`, `focus:start-2` and `end-2`.
- **[low][translate]** Truncated marker labels have no full text — `packages/ui/src/world-map.tsx:593` — `truncate` on the label and description spans with no `title`, so a longer translated name is cut off with no way to read it. **Fix:** add `title={marker.label}` and `title={marker.description}` to the spans.
- **[low][translate]** Non-pinned tooltip cannot wrap — `packages/ui/src/world-map.tsx:607` — `whitespace-nowrap` on the hover tooltip lets a translated country name or value line overflow the card. **Fix:** drop `whitespace-nowrap` and keep the `max-w-[min(20rem,90%)]` cap.
- **[low][docs]** Demo uses English `Intl` and hard-coded grammar — `apps/docs/src/examples/world-map.tsx:112` and `:128` — `new Intl.DisplayNames(['en'], …)` and `list.length === 1 ? 'partner' : 'partners'` do not follow the page language. **Fix:** use the page locale for `DisplayNames` and `Intl.PluralRules` for the noun.

**Round 1 follow-up:** 0 of 8 earlier findings fixed. Still open: pinned tooltip not reachable by keyboard (high); keyboard focus shows no country name or value; default value formatting hard-codes en-US; `isMac()` hydration mismatch; marker labels truncated with no title; tooltip `whitespace-nowrap`; docs demo uses English `Intl` and hard-coded plural; no test for the keyboard pin path.

