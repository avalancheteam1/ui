'use client'

import { Fragment } from 'react'
import { cn } from './utils'

export type LinkifyPart = { type: 'text'; value: string } | { type: 'url' | 'email'; value: string; href: string }

// http(s) URLs or bare email addresses. Nothing else becomes a link, so hrefs are always http(s) or mailto.
const LINK_RE = /\bhttps?:\/\/[^\s<>"]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/gi

/** Trailing punctuation that ends a sentence rather than the URL; `)` only when unbalanced. */
function trimUrl(url: string): string {
  let end = url.length
  for (;;) {
    const ch = url[end - 1]!
    if ('.,;:!?\'"'.includes(ch)) end--
    else if (ch === ')' && url.slice(0, end).split('(').length < url.slice(0, end).split(')').length) end--
    else return url.slice(0, end)
  }
}

/** Split plain text into text, URL and email parts. */
export function linkifyParts(text: string): LinkifyPart[] {
  const parts: LinkifyPart[] = []
  let last = 0
  for (const m of text.matchAll(LINK_RE)) {
    const isUrl = /^https?:/i.test(m[0])
    const value = isUrl ? trimUrl(m[0]) : m[0]
    if (m.index > last) parts.push({ type: 'text', value: text.slice(last, m.index) })
    parts.push(isUrl ? { type: 'url', value, href: value } : { type: 'email', value, href: `mailto:${value}` })
    last = m.index + value.length
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
  return parts
}

export interface LinkifyProps {
  text: string
  /** Classes for the links. */
  linkClassName?: string
}

/**
 * Plain text with http(s) URLs and email addresses as links. URLs open in a new tab with
 * `rel="noopener noreferrer nofollow"`. Link clicks don't bubble, so it is safe inside clickable rows.
 */
export function Linkify({ text, linkClassName }: LinkifyProps) {
  return (
    <>
      {linkifyParts(text).map((part, i) =>
        part.type === 'text' ? (
          <Fragment key={i}>{part.value}</Fragment>
        ) : (
          <a
            key={i}
            href={part.href}
            {...(part.type === 'url' && { target: '_blank', rel: 'noopener noreferrer nofollow' })}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              'break-all text-fg-accent underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              linkClassName,
            )}
          >
            {part.value}
          </a>
        ),
      )}
    </>
  )
}
