import { useState } from 'react'
import { VoteButton } from '@avalancheteam1/ui/vote-button'

export const meta = { group: 'Actions', name: 'VoteButton', description: 'Upvote pill with a count and aria-pressed.' }

export function VoteButtonExample() {
  const [voted, setVoted] = useState(false)
  return <VoteButton count={41 + (voted ? 1 : 0)} voted={voted} onToggle={() => setVoted(!voted)} />
}

export function DisabledExample() {
  return <VoteButton count={7} voted={false} onToggle={() => {}} disabled />
}

export function SizeAndIconExample() {
  const [voted, setVoted] = useState(false)
  return <VoteButton size="md" icon={<span>♥</span>} label="Like" count={voted ? 13 : 12} voted={voted} onToggle={() => setVoted(!voted)} />
}
