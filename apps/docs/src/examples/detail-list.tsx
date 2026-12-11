import { DetailItem, DetailList } from '@avalancheteam1/ui/detail-list'

export const meta = { group: 'Display', name: 'DetailList', description: 'Label/value pairs as a description list.' }

export function BasicExample() {
  return (
    <DetailList
      className="w-full max-w-xl"
      items={[
        { label: 'Name', value: 'Ada Lovelace' },
        { label: 'Email', value: 'ada@example.com' },
        { label: 'Chapter', value: 'Vienna' },
      ]}
    />
  )
}

// Label above value in two columns, with DetailItem children.
export function GridExample() {
  return (
    <DetailList layout="grid" className="w-full max-w-xl">
      <DetailItem label="Name">Ada Lovelace</DetailItem>
      <DetailItem label="Email">ada@example.com</DetailItem>
      <DetailItem label="Chapter">Vienna</DetailItem>
      <DetailItem label="Joined">March 2024</DetailItem>
    </DetailList>
  )
}
