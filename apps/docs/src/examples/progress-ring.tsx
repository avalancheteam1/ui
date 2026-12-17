import { ProgressRing } from '@avalancheteam1/ui/progress-ring'

export const meta = { group: 'Display', name: 'ProgressRing', description: 'Small circular percentage (0 to 100) with the value in the middle, for table cells and reports.' }

export function BasicExample() {
  return (
    <div className="flex items-center gap-4">
      <ProgressRing value={0} />
      <ProgressRing value={38} />
      <ProgressRing value={72} tone="success" />
      <ProgressRing value={100} tone="info" size="md" />
      <ProgressRing value={null} />
    </div>
  )
}

/** In a report table: the number stays readable text in the cell. */
export function TableCellExample() {
  const rows = [
    { chapter: 'Lagos', rate: 91 },
    { chapter: 'Istanbul', rate: 64 },
    { chapter: 'Vienna', rate: 23 },
  ]
  return (
    <table className="text-sm">
      <thead>
        <tr className="text-start text-fg-muted">
          <th className="pe-6 text-start font-medium">Chapter</th>
          <th className="text-start font-medium">Recaps filed</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.chapter}>
            <td className="py-1 pe-6 text-fg">{r.chapter}</td>
            <td className="py-1">
              <ProgressRing value={r.rate} tone={r.rate < 50 ? 'warning' : 'success'} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
