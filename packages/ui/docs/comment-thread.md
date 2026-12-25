# CommentThread

`import { CommentThread, type Comment } from '@avalancheteam1/ui/comment-thread'`

Threaded comments with a composer (Textarea and Button with pending and error state), inline replies up to `maxDepth` levels, relative timestamps via Intl and a confirmed delete. Data and posting stay in the app.

| Prop | Type | Notes |
|---|---|---|
| `comments` | `Comment[]` | `{ id, author: { name, avatarSrc? }, badge?, body, createdAt, parentId?, canDelete? }`. `body` is a `ReactNode` (plain text, or rich text the app renders); `badge` is shown after the author's name (`<Badge>Team</Badge>`) |
| `onReply` | `(parentId \| null, text) => Promise` | Reject to show the error, resolve to clear the composer |
| `onDelete` | `(id) => void \| Promise` | Called after the confirm dialog |
| `canPost` | `boolean` | Shows the composers, default true |
| `closed` | `boolean` | A closed discussion: no composer, no reply buttons, a "Discussion is closed" line (`labels.closed`) |
| `maxDepth` | `number` | Reply levels, default 1 |
| `composerPosition` | `'top' \| 'bottom'` | Where the composer for a new comment sits, default `top`; `bottom` suits an oldest-first thread |
| `onDraftChange` | `(text, parentId \| null) => void` | The unsent text of a composer on every change (`null`: a new comment), `''` once it is posted or cancelled |
| `labels` | `Partial<...>` | `placeholder`, `replyPlaceholder`, `post`, `reply`, `cancel`, `delete`, `deleteTitle`, `error`, `deleteError`, `closed` |

`Comment` also takes `text` (the plain text the editor starts with), `canEdit`, `canReply` (`false` hides Reply), `internal` (an "Internal note" mark with a lock icon) and `editedAt` (shows "(edited)"). On the thread, `onEdit(id, text)` saves an edit (reject to show the error), `allowInternal` adds an "Internal note" checkbox to the composers (the choice is the third argument of `onReply`, `{ internal }`) and `renderEditor({ value, onValueChange, placeholder, disabled })` swaps the text area for your own editor, such as a rich-text one, which keeps the value a string. `CommentEditorProps` is its type. `labels` gains `edit`, `save`, `edited`, `internal`, `internalHint`.

```tsx
<CommentThread comments={comments} onReply={(parentId, text) => api.post(parentId, text)} onDelete={api.remove} />
```

A rejected `onDelete` keeps the confirm dialog open and shows `labels.deleteError` in it. A reply whose `parentId` is not in `comments` is shown at the top level.

The composer is read-only while a post is pending. A rejected post keeps the draft available for editing and retry.
