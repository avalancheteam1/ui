'use client'

import { useMemo } from 'react'
import { Combobox, type ComboboxMultiProps, type ComboboxOption, type ComboboxSingleProps } from './combobox'
import { useLabels, type LabelsOf } from './labels'
import { COUNTRY_NAMES, flagEmoji } from './country-select/countries'

export { COUNTRY_NAMES, flagEmoji }

interface CountryProps {
  /** Restrict the list to these ISO 3166-1 alpha-2 codes. */
  codes?: string[]
  /** Optional BCP 47 locale for localised names via `Intl.DisplayNames`; default English names. */
  locale?: string
  /** Per-instance strings (this component's and the inner Combobox's); override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'countrySelect'> & LabelsOf<'combobox'>
}

export type CountrySelectProps =
  | (Omit<ComboboxSingleProps, 'options' | 'labels'> & CountryProps)
  | (Omit<ComboboxMultiProps, 'options' | 'labels'> & CountryProps)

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
export function CountrySelect({ codes, locale, labels, ...props }: CountrySelectProps) {
  const l = useLabels('countrySelect', labels)
  const options = useMemo(() => {
    // A malformed tag (`en_US`) throws a RangeError: fall back to the English names and a locale-less compare.
    let good: string | undefined
    try {
      good = locale ? Intl.getCanonicalLocales(locale)[0] : undefined
    } catch {
      good = undefined // malformed tag: English names
    }
    const names = good ? new Intl.DisplayNames([good], { type: 'region', fallback: 'none' }) : null
    return (codes ?? Object.keys(COUNTRY_NAMES))
      .map((code) => ({ value: code, label: countryName(code, names), keywords: [code] }))
      .sort((a, b) => a.label.localeCompare(b.label, good))
  }, [codes, locale])

  return (
    <Combobox
      placeholder={props.multiple ? l.placeholderMultiple : l.placeholder}
      emptyText={l.empty}
      renderOption={renderCountry}
      {...props}
      labels={labels}
      options={options}
    />
  )
}
