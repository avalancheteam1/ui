# CommentThread

`import { CommentThread, type Comment } from '@avalancheteam1/ui/comment-thread'`

Threaded comments with a composer (Textarea and Button with pending and error state), inline replies up to `maxDepth` levels, relative timestamps via Intl and a confirmed delete. Data and posting stay in the app.

| Prop | Type | Notes |
|---|---|---|
| `comments` | `Comment[]` | `{ id, author: { name, avatarSrc? }, body, createdAt, parentId?, canDelete? }` |
| `onReply` | `(parentId \| null, text) => Promise` | Reject to show the error, resolve to clear the composer |
| `onDelete` | `(id) => void \| Promise` | Called after the confirm dialog |
| `canPost` | `boolean` | Shows the composers, default true |
| `maxDepth` | `number` | Reply levels, default 1 |
| `labels` | `Partial<...>` | `placeholder`, `replyPlaceholder`, `post`, `reply`, `cancel`, `delete`, `deleteTitle`, `error` |

```tsx
<CommentThread comments={comments} onReply={(parentId, text) => api.post(parentId, text)} onDelete={api.remove} />
```

The composer is read-only while a post is pending. A rejected post keeps the draft available for editing and retry.
