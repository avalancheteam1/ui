'use client'

import { Check } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

const stepTones = {
  accent: { done: 'border-accent bg-accent text-accent-fg', active: 'border-accent' },
  info: { done: 'border-tone-info bg-tone-info text-background', active: 'border-tone-info' },
  success: { done: 'border-tone-success bg-tone-success text-background', active: 'border-tone-success' },
  warning: { done: 'border-tone-warning bg-tone-warning text-background', active: 'border-tone-warning' },
  danger: { done: 'border-tone-danger bg-tone-danger text-background', active: 'border-tone-danger' },
}

export interface StepperProps extends ComponentProps<'ol'> {
  /** `tone` colours the step's circle when it is complete or current (default `accent`): e.g. `danger` for a step that needs attention. The state stays in the text and the check mark. */
  steps: { label: ReactNode; description?: ReactNode; tone?: keyof typeof stepTones }[]
  /** Index of the current step (0-based); earlier steps are complete. */
  current: number
  orientation?: 'horizontal' | 'vertical'
  /** Makes steps buttons that call this with their index (wizards that let you go back). The current step stays text. */
  onStepClick?: (index: number) => void
  /** Which steps `onStepClick` reaches: `completed` (default, a wizard going back) or `all` (a stage picker that moves forward or back). */
  clickable?: 'completed' | 'all'
  labels?: LabelsOf<'stepper'>
}

/** Progress through a multi-step flow; read-only, or with `onStepClick` completed steps lead back. */
export function Stepper({ steps, current, orientation = 'horizontal', onStepClick, clickable = 'completed', labels: override, className, ...props }: StepperProps) {
  const labels = useLabels('stepper', override)
  const vertical = orientation === 'vertical'
  return (
    <ol {...props} className={cn('flex gap-4', vertical ? 'flex-col' : 'flex-wrap', className)}>
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        const tone = stepTones[step.tone ?? 'accent']
        const state = done ? labels.completed : active ? labels.current : labels.upcoming
        return (
          <li key={i} aria-current={active ? 'step' : undefined} className={cn('flex items-start gap-3', !vertical && 'flex-1')}>
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums',
                done && tone.done,
                active && ['border-2 text-fg-strong', tone.active],
                !done && !active && 'border-border text-fg-muted',
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col pt-1 text-sm">
              {onStepClick && !active && (done || clickable === 'all') ? (
                <button
                  type="button"
                  onClick={() => onStepClick(i)}
                  className={cn(
                    "relative cursor-pointer rounded-chip text-start font-medium underline-offset-2 after:absolute after:-inset-2 after:content-[''] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    done ? 'text-fg-strong' : 'text-fg-muted hover:text-fg-strong',
                  )}
                >
                  <span className="sr-only">{`${state}: `}</span>
                  <span>{step.label}</span>
                </button>
              ) : (
                <span className={cn('font-medium', active || done ? 'text-fg-strong' : 'text-fg-muted')}>
                  <span className="sr-only">{`${state}: `}</span>
                  <span>{step.label}</span>
                </span>
              )}
              {step.description && <span className="text-fg-muted">{step.description}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
