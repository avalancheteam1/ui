/** Short handle for a link: the last URL path segment (github.com/<user> -> "user"), else the bare host. */
export function linkHandle(url: string): string {
  try {
    const u = new URL(url)
    const seg = u.pathname.split('/').filter(Boolean).pop()
    return seg ? decodeURIComponent(seg) : u.hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Returns the URL only when it uses http: or https:, null otherwise. Prevents `javascript:` hrefs. */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null
  } catch {
    return null
  }
}

/** `target`/`rel` for a link: off-site http(s) URLs open in a new tab with noopener, same-origin and relative links do not. */
export function externalLinkAttrs(href: string | null | undefined): { target?: '_blank'; rel?: string } {
  if (!href || !/^https?:\/\//i.test(href)) return {}
  const origin = typeof location === 'undefined' ? '' : location.origin
  if (origin && (href === origin || href.startsWith(`${origin}/`))) return {}
  return { target: '_blank', rel: 'noopener noreferrer' }
}
