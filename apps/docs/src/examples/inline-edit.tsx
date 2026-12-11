import { InlineEdit } from '@avalancheteam1/ui/inline-edit'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'InlineEdit',
  description: 'Click-to-edit text with Save and Cancel, Enter and Escape, pending and error states.',
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function InlineEditExample() {
  const [name, setName] = useState('Quarterly report')
  return (
    <InlineEdit
      label="Document title"
      value={name}
      onSave={async (next) => {
        await wait(600)
        setName(next)
      }}
    />
  )
}

export function FailingSaveExample() {
  return (
    <InlineEdit
      label="Nickname"
      value=""
      placeholder="Add a nickname"
      onSave={async () => {
        await wait(400)
        throw new Error('Nickname is already taken')
      }}
    />
  )
}
