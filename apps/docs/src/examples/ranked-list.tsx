import { RankedList } from '@avalancheteam1/ui/ranked-list'

export const meta = { group: 'Display', name: 'RankedList', description: 'Compact leaderboard: rank, label and value columns, last column emphasised.' }

const members = [
  { id: 'ada', name: 'Ada Lovelace', events: 12, points: 1480 },
  { id: 'grace', name: 'Grace Hopper, Rear Admiral of the United States Navy', events: 9, points: 1210 },
  { id: 'kat', name: 'Katherine Johnson', events: 7, points: 940 },
  { id: 'alan', name: 'Alan Turing', events: 4, points: 515 },
]
const fmt = new Intl.NumberFormat('en-US')

export function TableExample() {
  return (
    <RankedList
      className="max-w-md"
      items={members}
      rowKey={(m) => m.id}
      label={(m) => m.name}
      values={(m) => [fmt.format(m.events), fmt.format(m.points)]}
      columns={['Events', 'Points']}
    />
  )
}

export function ListExample() {
  return <RankedList className="w-full max-w-sm" items={members} rowKey={(m) => m.id} label={(m) => m.name} values={(m) => [fmt.format(m.points)]} />
}

export function UnrankedAndEmptyExample() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <RankedList items={members.slice(0, 2)} rowKey={(m) => m.id} label={(m) => m.name} values={(m) => [fmt.format(m.events)]} ranked={false} />
      <RankedList items={[]} rowKey={() => ''} label={() => ''} values={() => []} />
    </div>
  )
}
