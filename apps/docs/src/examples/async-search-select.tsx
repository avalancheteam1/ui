import { useState } from 'react'
import { AsyncSearchSelect } from '@avalancheteam1/ui/async-search-select'
import { Field } from '@avalancheteam1/ui/field'

export const meta = { group: 'Forms', name: 'AsyncSearchSelect', description: 'Searchable select whose options come from a callback, with debounce and a loading state' }

const people = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Margaret Hamilton', 'Katherine Johnson', 'Linus Torvalds'].map((label) => ({
  value: label.toLowerCase().replace(/\s+/g, '-'),
  label,
}))

// Stands in for a request: 400 ms, filtered "on the server", cancelled through the signal.
function search(query: string, signal: AbortSignal) {
  return new Promise<typeof people>((resolve, reject) => {
    const timer = setTimeout(() => resolve(people.filter((p) => p.label.toLowerCase().includes(query.toLowerCase()))), 400)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('aborted', 'AbortError'))
    })
  })
}

export function BasicExample() {
  const [value, setValue] = useState<string | null>(null)
  return (
    <div className="w-full max-w-sm">
      <Field label="Member">
        <AsyncSearchSelect loadOptions={search} value={value} onValueChange={setValue} placeholder="Find a member…" clearable />
      </Field>
    </div>
  )
}

export function FailingExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Member (server down)">
        <AsyncSearchSelect loadOptions={() => Promise.reject(new Error('offline'))} />
      </Field>
    </div>
  )
}
