import { useState } from 'react'
import { Card } from '@avalancheteam1/ui/card'
import { KanbanBoard } from '@avalancheteam1/ui/kanban-board'

export const meta = {
  group: 'Data',
  name: 'KanbanBoard',
  description: 'Columns of cards with drag and drop and a keyboard alternative (Space, arrows, Space).',
}

interface Task {
  id: string
  columnId: string
  title: string
}

const columns = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'In progress', tone: 'info' as const },
  { id: 'done', title: 'Done', tone: 'success' as const },
]

export function BoardExample() {
  const [items, setItems] = useState<Task[]>([
    { id: 'a', columnId: 'todo', title: 'Draft proposal' },
    { id: 'b', columnId: 'todo', title: 'Book venue' },
    { id: 'c', columnId: 'doing', title: 'Design landing page' },
    { id: 'd', columnId: 'done', title: 'Set up workspace' },
  ])
  return (
    <KanbanBoard
      className="w-full"
      columns={columns.map((c) => ({ ...c, meta: `${items.filter((i) => i.columnId === c.id).length * 4}h estimated` }))}
      items={items}
      renderCard={(t) => <Card className="p-3 text-sm">{t.title}</Card>}
      onMove={(id, columnId, toIndex) =>
        setItems((prev) => {
          const item = prev.find((i) => i.id === id)!
          const rest = prev.filter((i) => i.id !== id)
          const inCol = rest.filter((i) => i.columnId === columnId)
          const before = inCol[toIndex]
          const at = before ? rest.indexOf(before) : inCol.length ? rest.indexOf(inCol.at(-1)!) + 1 : rest.length
          return [...rest.slice(0, at), { ...item, columnId }, ...rest.slice(at)]
        })
      }
    />
  )
}
