# NotFound

`import { NotFound } from '@avalancheteam1/ui/not-found'`

404 block with the same API as [AccessDenied](access-denied.md): `title`, `description`, `icon`, and a way back via `onBack` or `backHref` (+ `backRender` for router links), `backLabel`. `titleAs` is `h1` (default), `h2` or `h3`. Default texts come from the `notFound` labels namespace.

```tsx
<NotFound backHref="/" />
```
