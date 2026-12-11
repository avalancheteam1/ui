import { Heading } from '@avalancheteam1/ui/heading'

export const meta = { group: 'Display', name: 'Heading', description: 'Kanit 500 heading with a red full stop. Choose the level with as.' }

export function LevelsExample() {
  return (
    <div className="flex flex-col gap-2">
      <Heading as="h1">Heading one</Heading>
      <Heading as="h2">Heading two</Heading>
      <Heading as="h3">Heading three</Heading>
      <Heading as="h4">Heading four</Heading>
    </div>
  )
}

export function WithoutStopExample() {
  return <Heading stop={false}>No full stop</Heading>
}

export function TwoToneExample() {
  return (
    <Heading display muted="one global network">
      Local chapters,
    </Heading>
  )
}

// `size` sets the look, `as` the outline level.
export function SizeExample() {
  return (
    <div className="flex flex-col gap-2">
      <Heading as="h2" size="sm">An h2 styled small</Heading>
      <Heading as="h2" size="lg">An h2 styled large</Heading>
    </div>
  )
}
