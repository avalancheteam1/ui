# SiteHeader

`import { SiteHeader } from '@avalancheteam1/ui/site-header'`

Top bar of a public Team1 site (not a sidebar app; use [AppShell](app-shell.md) for those): logo, primary navigation and actions. From `lg` up the links sit inline (scrolling sideways if long or translated labels still do not fit, so they never run under the actions); below `lg` the links and the `actions` move into a drawer (from the end side) behind a menu button, while `pinnedActions` stay in the bar. The inline nav is `display: none` on phones and the drawer only mounts while open, so assistive tech sees one navigation landmark per layout. Following a link in the drawer closes it.

```tsx
<SiteHeader
  logo={<Link to="/" aria-label="team1 home"><Team1Wordmark title="" /></Link>}
  items={[
    { href: '/events', label: 'Events', active: path === '/events' },
    { href: '/ecosystem', label: 'Ecosystem', active: path === '/ecosystem' },
  ]}
  renderLink={(item, props) => <Link to={item.href} {...props} />}
  actions={<Button render={<Link to="/apply" />}>Apply</Button>}
  pinnedActions={
    <>
      <ThemeToggle />
      {user ? <UserMenu name={user.name} email={user.email} onSignOut={signOut} /> : <Button render={<Link to="/sign-in" />}>Sign in</Button>}
    </>
  }
/>
<main id="main">...</main>
```

Put a `SkipLink` before it. Site-specific parts (language switch, a signed-in-only link, an "Apply" button) go in `items`, `actions` and `pinnedActions`; the component holds no auth or routing state.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `logo` | `ReactNode` | `<Team1Wordmark />` | Brand at the start. Wrap it in your home link. |
| `items` | `{ href: string; label: string; active?: boolean }[]` | `[]` | Primary navigation. `active` sets `aria-current="page"` and an underline (a bar at the start in the drawer). |
| `renderLink` | `(item, props) => ReactNode` | plain `<a>` | Router link; spread `props` (`className`, `children`, `aria-current`). Type `SiteHeaderLinkProps`. |
| `actions` | `ReactNode` | | CTA, sign-in button. In the header from `lg`, at the bottom of the drawer below. There a click on a link or a plain button closes the drawer; a button that opens a popup (`aria-haspopup`) keeps it open. |
| `pinnedActions` | `ReactNode` | | Stay in the header bar at every width: after `actions` from `lg`, before the menu button below. Keep them small (ThemeToggle, UserMenu) so the phone bar fits. |
| `sticky` | `boolean` | `true` | Sticks to the top with a translucent blurred background (`--t1-z-bar`, above sticky table headers that scroll under it). |
| `labels` | `LabelsOf<'siteHeader'>` | | Per-instance strings. |

Other `<header>` props are spread onto the root.

`labels` overrides the strings of this component per instance (keys `nav`, `menu` (drawer title), `openMenu`, `closeMenu` (the drawer's close button; no default of its own, so `dialog.close` applies); precedence: defaults, `LabelsProvider`, `labels`).
