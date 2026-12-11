# DetailList

`import { DetailList, DetailItem } from '@avalancheteam1/ui/detail-list'`

Label/value pairs as a `<dl>`. Pass `items: { label: ReactNode; value: ReactNode }[]` or `DetailItem` children (`label`, children are the value). `layout`: `'rows'` (default; divided rows, label beside the value once the list is 28rem wide) or `'grid'` (label above value, two columns once 28rem wide); all `<dl>` attributes.

```tsx
<DetailList items={[{ label: 'City', value: 'Vienna' }, { label: 'Members', value: 42 }]} />
<DetailList layout="grid">
  <DetailItem label="Joined">March 2024</DetailItem>
</DetailList>
```
