import { canonicalLocale } from './locale'

/** Building an `Intl` formatter costs far more than using one, and a list builds one per row and render: keep each by locale and options. */
function cached<O extends object, F>(create: (locale: string | undefined, options?: O) => F) {
  const formatters = new Map<string, F>()
  return (locale?: string, options?: O): F => {
    const key = `${locale ?? ''}|${options ? JSON.stringify(options) : ''}`
    let formatter = formatters.get(key)
    if (!formatter) formatters.set(key, (formatter = create(canonicalLocale(locale), options)))
    return formatter
  }
}

export const dateFormat = cached((locale, options?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options))
export const numberFormat = cached((locale, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options))
const relative = cached((locale, options?: Intl.RelativeTimeFormatOptions) => new Intl.RelativeTimeFormat(locale, options))
export const relativeTimeFormat = (locale?: string) => relative(locale, { numeric: 'auto' })
