'use client'

import { useSyncExternalStore } from 'react'
import type { ComboboxOption } from './combobox'
import { useLabels, type LabelsOf } from './labels'
import { SearchSelect, type SearchSelectProps } from './search-select'

export type TimezoneSelectProps = Omit<SearchSelectProps, 'options' | 'renderOption' | 'labels'> & {
  /** Per-instance strings (this component's and the inner SearchSelect's); override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'timezoneSelect'> & LabelsOf<'searchSelect'>
}

// ICU builds (Node, older browsers) still list some legacy names; map them so one zone has one name.
const LEGACY: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'America/Godthab': 'America/Nuuk',
  'Pacific/Enderbury': 'Pacific/Kanton',
}

/** Current name of an IANA zone (legacy aliases such as `Asia/Calcutta` map to `Asia/Kolkata`). */
export const canonicalTimeZone = (tz: string) => LEGACY[tz] ?? tz

/** `UTC+05:30` style offset of `tz` at `at`. */
export function utcOffset(tz: string, at = new Date()): string {
  // 'longOffset' gives "GMT+05:30", or "GMT" for UTC itself.
  const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName')!.value
  return name === 'GMT' ? 'UTC+00:00' : name.replace('GMT', 'UTC')
}

/** UTC first, then every IANA zone sorted by its offset at `at`, then name. Labels read `UTC+01:00 Europe/Vienna`. */
export function timezoneOptions(at = new Date()): ComboboxOption[] {
  const ids = [...new Set(Intl.supportedValuesOf('timeZone').map(canonicalTimeZone))].filter(
    (z) => z !== 'UTC' && z !== 'Etc/UTC',
  )
  const zones = ids
    .map((id) => {
      const offset = utcOffset(id, at)
      // "UTC-03:30" → -210, for sorting.
      const minutes = (offset[3] === '-' ? -1 : 1) * (+offset.slice(4, 6) * 60 + +offset.slice(7, 9))
      return { minutes, option: { value: id, label: `${offset} ${id.replace(/_/g, ' ')}`, keywords: [id] } }
    })
    .sort((a, b) => a.minutes - b.minutes || a.option.value.localeCompare(b.option.value))
  return [{ value: 'UTC', label: 'UTC+00:00 UTC' }, ...zones.map((z) => z.option)]
}

// ponytail: built once per page load; offsets are frozen, so a tab left open across a DST switch shows stale labels until reload.
let cached: ComboboxOption[] | undefined
const getOptions = () => (cached ??= timezoneOptions())
const subscribe = () => () => {}

/**
 * SearchSelect over every IANA timezone, labelled with its current UTC offset. Values are IANA ids.
 * Hydration-safe: offsets depend on the clock and ICU data, so the list is built in the browser only;
 * the server renders just the value.
 */
export function TimezoneSelect({ value, defaultValue, labels, ...props }: TimezoneSelectProps) {
  const l = useLabels('timezoneSelect', labels)
  const options = useSyncExternalStore(subscribe, getOptions, () => null)
  const canon = (v: string | null | undefined) => (v ? canonicalTimeZone(v) : v)
  const current = canon(value) ?? canon(defaultValue)
  return (
    <SearchSelect
      emptyText={l.empty}
      {...props}
      labels={{ ...labels, placeholder: l.placeholder, searchPlaceholder: l.searchPlaceholder }}
      value={canon(value)}
      defaultValue={canon(defaultValue)}
      options={options ?? (current ? [{ value: current, label: current }] : [])}
      // IANA ids and offsets must not be translated; the options render in a portal, so mark the text itself.
      renderOption={(o) => <span translate="no">{o.label}</span>}
    />
  )
}
