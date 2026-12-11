import { Field } from '@avalancheteam1/ui/field'
import { Input } from '@avalancheteam1/ui/input'
import { Slider } from '@avalancheteam1/ui/slider'
import { Switch } from '@avalancheteam1/ui/switch'
import { TileGroup } from '@avalancheteam1/ui/tile-group'

export const meta = { group: 'Forms', name: 'Field', description: 'Wires label, description and error to the control inside it.' }

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Username" description="Letters and numbers only.">
        <Input placeholder="ada" />
      </Field>
    </div>
  )
}

export function RequiredExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Email" required>
        <Input type="email" placeholder="ada@example.com" />
      </Field>
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Username" disabled>
        <Input defaultValue="ada" />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Username" description="Letters and numbers only." error="That username is taken.">
        <Input defaultValue="ada" />
      </Field>
    </div>
  )
}

export function HintExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Display name" hint="Shown on your public profile and in event check-ins. You can change it at any time.">
        <Input />
      </Field>
    </div>
  )
}

// Any library control is named and described by the Field: no aria-label needed.
export function NonTextControlExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Plan" required error="Pick a plan.">
        <TileGroup
          options={[
            { value: 'free', title: 'Free' },
            { value: 'pro', title: 'Pro' },
          ]}
          value=""
          onValueChange={() => {}}
          className="grid-cols-2"
        />
      </Field>
      <Field label="Volume" description="Announcement volume.">
        <Slider defaultValue={40} />
      </Field>
    </div>
  )
}

export function HideLabelExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Search members" hideLabel>
        <Input placeholder="Search members" />
      </Field>
    </div>
  )
}

export function OptionalExample() {
  return (
    <div className="w-full max-w-sm">
      <Field label="Nickname" optional>
        <Input />
      </Field>
    </div>
  )
}

export function HorizontalExample() {
  return (
    <div className="w-full max-w-lg">
      <Field label="Notifications" orientation="horizontal" description="Weekly digest.">
        <Switch />
      </Field>
    </div>
  )
}
