import { TextLink } from '@avalancheteam1/ui/text-link'

export const meta = { group: 'Navigation', name: 'TextLink', description: 'Underlined link for running text, with an external variant.' }

export function BasicExample() {
  return (
    <p className="text-sm text-fg">
      Read the <TextLink href="#">docs</TextLink> or visit <TextLink href="https://example.com" external>the site</TextLink>.
    </p>
  )
}
