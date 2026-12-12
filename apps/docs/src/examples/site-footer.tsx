import { SiteFooter } from '@avalancheteam1/ui/site-footer'
import { TextLink } from '@avalancheteam1/ui/text-link'

export const meta = { group: 'Navigation', name: 'SiteFooter', description: 'Site footer: link columns, social links and a legal line.' }

export function SiteFooterExample() {
  return (
    <div className="w-full overflow-hidden rounded-card border border-border">
      <SiteFooter
        className="border-t-0"
        columns={[
          { title: 'Explore', links: [{ href: 'https://team1.network/events', label: 'Events' }, { href: 'https://team1.network/education', label: 'Education' }, { href: 'https://team1.network/ecosystem', label: 'Ecosystem' }] },
          { title: 'Community', links: [{ href: 'https://team1.network', label: 'team1.network' }, { href: 'https://github.com/avalancheteam1', label: 'GitHub' }] },
          { title: 'Legal', links: [{ href: 'https://go.team1.network/privacy-policy', label: 'Privacy policy' }] },
        ]}
        socials={[
          { platform: 'x', href: 'https://x.com/AvaxTeam1' },
          { platform: 'discord', href: 'https://discord.gg/team1' },
          { platform: 'github', href: 'https://github.com/avalancheteam1' },
        ]}
        legal={
          <>
            <span>© 2026 team1</span>
            <TextLink href="https://go.team1.network/privacy-policy">Privacy policy</TextLink>
          </>
        }
      />
    </div>
  )
}
