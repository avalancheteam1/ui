# SplitView

`import { SplitView } from '@avalancheteam1/ui/split-view'`

Editor and live preview. From a 48rem wide container (a container query, so it also works inside a sidebar layout) the two panes sit side by side and the preview is sticky and scrolls on its own; below that the preview stacks under the editor. A toggle button above shows or hides the preview (`aria-expanded`, `aria-controls`). Both panes are labelled regions; the preview pane is focusable so it can be scrolled by keyboard.

| Prop | Type | Notes |
| --- | --- | --- |
| `editor` | `ReactNode` | Usually a `Form`. |
| `preview` | `ReactNode` | The rendered result. |
| `open` | `boolean` | Preview visible (controlled). |
| `defaultOpen` | `boolean` | Default `true`. |
| `onOpenChange` | `(open: boolean) => void` | |
| `labels` | `LabelsOf<'splitView'>` | `editor`, `preview` (region names), `show`, `hide` (toggle text). |

Other props go to the outer `<div>`.

```tsx
<SplitView editor={<EventSettingsForm />} preview={<EventPage event={draft} />} />
```
