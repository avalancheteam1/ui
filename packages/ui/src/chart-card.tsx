import type { ComponentProps, ReactNode } from 'react'
import { Card, CardHeader } from './card'
import { cn } from './utils'

export interface ChartCardProps extends Omit<ComponentProps<typeof Card>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** Right-aligned actions, e.g. a SegmentedControl or Button. */
  actions?: ReactNode
}

/** Card with a title, optional description and actions above a body, typically a `LineChart` or `BarChart`. */
export function ChartCard({ title, description, actions, className, children, ...props }: ChartCardProps) {
  return (
    <Card {...props} className={cn('flex flex-col', className)}>
      <CardHeader title={title} description={description} action={actions} as="h3" />
      {children}
    </Card>
  )
}
