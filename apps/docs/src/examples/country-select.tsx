import { CountrySelect } from '@avalancheteam1/ui/country-select'
import { Field } from '@avalancheteam1/ui/field'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'CountrySelect',
  description: 'Country picker with flags; values are ISO 3166-1 alpha-2 codes. `multiple` shows chips, `locale` localises names.',
}

export function SingleExample() {
  const [country, setCountry] = useState<string | null>('AT')
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="Country">
        <CountrySelect value={country} onValueChange={setCountry} />
      </Field>
      <p className="text-sm text-fg-muted">Value: {country ?? 'none'}</p>
    </div>
  )
}

export function MultipleExample() {
  const [countries, setCountries] = useState<string[]>(['BR', 'NG'])
  return (
    <div className="w-full max-w-sm">
      <Field label="Countries">
        <CountrySelect multiple value={countries} onValueChange={setCountries} />
      </Field>
    </div>
  )
}

export function RestrictedExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Chapter country" description="Only countries with a chapter.">
        <CountrySelect codes={['AT', 'BR', 'IN', 'KR', 'NG', 'TR']} />
      </Field>
    </div>
  )
}

export function LocalisedExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Land">
        <CountrySelect locale="de" defaultValue="AT" placeholder="Land wählen" emptyText="Keine Treffer" />
      </Field>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Country" disabled>
        <CountrySelect defaultValue="KR" />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Country" error="Pick your country.">
        <CountrySelect />
      </Field>
    </div>
  )
}
