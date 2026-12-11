import { Skeleton } from '@avalancheteam1/ui/skeleton'

export const meta = { group: 'Display', name: 'Skeleton', description: 'Loading placeholder; pulse stops under reduced motion.' }

export function LinesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  )
}

export function CardExample() {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  )
}
