import { Badge } from '@avalancheteam1/ui/badge'
import { useState } from 'react'
import { CommentThread, type Comment } from '@avalancheteam1/ui/comment-thread'

export const meta = { group: 'Display', name: 'CommentThread', description: 'Threaded comments with a composer, inline replies and confirmed delete.' }

const now = Date.now()
const seed: Comment[] = [
  { id: '1', author: { name: 'Ada Lovelace' }, body: 'Can we ship this before the end of the month?', createdAt: new Date(now - 3600e3), canDelete: true },
  { id: '2', author: { name: 'Grace Hopper' }, body: 'Yes, the review is done.', createdAt: new Date(now - 600e3), parentId: '1' },
]

export function CommentThreadExample() {
  const [comments, setComments] = useState(seed)
  return (
    <div className="w-full max-w-xl">
      <CommentThread
        comments={comments}
        onReply={async (parentId, text) => {
          setComments((c) => [...c, { id: String(c.length + 1), author: { name: 'You' }, body: text, createdAt: new Date(), parentId: parentId ?? undefined, canDelete: true }])
        }}
        onDelete={(id) => setComments((c) => c.filter((x) => x.id !== id && x.parentId !== id))}
      />
    </div>
  )
}

/** A closed discussion with a team badge: no composer, no reply buttons. */
export function ClosedExample() {
  return (
    <CommentThread
      closed
      onReply={async () => {}}
      comments={[
        { id: '1', author: { name: 'Ada Lovelace' }, badge: <Badge>Team</Badge>, body: 'Thanks everyone, this is decided.', createdAt: new Date(now - 3600e3) },
      ]}
    />
  )
}
