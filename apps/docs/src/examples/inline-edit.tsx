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

/** A number editor whose `onSave` returns a message instead of throwing. */
export function NumberValidationExample() {
  const [seats, setSeats] = useState('12')
  return (
    <InlineEdit
      label="Seats"
      type="number"
      value={seats}
      onSave={(next) => {
        if (Number(next) < 1) return 'Enter at least 1 seat'
        setSeats(next)
      }}
    />
  )
}

export function DateExample() {
  const [due, setDue] = useState('2026-05-01')
  return <InlineEdit label="Due date" type="date" value={due} onSave={setDue} />
}
