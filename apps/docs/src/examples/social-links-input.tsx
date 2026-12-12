import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@avalancheteam1/ui/button'
import { Field } from '@avalancheteam1/ui/field'
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from '@avalancheteam1/ui/menu'
import { SocialLink } from '@avalancheteam1/ui/social-link'
import { cn } from '@avalancheteam1/ui/utils'
import { SocialLinksInput, type SocialLinkValue } from '@avalancheteam1/ui/social-links-input'

export const meta = {
  group: 'Forms',
  name: 'SocialLinksInput',
  description:
    'Editable list of social accounts. Paste one or several links into the empty row and each platform is detected (x.com selects X, t.me selects Telegram); values become canonical on blur and each row links to the profile.',
}

// Paste https://t.me/team1_network into the empty row: it becomes a Telegram row storing team1_network. Pasting several links adds one row each.
export function DefaultExample() {
  const [links, setLinks] = useState<SocialLinkValue[]>([
    { platform: 'x', value: 'team1_network' },
    { platform: 'website', value: 'https://team1.network' },
  ])
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <SocialLinksInput label="Socials" value={links} onValueChange={setLinks} />
      <div className="flex flex-col gap-1">
        {links.map((l, i) => (
          <SocialLink key={i} platform={l.platform} value={l.value} />
        ))}
      </div>
    </div>
  )
}

export function ErrorExample() {
  const [links, setLinks] = useState<SocialLinkValue[]>([{ platform: 'github', value: 'avalancheteam1' }])
  return (
    <div className="w-full max-w-lg">
      <SocialLinksInput label="Project links" value={links} onValueChange={setLinks} max={3} error="Add at least one link." />
    </div>
  )
}

type ProfileLink = SocialLinkValue & { visibility: string }
const visibilityOptions = [
  { value: 'public', label: 'Public', description: 'Visible to everyone.' },
  { value: 'members', label: 'Members & Leads', description: 'Visible to all signed-in members.' },
  { value: 'leads_only', label: 'Leads only', description: 'Visible only to your chapter leads and platform admins.' },
]

// Compact visibility dropdown at the end of each row: the label on the trigger, a description per option in the menu.
function VisibilityMenu({ value, onValueChange, 'aria-label': ariaLabel }: { value: string; onValueChange: (v: string) => void; 'aria-label': string }) {
  const current = visibilityOptions.find((o) => o.value === value) ?? visibilityOptions[1]!
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" size="sm" />} aria-label={`${ariaLabel}: ${current.label}`}>
        {/* Every label in one grid cell: the trigger is as wide as the longest, whichever is selected. */}
        <span className="grid text-start">
          {visibilityOptions.map((o) => (
            <span key={o.value} aria-hidden={o.value !== current.value} className={cn('col-start-1 row-start-1', o.value !== current.value && 'invisible')}>
              {o.label}
            </span>
          ))}
        </span>
        <ChevronDown aria-hidden="true" className="size-3 text-fg-muted" />
      </MenuTrigger>
      <MenuContent align="end" className="w-72">
        <MenuRadioGroup value={value} onValueChange={(v) => onValueChange(v as string)}>
          {visibilityOptions.map((o) => (
            <MenuRadioItem key={o.value} value={o.value} closeOnClick className="items-start">
              <span className="flex min-w-0 flex-col">
                <span className="font-medium text-fg-strong">{o.label}</span>
                <span className="text-xs text-fg-muted">{o.description}</span>
              </span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}

// A typed link list: "Custom link" in the platform menu adds a named link, and each row ends with the app's own visibility dropdown
// (createRow gives new rows a visibility). In a container narrower than 28rem the dropdown moves below its row.
export function TypedLinksExample() {
  const [links, setLinks] = useState<ProfileLink[]>([
    { platform: 'website', value: 'https://team1.network', visibility: 'public' },
    { platform: 'website', value: 'https://blog.team1.network', label: 'Blog', visibility: 'members' },
    { platform: 'telegram', value: 'team1_network', visibility: 'leads_only' },
  ])
  return (
    <div className="w-full max-w-2xl">
      <SocialLinksInput<ProfileLink>
        label="Profile links"
        allowCustom
        platforms={['website', 'x', 'telegram', 'github', 'linkedin']}
        value={links}
        onValueChange={setLinks}
        createRow={(base) => ({ ...base, visibility: 'public' })}
        className="rounded-card border border-border p-4"
        renderRowExtra={(row, i, update) => (
          <VisibilityMenu aria-label={`Visibility of link ${i + 1}`} value={row.visibility} onValueChange={(v) => update({ visibility: v })} />
        )}
      />
    </div>
  )
}

// Inside a Field the Field label names the list (no label prop needed) and its description, error and required mark apply.
export function FieldExample() {
  const [links, setLinks] = useState<SocialLinkValue[]>([])
  return (
    <div className="w-full max-w-lg">
      <Field label="Project links" description="Shown on the project page." required name="links">
        <SocialLinksInput value={links} onValueChange={setLinks} />
      </Field>
    </div>
  )
}
