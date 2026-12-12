# SocialLinksInput

`import { SocialLinksInput, SOCIAL_LINK_PLATFORMS, type SocialLinkValue } from '@avalancheteam1/ui/social-links-input'`

Editable list of social accounts (`SocialLinkValue`: `{ platform, value }`). Each row is one control: an icon-only platform picker (a menu with icon + name), the handle or link, an open-link button and a remove button. A dashed empty row at the end takes the next entry, so there is no Add button:

- Paste or type a link: the platform is picked from the host (x.com selects X, t.me selects Telegram).
- Paste several links at once (one per line, or separated by spaces or commas): one row each, duplicates skipped.
- For a bare handle, pick the platform in the empty row first, then type it.
- On blur the value becomes canonical via `normalizeSocialValue` (`t.me/foo` becomes `foo`). A link to an unknown site on a handle platform moves to Website. A row that is cleared is removed.

As a general typed link list (profile links, project links):

- `allowCustom` adds a "Custom link" choice to the platform menu: a named link. Its row is `{ platform: 'website', value, label }` and shows a name input before the link: on its own line in a narrow list (so the link keeps the full width), on the same line from 28rem. `label` is set (possibly `''`) only on custom rows, so `label !== undefined` tells them apart. A custom row stays custom whatever link is typed; it is removed on blur only when both link and name are empty.
- `uniquePlatforms`: one row per platform. A second row of the same platform gets `aria-invalid` and an inline `role="alert"` message (`labels.duplicate(platform)`); custom links are exempt.
- `placeholders`: a placeholder per platform (`{ x: 'x.com/yourname' }`); other platforms keep the built-in example.
- `store`: `'handle'` (default, `team1`) or `'url'` (`https://x.com/team1`) for apps whose data model keeps links. Platforms without a profile URL keep their handle.
- `renderRowExtra(row, index)` puts your own control after each saved row, for example a visibility `Select` (give it an `aria-label`). Keep its state on the row: fields of your own (`{ ...row, visibility }`) survive every edit, and the component is generic over the row type.
- `createRow(base)` builds every new row (typed, pasted or picked) from its `{ platform, value }` base (plus `label` for a custom row), e.g. `(base) => ({ ...base, visibility: 'public' })`. It is required by the types when your row type has a required field of its own; without it a new row is just the base value, so keep such fields optional.
- The list is a size container: below 28rem (`@md`) the row extra moves below its row; wider it sits at the end of the row. It fits narrow side cards without props. It has no frame of its own; add one with `className` (`rounded-card border border-border p-4`).
- With `name` (or inside `<Field name>`) every row submits as one JSON entry (`{"platform":"x","value":"team1"}`, your own fields included). Inside a Field it also takes `disabled`, `required` (the empty row is required while the list is empty), invalid state and description, and the Field label names the group: `label` is then optional and no legend is shown (`label` still names the rows, default "Links 1").

| Prop | Type | Notes |
| --- | --- | --- |
| `label` | `string` | Group label (legend), also used in row names. Required outside a Field; inside one the Field label names the group |
| `value`, `onValueChange` | `T[]` (`T extends SocialLinkValue`) | Controlled; your own fields on a row are kept |
| `platforms` | `readonly SocialPlatform[]` | Choices, default `SOCIAL_LINK_PLATFORMS` |
| `allowCustom` | `boolean` | Adds the "Custom link" choice (named link, `label` on the row). Default false |
| `renderRowExtra` | `(row: T, index: number, update: (patch: Partial<T>) => void) => ReactNode` | Your control after each saved row (0-based `index`); `update` merges a patch into that row |
| `createRow` | `(base: SocialLinkValue) => T` | Builds each new row from its base value. Required when `T` has required fields of its own |
| `max` | `number` | Default 10; the empty row disappears at the limit |
| `error` | `string` | Shown under the rows |
| `name` | `string` | Submits one JSON entry per row; taken from a surrounding Field |
| `disabled` | `boolean` | Disables every row; taken from a surrounding Field |
| `addPlaceholder` | `string` | Deprecated: use `labels.addPlaceholder` |
| `labels` | `LabelsOf<'socialLinksInput'>` | `platform(n, platform, group)`, `draftPlatform(platform)`, `auto`, `row(n, group)`, `newRow(group)` (or a string), `group` (row name prefix inside a Field without `label`), `open(n)`, `remove(n)`, `choose`, `addPlaceholder`, `custom`, `customName(n)`, `customPlaceholder` |
| `className` | `string` | |

Render the saved list with `<SocialLink platform={l.platform} value={l.value} />`.

```tsx
<SocialLinksInput label="Socials" value={links} onValueChange={setLinks} />

// Typed link list with named links and a per-row visibility select
<SocialLinksInput<Link>
  label="Links"
  allowCustom
  value={links}
  onValueChange={setLinks}
  renderRowExtra={(row, i, update) => (
    <Select
      aria-label={`Visibility of link ${i + 1}`}
      options={visibilityOptions}
      value={row.visibility ?? 'public'}
      onValueChange={(visibility) => update({ visibility })}
    />
  )}
/>
```
