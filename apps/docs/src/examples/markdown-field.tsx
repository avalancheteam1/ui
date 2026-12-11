import { useState } from 'react'
import { Field } from '@avalancheteam1/ui/field'
import { MarkdownField } from '@avalancheteam1/ui/markdown-field'

export const meta = {
  group: 'Forms',
  name: 'MarkdownField',
  description: 'Markdown textarea with Write and Preview tabs and an optional character counter. Use inside Field. Needs the optional peers react-markdown and remark-gfm.',
}

export function DefaultExample() {
  return (
    <div className="w-full max-w-lg">
      <Field label="About" description="Shown on the project page.">
        <MarkdownField defaultValue={'## Hello\n\nThis is **bold** and a [link](https://team1.network).'} rows={5} />
      </Field>
    </div>
  )
}

export function CounterExample() {
  const [value, setValue] = useState('Write more than 40 characters to see the counter turn red.')
  return (
    <div className="w-full max-w-lg">
      <Field label="Summary" required>
        <MarkdownField value={value} onValueChange={setValue} maxLength={40} rows={3} />
      </Field>
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-lg">
      <Field label="Rules" error="Rules are required.">
        <MarkdownField rows={3} labels={{ help: '' }} placeholder="Eligibility, code of conduct…" />
      </Field>
    </div>
  )
}
