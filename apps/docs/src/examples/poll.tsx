import { useState } from 'react'
import { Poll } from '@avalancheteam1/ui/poll'

export const meta = { group: 'Display', name: 'Poll', description: 'Poll with options, vote counts and bars, single or multiple choice' }

export function BasicExample() {
  const [vote, setVote] = useState<string | null>('yes')
  return (
    <div className="max-w-md">
      <Poll
        legend="Should we move the meetup to Thursdays?"
        value={vote}
        onValueChange={setVote}
        options={[
          { id: 'yes', label: 'Yes', votes: 14 },
          { id: 'no', label: 'No', votes: 5 },
          { id: 'maybe', label: 'Depends on the venue', votes: 3 },
        ]}
      />
    </div>
  )
}
