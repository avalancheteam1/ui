import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ComponentProps, ElementType } from 'react'
import { externalLinkAttrs } from './social/links'
import { cn } from './utils'

// react-markdown passes the hast `node` to every renderer; it must not reach the DOM.
function styled<T extends ElementType>(Tag: T, base: string, extra?: object) {
  return function Styled({ node: _node, className, ...props }: ComponentProps<T> & { node?: unknown }) {
    const Component = Tag as ElementType
    return <Component {...extra} className={cn(base, className)} {...props} />
  }
}

// Styled with theme utilities so rendering looks right without a typography plugin.
// Raw HTML is never rendered (no rehype-raw), so untrusted markdown cannot inject scripts.
const components: Components = {
  h1: styled('h1', 'mt-4 mb-2 font-heading text-lg font-medium text-fg-strong first:mt-0'),
  h2: styled('h2', 'mt-4 mb-2 font-heading text-base font-medium text-fg-strong first:mt-0'),
  h3: styled('h3', 'mt-3 mb-1.5 font-heading text-sm font-medium text-fg-strong first:mt-0'),
  p: styled('p', 'my-2 text-sm leading-relaxed text-fg first:mt-0 last:mb-0'),
  // Off-site links open in a new tab (nofollow: the content is untrusted); relative, anchor and same-origin links stay in the tab.
  a: ({ node: _node, className, ...props }) => (
    <a
      {...(externalLinkAttrs(props.href).target && { target: '_blank', rel: 'noopener noreferrer nofollow' })}
      className={cn(
        'rounded-chip text-fg-accent underline decoration-accent/50 underline-offset-2 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        className,
      )}
      {...props}
    />
  ),
  ul: styled('ul', 'my-2 list-disc space-y-1 ps-5 text-sm text-fg'),
  ol: styled('ol', 'my-2 list-decimal space-y-1 ps-5 text-sm text-fg'),
  li: styled('li', 'leading-relaxed'),
  // GFM task-list checkboxes are read-only and have no label of their own; name them by state.
  // Override via `components.input` to localise.
  input: ({ node: _node, ...props }) =>
    props.type === 'checkbox' ? (
      <input {...props} aria-label={props.checked ? 'Done' : 'Not done'} className={cn('me-1.5 accent-accent', props.className)} />
    ) : (
      <input {...props} />
    ),
  blockquote: styled('blockquote', 'my-2 border-s-2 border-border-strong ps-3 text-sm text-fg-muted italic'),
  code: styled('code', 'rounded-chip bg-surface-2 px-1 py-0.5 font-mono text-[0.85em] text-fg', { translate: 'no' }),
  pre: styled(
    'pre',
    'my-2 overflow-x-auto rounded-control bg-surface-2 p-3 font-mono text-xs text-fg [&_code]:bg-transparent [&_code]:p-0',
    { translate: 'no' },
  ),
  strong: styled('strong', 'font-semibold text-fg-strong'),
  hr: styled('hr', 'my-3 border-border'),
  table: styled('table', 'my-2 w-full border-collapse text-sm'),
  th: styled('th', 'border border-border px-2 py-1 text-start font-medium text-fg-strong'),
  td: styled('td', 'border border-border px-2 py-1'),
}

export interface MarkdownProps {
  /** Markdown source (GitHub flavoured). Empty content renders nothing. */
  content: string | null | undefined
  className?: string
  /**
   * Replace specific element renderers (e.g. a router link for internal links). They are merged over the defaults;
   * raw HTML stays off whatever you pass.
   */
  components?: Partial<Components>
  /**
   * Where images may load from. Default: only relative URLs and `data:image/` URIs, so untrusted markdown
   * cannot load tracking pixels or leak the reader's IP. Pass origins (`['https://cdn.team1.network']`)
   * to allow those hosts, or `'all'` for trusted content. Blocked images render as a link with their alt text.
   */
  allowImagesFrom?: 'all' | string[]
}

/** True when `src` may be loaded under `allow` (see `MarkdownProps.allowImagesFrom`). */
export function isImageAllowed(src: string | undefined, allow: 'all' | string[] = []): boolean {
  if (!src) return false
  if (allow === 'all') return true
  if (/^data:image\//i.test(src)) return true
  // Relative or root-relative, but not protocol-relative (//host) and no scheme.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(src) && !src.startsWith('//')) return true
  try {
    return allow.includes(new URL(src).origin)
  } catch {
    return false
  }
}

function imageRenderer(allow: 'all' | string[] | undefined): Components['img'] {
  return function MarkdownImage({ node: _node, alt, src, className, ...props }) {
    const url = typeof src === 'string' ? src : undefined
    if (!isImageAllowed(url, allow)) {
      return url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="rounded-chip text-fg-accent underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {alt || url}
        </a>
      ) : null
    }
    return (
      <img alt={alt ?? ''} src={url} loading="lazy" referrerPolicy="no-referrer" className={cn('my-2 h-auto max-w-full rounded-control', className)} {...props} />
    )
  }
}

/** Renders untrusted markdown safely: no raw HTML, off-site links open in a new tab, remote images blocked by default. */
export function Markdown({ content, className, components: overrides, allowImagesFrom }: MarkdownProps) {
  if (!content || !content.trim()) return null
  const merged = { ...components, img: imageRenderer(allowImagesFrom), ...overrides }
  return (
    <div className={cn('break-words', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={merged}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
