'use client'

import { CopyButton, type CopyButtonProps } from './copy-button'
import { useInField } from './field'
import { useLabels, type LabelsOf } from './labels'
import { Input } from './input'
import { cn } from './utils'

export interface CopyFieldProps extends Pick<CopyButtonProps, 'copiedLabel' | 'failedLabel' | 'writeText' | 'onCopy' | 'onError'> {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'copyField'>
  value: string
  /** Accessible name of the read-only input. Inside a Field the visible label names it instead. */
  label?: string
  /**
   * Accessible name of the copy button.
   * @deprecated Use `labels.copy`.
   */
  copyLabel?: string
  className?: string
}

/** Read-only value with a copy button next to it (addresses, ids, links). */
export function CopyField({ value, label, copyLabel, labels: labelOverrides, className, ...copy }: CopyFieldProps) {
  const l = useLabels('copyField', labelOverrides, { value: label, copy: copyLabel })
  const inField = useInField()
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Input readOnly value={value} aria-label={inField ? undefined : l.value} translate="no" dir="ltr" className="min-w-0 flex-1 font-mono rtl:text-right" onFocus={(e) => e.currentTarget.select()} />
      <CopyButton value={value} label={l.copy} labels={{ copied: l.copied, failed: l.failed }} variant="outline" {...copy} />
    </div>
  )
}
