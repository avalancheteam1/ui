# PageLoader

`import { PageLoader } from '@avalancheteam1/ui/page-loader'`

Full-area loading state: a large spinner centred in a block at least 400px high, with a visible text line under it. Use it while a page or a large panel loads; for a list use [ListState](list-state.md), for an inline wait use [Spinner](spinner.md).

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `ReactNode` | Visible text under the spinner, default `labels.loading` (`Loading`) |
| `labels` | `LabelsOf<'pageLoader'>` | Per-instance strings |
| `className` | `string` | Merged; override the height with e.g. `min-h-60` or `min-h-dvh` |

Other `div` props are passed through. The block is one `role="status"` region named by the visible text; the spinner is hidden from assistive technology, so the text is announced once.

The library deliberately ships no random or rotating messages: pass your own `label`.

```tsx
<PageLoader />
<PageLoader label="Loading members" className="min-h-dvh" />
```

`labels` overrides the strings of this component per instance (keys `loading`; precedence: defaults, `LabelsProvider`, `labels`).
