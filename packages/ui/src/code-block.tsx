'use client'

import type { ComponentProps } from 'react'
import { CopyButton } from './copy-button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export interface CodeBlockProps extends Omit<ComponentProps<'pre'>, 'children'> {
  /** The code. Also what the copy button writes. */
  code: string
  /** Shows a copy button. Default true. */
  copyable?: boolean
  /** Names the block for screen readers ("Install command"). */
  label?: string
  labels?: LabelsOf<'codeBlock'>
}

/** Monospace block for a command or a snippet. Never translated, scrolls sideways instead of wrapping, and keeps left-to-right in right-to-left pages. */
export function CodeBlock({ code, copyable = true, label, labels, className, ...props }: CodeBlockProps) {
  const l = useLabels('codeBlock', labels)
  return (
    <div className="relative">
      <pre
        {...props}
        tabIndex={0}
        role="region"
        aria-label={label}
        translate="no"
        dir="ltr"
        className={cn('overflow-x-auto rounded-control border border-border bg-surface-2 p-3 pe-12 text-start font-mono text-sm text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus', className)}
      >
        <code>{code}</code>
      </pre>
      {copyable && <CopyButton value={code} label={label ?? l.copy} size="sm" variant="ghost" className="absolute end-1 top-1" />}
    </div>
  )
}

export interface InlineCodeProps extends Omit<ComponentProps<'code'>, 'children'> {
  /** The text. Also what the copy button writes. */
  children: string
  /** Adds a small copy button after the text. */
  copyable?: boolean
  labels?: LabelsOf<'codeBlock'>
}

/** Short code in a sentence (a command, an id, a key). With `copyable`, a button copies it. */
export function InlineCode({ children, copyable = false, labels, className, ...props }: InlineCodeProps) {
  const l = useLabels('codeBlock', labels)
  const code = (
    <code {...props} translate="no" dir="ltr" className={cn('rounded-chip bg-surface-2 px-1.5 py-0.5 font-mono text-[0.9em] break-all text-fg', className)}>
      {children}
    </code>
  )
  if (!copyable) return code
  return (
    <span className="inline-flex items-center gap-1">
      {code}
      <CopyButton value={children} label={l.copy} size="xs" variant="ghost" />
    </span>
  )
}
