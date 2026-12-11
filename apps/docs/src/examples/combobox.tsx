import { Combobox } from '@avalancheteam1/ui/combobox'
import { Field } from '@avalancheteam1/ui/field'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'Combobox',
  description:
    'Searchable picker on Base UI Combobox. Single mode fills the input; `multiple` turns picks into removable chips (Backspace removes the last, ArrowLeft moves onto chips).',
}

const cities = [
  { value: 'vie', label: 'Vienna' },
  { value: 'sao', label: 'Sao Paulo' },
  { value: 'los', label: 'Lagos' },
  { value: 'ist', label: 'Istanbul' },
  { value: 'sel', label: 'Seoul' },
  { value: 'blr', label: 'Bengaluru', disabled: true },
]

export function SingleExample() {
  const [city, setCity] = useState<string | null>('vie')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="City">
        <Combobox options={cities} value={city} onValueChange={setCity} placeholder="Search cities" />
      </Field>
      <p className="text-sm text-fg-muted">Value: {city ?? 'none'}</p>
    </div>
  )
}

export function MultipleExample() {
  const [picked, setPicked] = useState<string[]>(['vie', 'los'])
  return (
    <div className="w-full max-w-sm">
      <Field label="Chapters" description="Pick one or more cities.">
        <Combobox multiple options={cities} value={picked} onValueChange={setPicked} placeholder="Add cities" />
      </Field>
    </div>
  )
}

export function SizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Combobox size="sm" aria-label="Small" options={cities} placeholder="Small" />
      <Combobox size="md" aria-label="Medium" options={cities} placeholder="Medium" />
      <Combobox size="lg" aria-label="Large" options={cities} placeholder="Large" />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field label="City" disabled>
        <Combobox options={cities} defaultValue="vie" />
      </Field>
      <Field label="Chapters" disabled>
        <Combobox multiple options={cities} defaultValue={['sao']} />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field label="City" error="Pick a city.">
        <Combobox options={cities} placeholder="Search cities" />
      </Field>
      <Field label="Chapters" error="Pick at least two.">
        <Combobox multiple options={cities} defaultValue={['ist']} />
      </Field>
    </div>
  )
}

const grouped = [
  { value: 'vie', label: 'Vienna', group: 'Europe', keywords: ['Wien'] },
  { value: 'ist', label: 'Istanbul', group: 'Europe' },
  { value: 'los', label: 'Lagos', group: 'Africa' },
  { value: 'nbo', label: 'Nairobi', group: 'Africa' },
  { value: 'sel', label: 'Seoul', group: 'Asia' },
]

export function GroupsAndKeywordsExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="City" description="Grouped by region; “Wien” finds Vienna, “africa” finds its cities.">
        <Combobox options={grouped} placeholder="Search cities" />
      </Field>
    </div>
  )
}

export function CreatableExample() {
  const [options, setOptions] = useState(cities)
  const [picked, setPicked] = useState<string[]>([])
  return (
    <div className="w-full max-w-sm">
      <Field label="Cities" description="Type a city that is not listed to add it.">
        <Combobox
          multiple
          options={options}
          value={picked}
          onValueChange={setPicked}
          onCreate={(text) => {
            const value = text.toLowerCase()
            setOptions((o) => [...o, { value, label: text }])
            setPicked((p) => [...p, value])
          }}
          placeholder="Add cities"
        />
      </Field>
    </div>
  )
}

export function RemoteSearchExample() {
  const [results, setResults] = useState<typeof cities>([])
  const [loading, setLoading] = useState(false)
  return (
    <div className="w-full max-w-sm">
      <Field label="City" description="Options come from a (simulated) server search, debounced by 300 ms.">
        <Combobox
          options={results}
          filter={false}
          loading={loading}
          searchDelay={300}
          onSearchChange={(query) => {
            setLoading(true)
            setTimeout(() => {
              setResults(cities.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase())))
              setLoading(false)
            }, 400)
          }}
          emptyText="No cities found"
          placeholder="Search cities"
        />
      </Field>
    </div>
  )
}
