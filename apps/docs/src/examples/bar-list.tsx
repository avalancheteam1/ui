import { Avatar } from '@avalancheteam1/ui/avatar'
import { BarList } from '@avalancheteam1/ui/bar-list'

export const meta = { group: 'Display', name: 'BarList', description: 'Ranked horizontal bars: label, formatted value and a proportional bar per row.' }

export function BasicExample() {
  return (
    <BarList
      className="w-full max-w-md"
      unit="members"
      rows={[
        { key: 'tr', label: 'Türkiye', value: 1240 },
        { key: 'ng', label: 'Nigeria', value: 860, hint: '+12% this month' },
        { key: 'in', label: 'India', value: 610 },
        { key: 'br', label: 'Brazil', value: 180 },
      ]}
    />
  )
}

const avatar = (name: string) => (
  <>
    {/* The name follows as text, so the avatar is hidden from screen readers. */}
    <span aria-hidden="true">
      <Avatar name={name} size="xs" />
    </span>
    <span className="truncate" title={name}>
      {name}
    </span>
  </>
)

export function AvatarsAndToneExample() {
  return (
    <BarList
      className="w-full max-w-md"
      tone="cat-5"
      max={100}
      formatValue={(n) => `${n}%`}
      rows={[
        { key: 'a', label: avatar('Ada Lovelace'), value: 92 },
        { key: 'g', label: avatar('Grace Hopper, Rear Admiral of the United States Navy and pioneer of compilers'), value: 74 },
        { key: 'k', label: avatar('Katherine Johnson'), value: 41 },
      ]}
    />
  )
}

export function EmptyAndBadDataExample() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <BarList rows={[]} />
      <BarList
        rows={[
          { key: 'ok', label: 'Valid', value: 40 },
          { key: 'nan', label: 'Not a number', value: Number.NaN },
          { key: 'neg', label: 'Negative', value: -5 },
        ]}
      />
    </div>
  )
}

export function RowToneExample() {
  return <BarList className="w-full max-w-md" rows={[{ label: 'Approved', value: 42, tone: 'success' }, { label: 'Pending', value: 17, tone: 'warning' }, { label: 'Rejected', value: 5, tone: 'danger' }]} />
}
