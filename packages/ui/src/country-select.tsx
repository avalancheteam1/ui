'use client'

import { useMemo } from 'react'
import { Combobox, type ComboboxMultiProps, type ComboboxOption, type ComboboxSingleProps } from './combobox'
import { useLabels } from './labels'
import { COUNTRY_NAMES, flagEmoji } from './country-select/countries'

export { COUNTRY_NAMES, flagEmoji }

interface CountryProps {
  /** Restrict the list to these ISO 3166-1 alpha-2 codes. */
  codes?: string[]
  /** Optional BCP 47 locale for localised names via `Intl.DisplayNames`; default English names. */
  locale?: string
}

export type CountrySelectProps =
  | (Omit<ComboboxSingleProps, 'options'> & CountryProps)
  | (Omit<ComboboxMultiProps, 'options'> & CountryProps)

function countryName(code: string, names: Intl.DisplayNames | null) {
  try {
    return names?.of(code) ?? COUNTRY_NAMES[code] ?? code
  } catch {
    return COUNTRY_NAMES[code] ?? code
  }
}

const renderCountry = (option: ComboboxOption) => (
  <>
    <span aria-hidden="true">{flagEmoji(option.value)}</span>
    <span className="truncate">{option.label}</span>
  </>
)

/** Country picker on Combobox; values are ISO 3166-1 alpha-2 codes (the search matches them too). `multiple` shows chips. */
export function CountrySelect({ codes, locale, ...props }: CountrySelectProps) {
  const l = useLabels('countrySelect')
  const options = useMemo(() => {
    const names = locale ? new Intl.DisplayNames([locale], { type: 'region', fallback: 'none' }) : null
    return (codes ?? Object.keys(COUNTRY_NAMES))
      .map((code) => ({ value: code, label: countryName(code, names), keywords: [code] }))
      .sort((a, b) => a.label.localeCompare(b.label, locale))
  }, [codes, locale])

  return (
    <Combobox
      placeholder={props.multiple ? l.placeholderMultiple : l.placeholder}
      emptyText={l.empty}
      renderOption={renderCountry}
      {...props}
      options={options}
    />
  )
}
