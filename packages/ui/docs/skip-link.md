# SkipLink

`import { SkipLink } from '@avalancheteam1/ui/skip-link'`

"Skip to main content" link, invisible until it receives keyboard focus, then fixed top-left above the page. Put it first in `<body>` and give the main element the matching id. `href` defaults to `#main`; children replace the text (default from the `skipLink` labels namespace).

```tsx
<SkipLink />
<main id="main">...</main>
```

`labels` overrides the strings of this component per instance (keys `label`; precedence: defaults, `LabelsProvider`, `labels`).
