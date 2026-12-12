import { ThemeToggle, useTheme } from '@avalancheteam1/ui/theme-toggle'

export const meta = {
  group: 'Actions',
  name: 'ThemeToggle',
  description: 'Light, dark or System (follows the OS). Stored in localStorage and applied as data-theme on <html>.',
}

export function SwitchExample() {
  // Uses the docs' own storage key, so it switches this page. One click flips light and dark.
  return <ThemeToggle storageKey="t1-docs-theme" />
}

export function MenuExample() {
  // With a System choice that follows the OS.
  return <ThemeToggle variant="menu" storageKey="t1-docs-theme" />
}

export function SegmentedExample() {
  return <ThemeToggle variant="segmented" storageKey="t1-docs-theme" />
}

export function UseThemeExample() {
  const { preference, resolved } = useTheme('t1-docs-theme')
  return (
    <p className="text-sm text-fg-muted">
      Preference <span className="font-medium text-fg-strong">{preference}</span>, showing{' '}
      <span className="font-medium text-fg-strong">{resolved}</span>
    </p>
  )
}
