'use client'

import { Check } from 'lucide-react'
import { useState } from 'react'
import { defaultSwatches } from './color-picker/swatches'
import { Input } from './input'
import { cn } from './utils'
import { useFormEdit } from './field'
import { useLabels, type LabelsOf } from './labels'

/** Normalises `#rgb` / `#rrggbb` (the `#` is optional) to lowercase `#rrggbb`; `null` when invalid. */
export function normalizeHex(input: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim())
  if (!m) return null
  const h = m[1]!.toLowerCase()
  return '#' + (h.length === 3 ? [...h].map((c) => c + c).join('') : h)
}

export interface ColorPickerProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'colorPicker'>
  /** Current colour as `#rrggbb`. */
  value: string
  onValueChange: (value: string) => void
  /** Preset colours (`#rrggbb`). */
  swatches?: string[]
  /** Show the hex input and the native colour button (default `true`). */
  allowCustom?: boolean
  /**
   * Accessible name of the hex input (inside a Field the label names it). Default `Hex colour`.
   * @deprecated Use `labels.hex`.
   */
  hexLabel?: string
  /**
   * Accessible name of the native colour button. Default `Pick a colour`.
   * @deprecated Use `labels.pick`.
   */
  pickLabel?: string
  /**
   * Accessible name of the swatch group. Default `Colours`.
   * @deprecated Use `labels.swatches`.
   */
  swatchesLabel?: string
  className?: string
}

/** Swatch grid plus hex input and native colour picker. */
export function ColorPicker({
  value,
  onValueChange: onValueChangeProp,
  swatches = defaultSwatches,
  allowCustom = true,
  hexLabel,
  pickLabel,
  swatchesLabel,
  labels: labelOverrides,
  className,
}: ColorPickerProps) {
  const l = useLabels('colorPicker', labelOverrides, { hex: hexLabel, pick: pickLabel, swatches: swatchesLabel })
  const onValueChange = useFormEdit(undefined, onValueChangeProp)
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? value
  const invalid = draft !== null && normalizeHex(draft) === null
  const current = normalizeHex(value)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div role="group" aria-label={l.swatches} className="flex flex-wrap gap-2">
        {swatches.map((color) => {
          const selected = current === normalizeHex(color)
          return (
            <button
              key={color}
              type="button"
              aria-label={color}
              aria-pressed={selected}
              onClick={() => {
                setDraft(null)
                onValueChange(normalizeHex(color) ?? color)
              }}
              style={{ backgroundColor: color }}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-chip border border-border-strong text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {selected && <Check aria-hidden="true" className="size-4 drop-shadow" />}
            </button>
          )
        })}
      </div>
      {allowCustom && (
        <div className="flex items-center gap-2">
          <Input
            aria-label={l.hex}
            value={text}
            aria-invalid={invalid || undefined}
            maxLength={7}
            spellCheck={false}
            className="w-32 font-mono"
            onChange={(e) => {
              setDraft(e.target.value)
              const hex = normalizeHex(e.target.value)
              if (hex) onValueChange(hex)
            }}
            onBlur={() => setDraft(null)}
          />
          <input
            type="color"
            aria-label={l.pick}
            value={current ?? defaultSwatches[0]}
            onChange={(e) => {
              setDraft(null)
              onValueChange(e.target.value.toLowerCase())
            }}
            className="size-9 shrink-0 cursor-pointer overflow-hidden rounded-control border border-border-strong p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
          />
        </div>
      )}
    </div>
  )
}
