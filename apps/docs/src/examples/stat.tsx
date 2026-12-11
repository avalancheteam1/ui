import { Stat, StatGrid } from '@avalancheteam1/ui/stat'

export const meta = {
  group: 'Display',
  name: 'StatGrid',
  description: 'Key figures in columns divided by hairlines. A trailing "+" is drawn in Ava Red.',
}

export function ThreeColumnsExample() {
  return (
    <StatGrid className="w-full">
      <Stat value="600+" label="Members worldwide" />
      <Stat value="42" label="Countries with members" />
      <Stat value="18" label="University collaborations" />
    </StatGrid>
  )
}

export function FourColumnsExample() {
  return (
    <StatGrid columns={4} className="w-full">
      <Stat value="1,284" label="Members" />
      <Stat value="96" label="Events this year" />
      <Stat value="31" label="Projects shipped" />
      <Stat value="12+" label="Partners" />
    </StatGrid>
  )
}
