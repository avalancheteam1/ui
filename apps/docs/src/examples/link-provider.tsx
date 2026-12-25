import { useState, type ComponentProps } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { LinkProvider } from '@avalancheteam1/ui/link-provider'
import { TextLink } from '@avalancheteam1/ui/text-link'

export const meta = { group: 'Navigation', name: 'LinkProvider', description: 'Registers the router link once: every library component with an `href` then navigates through it.' }

/** Stands in for `next/link`: reports the target instead of navigating. */
function DemoLink({ href, onClick, ...props }: ComponentProps<'a'>) {
  return (
    <a
      href={href}
      {...props}
      onClick={(e) => {
        onClick?.(e)
        e.preventDefault()
        window.dispatchEvent(new CustomEvent('demo-navigate', { detail: href }))
      }}
    />
  )
}

export function BasicExample() {
  const [path, setPath] = useState('/')
  return (
    <div
      className="flex flex-wrap items-center gap-4"
      ref={(el) => {
        if (!el) return
        const onNavigate = (e: Event) => setPath((e as CustomEvent<string>).detail)
        window.addEventListener('demo-navigate', onNavigate)
        return () => window.removeEventListener('demo-navigate', onNavigate)
      }}
    >
      <LinkProvider component={DemoLink}>
        <Button href="/members">Members</Button>
        <TextLink href="/events">Events</TextLink>
        <TextLink href="https://team1.network" external>
          Website
        </TextLink>
      </LinkProvider>
      <p role="status" className="text-sm text-fg-muted">
        Router path: <code key={path}>{path}</code>
      </p>
    </div>
  )
}
