# Tabs

`import { Tabs, TabsList, TabsTab, TabsPanel } from '@avalancheteam1/ui/tabs'`

In-page tabs on Base UI Tabs (`value`, `defaultValue`, `onValueChange`, `disabled` on a tab). Give `TabsList` an `aria-label`.

```tsx
<Tabs defaultValue="a">
  <TabsList aria-label="Sections"><TabsTab value="a">Overview</TabsTab><TabsTab value="b">Members</TabsTab></TabsList>
  <TabsPanel value="a">Overview</TabsPanel><TabsPanel value="b">Members</TabsPanel>
</Tabs>
```
