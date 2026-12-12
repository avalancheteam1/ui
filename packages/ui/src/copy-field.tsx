'use client'

import { CopyButton, type CopyButtonProps } from './copy-button'
import { useInField } from './field'
import { useLabels, type LabelsOf } from './labels'
import { Input } from './input'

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

/** Read-only value with a copy button inside its end (addresses, ids, links). */
export function CopyField({ value, label, copyLabel, labels: labelOverrides, className, ...copy }: CopyFieldProps) {
  const l = useLabels('copyField', labelOverrides, { value: label, copy: copyLabel })
  const inField = useInField()
  return (
    <Input
      readOnly
      value={value}
      aria-label={inField ? undefined : l.value}
      translate="no"
      dir="ltr"
      className={className}
      inputClassName="font-mono rtl:text-right"
      onFocus={(e) => e.currentTarget.select()}
      trailing={
        // Inside the field's end; the after: box extends the 36px button to a 44px touch target.
        <CopyButton value={value} label={l.copy} labels={{ copied: l.copied, failed: l.failed }} size="sm" className="relative -me-2 after:absolute after:-inset-1 after:content-['']" {...copy} />
      }
    />
  )
}
