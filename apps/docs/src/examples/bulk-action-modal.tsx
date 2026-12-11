import { useState } from 'react'
import { BulkActionModal } from '@avalancheteam1/ui/bulk-action-modal'
import { Button } from '@avalancheteam1/ui/button'
import { DataTable, type Column } from '@avalancheteam1/ui/data-table'
import { Field } from '@avalancheteam1/ui/field'
import { Select } from '@avalancheteam1/ui/select'

export const meta = {
  group: 'Overlays',
  name: 'BulkActionModal',
  description:
    '"Applies to N selected X" dialog around a bulk-edit field, with Cancel and Apply. Closes when onApply resolves, shows an error when it rejects. Pairs with DataTable selectionActions.',
}

interface Link {
  id: string
  title: string
  chapter: string
}

const columns: Column<Link>[] = [
  { key: 'title', label: 'Title' },
  { key: 'chapter', label: 'Chapter' },
]

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function WithDataTableExample() {
  const [links, setLinks] = useState<Link[]>([
    { id: '1', title: 'Docs', chapter: 'Vienna' },
    { id: '2', title: 'Discord', chapter: 'Lagos' },
    { id: '3', title: 'Calendar', chapter: 'Lagos' },
  ])
  const [chapter, setChapter] = useState('Vienna')
  return (
    <div className="w-full">
      <DataTable
        columns={columns}
        data={links}
        rowKey={(l) => l.id}
        selectable
        rowLabel={(l) => `Select ${l.title}`}
        searchable={false}
        selectionActions={(selected, clear) => (
          <BulkActionModal
            trigger={<Button size="sm">Assign chapter</Button>}
            title="Assign chapter"
            count={selected.length}
            noun="link"
            onApply={async () => {
              await wait(600)
              setLinks((all) => all.map((l) => (selected.includes(l.id) ? { ...l, chapter } : l)))
              clear()
            }}
          >
            <Field label="Chapter">
              <Select value={chapter} onChange={(e) => setChapter(e.target.value)}>
                <option>Vienna</option>
                <option>Lagos</option>
                <option>Istanbul</option>
              </Select>
            </Field>
          </BulkActionModal>
        )}
      />
    </div>
  )
}

export function ErrorExample() {
  return (
    <BulkActionModal
      trigger={<Button variant="danger">Delete 4 links</Button>}
      title="Delete links"
      count={4}
      noun="link"
      tone="danger"
      labels={{ apply: 'Delete' }}
      onApply={async () => {
        await wait(600)
        throw new Error('Server said no')
      }}
    >
      <p className="text-sm">This cannot be undone.</p>
    </BulkActionModal>
  )
}
