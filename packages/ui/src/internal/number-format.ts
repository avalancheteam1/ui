import { numberFormat as format } from './intl'
import { canonicalLocale } from './locale'

/** Cached `Intl.NumberFormat` that falls back to `en-US` instead of throwing on a malformed locale. */
export function numberFormat(locale: string, options?: Intl.NumberFormatOptions): Intl.NumberFormat {
  return format(canonicalLocale(locale) ?? 'en-US', options)
}
