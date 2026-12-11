import { Button } from '@avalancheteam1/ui/button'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@avalancheteam1/ui/tabs'
import { useState, type ComponentType } from 'react'

/** One example: live preview and its source, switchable with tabs, plus a copy button. */
export function Example({ title, Component, code }: { title: string; Component: ComponentType; code: string }) {
  const [status, setStatus] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      setStatus('Copy failed')
    }
    setTimeout(() => setStatus(''), 2000)
  }

  return (
    <section>
      <Tabs defaultValue="preview">
        <div className="flex flex-wrap items-end justify-between gap-x-4">
          <h2 className="pb-2 font-heading text-xl font-medium text-fg-strong">{title}</h2>
          <TabsList aria-label={`${title}: preview or code`}>
            <TabsTab value="preview">Preview</TabsTab>
            <TabsTab value="code">Code</TabsTab>
          </TabsList>
        </div>
        <TabsPanel value="preview" className="mt-3">
          <div className="flex flex-wrap items-center gap-4 *:min-w-0 rounded-card border border-border bg-surface p-6 sm:p-8">
            <Component />
          </div>
        </TabsPanel>
        <TabsPanel value="code" className="mt-3">
          <div className="relative rounded-card border border-border bg-surface-2">
            <Button variant="secondary" size="sm" onClick={copy} className="absolute top-2 right-2">
              {status || 'Copy'}
            </Button>
            <span className="sr-only" aria-live="polite">
              {status}
            </span>
            <pre
              // Scrollable region must be focusable so keyboard users can scroll it.
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              role="region"
              aria-label={`${title} source`}
              className="overflow-x-auto p-4 pr-20 font-mono text-xs leading-relaxed text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
            >
              <code>{code}</code>
            </pre>
          </div>
        </TabsPanel>
      </Tabs>
    </section>
  )
}
