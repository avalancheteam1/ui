# UserMenu

`import { UserMenu } from '@avalancheteam1/ui/user-menu'`

Avatar button that opens the signed-in user's account menu: name and email at the top (the group label of the items), your account items, then Sign out. The button's accessible name is `labels.trigger(name)` ("Account menu for Ada Lovelace"). The name, email and initials are marked `translate="no"`.

The signed-out state is not this component's job: render a sign-in `Button` (with `render` for your router link) in its place.

```tsx
{user ? (
  <UserMenu name={user.name} email={user.email} image={user.image} onSignOut={() => auth.signOut().then(() => navigate('/'))}>
    <MenuLinkItem render={<Link to="/dashboard" />}><LayoutDashboard aria-hidden="true" className="size-4" />Dashboard</MenuLinkItem>
    <MenuLinkItem render={<Link to="/profile" />}>Your profile</MenuLinkItem>
    {user.isAdmin && <MenuLinkItem render={<Link to="/admin" />}>Admin</MenuLinkItem>}
  </UserMenu>
) : (
  <Button render={<Link to="/sign-in" />}>Sign in</Button>
)}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | required | Shown in the menu; source of the initials and the button's name. |
| `email` | `string \| null` | | Shown under the name. |
| `image` | `string \| null` | | Avatar URL; initials when missing or broken. |
| `children` | `ReactNode` | | Items from [Menu](menu.md): `MenuLinkItem`, `MenuItem`, `MenuSeparator`. |
| `onSignOut` | `() => void \| Promise<unknown>` | | Adds a Sign out item. While the promise runs the item shows a spinner and "Signing out…" and the menu stays open; it closes when the promise resolves. Activating it again while pending does nothing. A rejection keeps the menu open with an error (`role="alert"`, shown under the menu, outside `role="menu"`) and Sign out can be retried; handle logging inside your function. |
| `labels` | `LabelsOf<'userMenu'>` | | Per-instance strings. |
| `className` | `string` | | Classes of the trigger button. |

Other `<button>` props (`ref`, `id`, `data-*`, handlers) are spread onto the trigger.

`labels` overrides the strings of this component per instance (keys `trigger` (a function of the name), `signOut`, `signingOut`, `signOutError`; precedence: defaults, `LabelsProvider`, `labels`).
