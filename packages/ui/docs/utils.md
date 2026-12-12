# utils

`import { cn } from '@avalancheteam1/ui/utils'`

`cn(...classes)` joins class names and resolves Tailwind conflicts (clsx plus tailwind-merge). Use it to combine your own classes with library ones.

```tsx
<div className={cn('rounded-card bg-surface p-4', active && 'border-accent')} />
```

## Formatters

`import { formatDate, formatDateTime, formatRelativeTime, formatNumber, formatBytes, getInitials, toIso, isRtl } from '@avalancheteam1/ui/utils'`

Built on `Intl`, no dependencies. Every function takes an optional BCP 47 `locale` (default: the viewer's). Dates accept `Date | string | number` and are shown in the viewer's time zone; pass `timeZone` to override. Invalid dates give an empty string.

| Function | Options | Result |
| --- | --- | --- |
| `formatDate(date, opts?)` | `Intl.DateTimeFormat` options plus `locale` | `Jan 5, 2026` |
| `formatDateTime(date, opts?)` | as `formatDate` | `Jan 5, 2026, 2:30 PM` |
| `formatRelativeTime(date, { now?, locale? })` | `now` defaults to the current time | `3 hours ago`, `in 2 days`, `now` |
| `formatNumber(n, opts?)` | `Intl.NumberFormat` options plus `locale` and `compact` | `1,234`, `1.2K` with `compact` |
| `formatBytes(bytes, { locale? })` | none | `1.5 MB` (1024 based, B to GB) |
| `getInitials(name, max = 2)` | `max` letters | `AL` |
| `toIso(date)` | `Date \| string \| number` | ISO string for a `dateTime` attribute, `undefined` for an invalid date |
| `isRtl(element)` | an `Element` | `true` when it renders right-to-left (computed `direction`); the only way to read direction in the library |

```tsx
formatRelativeTime(post.createdAt) // "2 days ago"
formatNumber(12400, { compact: true, locale: 'en-US' }) // "12K"
formatBytes(file.size) // "340 KB"
```

## textRuns

`import { textRuns } from '@avalancheteam1/ui/utils'`

`textRuns(children)` returns the children with each run of consecutive strings and numbers joined into one keyed `<span>`. Use it in a flex container that takes mixed children (text next to an icon, a spinner or a badge): browser page translation replaces bare text nodes, and React then crashes when a sibling is added or removed. `Button`, `StatusPill`, `ToggleChip` and `CardFooterLink` already use it. It has no `'use client'`, so a Server Component can call it.

```tsx
<span className="inline-flex items-center gap-2">{textRuns(children)}</span>
```
