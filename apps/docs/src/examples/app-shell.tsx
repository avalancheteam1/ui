import { AppShell, SidebarNav } from '@avalancheteam1/ui/app-shell'
import { Avatar } from '@avalancheteam1/ui/avatar'
import { BarChart3, FolderKanban, Home, Settings } from 'lucide-react'
import { useState } from 'react'

export const meta = {
  group: 'Navigation',
  name: 'AppShell',
  description: 'Application layout with a collapsible sidebar, mobile drawer, header and footer slots.',
}

export function AppShellExample() {
  const [path, setPath] = useState('/')
  const item = (href: string, label: string, icon: React.ReactNode, badge?: string) => ({ href, label, icon, badge, active: path === href })
  return (
    <div className="h-96 w-full overflow-hidden rounded-card border border-border">
      <AppShell
        header={<span className="text-sm font-medium text-fg-strong">Acme Studio</span>}
        footer={<Avatar name="Jane Doe" size="sm" />}
        sidebar={
          <SidebarNav
            sections={[
              { items: [item('/', 'Home', <Home />), item('/projects', 'Projects', <FolderKanban />, '12')] },
              { title: 'Workspace', items: [item('/reports', 'Reports', <BarChart3 />), item('/settings', 'Settings', <Settings />)] },
            ]}
            renderLink={(it, props) => (
              <a
                href={it.href}
                {...props}
                onClick={(e) => {
                  e.preventDefault()
                  setPath(it.href)
                }}
              />
            )}
          />
        }
      >
        <p className="p-6 text-sm text-fg-muted">Current page: {path}</p>
      </AppShell>
    </div>
  )
}
