import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { Input } from '@avalancheteam1/ui/input'
import { useCopy, useDebouncedValue, useMediaQuery, useSelection } from '@avalancheteam1/ui/hooks'

export const meta = {
  group: 'Data',
  name: 'Hooks',
  description: 'useDebouncedValue, useMediaQuery, useCopy, useDiscardGuard, useSelection and toggleIn.',
}

export function DebouncedSearchExample() {
  const [text, setText] = useState('')
  const query = useDebouncedValue(text, 400)
  return (
    <div className="flex w-72 flex-col gap-2">
      <Input aria-label="Search" placeholder="Type to search" value={text} onChange={(e) => setText(e.target.value)} />
      <p className="text-sm">Searching for: {query || 'nothing yet'}</p>
    </div>
  )
}

export function MediaQueryExample() {
  const wide = useMediaQuery('(min-width: 768px)')
  return <p className="text-sm">{wide ? 'Viewport is 768px or wider' : 'Viewport is narrower than 768px'}</p>
}

export function CopyExample() {
  const { copy, status } = useCopy()
  return (
    <Button variant="outline" onClick={() => void copy('hello@team1.network')}>
      {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy email'}
    </Button>
  )
}

const ids = ['a', 'b', 'c']

export function SelectionExample() {
  const { isSelected, toggle, toggleAll, selected } = useSelection<string>()
  return (
    <div className="flex flex-col gap-2 text-sm">
      <label>
        <input type="checkbox" checked={selected.size === ids.length} onChange={() => toggleAll(ids)} /> All
      </label>
      {ids.map((id) => (
        <label key={id}>
          <input type="checkbox" checked={isSelected(id)} onChange={() => toggle(id)} /> Row {id}
        </label>
      ))}
    </div>
  )
}
