import { SkipLink } from '@avalancheteam1/ui/skip-link'

export const meta = { group: 'Navigation', name: 'SkipLink', description: 'Skip to main content, visible only on focus.' }

export function BasicExample() {
  return (
    <div>
      <SkipLink href="#skip-demo" />
      <p className="text-sm text-fg-muted">Press Tab here to reveal the link.</p>
      <span id="skip-demo" />
    </div>
  )
}
