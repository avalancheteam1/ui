# BackLink

`import { BackLink } from '@avalancheteam1/ui/back-link'`

Link with a back arrow; children default to `Back`. Takes `href` or `render` (router link). With neither it renders a `<button type="button">` for in-app navigation without a router: `<BackLink onClick={…}>`.

```tsx
<BackLink render={<Link to="/members" />}>Members</BackLink>
```
