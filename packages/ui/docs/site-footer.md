# SiteFooter

`import { SiteFooter } from '@avalancheteam1/ui/site-footer'`

Footer of a public Team1 site: logo and social icon links at the start, link columns (each a `Heading` over a list, inside a "Footer" navigation landmark) beside them, and a legal line below. Columns are two per row on phones and side by side from `sm`; the brand block stacks above them below `md`. Links keep a 44px target on touch screens at every width.

```tsx
<SiteFooter
  columns={[
    { title: 'Explore', links: [{ href: '/events', label: 'Events' }, { href: '/ecosystem', label: 'Ecosystem' }] },
    { title: 'Community', links: [{ href: 'https://discord.gg/team1', label: 'Discord' }] },
  ]}
  socials={[{ platform: 'x', href: 'https://x.com/AvaxTeam1' }, { platform: 'discord', href: 'https://discord.gg/team1' }]}
  renderLink={(link, props) => (link.href.startsWith('/') ? <Link to={link.href} {...props} /> : <a href={link.href} {...props} />)}
  legal={
    <>
      <span>© 2026 team1</span>
      <TextLink href="https://go.team1.network/privacy-policy">Privacy policy</TextLink>
    </>
  }
/>
```

The year in the legal line is yours to render (a server-rendered `new Date()` in your app, not in the library). Tag lines, sign-up forms and big brand art are site-specific: put them above the footer.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `logo` | `ReactNode` | `<Team1Wordmark />` | Brand at the start; `null` hides it. |
| `columns` | `{ title: string; links: { href: string; label: string }[] }[]` | `[]` | Link columns. |
| `socials` | `{ platform: SocialPlatform; href: string; label?: string }[]` | `[]` | Icon-only links (plain `<a>`, same tab) in a list named "Social media". The accessible name is `label`, else `labels.social(platform name)`. |
| `legal` | `ReactNode` | | Bottom line: copyright, privacy policy, imprint. |
| `renderLink` | `(link, props) => ReactNode` | plain `<a>` | Router link for column links; spread `props` (`className`, `children`). Type `SiteFooterLinkProps`. |
| `labels` | `LabelsOf<'siteFooter'>` | | Per-instance strings. |

Other `<footer>` props are spread onto the root.

`labels` overrides the strings of this component per instance (keys `nav`, `socials`, `social` (a function of the English platform name, default the name itself; translate "Website", "Blog", "Podcast" here); precedence: defaults, `LabelsProvider`, `labels`).
