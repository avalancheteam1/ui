import { useState } from 'react'
import { Badge } from '@avalancheteam1/ui/badge'
import { Button } from '@avalancheteam1/ui/button'
import { DataTable, useTableUrlState, type Column, type Sort } from '@avalancheteam1/ui/data-table'

export const meta = {
  group: 'Data',
  name: 'DataTable',
  description: 'Sortable, searchable, paginated table. Sort, search, page and selection work controlled or uncontrolled.',
}

interface Member {
  id: string
  name: string
  chapter: string
  points: number
  status: 'active' | 'pending'
}

const members: Member[] = [
  { id: '1', name: 'Ada Okafor', chapter: 'Lagos', points: 420, status: 'active' },
  { id: '2', name: 'Bruno Silva', chapter: 'Sao Paulo', points: 310, status: 'active' },
  { id: '3', name: 'Clara Weber', chapter: 'Vienna', points: 530, status: 'pending' },
  { id: '4', name: 'Deniz Kaya', chapter: 'Istanbul', points: 275, status: 'active' },
  { id: '5', name: 'Elif Demir', chapter: 'Istanbul', points: 190, status: 'pending' },
  { id: '6', name: 'Farid Haddad', chapter: 'Lagos', points: 365, status: 'active' },
  { id: '7', name: 'Greta Huber', chapter: 'Vienna', points: 80, status: 'active' },
]

const columns: Column<Member>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'chapter', label: 'Chapter', sortable: true },
  { key: 'points', label: 'Points', sortable: true, firstSortDir: 'desc', className: 'text-right' },
  {
    key: 'status',
    label: 'Status',
    render: (m) => <Badge tone={m.status === 'active' ? 'success' : 'warning'}>{m.status}</Badge>,
  },
]

const rowKey = (m: Member) => m.id

export function DefaultExample() {
  return <DataTable columns={columns} data={members} rowKey={rowKey} pageSize={3} />
}

export function ControlledExample() {
  const [sort, setSort] = useState<Sort | null>({ key: 'points', dir: 'desc' })
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm text-fg-muted">
        sort: <span>{sort ? `${sort.key} ${sort.dir}` : 'none'}</span>, search: &quot;<span>{search}</span>&quot;, page: <span>{page}</span>
      </p>
      <DataTable
        columns={columns}
        data={members}
        rowKey={rowKey}
        pageSize={3}
        sort={sort}
        onSortChange={setSort}
        search={search}
        onSearchChange={setSearch}
        page={page}
        onPageChange={setPage}
      />
    </div>
  )
}

export function SelectableExample() {
  const [selected, setSelected] = useState<string[]>(['2'])
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm text-fg-muted">{selected.length} selected</p>
      <DataTable
        columns={columns}
        data={members}
        rowKey={rowKey}
        pageSize={4}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        rowLabel={(m) => `Select ${m.name}`}
      />
    </div>
  )
}

export function HiddenColumnsExample() {
  const withHidden = columns.map((c) => (c.key === 'chapter' ? { ...c, defaultHidden: true } : c))
  return <DataTable columns={withHidden} data={members} rowKey={rowKey} searchable={false} />
}

export function ClickableRowsExample() {
  const [last, setLast] = useState<string>('none')
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm text-fg-muted">Clicked: {last}</p>
      <DataTable columns={columns} data={members.slice(0, 3)} rowKey={rowKey} onRowClick={(m) => setLast(m.name)} />
    </div>
  )
}

export function EmptyExample() {
  return (
    <DataTable
      columns={columns}
      data={[]}
      empty={<p className="text-fg-muted">No members yet. Invite someone to get started.</p>}
    />
  )
}

export function LoadingExample() {
  return <DataTable columns={columns} data={[]} loading />
}

export function BulkActionsExample() {
  return (
    <DataTable
      columns={columns}
      data={members}
      rowKey={rowKey}
      selectable
      rowLabel={(m) => `Select ${m.name}`}
      labels={{ count: (n) => `${n} members` }}
      layoutKey="docs-members"
      selectionActions={(ids, clear) => (
        <Button size="sm" variant="secondary" onClick={clear}>
          Approve {ids.length}
        </Button>
      )}
    />
  )
}

export function CompactCollapsedExample() {
  return (
    <DataTable
      columns={columns}
      data={members}
      rowKey={rowKey}
      searchable={false}
      compact
      collapseAfter={3}
      rowClassName={(m) => (m.status === 'pending' ? 'bg-tone-warning-soft' : undefined)}
    />
  )
}

// Rows are real links: Cmd/Ctrl-click and middle-click work. The checkbox and the expand button stay clickable.
export function RowHrefExample() {
  return (
    <DataTable
      columns={columns}
      data={members.slice(0, 3)}
      rowKey={rowKey}
      rowHref={(m) => `#/data-table?member=${m.id}`}
      selectable
      renderExpanded={(m) => <p className="text-fg-muted">{m.points} points</p>}
    />
  )
}

export function PageSizeOptionsExample() {
  return <DataTable columns={columns} data={members} rowKey={rowKey} defaultPageSize={3} pageSizeOptions={[3, 5, 10]} />
}

// Sort, search and page live in the query string: reload or share the link.
export function UrlStateExample() {
  const url = useTableUrlState({ prefix: 'demo' })
  return <DataTable columns={columns} data={members} rowKey={rowKey} pageSize={3} {...url} />
}

export function ExpandableRowsExample() {
  return (
    <DataTable
      columns={columns}
      data={members}
      rowKey={(m) => m.id}
      selectable
      defaultExpandedRows={['3']}
      renderExpanded={(m) => (
        <p className="text-fg-muted">
          {m.name} joined the {m.chapter} chapter with {m.points} points. {m.status === 'pending' ? 'The membership is waiting for approval.' : null}
        </p>
      )}
    />
  )
}

export function ColumnMinWidthExample() {
  return (
    <DataTable
      fixed
      columns={[
        { key: 'name', label: 'Name', minWidth: 180 },
        { key: 'chapter', label: 'Chapter', minWidth: 140 },
        { key: 'points', label: 'Points', minWidth: 90 },
      ]}
      data={members}
      rowKey={(m) => m.id}
    />
  )
}
