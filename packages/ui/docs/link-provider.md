# LinkProvider

`import { AppLink, LinkProvider } from '@avalancheteam1/ui/link-provider'`

Registers your router's link once, near the root. Every library component that takes an `href` (Button, IconButton, TextLink, BackLink, NavTab, CardFooterLink, ToggleChip, MenuLinkItem, Card, StatCard, Breadcrumbs, SidebarNav, SiteHeader, SiteFooter, DataTable `rowHref`, AccessDenied, NotFound) then navigates through it, so `render={<Link href="..." />}` is no longer needed.

| Prop | Type | Notes |
| --- | --- | --- |
| `component` | `ElementType` | Your router's link. It gets `href` and the other `<a>` props. A router that names the target differently needs a small wrapper: `(p) => <RouterLink to={p.href} {...p} />`, defined outside the render |

```tsx
import Link from 'next/link'

<LinkProvider component={Link}>{children}</LinkProvider>
<Button href="/members">Members</Button>
```

Only paths of the app (`/members`, `?tab=2`) use the router. Other origins, `mailto:`, `#anchors`, `target="_blank"` and `download` stay a plain `<a>`. A route that is not a page, such as `/api/export`, looks like a path of the app: pass `render={<a href="/api/export" />}`, so the router neither prefetches nor intercepts it.

`render` and `renderLink` still win over the provider. Use them when one link needs router props (`replace`, `scroll`, `prefetch`). Pagination and NotificationBell only link through `renderLink`.

`AppLink` is the unstyled link itself, for your own markup: `<AppLink href="/members">`. It takes all `<a>` attributes and is a plain `<a>` without a provider.
