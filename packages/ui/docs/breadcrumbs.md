# Breadcrumbs

`import { Breadcrumbs } from '@avalancheteam1/ui/breadcrumbs'`

`<nav>` with an ordered list. `items` is `{ label, href? }[]`; the last item is the current page (`aria-current="page"`, never a link). Separators are hidden from assistive tech and long trails wrap. `aria-label` renames the landmark (default "Breadcrumb"). `renderLink(item, props)` returns your router link; spread `props` on it.

```tsx
<Breadcrumbs
  items={[{ label: 'Home', href: '/' }, { label: 'Members', href: '/members' }, { label: 'Ada' }]}
  renderLink={(item, props) => <RouterLink to={props.href} className={props.className}>{props.children}</RouterLink>}
/>
```

`labels` overrides the strings of this component per instance (keys `label`; precedence: defaults, `LabelsProvider`, `labels`).
