import { useState } from 'react'
import { Copy } from 'lucide-react'
import { DataTable } from '@avalancheteam1/ui/data-table'
import { IconButton } from '@avalancheteam1/ui/icon-button'
import { RowActions } from '@avalancheteam1/ui/row-actions'

export const meta = { group: 'Display', name: 'RowActions', description: 'Right-aligned Edit and Delete icon buttons for a table row, with optional built-in delete confirmation.' }

const initial = [
  { id: '1', name: 'Ada Lovelace', role: 'Admin' },
  { id: '2', name: 'Alan Turing', role: 'Member' },
  { id: '3', name: 'Grace Hopper', role: 'Member' },
]

export function BasicExample() {
  return <RowActions name="Ada Lovelace" onEdit={() => {}} onDelete={() => {}} />
}

export function InTableExample() {
  const [rows, setRows] = useState(initial)
  const [opened, setOpened] = useState<string>()
  return (
    <div className="space-y-2">
      <DataTable
        data={rows}
        rowKey={(r) => r.id}
        onRowClick={(r) => setOpened(r.name)}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'role', label: 'Role' },
          {
            key: 'actions',
            label: 'Actions',
            render: (r) => (
              <RowActions name={r.name} onEdit={() => setOpened(`${r.name} (edit)`)} onDelete={() => setRows((all) => all.filter((x) => x.id !== r.id))} confirmDelete>
                <IconButton variant="ghost" size="xs" aria-label={`Duplicate ${r.name}`} onClick={() => setRows((all) => [...all, { ...r, id: String(Date.now()) }])}>
                  <Copy aria-hidden="true" />
                </IconButton>
              </RowActions>
            ),
          },
        ]}
      />
      <p className="text-sm text-fg-muted" role="status">
        <span key={opened ?? ''}>{opened ? `Opened ${opened}` : 'Click a row or an action'}</span>
      </p>
    </div>
  )
}

export function FailingDeleteExample() {
  // The promise rejects: the dialog stays open and shows an announced error.
  return <RowActions name="Ada Lovelace" confirmDelete onDelete={() => new Promise((_, reject) => setTimeout(() => reject(new Error('Network error')), 800))} />
}
