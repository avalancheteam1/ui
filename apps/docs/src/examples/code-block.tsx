import { CodeBlock, InlineCode } from '@avalancheteam1/ui/code-block'

export const meta = { group: 'Display', name: 'CodeBlock', description: 'Code block and inline code with an optional copy button' }

export function BasicExample() {
  return (
    <div className="flex max-w-md flex-col gap-3">
      <CodeBlock code="pnpm add @avalancheteam1/ui" label="Install command" />
      <p className="text-sm">
        Your id is <InlineCode copyable>mem_01HX7</InlineCode>.
      </p>
    </div>
  )
}
