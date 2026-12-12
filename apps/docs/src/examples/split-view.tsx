import { Card } from '@avalancheteam1/ui/card'
import { Field } from '@avalancheteam1/ui/field'
import { Heading } from '@avalancheteam1/ui/heading'
import { Input } from '@avalancheteam1/ui/input'
import { SplitView } from '@avalancheteam1/ui/split-view'
import { Textarea } from '@avalancheteam1/ui/textarea'
import { useState } from 'react'

export const meta = {
  group: 'Display',
  name: 'SplitView',
  description: 'Editor and live preview side by side, stacked on narrow containers, with a show/hide preview toggle.',
}

export function EditorPreviewExample() {
  const [title, setTitle] = useState('Avalanche Summit')
  const [text, setText] = useState('Two days of talks, workshops and a hackathon.')
  return (
    <SplitView
      className="w-full"
      editor={
        <div className="flex flex-col gap-4">
          <Field label="Title">
            <Input value={title} onValueChange={setTitle} />
          </Field>
          <Field label="Description">
            <Textarea value={text} onValueChange={setText} rows={4} />
          </Field>
        </div>
      }
      preview={
        <Card className="border-0 p-6">
          <Heading size="lg">{title || 'Untitled'}</Heading>
          <p className="mt-2 text-sm text-fg-muted">{text}</p>
        </Card>
      }
    />
  )
}
