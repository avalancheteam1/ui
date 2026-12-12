# AvatarGroup

`import { AvatarGroup } from '@avalancheteam1/ui/avatar-group'`

Overlapping [Avatar](avatar.md)s with a `+N` bubble. `people` is `{ name, src? }[]`, `max` defaults to 4, `size` is an Avatar size. The group has one accessible name (default "Ada Lovelace, Grace Hopper and 3 more", override with `label(names, more)`); the single avatars are hidden from assistive tech.

```tsx
<AvatarGroup people={[{ name: 'Ada Lovelace' }, { name: 'Grace Hopper' }]} max={3} />
```

`labels` overrides the strings of this component per instance (keys `more`; precedence: defaults, `LabelsProvider`, `labels`).
