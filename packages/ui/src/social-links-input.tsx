'use client'

import { ChevronDown, ExternalLink, Link2, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ClipboardEvent, type ReactNode } from 'react'
import { FieldReset, useFieldGroupProps, useNameCheck, useFormEdit } from './field'
import { IconButton } from './icon-button'
import { Input } from './input'
import { HiddenInput } from './internal/hidden-input'
import { useLabels, type LabelsOf } from './labels'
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
  /** Set (possibly `''`) only on a custom named link (`allowCustom`); such a row always has `platform: 'website'`. */
  label?: string
}

/** Default platform choices, in this order. */
export const SOCIAL_LINK_PLATFORMS: readonly SocialPlatform[] = [
  'x', 'telegram', 'discord', 'github', 'linkedin', 'youtube', 'instagram', 'tiktok', 'facebook', 'reddit',
  'medium', 'bluesky', 'farcaster', 'arena', 'twitch', 'linktree', 'website',
]

/** Menu value of the custom named-link choice (not a SocialPlatform). */
const CUSTOM = 'custom'
type Choice = SocialPlatform | typeof CUSTOM

export interface SocialLinksInputProps<T extends SocialLinkValue = SocialLinkValue> {
  /** Group label (a legend), also used in the row names. Optional inside a Field: the Field label then names the group. */
  label?: string
  // NoInfer: the row type comes from `onValueChange` (or `<T>`), not from literal rows, so `[]` or `{ platform: 'x' }` do not narrow it.
  /** Rows; fields of your own on a row (e.g. `visibility`) are kept through every edit. */
  value: NoInfer<T>[]
  onValueChange: (value: T[]) => void
  /** Selectable platforms. Default `SOCIAL_LINK_PLATFORMS`. */
  platforms?: readonly SocialPlatform[]
  /** Adds a "Custom link" choice: a website link with its own name, stored in `label`. Default false. */
  allowCustom?: boolean
  /** Your own control after each saved row (e.g. a visibility select). `index` is 0-based. Give it its own accessible name. */
  renderRowExtra?: (row: T, index: number, update: (patch: Partial<T>) => void) => ReactNode
  /**
   * Builds every new row (typed, pasted or picked) from its base value, e.g. `(base) => ({ ...base, visibility: 'public' })`.
   * Required when `T` has required fields of its own; when omitted a new row is the base value.
   */
  createRow?: (base: SocialLinkValue) => T
  /** One row per platform: a second row of the same platform gets an inline error (custom links are exempt). Default false. */
  uniquePlatforms?: boolean
  /** Placeholder per platform, e.g. `{ x: 'x.com/yourname' }`; other platforms keep the built-in example. */
  placeholders?: Partial<Record<SocialPlatform, string>>
  /**
   * What a row stores: the `handle` (`team1`, default) or the full profile `url` (`https://x.com/team1`), for apps whose data model keeps links.
   * Platforms without a profile URL (a Discord username) keep their handle.
   */
  store?: 'handle' | 'url'
  /** The empty row disappears once reached. Default 10. */
  max?: number
  error?: string
  /** Submits each row as a JSON string (`{"platform":"x","value":"team1"}`), one entry per row. Taken from a surrounding Field. */
  name?: string
  disabled?: boolean
  /** @deprecated Use `labels.addPlaceholder`. */
  addPlaceholder?: string
  /** Accessible names and placeholders, localisable. */
  labels?: LabelsOf<'socialLinksInput'>
  className?: string
}

const isLink = (v: string) => /^https?:\/\//i.test(v)

/** The value as the app stores it: the handle, or the profile URL when there is one. */
function stored(platform: SocialPlatform, value: string, store: 'handle' | 'url'): string {
  return store === 'url' ? (socialUrl(platform, value) ?? value) : value
}

/** One pasted token -> a canonical row; the platform comes from the host, else `platform`. Links to unknown sites on a handle platform move to `fallback`. */
function toRow(raw: string, platform: SocialPlatform | null, platforms: readonly SocialPlatform[], fallback: SocialPlatform, store: 'handle' | 'url' = 'handle'): SocialLinkValue {
  const detected = detectSocialPlatform(raw)
  let p = detected && platforms.includes(detected) ? detected : (platform ?? fallback)
  let v = normalizeSocialValue(p, raw)
  if (!URL_PLATFORMS.has(p) && isLink(v) && detectSocialPlatform(v) !== p) {
    p = fallback
    v = normalizeSocialValue(p, v)
  }
  return { platform: p, value: stored(p, v, store) }
}

/** `row` with `platform` and `value` replaced; `label` kept only for a custom row. Other fields of the app stay. */
function withPlatform<T extends SocialLinkValue>(row: T, choice: Choice, value: string, store: 'handle' | 'url'): T {
  const p = choice === CUSTOM ? 'website' : choice
  const next = { ...row, platform: p, value: stored(p, normalizeSocialValue(p, value), store) }
  if (choice === CUSTOM) next.label = row.label ?? ''
  else delete next.label
  return next
}

/**
 * Editable list of social accounts. Each row is one control: an icon-only platform picker, the handle or link, and quiet
 * open-link / remove actions. A trailing empty row takes the next link: paste one (or several, one per line) and the
 * platform is picked from the host (x.com -> X, t.me -> Telegram); on blur values become canonical (`t.me/foo` -> `foo`).
 * With `allowCustom` a row can be a named link (its own name input). Rows stack when the list is narrow.
 */
export function SocialLinksInput<T extends SocialLinkValue = SocialLinkValue>({
  label: labelProp,
  value,
  onValueChange: onValueChangeProp,
  platforms = SOCIAL_LINK_PLATFORMS,
  allowCustom = false,
  renderRowExtra,
  createRow = (base) => base as T,
  uniquePlatforms = false,
  placeholders,
  store = 'handle',
  max = 10,
  error,
  name,
  disabled,
  addPlaceholder,
  labels,
  className,
  // A required field of T's own needs createRow, so the default (the base value as T) only applies when that is sound.
}: SocialLinksInputProps<T> & (SocialLinkValue extends T ? unknown : { createRow: (base: SocialLinkValue) => T })) {
  const l = useLabels('socialLinksInput', labels, { addPlaceholder })
  const [wired, inField] = useFieldGroupProps({ name, disabled, 'aria-describedby': undefined as string | undefined })
  useNameCheck('SocialLinksInput', !!labelProp)
  const onValueChange = useFormEdit(name, onValueChangeProp)
  const label = labelProp ?? l.group
  const errorId = useId()
  const invalid = Boolean(error) || wired['aria-invalid'] === true || wired['aria-invalid'] === 'true'
  const describedBy = [error ? errorId : undefined, wired['aria-describedby']].filter(Boolean).join(' ') || undefined
  // Choice made in the empty row before typing; null = detect from the link.
  const [draftChoice, setDraftChoice] = useState<Choice | null>(null)
  const fallback = platforms.includes('website') ? 'website' : platforms[0]!
  const canAdd = value.length < max
  // Index of every non-custom row whose platform an earlier row already has.
  const duplicates = new Set<number>()
  if (uniquePlatforms) {
    const seenPlatforms = new Set<SocialPlatform>()
    value.forEach((r, i) => {
      if (allowCustom && r.label !== undefined) return
      if (seenPlatforms.has(r.platform)) duplicates.add(i)
      seenPlatforms.add(r.platform)
    })
  }
  const update = (i: number, row: T) => onValueChange(value.map((r, j) => (j === i ? row : r)))
  // After a removal focus goes to the link input now at that index (the next row, else the empty row), not to <body>.
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const focusAfterRemove = useRef<number | null>(null)
  // Rows have no ids, so each position gets a key that leaves with its row. With index keys, an emptied row that
  // goes away on blur handed every later row's DOM to its neighbour, and the click that caused the blur then
  // focused (or removed) the wrong row. The empty row keeps its key when typing turns it into a row.
  // ponytail: positional, so an outside reorder of `value` re-uses the DOM like index keys; give rows ids if apps reorder.
  const [keys] = useState(() => ({ list: [] as number[], next: 0 }))
  const dropKey = (i: number) => keys.list.splice(i, 1)
  const remove = (i: number, refocus = true) => {
    if (refocus) focusAfterRemove.current = i
    dropKey(i)
    onValueChange(value.filter((_, j) => j !== i))
  }
  const nameOf = (c: Choice) => (c === CUSTOM ? l.custom : SOCIAL_PLATFORM_LABELS[c])
  const newRowLabel = typeof l.newRow === 'function' ? l.newRow(label) : l.newRow

  // Several links pasted at once (one per line or space-separated) become several rows.
  const pasteMany = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    const tokens = e.clipboardData.getData('text').split(/[\s,]+/).filter(Boolean)
    if (tokens.length < 2) return
    e.preventDefault()
    const seen = new Set(value.map((r) => `${r.platform}:${r.value.toLowerCase()}`))
    const rows = tokens
      .map((t) => createRow(toRow(t, null, platforms, fallback, store)))
      .filter((r) => r.value && !seen.has(`${r.platform}:${r.value.toLowerCase()}`) && seen.add(`${r.platform}:${r.value.toLowerCase()}`))
    const replace = i < value.length && !value[i]!.value
    if (replace) dropKey(i)
    onValueChange([...(replace ? value.filter((_, j) => j !== i) : value), ...rows].slice(0, max))
  }

  // The empty row is rendered as the next index, so when typing turns it into a real row React keeps the same input (and focus).
  const rows = canAdd ? [...value, null] : value
  const rowCount = rows.length
  useEffect(() => {
    const i = focusAfterRemove.current
    if (i === null) return
    focusAfterRemove.current = null
    inputs.current[Math.min(i, rowCount - 1)]?.focus()
  }, [value, rowCount])

  return (
    <fieldset
      id={wired.id}
      aria-labelledby={wired['aria-labelledby']}
      className={cn('@container flex min-w-0 flex-col gap-2', className)}
      aria-describedby={describedBy}
      disabled={wired.disabled}
    >
      {/* Inside a Field its label names the group: no second visible label. */}
      {inField || !labelProp ? null : <legend className="mb-1.5 text-sm font-medium text-fg-strong">{labelProp}</legend>}
      {/* Rows (and the app's row extras) are not wired to a surrounding Field: the list as a whole is the Field's control. */}
      <FieldReset>
        {rows.map((row, i) => {
          const n = i + 1
          const draft = row === null
          const custom = allowCustom && row?.label !== undefined
          const choice: Choice | null = row ? (custom ? CUSTOM : row.platform) : draftChoice
          const href = row && socialUrl(row.platform, row.value)
          const pick = (c: Choice) => (row ? update(i, withPlatform(row, c, row.value, store)) : setDraftChoice(c))
          return (
            <div key={(keys.list[i] ??= keys.next++)} data-row className="flex min-w-0 flex-col gap-2 @md:flex-row @md:items-center">
              {/* A custom link's name: its own line in a narrow list, so the URL keeps the full width; before the link from 28rem. */}
              {custom ? (
                <Input
                  aria-label={l.customName(n)}
                  value={row.label}
                  placeholder={l.customPlaceholder}
                  className="@md:w-40 @md:flex-none"
                  onChange={(e) => update(i, { ...row, label: e.target.value })}
                />
              ) : null}
              <div className={cn(socialGroupClasses, 'flex-1 pe-1', draft && 'border-dashed bg-transparent')}>
                <Menu>
                  <MenuTrigger
                    aria-label={draft ? l.draftPlatform(choice ? nameOf(choice) : l.auto) : l.platform(n, nameOf(choice!), label)}
                    className={cn(socialGroupIconClasses, 'gap-0.5 pe-1.5 hover:bg-surface-hover hover:text-fg-strong data-[popup-open]:bg-surface-hover')}
                  >
                    {choice && choice !== CUSTOM ? <SocialIcon platform={choice} size={16} /> : <Link2 aria-hidden="true" className="size-4 text-fg-muted" />}
                    <ChevronDown aria-hidden="true" className="size-3 text-fg-muted" />
                  </MenuTrigger>
                  <MenuContent className="max-h-80">
                    <MenuGroup>
                      <MenuLabel>{l.choose}</MenuLabel>
                      <MenuRadioGroup value={choice ?? ''} onValueChange={(c) => pick(c as Choice)}>
                        {platforms.map((p) => (
                          <MenuRadioItem key={p} value={p} closeOnClick>
                            <SocialIcon platform={p} size={14} />
                            {/* Brand names stay as they are; "Website" is a word and is translated. */}
                            <span translate={p === 'website' ? undefined : 'no'}>{SOCIAL_PLATFORM_LABELS[p]}</span>
                          </MenuRadioItem>
                        ))}
                        {allowCustom ? (
                          <MenuRadioItem value={CUSTOM} closeOnClick>
                            <Link2 aria-hidden="true" className="size-3.5" />
                            {l.custom}
                          </MenuRadioItem>
                        ) : null}
                      </MenuRadioGroup>
                    </MenuGroup>
                  </MenuContent>
                </Menu>
                <Input
                  ref={(el) => {
                    inputs.current[i] = el
                  }}
                  aria-label={draft ? newRowLabel : l.row(n, label)}
                  // A required list is announced (and validated natively) on its empty row while there is no link yet.
                  required={draft && value.length === 0 && wired.required ? true : undefined}
                  aria-invalid={(invalid || (row && duplicates.has(i))) && !draft ? true : undefined}
                  value={row?.value ?? ''}
                  placeholder={
                    draft
                      ? draftChoice
                        ? (placeholders?.[draftChoice === CUSTOM ? 'website' : draftChoice] ?? socialPlaceholder(draftChoice === CUSTOM ? 'website' : draftChoice))
                        : l.addPlaceholder
                      : (placeholders?.[row.platform] ?? socialPlaceholder(row.platform))
                  }
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  dir="ltr"
                  translate="no"
                  className={socialGroupInputClasses}
                  onPaste={(e) => pasteMany(i, e)}
                  // Typing or pasting a recognisable link selects its platform; a bare handle keeps the current one. A custom row stays custom.
                  onChange={(e) => {
                    const text = e.target.value
                    if (draft && draftChoice === CUSTOM) {
                      setDraftChoice(null)
                      return onValueChange([...value, createRow({ platform: 'website', value: text, label: '' })])
                    }
                    if (custom) return update(i, { ...row, value: text })
                    const detected = detectSocialPlatform(text)
                    const p = detected && platforms.includes(detected) ? detected : ((choice as SocialPlatform | null) ?? fallback)
                    if (draft) {
                      setDraftChoice(null)
                      onValueChange([...value, createRow({ platform: p, value: text })])
                    } else update(i, { ...row, platform: p, value: text })
                  }}
                  onBlur={(e) => {
                    if (!row) return
                    // Emptied rows go away; a custom row only once its name is empty too. If focus moved within the
                    // row (its remove button, its extra), that element goes away too, so focus is moved for it.
                    if (!row.value.trim()) {
                      const next = e.relatedTarget
                      const withinRow = next instanceof Node && !!e.currentTarget.closest('[data-row]')?.contains(next)
                      if (!(custom && row.label)) remove(i, withinRow)
                      return
                    }
                    const next = custom ? { platform: row.platform, value: stored('website', normalizeSocialValue('website', row.value), store) } : toRow(row.value, row.platform, platforms, fallback, store)
                    if (next.platform !== row.platform || next.value !== row.value) update(i, { ...row, ...next })
                  }}
                />
                {href ? (
                  <IconButton
                    variant="ghost"
                    size="xs"
                    aria-label={l.open(n)}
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
                    aria-label={l.remove(n)}
                    className="shrink-0 text-fg-muted"
                    onClick={() => remove(i)}
                  >
                    <X aria-hidden="true" />
                  </IconButton>
                ) : null}
              </div>
              {row && renderRowExtra ? <div className="flex min-w-0 shrink-0">{renderRowExtra(row, i, (patch) => update(i, { ...row, ...patch }))}</div> : null}
            </div>
          )
        })}
      </FieldReset>
      {[...duplicates].map((i) => (
        <p key={i} role="alert" className="text-sm text-tone-danger">
          <span key={value[i]!.platform}>{l.duplicate(SOCIAL_PLATFORM_LABELS[value[i]!.platform])}</span>
        </p>
      ))}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-tone-danger">
          <span key={error}>{error}</span>
        </p>
      ) : null}
      <HiddenInput name={wired.name} value={value.map((r) => JSON.stringify(r))} disabled={wired.disabled} />
    </fieldset>
  )
}
