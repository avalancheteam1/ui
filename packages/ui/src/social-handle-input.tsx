'use client'

import { ExternalLink } from 'lucide-react'
import { useState, type ChangeEvent, type ComponentProps, type ReactNode } from 'react'
import { Field } from './field'
import { HiddenInput } from './internal/hidden-input'
import { useLabels, type LabelsOf } from './labels'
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
  /** A small control at the end of the label row, as on `Field` (a visibility select). */
  labelExtra?: ReactNode
  value?: string
  defaultValue?: string
  /** Always the canonical value (`normalizeSocialValue`): typing `@foo` reports `foo`. The field shows the typed text until blur. */
  onValueChange?: (value: string) => void
  /** Overrides the built-in validation (e.g. a server error). */
  error?: ReactNode
  /** Shown when the value is a link to another site. Overrides `labels.wrongPlatform` / `labels.invalid`. */
  invalidMessage?: ReactNode
  /** Overrides `labels.required`. */
  requiredMessage?: ReactNode
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'socialHandleInput'>
}

/**
 * Labelled input for one social account. Accepts a handle, `@handle` or any profile URL and stores one canonical value
 * on blur (`t.me/foo`, `@foo`, `foo` all become `foo`). Below the field the resolved profile URL is shown as a link to check it.
 */
export function SocialHandleInput({
  platform,
  label = SOCIAL_PLATFORM_LABELS[platform],
  description,
  labelExtra,
  value,
  defaultValue = '',
  onValueChange,
  onBlur,
  error,
  invalidMessage,
  requiredMessage,
  labels,
  required,
  disabled,
  className,
  placeholder = socialPlaceholder(platform),
  name: fieldName,
  ...props
}: SocialHandleInputProps) {
  // The text as typed. The parent only ever sees the canonical value; when that value changes from outside, show it instead.
  const [draft, setDraft] = useState(value ?? defaultValue)
  const [touched, setTouched] = useState(false)
  const current = value === undefined || normalizeSocialValue(platform, draft) === normalizeSocialValue(platform, value) ? draft : value

  const l = useLabels('socialHandleInput', labels)
  const name = SOCIAL_PLATFORM_LABELS[platform]
  const normalized = normalizeSocialValue(platform, current)
  // A handle platform whose value is still a URL got a link to some other site.
  const foreign = !URL_PLATFORMS.has(platform) && /^https?:\/\//i.test(normalized) ? detectSocialPlatform(normalized) : platform
  let message = error
  if (!message && touched) {
    if (!normalized) message = required ? (requiredMessage ?? l.required) : undefined
    else if (foreign !== platform) message = invalidMessage ?? (foreign ? l.wrongPlatform(SOCIAL_PLATFORM_LABELS[foreign], name) : l.invalid(name))
  }
  const href = !message && foreign === platform && socialUrl(platform, current)

  return (
    <Field
      label={label}
      labelExtra={labelExtra}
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
                dir="ltr"
                className={cn(description && 'ms-1', 'inline-flex max-w-full items-center gap-1 rounded-chip align-bottom hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus')}
              >
                <span className="truncate">{href.replace(/^https?:\/\//, '')}</span>
                <ExternalLink aria-hidden="true" className="size-3 shrink-0" />
              </a>
            ) : null}
          </>
        ) : undefined
      }
      name={fieldName}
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
          // The Field's `name` is for its form errors only: the canonical value is submitted by the HiddenInput below,
          // and an empty name keeps the visible (as typed) text out of the form data.
          name=""
          className={socialGroupInputClasses}
          type="text"
          value={current}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          dir="ltr"
          translate="no"
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setDraft(e.target.value)
            onValueChange?.(normalizeSocialValue(platform, e.target.value))
          }}
          onBlur={(e) => {
            setDraft(normalized)
            if (value !== undefined && value !== normalized) onValueChange?.(normalized)
            setTouched(true)
            onBlur?.(e)
          }}
        />
      </span>
      <HiddenInput name={fieldName} value={normalized} disabled={disabled} />
    </Field>
  )
}
