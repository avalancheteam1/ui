'use client'

import { useId, useState } from 'react'
import { numberFormat } from './internal/number-format'
import { useLabels, useLocale } from './labels'
import { Markdown, type MarkdownProps } from './markdown'
import { Tabs, TabsList, TabsPanel, TabsTab } from './tabs'
import { Textarea, type TextareaProps } from './textarea'
import { cn } from './utils'

export interface MarkdownFieldProps extends Omit<TextareaProps, 'value' | 'defaultValue'> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Shows a `length/max` counter that turns red past the limit. Not enforced natively (that silently cuts off pastes): validate on submit. */
  maxLength?: number
  /** Passed to the preview's Markdown, e.g. `allowImagesFrom` or router-link `components`; match how the text is displayed. */
  previewProps?: Omit<MarkdownProps, 'content'>
  /** English defaults; pass `help: ''` to hide the syntax line. */
  labels?: Partial<ReturnType<typeof useLabels<'markdownField'>>>
}

/**
 * Markdown textarea with Write / Preview tabs. Put it in a Field like a Textarea. Controlled (`value`) or uncontrolled
 * (`defaultValue`); the textarea stays mounted in Preview, so `name` and `required` work in a form, and an invalid
 * submit switches back to Write so the browser can point at it.
 */
export function MarkdownField({
  value,
  defaultValue = '',
  onChange,
  onValueChange,
  onInvalid,
  maxLength,
  previewProps,
  labels,
  rows = 8,
  autoResize = true,
  className,
  ...props
}: MarkdownFieldProps) {
  const l = useLabels('markdownField', labels)
  const locale = useLocale()
  const [own, setOwn] = useState(defaultValue)
  const [tab, setTab] = useState('write')
  const counterId = useId()
  const text = value ?? own
  const over = maxLength !== undefined && text.length > maxLength
  // Preview keeps the textarea's empty height so switching tabs doesn't jump.
  const minHeight = `calc(${rows}lh + 1rem)`
  return (
    <Tabs value={tab} onValueChange={(t) => setTab(String(t))} className={cn('gap-2', className)}>
      <TabsList aria-label={l.tabs}>
        <TabsTab value="write">{l.write}</TabsTab>
        <TabsTab value="preview">{l.preview}</TabsTab>
      </TabsList>
      <TabsPanel value="write" keepMounted>
        <Textarea
          {...props}
          value={text}
          onChange={(e) => {
            setOwn(e.target.value)
            onChange?.(e)
            onValueChange?.(e.target.value)
          }}
          onInvalid={(e) => {
            setTab('write')
            onInvalid?.(e)
          }}
          rows={rows}
          autoResize={autoResize}
          aria-invalid={over || props['aria-invalid']}
          aria-describedby={cn(props['aria-describedby'], maxLength !== undefined && counterId) || undefined}
          className="font-mono"
        />
      </TabsPanel>
      <TabsPanel value="preview" className="rounded-control border border-border bg-surface p-3" style={{ minHeight }}>
        {text.trim() ? <Markdown {...previewProps} content={text} /> : <p className="text-fg-muted">{l.empty}</p>}
      </TabsPanel>
      {(l.help || maxLength !== undefined) && (
        <div className="flex items-start justify-between gap-3 text-xs text-fg-muted">
          <p>{l.help}</p>
          {maxLength !== undefined && (
            <span id={counterId} aria-live="polite" className={cn('shrink-0 tabular-nums', over && 'text-tone-danger')}>
              <span>{`${numberFormat(locale).format(text.length)}/${numberFormat(locale).format(maxLength)}`}</span>
              {over && <span>{` - ${l.tooLong}`}</span>}
            </span>
          )}
        </div>
      )}
    </Tabs>
  )
}
