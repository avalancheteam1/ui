# AppShell

`import { AppShell, SidebarNav } from '@avalancheteam1/ui/app-shell'`

Application layout: left sidebar (icon-only rail when collapsed, off-canvas Drawer with a menu button below md), header and footer slots, and a scrolling main area. `SidebarNav` renders sections of links with an accent bar on the active one; it adapts to the rail automatically. Links go through `renderLink` so your router can render them. Types: `SidebarNavItem`, `SidebarNavSection`, `SidebarNavLinkProps`.

| Prop | Type | Notes |
| --- | --- | --- |
| `sidebar` | `ReactNode` | Usually a `SidebarNav`. Required. |
| `header`, `footer` | `ReactNode` | Top bar content; bottom of the sidebar. |
| `collapsed`, `defaultCollapsed`, `onCollapsedChange` | `boolean`, `boolean`, `(collapsed) => void` | Rail state, controllable. |
| `labels` | `{ menu, collapse, expand }` | English defaults. |

`SidebarNav` props: `sections` (`{ title?, items: { href, label, icon?, badge?, active? }[] }[]`), `renderLink` (`(item, props) => <Link to={item.href} {...props} />`, default `<a>`), `aria-label` (default "Main").

```tsx
<AppShell
  header={<h1>Projects</h1>}
  sidebar={<SidebarNav sections={[{ items: [{ href: '/', label: 'Home', icon: <Home />, active: true }] }]} renderLink={(item, props) => <Link to={item.href} {...props} />} />}
>
  {children}
</AppShell>
```
