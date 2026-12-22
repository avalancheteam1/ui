# Poll

`import { Poll } from '@avalancheteam1/ui/poll'`

Options with a vote count, a share and a bar, for one choice (radios) or several (`multiple`, checkboxes). It shows and collects the choice; counting and storing votes stay with the app. The share is also text, and each option's votes are read out, so the bar is never the only signal. Options with bad vote counts count as 0; a poll without votes shows 0%.

| Prop | Type | Notes |
| --- | --- | --- |
| `legend` | `ReactNode` | The question; names the group |
| `options` | `PollOption[]` | `{ id, label, votes?, disabled? }` |
| `value` / `defaultValue` | `string \| null` (or `string[]` with `multiple`) | Chosen option id(s) |
| `onValueChange` | `(id: string \| null) => void` (or `(ids: string[]) => void`) | |
| `multiple` | `boolean` | Checkboxes instead of radios |
| `showResults` | `boolean` | `false` hides counts, shares and bars (default true) |
| `name` | `string` | Submitted name (or from `Field`); the chosen id(s) submit with the form. Without one nothing is submitted |
| `disabled` | `boolean` | Whole poll |
| `labels` | `{ votes, total }` | `poll` namespace; both take the number |
| `className` | `string` | Merged |

```tsx
<Poll legend="Ship it?" options={[{ id: 'y', label: 'Yes', votes: 12 }, { id: 'n', label: 'No', votes: 3 }]} value={vote} onValueChange={setVote} />
```
