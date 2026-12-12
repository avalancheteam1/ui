/** Platforms with a dedicated icon in `SocialIcon`. */
export type SocialPlatform =
  | 'x'
  | 'discord'
  | 'telegram'
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'reddit'
  | 'youtube'
  | 'tiktok'
  | 'twitch'
  | 'farcaster'
  | 'linktree'
  | 'medium'
  | 'facebook'
  | 'bluesky'
  | 'google'
  | 'podcast'
  | 'blog'
  | 'whatsapp'
  | 'substack'
  | 'website'
  | 'buildersHub'
  | 'arena'

// Hosts per platform; subdomains match too (www., m., ...).
const HOSTS: [SocialPlatform, string[]][] = [
  ['x', ['x.com', 'twitter.com']],
  ['linkedin', ['linkedin.com']],
  ['github', ['github.com']],
  ['telegram', ['t.me', 'telegram.me', 'telegram.org']],
  ['discord', ['discord.gg', 'discord.com', 'discordapp.com']],
  ['youtube', ['youtube.com', 'youtu.be']],
  ['medium', ['medium.com']],
  ['instagram', ['instagram.com']],
  ['tiktok', ['tiktok.com']],
  ['facebook', ['facebook.com', 'fb.com']],
  ['reddit', ['reddit.com']],
  ['bluesky', ['bsky.app']],
  ['farcaster', ['farcaster.xyz', 'warpcast.com']],
  ['linktree', ['linktr.ee']],
  ['twitch', ['twitch.tv']],
  ['arena', ['arena.social']],
  ['whatsapp', ['wa.me', 'whatsapp.com']],
  ['substack', ['substack.com']],
]

/** Platform of a link from its host (scheme optional, any subdomain), or null when it is not a known social site. */
export function detectSocialPlatform(url: string | null | undefined): SocialPlatform | null {
  const v = url?.trim()
  if (!v) return null
  let host: string
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(v) ? v : `https://${v}`).hostname.toLowerCase()
  } catch {
    return null
  }
  return HOSTS.find(([, hosts]) => hosts.some((h) => host === h || host.endsWith(`.${h}`)))?.[0] ?? null
}

/** Display names, also the default field labels of SocialHandleInput / SocialLinksInput. */
export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  x: 'X',
  discord: 'Discord',
  telegram: 'Telegram',
  github: 'GitHub',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  reddit: 'Reddit',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  twitch: 'Twitch',
  farcaster: 'Farcaster',
  linktree: 'Linktree',
  medium: 'Medium',
  facebook: 'Facebook',
  bluesky: 'Bluesky',
  google: 'Google',
  podcast: 'Podcast',
  blog: 'Blog',
  website: 'Website',
  buildersHub: 'Builders Hub',
  arena: 'Arena',
  whatsapp: 'WhatsApp',
  substack: 'Substack',
}

// Canonical stored values, ported from member.team1.network src/lib/socials.ts (the one place this is decided).
// Handle platforms store a bare handle; the rest store a path or an https URL.

const SCHEME = /^https?:\/\//i
const stripAt = (s: string) => s.replace(/^@+/, '')
const ensureUrlScheme = (s: string) => (SCHEME.test(s) ? s : `https://${s.replace(/^\/+/, '')}`)
/** Removes scheme, www. and query/hash: "https://www.x.com/a?s=1" -> "x.com/a". */
const bare = (s: string) => s.replace(SCHEME, '').replace(/^www\./i, '').split(/[?#]/)[0]!.replace(/\/+$/, '')

// The accepted domains of each handle platform (with or without https://, any subdomain).
const HANDLE_DOMAINS: Partial<Record<SocialPlatform, string[]>> = {
  x: ['x.com', 'twitter.com'],
  telegram: ['t.me', 'telegram.me', 'telegram.org'],
  github: ['github.com'],
  instagram: ['instagram.com', 'instagr.am'],
  tiktok: ['tiktok.com'],
  twitch: ['twitch.tv'],
  farcaster: ['warpcast.com', 'farcaster.xyz'],
  arena: ['arena.social'],
  facebook: ['facebook.com', 'fb.com'],
}

/** Path after one of `domains` (any subdomain), or null when the input is a link to another host. Bare handles return themselves. */
function pathOn(input: string, domains: string[]): string | null {
  const s = bare(input)
  const [first = '', ...rest] = s.split('/')
  // "first.last" alone is a handle (Instagram allows dots); "site.com/path", "www.site.com" and any https:// input are links.
  const looksLikeHost = SCHEME.test(input) || /^www\./i.test(input.trim()) || (/\./.test(first) && !first.startsWith('@') && rest.length > 0)
  if (!looksLikeHost) return s
  const host = first.toLowerCase()
  return domains.some((d) => host === d || host.endsWith(`.${d}`)) ? rest.join('/') : null
}

/** First path segment as a handle: "user/repo" -> "user", "@user/video/1" -> "user", Telegram "s/chan" -> "chan". */
function handleOf(platform: SocialPlatform, input: string): string | null {
  const path = pathOn(input, HANDLE_DOMAINS[platform]!)
  if (path === null) return null
  const segs = path.split('/').filter(Boolean)
  if (platform === 'telegram' && segs[0] === 's') segs.shift()
  return stripAt(segs[0] ?? '') || null
}

/**
 * Canonical stored value of a social field. People paste "user", "@user" or a profile URL; every shape becomes one value:
 * a bare handle (x, telegram, github, instagram, tiktok, twitch, farcaster, arena, facebook, reddit), `@handle` or a
 * `channel/…` path (youtube), a username or `company/…` path (linkedin), a handle like `name.bsky.social` (bluesky), an https URL
 * (linktree, medium, podcast, blog, website, google, Discord invites). Idempotent; input it cannot place (e.g. a link to another
 * site) becomes an https URL, so nothing is lost and it stays clickable. Safe on the server (no React).
 */
export function normalizeSocialValue(platform: SocialPlatform, raw: string | null | undefined): string {
  const s = (raw ?? '').trim()
  if (!s) return ''
  switch (platform) {
    case 'x':
    case 'telegram':
    case 'github':
    case 'instagram':
    case 'tiktok':
    case 'twitch':
    case 'farcaster':
    case 'arena':
    case 'facebook':
      // TikTok share links (vm.tiktok.com/ZS…, vt.tiktok.com/…) carry a code, not a handle: keep the link.
      if (platform === 'tiktok' && /^(?:https?:\/\/)?(?:vm|vt)\.tiktok\.com\//i.test(s)) return ensureUrlScheme(s)
      return handleOf(platform, s) ?? ensureUrlScheme(s)
    case 'discord': {
      // Invites are links; a username has no URL.
      const invite = pathOn(s, ['discord.gg', 'discord.com', 'discordapp.com'])
      if (invite !== null && invite !== bare(s)) return `https://${bare(s)}`
      return stripAt(s)
    }
    case 'reddit': {
      const path = pathOn(s, ['reddit.com'])
      if (path === null) return ensureUrlScheme(s)
      return stripAt(path.replace(/^\/+/, '').replace(/^(user|u)\//i, '').split('/')[0]!) || s
    }
    case 'linkedin': {
      // Company and school pages keep their path; "in/<user>" becomes "<user>".
      const path = pathOn(s, ['linkedin.com'])
      if (path === null) return ensureUrlScheme(s)
      return stripAt(path).replace(/^in\//i, '') || s
    }
    case 'youtube': {
      const path = pathOn(s, ['youtube.com'])
      if (path === null) return ensureUrlScheme(s)
      if (!path) return s
      if (/^(c|channel|user)\//i.test(path)) return path
      return `@${stripAt(path.split('/')[0]!)}`
    }
    case 'bluesky': {
      const path = pathOn(s, ['bsky.app'])
      if (path === null) return ensureUrlScheme(s)
      return stripAt(path.replace(/^profile\//i, '').split('/')[0]!) || s
    }
    case 'linktree': {
      // Other link-in-bio sites stay as pasted URLs.
      const path = pathOn(s, ['linktr.ee', 'linktree.com'])
      if (path === null) return ensureUrlScheme(s)
      const h = stripAt(path.split('/')[0] ?? '')
      return h ? `https://linktr.ee/${h}` : ensureUrlScheme(s)
    }
    case 'whatsapp': {
      // A number ("+43 660 1234567") or a wa.me link: stored as digits only, the international form wa.me uses.
      const path = pathOn(s, ['wa.me', 'whatsapp.com'])
      if (path === null) return ensureUrlScheme(s)
      const digits = (path.split('/')[0] ?? '').replace(/\D/g, '')
      return digits.length >= 6 ? digits : s
    }
    case 'substack': {
      // `name.substack.com`, `substack.com/@name` or a bare name; a custom domain stays the link it is.
      const m = /^(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+)\.substack\.com(?:\/|$)/i.exec(s)
      if (m && m[1]!.toLowerCase() !== 'www') return m[1]!.toLowerCase()
      const path = pathOn(s, ['substack.com'])
      if (path === null) return ensureUrlScheme(s)
      return stripAt(path.split('/')[0] ?? '') || s
    }
    case 'buildersHub':
      return s // an email address for build.avax.network
    default:
      return ensureUrlScheme(s) // medium, google, podcast, blog, website
  }
}

/** Profile URL for a stored (or raw) value, or null when there is none: a Discord username, a Builders Hub email. */
export function socialUrl(platform: SocialPlatform, value: string | null | undefined): string | null {
  const v = normalizeSocialValue(platform, value)
  if (!v) return null
  if (SCHEME.test(v)) return v // URL platforms, Discord invites, and links kept as pasted
  switch (platform) {
    case 'x':
      return `https://x.com/${v}`
    case 'telegram':
      return `https://t.me/${v}`
    case 'github':
      return `https://github.com/${v}`
    case 'instagram':
      return `https://instagram.com/${v}`
    case 'tiktok':
      return `https://tiktok.com/@${v}`
    case 'twitch':
      return `https://twitch.tv/${v}`
    case 'farcaster':
      return `https://farcaster.xyz/${v}`
    case 'arena':
      return `https://arena.social/${v}`
    case 'facebook':
      return `https://facebook.com/${v}`
    case 'reddit':
      return `https://reddit.com/user/${v}`
    case 'linkedin':
      return /^(in|company|school|pub)\//i.test(v) ? `https://linkedin.com/${v}` : `https://linkedin.com/in/${v}`
    case 'youtube':
      return `https://youtube.com/${v}`
    case 'bluesky':
      return `https://bsky.app/profile/${v}`
    case 'whatsapp':
      return /^\d{6,}$/.test(v) ? `https://wa.me/${v}` : null
    case 'substack':
      return `https://${v}.substack.com`
    case 'discord':
      return /^\d{17,20}$/.test(v) ? `https://discord.com/users/${v}` : null // only a numeric user id has a profile URL
    default:
      return null
  }
}

/** Short text for a stored value: the bare handle ("user", no @), "u/user" for Reddit, host + path for URLs. */
export function socialDisplay(platform: SocialPlatform, value: string | null | undefined): string {
  const v = normalizeSocialValue(platform, value)
  if (!v || SCHEME.test(v)) return v && bare(v)
  if (platform === 'reddit') return `u/${v}`
  if (platform === 'whatsapp' && /^\d+$/.test(v)) return `+${v}`
  return v
}

/** Platforms whose stored value is a URL, not a handle: any link is fine there. */
export const URL_PLATFORMS: ReadonlySet<SocialPlatform> = new Set(['website', 'blog', 'podcast', 'linktree', 'medium', 'google'])

/** Input hint showing the accepted shapes, e.g. "@handle or t.me/handle". */
export function socialPlaceholder(platform: SocialPlatform): string {
  const domain = HANDLE_DOMAINS[platform]?.[0]
  if (domain) return `@handle or ${domain}/handle`
  switch (platform) {
    case 'linkedin':
      return 'linkedin.com/in/name'
    case 'youtube':
      return '@channel or youtube.com/@channel'
    case 'reddit':
      return 'u/name'
    case 'bluesky':
      return 'name.bsky.social'
    case 'discord':
      return 'username or discord.gg/invite'
    case 'buildersHub':
      return 'email@example.com'
    case 'whatsapp':
      return '+43 660 1234567 or wa.me/436601234567'
    case 'substack':
      return 'name.substack.com'
    case 'linktree':
      return 'linktr.ee/name'
    default:
      return 'https://…'
  }
}
