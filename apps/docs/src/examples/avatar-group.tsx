import { AvatarGroup } from '@avalancheteam1/ui/avatar-group'

export const meta = { group: 'Display', name: 'AvatarGroup', description: 'Overlapping avatars with a +N bubble.' }

const people = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds', 'Margaret Hamilton', 'Dennis Ritchie'].map((name) => ({ name }))

export function BasicExample() {
  return <AvatarGroup people={people} />
}
