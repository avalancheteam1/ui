import { CopyField } from '@avalancheteam1/ui/copy-field'
import { Field } from '@avalancheteam1/ui/field'

export const meta = { group: 'Forms', name: 'CopyField', description: 'Read-only value with a copy button.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-md">
      <CopyField label="Contract address" labels={{ copy: "Copy contract address" }} value="0x0000000000000000000000000000000000000000" />
    </div>
  )
}

export function InFieldExample() {
  return (
    <div className="w-full max-w-md">
      <Field label="Invite link" description="Share this link to invite someone.">
        <CopyField value="https://team1.network/invite/abc123" />
      </Field>
    </div>
  )
}
