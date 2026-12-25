'use client'

import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { IconButton } from './icon-button'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

const tones = {
  accent: { box: 'border-accent bg-accent-soft', icon: 'text-accent', Icon: Info },
  neutral: { box: 'border-tone-neutral bg-tone-neutral-soft', icon: 'text-tone-neutral', Icon: Info },
  info: { box: 'border-tone-info bg-tone-info-soft', icon: 'text-tone-info', Icon: Info },
  success: { box: 'border-tone-success bg-tone-success-soft', icon: 'text-tone-success', Icon: CheckCircle2 },
  warning: { box: 'border-tone-warning bg-tone-warning-soft', icon: 'text-tone-warning', Icon: AlertTriangle },
  danger: { box: 'border-tone-danger bg-tone-danger-soft', icon: 'text-tone-danger', Icon: OctagonAlert },
}

export interface BannerProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'banner'>
  tone?: keyof typeof tones
  title?: ReactNode
  /** Replaces the tone icon; `false` hides it. */
  icon?: ReactNode | false
  /** Slot for a button or link. */
  action?: ReactNode
  /** Shows a close button when set. */
  onDismiss?: () => void
  /**
   * @deprecated Use `labels.dismiss`.
   */
  dismissLabel?: string
}

/** Inline message strip in any tone. `status` for accent, neutral, info and success, `alert` for warning and danger; a `role` prop overrides that (a warning that is not urgent: `role="status"`). */
export function Banner({ tone = 'info', title, icon, action, onDismiss, dismissLabel, labels: labelOverrides, className, children, ...props }: BannerProps) {
  const labels = useLabels('banner', labelOverrides, { dismiss: dismissLabel })
  const { box, icon: iconClass, Icon } = tones[tone]
  return (
    <div
      role={tone === 'warning' || tone === 'danger' ? 'alert' : 'status'}
      {...props}
      className={cn('flex items-start gap-3 rounded-control border px-4 py-3 text-sm text-fg-strong', box, className)}
    >
      {icon !== false && (
        <span aria-hidden="true" className={cn('mt-0.5 shrink-0 [&>svg]:size-4', iconClass)}>
          {icon ?? <Icon />}
        </span>
      )}
      {/* The action wraps below the text instead of squeezing it under 14rem. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-3 gap-y-2">
        <div className={cn('min-w-0 flex-1', action && 'basis-56')}>
          {title && <p className="font-medium">{title}</p>}
          {children && <div>{children}</div>}
        </div>
        {action && <div className="max-w-full shrink-0">{action}</div>}
      </div>
      {onDismiss && (
        <IconButton size="xs" variant="ghost" aria-label={labels.dismiss} onClick={onDismiss} className="-my-1 -me-2 shrink-0">
          <X aria-hidden="true" className="size-4" />
        </IconButton>
      )}
    </div>
  )
}
