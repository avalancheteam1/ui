# NavTabs

`import { NavTabs, NavTab } from '@avalancheteam1/ui/nav-tabs'`

Tab-styled links between pages. `NavTabs` requires `aria-label`; `NavTab` takes `active` (`aria-current="page"`) and `render` for a router link. Without `href` and `render` a `NavTab` renders a `<button type="button">` (in-app navigation without a router: `<NavTab active onClick={…}>`).

```tsx
<NavTabs aria-label="Admin"><NavTab render={<Link to="/a" />} active>Overview</NavTab><NavTab href="/b">Members</NavTab></NavTabs>
```
