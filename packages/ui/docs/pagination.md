# Pagination

`import { Pagination } from '@avalancheteam1/ui/pagination'`

| Prop | Type | Notes |
| --- | --- | --- |
| `page` | `number` | Current, 1-based |
| `pageCount` | `number` | Omit when the total is unknown |
| `onPageChange` | `(page: number) => void` | |
| `hasMore` | `boolean` | Unknown total: leave out `pageCount`, previous/next only, `hasMore` enables next |
| `renderLink` | `(page: number) => ReactElement` | Controls become links: `(p) => <a href={'?page=' + p} />` or your router's `<Link>`; the ends stay buttons (`aria-disabled`, so they keep the focus) |
| `variant` | `'pages' \| 'compact'` | `compact`: "Page X of Y" with previous/next |
| `totalItems`, `pageSize` | `number` | Both set: an item range before the controls, e.g. "Showing 51–100 of 340" ("No items" for 0); invalid values (NaN, negative, page size below 1) show no range |
| `hideOnSinglePage` | `boolean` | Default `true`: hides the controls when `pageCount` is known and <= 1 (the item range, if set, stays as plain text) |
| `labels` | `Partial<{ navigation, previous, next, page(n), summary(page, pageCount?), range(from, to, total), noItems }>` | |

`onPageChange` is optional with `renderLink` (it still fires on click).

```tsx
<Pagination page={page} pageCount={12} onPageChange={setPage} />
<Pagination page={page} pageCount={Math.ceil(total / 50)} totalItems={total} pageSize={50} onPageChange={setPage} />
<Pagination page={page} hasMore={rows.length > PAGE_SIZE} variant="compact" renderLink={(p) => <Link href={`?page=${p}`} />} />
```
