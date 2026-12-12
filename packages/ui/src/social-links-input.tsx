'use client'

import { ChevronDown, ExternalLink, Link2, X } from 'lucide-react'
import { useId, useState, type ClipboardEvent } from 'react'
import { IconButton } from './icon-button'
import { Input } from './input'
import { Menu, MenuContent, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuTrigger, MenuGroup } from './menu'
import { SocialIcon } from './social-icon'
import {
  SOCIAL_PLATFORM_LABELS,
  URL_PLATFORMS,
  detectSocialPlatform,
  normalizeSocialValue,
  socialPlaceholder,
  socialUrl,
  type SocialPlatform,
} from './social/socials'
import { socialGroupClasses, socialGroupIconClasses, socialGroupInputClasses } from './social/group'
import { cn } from './utils'

export interface SocialLinkValue {
  platform: SocialPlatform
  /** Canonical value after blur (`normalizeSocialValue`): a handle or a URL, depending on the platform. */
  value: string
}

/** Default platform choices, in this order. */
export const SOCIAL_LINK_PLATFORMS: readonly SocialPlatform[] = [
  'x', 'telegram', 'discord', 'github', 'linkedin', 'youtube', 'instagram', 'tiktok', 'facebook', 'reddit',
  'medium', 'bluesky', 'farcaster', 'arena', 'twitch', 'linktree', 'website',
]

export interface SocialLinksInputProps {
  /** Group label (a legend). */
  label: string
  value: SocialLinkValue[]
  onValueChange: (value: SocialLinkValue[]) => void
  /** Selectable platforms. Default `SOCIAL_LINK_PLATFORMS`. */
  platforms?: readonly SocialPlatform[]
  /** The empty row disappears once reached. Default 10. */
  max?: number
  error?: string
  /** Placeholder of the empty row. */
  addPlaceholder?: string
  /** Accessible names, localisable. `n` is the 1-based row number. */
  labels?: {
    platform?: (n: number, platform: string) => string
    newRow?: string
    open?: (n: number) => string
    remove?: (n: number) => string
    choose?: string
  }
  className?: string
}

const isLink = (v: string) => /^https?:\/\//i.test(v)

/** One pasted token -> a canonical row; the platform comes from the host, else `platform`. Links to unknown sites on a handle platform move to `fallback`. */
function toRow(raw: string, platform: SocialPlatform | null, platforms: readonly SocialPlatform[], fallback: SocialPlatform): SocialLinkValue {
  const detected = detectSocialPlatform(raw)
  let p = detected && platforms.includes(detected) ? detected : (platform ?? fallback)
  let v = normalizeSocialValue(p, raw)
  if (!URL_PLATFORMS.has(p) && isLink(v) && detectSocialPlatform(v) !== p) {
    p = fallback
    v = normalizeSocialValue(p, v)
  }
  return { platform: p, value: v }
}

/**
 * Editable list of social accounts. Each row is one control: an icon-only platform picker, the handle or link, and quiet
 * open-link / remove actions. A trailing empty row takes the next link: paste one (or several, one per line) and the
 * platform is picked from the host (x.com -> X, t.me -> Telegram); on blur values become canonical (`t.me/foo` -> `foo`).
 */
export function SocialLinksInput({
  label,
  value,
  onValueChange,
  platforms = SOCIAL_LINK_PLATFORMS,
  max = 10,
  error,
  addPlaceholder = 'Paste a link, e.g. x.com/team1 or t.me/team1',
  labels = {},
  className,
}: SocialLinksInputProps) {
  const {
    platform: platformLabel = (n, p) => `${label} ${n}: ${p}. Change platform`,
    newRow = `Add to ${label.toLowerCase()}`,
    open: openLabel = (n) => `Open link ${n}`,
    remove: removeLabel = (n) => `Remove link ${n}`,
    choose = 'Platform',
  } = labels
  const errorId = useId()
  // Platform picked in the empty row before typing a bare handle; null = detect from the link.
  const [draftPlatform, setDraftPlatform] = useState<SocialPlatform | null>(null)
  const fallback = platforms.includes('website') ? 'website' : platforms[0]!
  const canAdd = value.length < max
  const update = (i: number, row: SocialLinkValue) => onValueChange(value.map((r, j) => (j === i ? row : r)))

  // Several links pasted at once (one per line or space-separated) become several rows.
  const pasteMany = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    const tokens = e.clipboardData.getData('text').split(/[\s,]+/).filter(Boolean)
    if (tokens.length < 2) return
    e.preventDefault()
    const seen = new Set(value.map((r) => `${r.platform}:${r.value.toLowerCase()}`))
    const rows = tokens
      .map((t) => toRow(t, null, platforms, fallback))
      .filter((r) => r.value && !seen.has(`${r.platform}:${r.value.toLowerCase()}`) && seen.add(`${r.platform}:${r.value.toLowerCase()}`))
    const kept = i < value.length && !value[i]!.value ? value.filter((_, j) => j !== i) : value
    onValueChange([...kept, ...rows].slice(0, max))
  }

  // The empty row is rendered as the next index, so when typing turns it into a real row React keeps the same input (and focus).
  const rows = canAdd ? [...value, null] : value

  return (
    <fieldset className={cn('flex min-w-0 flex-col gap-2', className)} aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1.5 text-sm font-medium text-fg-strong">{label}</legend>
      {rows.map((row, i) => {
        const n = i + 1
        const draft = row === null
        const platform = row?.platform ?? draftPlatform
        const href = row && socialUrl(row.platform, row.value)
        const pick = (p: SocialPlatform) => (row ? update(i, { platform: p, value: normalizeSocialValue(p, row.value) }) : setDraftPlatform(p))
        return (
          <div
            key={i}
            className={cn(socialGroupClasses, 'pe-1', draft && 'border-dashed bg-transparent')}
          >
            <Menu>
              <MenuTrigger
                aria-label={draft ? `${choose}: ${platform ? SOCIAL_PLATFORM_LABELS[platform] : 'auto'}` : platformLabel(n, SOCIAL_PLATFORM_LABELS[row.platform])}
                className={cn(socialGroupIconClasses, 'gap-0.5 pe-1.5 hover:bg-surface-hover hover:text-fg-strong data-[popup-open]:bg-surface-hover')}
              >
                {platform ? <SocialIcon platform={platform} size={16} /> : <Link2 aria-hidden="true" className="size-4 text-fg-muted" />}
                <ChevronDown aria-hidden="true" className="size-3 text-fg-muted" />
              </MenuTrigger>
              <MenuContent className="max-h-80">
                <MenuGroup>
                  <MenuLabel>{choose}</MenuLabel>
                  <MenuRadioGroup value={platform ?? ''} onValueChange={(p) => pick(p as SocialPlatform)}>
                    {platforms.map((p) => (
                      <MenuRadioItem key={p} value={p}>
                        <SocialIcon platform={p} size={14} />
                        {SOCIAL_PLATFORM_LABELS[p]}
                      </MenuRadioItem>
                    ))}
                  </MenuRadioGroup>
                </MenuGroup>
              </MenuContent>
            </Menu>
            <Input
              aria-label={draft ? newRow : `${label} ${n}`}
              aria-invalid={error && !draft ? true : undefined}
              value={row?.value ?? ''}
              placeholder={draft ? (draftPlatform ? socialPlaceholder(draftPlatform) : addPlaceholder) : socialPlaceholder(row.platform)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={socialGroupInputClasses}
              onPaste={(e) => pasteMany(i, e)}
              // Typing or pasting a recognisable link selects its platform; a bare handle keeps the current one.
              onChange={(e) => {
                const text = e.target.value
                const detected = detectSocialPlatform(text)
                const p = detected && platforms.includes(detected) ? detected : (platform ?? fallback)
                if (draft) {
                  setDraftPlatform(null)
                  onValueChange([...value, { platform: p, value: text }])
                } else update(i, { platform: p, value: text })
              }}
              onBlur={() => {
                if (!row) return
                if (!row.value.trim()) return onValueChange(value.filter((_, j) => j !== i)) // emptied rows go away
                const next = toRow(row.value, row.platform, platforms, fallback)
                if (next.platform !== row.platform || next.value !== row.value) update(i, next)
              }}
            />
            {href ? (
              <IconButton
                variant="ghost"
                size="xs"
                aria-label={openLabel(n)}
                render={<a href={href} target="_blank" rel="noopener noreferrer" />}
                className="shrink-0 text-fg-muted hover:text-fg-strong"
              >
                <ExternalLink aria-hidden="true" />
              </IconButton>
            ) : null}
            {row ? (
              <IconButton
                variant="ghost"
                size="xs"
                tone="danger"
                aria-label={removeLabel(n)}
                className="shrink-0 text-fg-muted"
                onClick={() => onValueChange(value.filter((_, j) => j !== i))}
              >
                <X aria-hidden="true" />
              </IconButton>
            ) : null}
          </div>
        )
      })}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-tone-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}
