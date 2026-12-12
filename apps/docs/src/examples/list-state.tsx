import { ListState } from '@avalancheteam1/ui/list-state'

export const meta = { group: 'Feedback', name: 'ListState', description: 'Switches between loading, error, empty and the list itself.' }

export function LoadingExample() {
  return <ListState loading />
}

export function ErrorExample() {
  return <ListState error="Could not load members." onRetry={() => {}} />
}

export function EmptyExample() {
  return <ListState empty />
}

// Empty because of filters: says so and offers to clear them.
export function FilteredEmptyExample() {
  return <ListState empty filtered onClearFilters={() => {}} />
}

export function ContentExample() {
  return (
    <ListState>
      <ul className="list-disc pl-5 text-fg">
        <li>Ada</li>
        <li>Grace</li>
      </ul>
    </ListState>
  )
}

// Bordered frame around the list, dashed around the empty state.
export function FramedExample() {
  return (
    <div className="flex w-full flex-col gap-4">
      <ListState frame>
        <ul className="divide-y divide-border text-sm text-fg">
          <li className="px-4 py-3">Ada</li>
          <li className="px-4 py-3">Grace</li>
        </ul>
      </ListState>
      <ListState frame empty emptyTitle="No members match these filters" />
    </div>
  )
}
