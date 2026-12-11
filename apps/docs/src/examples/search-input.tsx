import { Field } from '@avalancheteam1/ui/field'
import { SearchInput } from '@avalancheteam1/ui/search-input'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'SearchInput',
  description: 'Search box (`type="search"`) with a leading icon and a clear button. Labelled "Search" unless inside a Field.',
}

export function DefaultExample() {
  const [query, setQuery] = useState('vienna')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SearchInput value={query} onValueChange={setQuery} placeholder="Search members" />
      <p className="text-sm text-fg-muted">Query: {query || 'empty'}</p>
    </div>
  )
}

export function InFieldExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Find a chapter" description="Matches name and city.">
        <SearchInput placeholder="Type to search" />
      </Field>
    </div>
  )
}

export function LoadingExample() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput defaultValue="lagos" loading aria-label="Search events" />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput disabled defaultValue="seoul" />
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Search" error="Type at least 3 characters.">
        <SearchInput defaultValue="ab" />
      </Field>
    </div>
  )
}

export function DebouncedSearchExample() {
  const [searched, setSearched] = useState('')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <SearchInput aria-label="Search projects" onSearch={setSearched} searchDelay={400} />
      <p className="text-sm text-fg-muted">Searched for: {searched || 'nothing yet'} (after a pause, Enter or clear)</p>
    </div>
  )
}

// `noun` makes the placeholder and accessible name specific: "Search events".
export function NounExample() {
  return (
    <div className="w-full max-w-sm">
      <SearchInput noun="events" />
    </div>
  )
}
