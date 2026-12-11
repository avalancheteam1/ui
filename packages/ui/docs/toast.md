# Toast

`import { Toaster, toast } from '@avalancheteam1/ui/toast'`

Mount `<Toaster />` once near the app root (props of sonner's `Toaster`, themed through `--t1-*`). Call `toast()`, `toast.info()`, `toast.success()`, `toast.warning()`, `toast.error()`, `toast.promise()` anywhere. `Toaster` shows a close button by default (`closeButton={false}` removes it). `toast.error` stays 10 s by default (pass `duration` to change). Useful `Toaster` props: `position`, `offset` / `mobileOffset` (keep clear of a floating launcher), `duration`. Per toast: `description`, `action: { label, onClick }`, `closeButton`, `duration`, `id` (to update or `toast.dismiss(id)`).

```tsx
<Toaster closeButton />
<Button onClick={() => toast.success('Profile updated')}>Save</Button>
<Button onClick={() => toast('Archived', { action: { label: 'Undo', onClick: restore } })}>Archive</Button>
```
