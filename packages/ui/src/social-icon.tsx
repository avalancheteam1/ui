import { Globe, Hammer, MessageCircle, Podcast, Rss, Swords, type LucideIcon } from 'lucide-react'
import {
  BLUESKY_PATH,
  DISCORD_PATH,
  FACEBOOK_PATH,
  FARCASTER_PATH,
  GITHUB_PATH,
  GOOGLE_PATH,
  INSTAGRAM_PATH,
  LINKTREE_PATH,
  MEDIUM_PATH,
  REDDIT_PATH,
  SUBSTACK_PATH,
  TELEGRAM_PATH,
  TIKTOK_PATH,
  TWITCH_PATH,
  X_PATH,
  YOUTUBE_PATH,
} from './social/brand-paths'
import { LINKEDIN_PATH } from './social/linkedin'
import {
  SOCIAL_PLATFORM_LABELS,
  detectSocialPlatform,
  normalizeSocialValue,
  socialDisplay,
  socialUrl,
  type SocialPlatform,
} from './social/socials'
import { cn } from './utils'

// ponytail: the pure helpers ride on this server-safe entry (no 'use client'), so apps can normalize in zod schemas without a new entry point.
export { SOCIAL_PLATFORM_LABELS, detectSocialPlatform, normalizeSocialValue, socialDisplay, socialUrl, type SocialPlatform }

const BRAND_PATH: Partial<Record<SocialPlatform, string>> = {
  linkedin: LINKEDIN_PATH,
  x: X_PATH,
  discord: DISCORD_PATH,
  telegram: TELEGRAM_PATH,
  github: GITHUB_PATH,
  instagram: INSTAGRAM_PATH,
  reddit: REDDIT_PATH,
  youtube: YOUTUBE_PATH,
  tiktok: TIKTOK_PATH,
  twitch: TWITCH_PATH,
  farcaster: FARCASTER_PATH,
  linktree: LINKTREE_PATH,
  medium: MEDIUM_PATH,
  facebook: FACEBOOK_PATH,
  bluesky: BLUESKY_PATH,
  google: GOOGLE_PATH,
  substack: SUBSTACK_PATH,
}

// Platforms without a brand glyph (no simple-icons entry or not a brand) fall back to lucide.
const FALLBACK: Partial<Record<SocialPlatform, LucideIcon>> = {
  arena: Swords,
  podcast: Podcast,
  blog: Rss,
  website: Globe,
  buildersHub: Hammer,
  // No brand glyph for WhatsApp in this set: a generic chat bubble, named by the text beside it.
  whatsapp: MessageCircle,
}

export interface SocialIconProps {
  /** `null` (e.g. an unknown result of `detectSocialPlatform`) draws the generic globe. */
  platform: SocialPlatform | null
  /** Width and height in px. */
  size?: number
  /** Accessible name. Omit when the icon sits next to text (it is then hidden from assistive tech). */
  label?: string
  className?: string
}

/** Platform icon (brand glyph where one exists, lucide otherwise). Drawn in `currentColor`, so it follows the text colour and the theme. */
export function SocialIcon({ platform, size = 14, label, className }: SocialIconProps) {
  const a11y = label ? ({ role: 'img', 'aria-label': label } as const) : ({ 'aria-hidden': true } as const)
  const path = platform && BRAND_PATH[platform]
  if (path) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" {...a11y} className={cn('shrink-0', className)}>
        <path d={path} />
      </svg>
    )
  }
  const Icon = (platform && FALLBACK[platform]) || Globe
  return <Icon size={size} {...a11y} className={cn('shrink-0', className)} />
}
