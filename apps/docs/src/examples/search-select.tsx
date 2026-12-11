import { Field } from '@avalancheteam1/ui/field'
import { SearchSelect } from '@avalancheteam1/ui/search-select'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'SearchSelect',
  description: 'Select-like button that opens a popup with a search box. Use instead of Select for long lists.',
}

const roles = [
  { value: 'member', label: 'Member' },
  { value: 'lead', label: 'Chapter lead' },
  { value: 'mod', label: 'Moderator' },
  { value: 'admin', label: 'Admin' },
  { value: 'owner', label: 'Owner', disabled: true },
]

export function DefaultExample() {
  const [role, setRole] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field label="Role">
        <SearchSelect options={roles} value={role} onValueChange={setRole} placeholder="Select a role" />
      </Field>
      <p className="text-sm text-fg-muted">Value: {role ?? 'none'}</p>
    </div>
  )
}

export function CustomOptionExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role">
        <SearchSelect
          options={roles}
          defaultValue="lead"
          renderOption={(o) => (
            <>
              <span className="truncate">{o.label}</span>
              <span className="font-mono text-xs text-fg-muted">{o.value}</span>
            </>
          )}
        />
      </Field>
    </div>
  )
}

export function SizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SearchSelect size="sm" aria-label="Small" options={roles} placeholder="Small" />
      <SearchSelect size="md" aria-label="Medium" options={roles} placeholder="Medium" />
      <SearchSelect size="lg" aria-label="Large" options={roles} placeholder="Large" />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role" disabled>
        <SearchSelect options={roles} defaultValue="member" />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Role" error="Pick a role.">
        <SearchSelect options={roles} placeholder="Select a role" />
      </Field>
    </div>
  )
}

export function ClearableShortlistExample() {
  const [role, setRole] = useState<string | null>('lead')
  return (
    <div className="w-full max-w-sm">
      <Field label="Role" description="Shows a shortlist until you type; the x clears the value.">
        <SearchSelect
          options={roles}
          defaultOptions={roles.slice(0, 2)}
          value={role}
          onValueChange={setRole}
          clearable
          placeholder="Select a role"
        />
      </Field>
    </div>
  )
}
