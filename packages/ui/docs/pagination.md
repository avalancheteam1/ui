# Pagination

`import { Pagination } from '@avalancheteam1/ui/pagination'`

| Prop | Type | Notes |
| --- | --- | --- |
| `page` | `number` | Current, 1-based |
| `pageCount` | `number` | Omit when the total is unknown |
| `onPageChange` | `(page: number) => void` | |
| `hasMore` | `boolean` | Unknown total: leave out `pageCount`, previous/next only, `hasMore` enables next |
| `renderLink` | `(page: number) => ReactElement` | Controls become links: `(p) => <a href={'?page=' + p} />` or your router's `<Link>`; disabled ends stay buttons |
| `variant` | `'pages' \| 'compact'` | `compact`: "Page X of Y" with previous/next |
| `hideOnSinglePage` | `boolean` | Default `true`: renders nothing when `pageCount` is known and <= 1 |
| `labels` | `Partial<{ navigation, previous, next, page(n), summary(page, pageCount?) }>` | |

`onPageChange` is optional with `renderLink` (it still fires on click).

```tsx
<Pagination page={page} pageCount={12} onPageChange={setPage} />
<Pagination page={page} hasMore={rows.length > PAGE_SIZE} variant="compact" renderLink={(p) => <Link href={`?page=${p}`} />} />
```
