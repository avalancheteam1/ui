import { AppShell, SidebarNav, useSidebarCollapsed } from '@avalancheteam1/ui/app-shell'
import { Avatar } from '@avalancheteam1/ui/avatar'
import { BarChart3, FolderKanban, Globe2, Home, Settings, Users } from 'lucide-react'
import { useState } from 'react'

export const meta = {
  group: 'Navigation',
  name: 'AppShell',
  description: 'Application layout with a collapsible sidebar, nested navigation, compact density, mobile drawer, header and footer slots.',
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

/** Logo that shrinks to its initial in the rail, without a controlled `collapsed` prop. */
function Brand() {
  const rail = useSidebarCollapsed()
  return <span className="block px-3 pb-3 font-heading text-lg font-medium text-fg-strong">{rail ? 'A' : 'Acme Studio'}</span>
}

/** Groups with children, `density="compact"` for long navs, and a rail that opens a flyout for a group. */
export function NestedCompactExample() {
  const [path, setPath] = useState('/admin/users')
  const at = (href: string) => path === href
  const go = (it: { href: string }, props: object) => (
    <a
      href={it.href}
      {...props}
      onClick={(e) => {
        e.preventDefault()
        setPath(it.href)
      }}
    />
  )
  return (
    <div className="h-[28rem] w-full overflow-hidden rounded-card border border-border">
      <AppShell
        header={<span className="text-sm font-medium text-fg-strong">Admin</span>}
        sidebar={
          <>
            <Brand />
            <SidebarNav
              density="compact"
              renderLink={go}
              sections={[
                { items: [{ href: '/', label: 'Home', icon: <Home />, active: at('/') }] },
                {
                  title: 'Admin',
                  items: [
                    {
                      href: '/admin',
                      label: 'People',
                      icon: <Users />,
                      active: at('/admin'),
                      children: [
                        { href: '/admin/users', label: 'Users', badge: '252', active: at('/admin/users') },
                        { href: '/admin/roles', label: 'Roles', active: at('/admin/roles') },
                      ],
                    },
                    {
                      href: '/chapters',
                      label: 'Chapters',
                      icon: <Globe2 />,
                      active: at('/chapters'),
                      children: [
                        { href: '/chapters/vienna', label: 'Vienna', translate: 'no', active: at('/chapters/vienna') },
                        { href: '/chapters/lagos', label: 'Lagos', translate: 'no', active: at('/chapters/lagos') },
                      ],
                    },
                    { href: '/settings', label: 'Settings', icon: <Settings />, active: at('/settings') },
                  ],
                },
              ]}
            />
          </>
        }
      >
        <p className="p-6 text-sm text-fg-muted">Current page: {path}</p>
      </AppShell>
    </div>
  )
}
