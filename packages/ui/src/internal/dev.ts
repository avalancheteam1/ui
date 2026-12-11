const seen = new Set<string>()

/** `console.warn` once per key, in development only. */
export function warnOnce(key: string, message: string): void {
  if (typeof process === 'undefined' || process.env.NODE_ENV === 'production' || seen.has(key)) return
  seen.add(key)
  console.warn(`[@avalancheteam1/ui] ${message}`)
}
