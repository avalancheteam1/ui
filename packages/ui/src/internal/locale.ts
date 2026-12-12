/** Canonical form of a BCP 47 tag, or `undefined` for none or a malformed one (`en_US` makes every Intl constructor throw a RangeError). */
export function canonicalLocale(locale: string | undefined): string | undefined {
  try {
    return locale ? Intl.getCanonicalLocales(locale)[0] : undefined
  } catch {
    return undefined
  }
}
