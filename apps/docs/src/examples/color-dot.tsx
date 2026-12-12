import { ColorDot } from '@avalancheteam1/ui/color-dot'

export const meta = { group: 'Display', name: 'ColorDot', description: 'Round colour marker for a colour that comes from your data' }

export function BasicExample() {
  return (
    <div className="flex items-center gap-4 text-sm">
      <span className="inline-flex items-center gap-2"><ColorDot color="gold" /> Gold</span>
      <span className="inline-flex items-center gap-2"><ColorDot color="silver" size="lg" /> Silver</span>
      <ColorDot color="peru" label="Bronze level" />
    </div>
  )
}
