import { CollapseToggle, useCollapsedList } from '@avalancheteam1/ui/collapse-toggle'

export const meta = { group: 'Actions', name: 'CollapseToggle', description: '"Show N more" / "Show less" toggle with a useCollapsedList hook.' }

const CHAPTERS = ['Africa', 'Asia', 'Europe', 'LatAm', 'North America', 'Oceania', 'Türkiye']

export function BasicExample() {
  const { visible, canToggle, expanded, hiddenCount, toggle } = useCollapsedList(CHAPTERS, 3)
  return (
    <div className="flex flex-col items-start gap-2">
      <ul id="chapters" className="text-sm">
        {visible.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      {canToggle && <CollapseToggle aria-controls="chapters" expanded={expanded} hiddenCount={hiddenCount} onToggle={toggle} />}
    </div>
  )
}
