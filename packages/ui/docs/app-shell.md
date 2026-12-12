# AppShell

`import { AppShell, SidebarNav, useSidebarCollapsed } from '@avalancheteam1/ui/app-shell'`

Application layout: left sidebar (icon-only rail when collapsed, off-canvas Drawer with a menu button below md), header and footer slots, and a scrolling main area. `SidebarNav` renders sections of links with an accent bar on the active one; it adapts to the rail automatically. Links go through `renderLink` so your router can render them. Types: `SidebarNavItem`, `SidebarNavChild`, `SidebarNavSection`, `SidebarNavLinkProps`.

The header, the sidebar and the mobile drawer keep clear of the notch, the iOS status bar and the home indicator (`env(safe-area-inset-top)` and `-bottom`), so a PWA with `viewportFit: 'cover'` and a translucent status bar does not draw under it.

| Prop | Type | Notes |
| --- | --- | --- |
| `sidebar` | `ReactNode` | Usually a `SidebarNav`. Required. |
| `header`, `footer` | `ReactNode` | Top bar content; bottom of the sidebar. |
| `collapsed`, `defaultCollapsed`, `onCollapsedChange` | `boolean`, `boolean`, `(collapsed) => void` | Rail state, controllable. |
| `labels` | `{ menu, collapse, expand, mainNav, expandItem, collapseItem }` | English defaults. |

`useSidebarCollapsed()` returns `true` while the sidebar is the icon rail, so sidebar content (a logo, an app switcher) can adapt without a controlled `collapsed` prop. Call it inside the `sidebar` or `footer` slot.

`SidebarNav` props:

| Prop | Type | Notes |
| --- | --- | --- |
| `sections` | `{ title?, items }[]` | Item: `{ href, label, icon?, badge?, active?, translate?, defaultOpen?, children? }`. Required. |
| `renderLink` | `(item, props) => ReactNode` | `(item, props) => <Link to={item.href} {...props} />`; default `<a>`. Also called for children and for the flyout links. |
| `density` | `'default' \| 'compact'` | `compact`: top-level rows 36px (`h-control-sm`), sub-items 32px (`h-control-xs`, token `--t1-h-xs`), `gap-0.5` between rows, 16px between sections, a section title with `pb-1` and 2px above and below an open group. Default keeps 44px rows, 36px sub-items and its gaps. |
| `openItems`, `defaultOpenItems`, `onOpenItemsChange` | `string[]`, `string[]`, `(hrefs) => void` | Open groups by the parent's `href`. Controlled, initial, and change callback. |
| `labels` | `{ mainNav, expandItem, collapseItem, ... }` | `expandItem` and `collapseItem` are `(label) => string` for the toggle's name. |
| `aria-label` | `string` | Default: `labels.mainNav` ("Main"). |

Item fields: `children` is one level of `{ href, label, icon?, badge?, active?, translate? }`, rendered indented below the parent (a child without an icon lines up with the parent's label). The parent stays a link to its own `href`; a separate chevron button (`aria-expanded`, `aria-controls`, named `Expand <label>` / `Collapse <label>`) opens the group, and ArrowRight / ArrowLeft on it open and close it (swapped in right-to-left). A child may share the parent's `href`; only the child is then the current page. A group is open at first when the item or a child is `active` (`defaultOpen` overrides that); the user's toggle wins until navigation makes an item of a closed group active again. `translate: 'no'` keeps page translation away from a label that is user data (a chapter name); UI labels stay translatable.

In the collapsed rail, children are not shown inline: the group's icon opens a flyout with the parent link and its children. Hover opens it for a pointer; Enter, Space or ArrowRight (ArrowLeft in right-to-left) open it from the keyboard and move focus into it, so every link stays reachable. Items without children keep the `title` tooltip.

A `SidebarNavSection` with `collapsible` (and a `title`) turns the title into a button (`aria-expanded`, `aria-controls`) that hides its section; `defaultCollapsed` starts it closed unless an item of the section is active. In the icon rail every section stays visible.

```tsx
<AppShell
  header={<h1>Projects</h1>}
  sidebar={<SidebarNav sections={[{ items: [{ href: '/', label: 'Home', icon: <Home />, active: true }] }]} renderLink={(item, props) => <Link to={item.href} {...props} />} />}
>
  {children}
</AppShell>
```

```tsx
<SidebarNav
  density="compact"
  sections={[
    {
      items: [
        { href: '/', label: 'Home', icon: <Home />, active: path === '/' },
        {
          href: '/admin',
          label: 'Admin',
          icon: <Settings />,
          children: [
            { href: '/admin/users', label: 'Users', active: path === '/admin/users' },
            { href: '/admin/chapters', label: 'Vienna', translate: 'no' },
          ],
        },
      ],
    },
  ]}
/>
```
