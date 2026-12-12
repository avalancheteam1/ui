import type { ComponentProps } from 'react'
import { canonicalLocale, countryName, flagEmoji, regionNames } from './country-select/countries'
import { cn } from './utils'

export interface CountryLabelProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** ISO 3166-1 alpha-2 code, as `CountrySelect` stores it. Renders nothing when empty. */
  code: string | null | undefined
  /** Optional BCP 47 locale for the localised name via `Intl.DisplayNames`; default English names. */
  locale?: string
  /** Hide the flag and show the name only. */
  hideFlag?: boolean
}

/** Read-only country: its flag and name, from the ISO 3166-1 alpha-2 code that `CountrySelect` stores. */
export function CountryLabel({ code, locale, hideFlag, className, ...props }: CountryLabelProps) {
  if (!code) return null
  const upper = code.toUpperCase()
  const flag = hideFlag ? '' : flagEmoji(upper)
  return (
    <span {...props} className={cn('inline-flex min-w-0 items-center gap-1.5', className)}>
      {flag && <span aria-hidden="true">{flag}</span>}
      <span className="min-w-0">{countryName(upper, regionNames(canonicalLocale(locale)))}</span>
    </span>
  )
}
