'use client'

import { ExternalLink } from 'lucide-react'
import { useState, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { Field } from './field'
import { Input } from './input'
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
import { cn } from './utils'
import { socialGroupClasses, socialGroupIconClasses, socialGroupInputClasses } from './social/group'

export interface SocialHandleInputProps
  extends Omit<ComponentProps<'input'>, 'size' | 'value' | 'defaultValue' | 'onChange' | 'type'> {
  platform: SocialPlatform
  /** Default: the platform name ("Telegram"). */
  label?: ReactNode
  description?: ReactNode
  value?: string
  defaultValue?: string
  /** Raw text while typing; the canonical value (`normalizeSocialValue`) on blur. */
  onValueChange?: (value: string) => void
  /** Overrides the built-in validation (e.g. a server error). */
  error?: ReactNode
  /** Shown when the value is a link to another site. Default: "This is a Telegram link, not X." / "Enter an X handle or profile link." */
  invalidMessage?: ReactNode
  requiredMessage?: ReactNode
}

/**
 * Labelled input for one social account. Accepts a handle, `@handle` or any profile URL and stores one canonical value
 * on blur (`t.me/foo`, `@foo`, `foo` all become `foo`). Below the field the resolved profile URL is shown as a link to check it.
 */
export function SocialHandleInput({
  platform,
  label = SOCIAL_PLATFORM_LABELS[platform],
  description,
  value,
  defaultValue = '',
  onValueChange,
  onBlur,
  error,
  invalidMessage,
  requiredMessage = 'This field is required.',
  required,
  disabled,
  className,
  placeholder = socialPlaceholder(platform),
  ...props
}: SocialHandleInputProps) {
  const [inner, setInner] = useState(defaultValue)
  const [touched, setTouched] = useState(false)
  const current = value ?? inner
  const set = (next: string) => {
    setInner(next)
    onValueChange?.(next)
  }

  const name = SOCIAL_PLATFORM_LABELS[platform]
  const normalized = normalizeSocialValue(platform, current)
  // A handle platform whose value is still a URL got a link to some other site.
  const foreign = !URL_PLATFORMS.has(platform) && /^https?:\/\//i.test(normalized) ? detectSocialPlatform(normalized) : platform
  let message = error
  if (!message && touched) {
    if (!normalized) message = required ? requiredMessage : undefined
    else if (foreign !== platform)
      message = invalidMessage ?? (foreign ? `This is a ${SOCIAL_PLATFORM_LABELS[foreign]} link, not ${name}.` : `Enter a ${name} handle or profile link.`)
  }
  const href = !message && foreign === platform && socialUrl(platform, current)

  return (
    <Field
      label={label}
      description={
        description || href ? (
          <>
            {description && <span>{description}</span>}
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                translate="no"
                className={cn(description && 'ms-1', 'inline-flex max-w-full items-center gap-1 rounded-chip align-bottom hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus')}
              >
                <span className="truncate">{href.replace(/^https?:\/\//, '')}</span>
                <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
              </a>
            ) : null}
          </>
        ) : undefined
      }
      error={message}
      required={required}
      disabled={disabled}
      className={className}
    >
      <span className={socialGroupClasses}>
        <span className={socialGroupIconClasses}>
          <SocialIcon platform={platform} size={16} />
        </span>
        <Input
          {...props}
          className={socialGroupInputClasses}
          type="text"
          value={current}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e: ChangeEvent<HTMLInputElement>) => set(e.target.value)}
          onBlur={(e) => {
            if (normalized !== current) set(normalized)
            setTouched(true)
            onBlur?.(e)
          }}
        />
      </span>
    </Field>
  )
}
