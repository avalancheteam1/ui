'use client'

import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { useLabels } from './labels'
import { cn } from './utils'

export interface StepperProps extends ComponentProps<'ol'> {
  steps: { label: ReactNode; description?: ReactNode }[]
  /** Index of the current step (0-based); earlier steps are complete. */
  current: number
  orientation?: 'horizontal' | 'vertical'
  labels?: Partial<{ completed: string; current: string; upcoming: string }>
}

/** Read-only progress through a multi-step flow. */
export function Stepper({ steps, current, orientation = 'horizontal', labels: override, className, ...props }: StepperProps) {
  const labels = useLabels('stepper', override)
  const vertical = orientation === 'vertical'
  return (
    <ol {...props} className={cn('flex gap-4', vertical ? 'flex-col' : 'flex-wrap', className)}>
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={i} aria-current={active ? 'step' : undefined} className={cn('flex items-start gap-3', !vertical && 'flex-1')}>
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums',
                done && 'border-accent bg-accent text-accent-fg',
                active && 'border-2 border-accent text-fg-strong',
                !done && !active && 'border-border text-fg-muted',
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col pt-1 text-sm">
              <span className={cn('font-medium', active || done ? 'text-fg-strong' : 'text-fg-muted')}>
                <span className="sr-only">{done ? labels.completed : active ? labels.current : labels.upcoming}: </span>
                {step.label}
              </span>
              {step.description && <span className="text-fg-muted">{step.description}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
