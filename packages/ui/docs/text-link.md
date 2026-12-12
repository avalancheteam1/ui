# TextLink

`import { TextLink } from '@avalancheteam1/ui/text-link'`

Underlined accent link for running text. Renders `<a>`; pass `render={<RouterLink to="..." />}` for client-side routing. `external` sets `target="_blank"`, `rel="noopener noreferrer"`, adds a decorative icon and a visually hidden "(opens in a new tab)"; `newTabLabel` overrides that text (or use the `textLink` labels namespace).

```tsx
<p>Read the <TextLink href="/docs">docs</TextLink> or <TextLink href="https://example.com" external>the site</TextLink>.</p>
```

`labels` overrides the strings of this component per instance (keys `newTab`; precedence: defaults, `LabelsProvider`, `labels`). Deprecated flat aliases: `newTabLabel` (use `labels.newTab`).
