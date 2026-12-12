'use client'

import { Link2 } from 'lucide-react'
import { CopyButton } from './copy-button'
import { SocialIcon, detectSocialPlatform, type SocialPlatform } from './social-icon'
import { externalLinkAttrs, linkHandle, safeUrl } from './social/links'
import { SOCIAL_PLATFORM_LABELS, socialDisplay, socialUrl } from './social/socials'
import { cn } from './utils'

export interface SocialLinkProps {
  url?: string | null
  /** A stored social value (handle, path or URL, as `normalizeSocialValue` returns it). Needs `platform`; the profile URL is built from it. Use instead of `url`. */
  value?: string | null
  /** Icon and handle style. Omit to detect it from the URL's host (unknown hosts get a globe). `custom` draws a plain link icon. */
  platform?: SocialPlatform | 'custom'
  /** Replaces the handle as link text (named custom links). */
  label?: string | null
  /** Accessible name and tooltip of the copy button. Default `Copy link`, or `Copy` when there is no link. */
  copyLabel?: string
  /** Shows the platform name before the handle ("GitHub  ada"). Not for `custom` links. */
  showPlatform?: boolean
  className?: string
}

/**
 * External profile or website link: icon + handle (full URL on hover) and a small copy-link button.
 * Pass a `url`, or a stored `value` plus `platform`. Renders nothing when there is nothing to show or the URL is not http(s).
 * A value without a profile URL (Discord username, Builders Hub email) shows as text with a copy button.
 */
export function SocialLink({ url, value, platform: platformProp, label, copyLabel, showPlatform = false, className }: SocialLinkProps) {
  const fromValue = value != null && platformProp && platformProp !== 'custom'
  const href = safeUrl(fromValue ? socialUrl(platformProp, value) : url)
  if (!fromValue && !href) return null
  const platform = platformProp ?? (href ? detectSocialPlatform(href) : null) ?? 'website'
  let text: string
  if (label) text = label
  else if (fromValue) text = socialDisplay(platformProp, value)
  else if (href) text = linkHandle(href)
  else text = ''
  if (!text) return null
  const platformName = showPlatform && platform !== 'custom' ? SOCIAL_PLATFORM_LABELS[platform] : null
  const icon = platform === 'custom' ? <Link2 aria-hidden="true" size={14} className="shrink-0" /> : <SocialIcon platform={platform} />
  return (
    <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1 text-sm text-fg', className)}>
      {href ? (
        <a
          href={href}
          {...externalLinkAttrs(href)}
          title={href}
          className="inline-flex min-w-0 items-center gap-1.5 rounded-chip hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {icon}
          {platformName && <span translate="no" className="shrink-0 text-fg-muted">{platformName}</span>}
          <span translate={label ? undefined : 'no'} className="truncate">{text}</span>
        </a>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          {icon}
          {platformName && <span translate="no" className="shrink-0 text-fg-muted">{platformName}</span>}
          <span translate={label ? undefined : 'no'} className="truncate">{text}</span>
        </span>
      )}
      <CopyButton value={href ?? text} label={copyLabel ?? (href ? 'Copy link' : 'Copy')} size="sm" className="size-7 shrink-0" />
    </span>
  )
}
