import { useState } from 'react'
import { Pagination } from '@avalancheteam1/ui/pagination'

export const meta = {
  group: 'Navigation',
  name: 'Pagination',
  description: 'Page buttons with previous and next. State lives in the caller (`onPageChange`) or the URL (`renderLink`).',
}

export function DefaultExample() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} pageCount={5} onPageChange={setPage} />
}

export function ManyPagesExample() {
  const [page, setPage] = useState(10)
  return <Pagination page={page} pageCount={42} onPageChange={setPage} />
}

export function LastPageExample() {
  const [page, setPage] = useState(3)
  return <Pagination page={page} pageCount={3} onPageChange={setPage} />
}

export function CustomLabelsExample() {
  const [page, setPage] = useState(2)
  return (
    <Pagination
      page={page}
      pageCount={4}
      onPageChange={setPage}
      labels={{ navigation: 'Seiten', previous: 'Vorherige Seite', next: 'Nächste Seite', page: (p) => `Seite ${p}` }}
    />
  )
}

export function LinksExample() {
  // Any element works: a plain anchor here, your router's Link in an app.
  return <Pagination page={3} pageCount={8} renderLink={(p) => <a href={`#page-${p}`} />} />
}

export function UnknownTotalExample() {
  const [page, setPage] = useState(1)
  return <Pagination page={page} hasMore={page < 4} onPageChange={setPage} />
}

export function CompactExample() {
  const [page, setPage] = useState(2)
  return (
    <Pagination
      page={page}
      pageCount={9}
      variant="compact"
      onPageChange={setPage}
      labels={{ summary: (p, n) => `Page ${p} of ${n} · 214 members` }}
    />
  )
}

export function ItemRangeExample() {
  const [page, setPage] = useState(2)
  return <Pagination page={page} pageCount={7} totalItems={340} pageSize={50} onPageChange={setPage} />
}
