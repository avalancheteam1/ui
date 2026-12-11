import { Sparkline } from '@avalancheteam1/ui/sparkline'

export const meta = { group: 'Display', name: 'Sparkline', description: 'Dependency-free SVG trend line in the current text colour.' }

export function BasicExample() {
  return <Sparkline data={[3, 5, 4, 8, 6, 9, 12]} />
}

export function ToneExample() {
  return (
    <>
      <Sparkline data={[12, 9, 10, 6, 4, 5, 2]} className="text-tone-danger" aria-label="Signups, falling" />
      <Sparkline data={[1, 2, 2, 3, 5, 8, 13]} width={160} height={48} fillOpacity={0} className="text-tone-success" />
    </>
  )
}
