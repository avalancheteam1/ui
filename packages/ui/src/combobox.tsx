'use client'

import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { Check, ChevronDown, Plus, X } from 'lucide-react'
import { useMemo, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from 'react'
import { isComposing } from './internal/is-composing'
import { useControlled } from './internal/use-controlled'
import { useLabels, type LabelsOf } from './labels'
import { controlClasses, FieldReset, useFieldControlProps, useFormEdit, useInField } from './field'
import { RemovableChip } from './removable-chip'
import { useDebounce } from './search-input/debounce'
import { popupMotion } from './internal/motion'
import { cn } from './utils'

export interface ComboboxOption {
  value: string
  label: string
  disabled?: boolean
  /** Other texts the search matches, e.g. aliases or a code. */
  keywords?: string[]
  /** Group heading; options with a group are listed under it (groups in first-appearance order). The search matches it too. */
  group?: string
  /** Your own record for this option. `renderOption` gets the option back as you passed it, so `option.data` is there to render from. */
  data?: unknown
}

const sizes = { sm: 'h-control-sm', md: 'h-control-md', lg: 'h-control-lg' }
const minSizes = { sm: 'min-h-control-sm', md: 'min-h-control-md', lg: 'min-h-control-lg' }

export type ComboboxSize = keyof typeof sizes

/** Props shared by every Base UI Combobox based picker (Combobox, SearchSelect, CountrySelect). */
export interface ComboboxBaseProps {
  options: ComboboxOption[]
  placeholder?: string
  /** Shown when the search matches nothing. */
  emptyText?: ReactNode
  /** Custom content for an option row (and chips in multi mode). Defaults to the label. */
  renderOption?: (option: ComboboxOption) => ReactNode
  size?: ComboboxSize
  disabled?: boolean
  required?: boolean
  /** Form field name; the value is submitted through a hidden input. */
  name?: string
  id?: string
  'aria-label'?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
  /** Alias for `aria-invalid`. */
  invalid?: boolean
  className?: string
  /** Shortlist shown while the search is empty (e.g. popular picks); typing searches all `options`. */
  defaultOptions?: ComboboxOption[]
  /** Called with the search text, e.g. to load `options` from a server. Debounced by `searchDelay`. */
  onSearchChange?: (query: string) => void
  /** Pause in ms before `onSearchChange` fires while typing (default 0). */
  searchDelay?: number
  /** `false` shows `options` as given, without client-side matching (they come from a server search). Default `true`. */
  filter?: boolean
  /**
   * The options still belong to an earlier search: Enter picks nothing, and `loadingText` replaces `emptyText`. When you
   * debounce the search yourself instead of with `searchDelay`, set it from the first keystroke, not only during the request.
   */
  loading?: boolean
  /** Default `'Searching…'`. */
  loadingText?: ReactNode
  /**
   * Adds a "create" row while the search text matches no option label or keyword. Called with the
   * trimmed text; add the new option (and select it) yourself.
   */
  onCreate?: (text: string) => void
  /** Content of the create row. Default `Add “<text>”`. */
  createLabel?: (text: string) => ReactNode
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'combobox'>
  multiple?: false
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** Show the clear button (default `true`). */
  clearable?: boolean
  /** Empties the field after a pick, for "add to the list" pickers: `onValueChange` reports the pick, `value` is not used. */
  clearOnSelect?: boolean
  /** Content before the input text, given the selected value (e.g. an icon or flag). Not shown while nothing is selected. */
  leading?: (value: string) => ReactNode
  /** Accessible name of the clear button. @deprecated Use `labels.clear`. */
  clearLabel?: string
  /** Accessible name of the open-list button. @deprecated Use `labels.open`. */
  openLabel?: string
}

export interface ComboboxMultiProps extends ComboboxBaseProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'combobox'>
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /**
   * Prefix of each chip's remove button name: `<removeLabel> <label>`.
   * @deprecated Use `labels.remove`.
   */
  removeLabel?: string
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultiProps

/** An empty string is "nothing chosen", as in a native select, unless an option stands for it. */
export const emptyToNull = <T extends string | null | undefined>(value: T, options: ComboboxOption[]) => (value === '' && !options.some((o) => o.value === '') ? null : value)

function useOptionLookup(options: ComboboxOption[]) {
  return useMemo(() => new Map(options.map((o) => [o.value, o])), [options])
}

const itemClasses =
  'flex cursor-pointer items-center gap-2 rounded-chip px-2 py-2 outline-none select-none data-[highlighted]:bg-surface-hover data-[highlighted]:text-fg-strong data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'

type InputKeyEvent = Parameters<NonNullable<ComponentProps<typeof BaseCombobox.Input>['onKeyDown']>>[0]

/** Value of the synthetic "create" row. */
const CREATE = '\u0000create'

type Group = { value: string; items: string[] }

/** Search key: case, dots, spaces and dashes ignored ("03.08" matches "0308"). Diacritics are kept. */
const norm = (s: string) => s.toLowerCase().replace(/[\s.-]+/g, '')

/** Values grouped by `option.group` (first-appearance order) when any option has one. */
function toItems(values: string[], byValue: Map<string, ComboboxOption>): string[] | Group[] {
  if (!values.some((v) => byValue.get(v)?.group)) return values
  const groups = new Map<string, string[]>()
  for (const v of values) {
    const g = byValue.get(v)?.group ?? ''
    groups.set(g, [...(groups.get(g) ?? []), v])
  }
  return [...groups].map(([value, items]) => ({ value, items }))
}

/**
 * Shared Base UI Root wiring for the pickers: items (grouped), search over label, keywords and
 * group, the defaultOptions shortlist, server search and the create row.
 */
export function useComboboxItems({
  options,
  defaultOptions,
  onSearchChange,
  searchDelay = 0,
  filter = true,
  onCreate,
  loading = false,
}: Pick<ComboboxBaseProps, 'options' | 'defaultOptions' | 'onSearchChange' | 'searchDelay' | 'filter' | 'onCreate' | 'loading'>) {
  const byValue = useOptionLookup(options)
  const [query, setQuery] = useState('')
  const debounce = useDebounce(searchDelay)
  // Typed, but `onSearchChange` has not been called yet.
  const [waiting, setWaiting] = useState(false)
  const stale = loading || waiting
  const q = query.trim()
  const terms = (o: ComboboxOption) => [o.label, ...(o.keywords ?? []), ...(o.group ? [o.group] : [])]
  const canCreate =
    !!onCreate && q !== '' && !options.some((o) => [o.label, ...(o.keywords ?? [])].some((t) => t.toLowerCase() === q.toLowerCase()))
  const values = options.map((o) => o.value)
  const matches = filter ? options.filter((o) => terms(o).some((t) => norm(t).includes(norm(query)))).length : options.length
  return {
    query: q,
    rootProps: {
      // One match left: highlight it, so Enter picks it. With several, Enter does not guess.
      // Not for stale options: the highlight would stay on the first of the new ones.
      autoHighlight: !stale && q !== '' && matches + (canCreate ? 1 : 0) === 1,
      items: toItems(canCreate ? [...values, CREATE] : values, byValue),
      filteredItems: !q && defaultOptions ? toItems(defaultOptions.map((o) => o.value), byValue) : undefined,
      filter: filter
        ? (v: string, text: string) => {
            const o = byValue.get(v)
            return v === CREATE || (o ? terms(o).some((t) => norm(t).includes(norm(text))) : norm(v).includes(norm(text)))
          }
        : null,
      itemToStringLabel: (v: string) => (v === CREATE ? q : (byValue.get(v)?.label ?? v)),
      onInputValueChange: (text: string) => {
        setQuery(text)
        if (!onSearchChange) return
        setWaiting(true)
        debounce(() => {
          setWaiting(false)
          onSearchChange(text)
        })
      },
    },
    /** For the input's `onKeyDown`: Enter in an open list of stale options neither picks one nor submits the form. */
    ignoreStaleEnter: (e: InputKeyEvent) => {
      if (!stale || e.key !== 'Enter' || isComposing(e) || e.currentTarget.getAttribute('aria-expanded') !== 'true') return
      e.preventDefault()
      e.preventBaseUIHandler()
    },
    /** True (and `onCreate` called) when `value` is or contains the create row. */
    created: (value: string | string[] | null) => {
      if (!(Array.isArray(value) ? value.includes(CREATE) : value === CREATE)) return false
      onCreate?.(q)
      return true
    },
  }
}

export interface ComboboxPopupProps {
  labels?: LabelsOf<'combobox'>
  options: ComboboxOption[]
  emptyText?: ReactNode
  renderOption?: (option: ComboboxOption) => ReactNode
  /** Element the popup is positioned against (default: the input). */
  anchor?: RefObject<HTMLElement | null>
  /** Content above the list, e.g. the search input of SearchSelect. */
  header?: ReactNode
  /** Show `loadingText` instead of `emptyText`. */
  loading?: boolean
  loadingText?: ReactNode
  /** Current search text, for the create row. */
  query?: string
  createLabel?: (text: string) => ReactNode
}

/**
 * Styled Base UI Combobox popup with the option list. Render inside a Base UI `Combobox.Root`
 * whose `items` are the option values (or groups from `useComboboxItems`). Shared by Combobox,
 * SearchSelect and CountrySelect.
 */
export function ComboboxPopup({
  options,
  emptyText,
  renderOption,
  anchor,
  header,
  loading = false,
  loadingText,
  query = '',
  createLabel,
  labels,
}: ComboboxPopupProps) {
  const l = useLabels('combobox', labels)
  const byValue = useOptionLookup(options)
  const item = (value: string) => {
    if (value === CREATE)
      return (
        <BaseCombobox.Item key={value} value={value} className={itemClasses}>
          <Plus aria-hidden="true" className="size-4 shrink-0 text-accent" />
          <span className="truncate">{(createLabel ?? l.create)(query)}</span>
        </BaseCombobox.Item>
      )
    const option = byValue.get(value) ?? { value, label: value }
    return (
      <BaseCombobox.Item key={value} value={value} disabled={option.disabled} className={itemClasses}>
        <span className="flex size-4 shrink-0 items-center justify-center">
          <BaseCombobox.ItemIndicator>
            <Check aria-hidden="true" className="size-4 text-accent" />
          </BaseCombobox.ItemIndicator>
        </span>
        <span className="flex min-w-0 items-center gap-2 truncate">{renderOption ? renderOption(option) : option.label}</span>
      </BaseCombobox.Item>
    )
  }
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner anchor={anchor} sideOffset={6} className="z-(--t1-z-overlay) outline-none">
        <BaseCombobox.Popup className={cn(popupMotion, 'flex max-h-[min(var(--available-height),22rem)] w-(--anchor-width) max-w-[calc(100vw-2rem)] min-w-48 flex-col overflow-hidden rounded-control border border-border bg-surface-2 text-sm text-fg shadow-overlay outline-none')}>
          <FieldReset>
          {header}
          <BaseCombobox.Empty className="px-3 py-2 text-fg-muted empty:hidden">{loading ? (loadingText ?? l.loading) : (emptyText ?? l.empty)}</BaseCombobox.Empty>
          <BaseCombobox.List className="overflow-y-auto p-1 empty:hidden">
            {(entry: string | Group) =>
              typeof entry === 'string' ? (
                item(entry)
              ) : (
                <BaseCombobox.Group key={entry.value} items={entry.items}>
                  {entry.value && (
                    <BaseCombobox.GroupLabel className="px-2 pt-2 pb-1 text-xs font-medium text-fg-muted">
                      {entry.value}
                    </BaseCombobox.GroupLabel>
                  )}
                  <BaseCombobox.Collection>{item}</BaseCombobox.Collection>
                </BaseCombobox.Group>
              )
            }
          </BaseCombobox.List>
          </FieldReset>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  )
}

/**
 * Searchable picker on Base UI Combobox. Single mode: type to filter, ArrowDown/Enter to pick.
 * Multi mode (`multiple`): picked values become removable chips; Backspace in the empty input
 * removes the last one, ArrowLeft moves onto the chips. Labelled automatically inside a Field.
 */
export function Combobox(props: ComboboxProps) {
  const { options, placeholder, size = 'md', disabled, required, name, className } = props
  const { name: fieldName, ...inputProps } = useFieldControlProps({
    id: props.id,
    name,
    // The label of a Field names the control.
    'aria-label': useInField() ? undefined : props['aria-label'],
    'aria-describedby': props['aria-describedby'],
    'aria-invalid': props['aria-invalid'] ?? (props.invalid || undefined),
    required,
    disabled,
  })
  const l = useLabels('combobox', props.labels, props.multiple ? { remove: props.removeLabel } : { clear: props.clearLabel, open: props.openLabel })
  const model = useComboboxItems(props)
  const onKeyDown = (e: InputKeyEvent) => {
    keepOnEscape(e)
    model.ignoreStaleEnter(e)
  }
  const rootProps: RootProps = {
    ...model.rootProps,
    disabled: inputProps.disabled,
    required: inputProps.required,
    name: fieldName,
  }
  const popup = (anchor?: RefObject<HTMLElement | null>) => (
    <ComboboxPopup
      options={options}
      emptyText={props.emptyText}
      renderOption={props.renderOption}
      loading={props.loading}
      loadingText={props.loadingText}
      query={model.query}
      createLabel={props.createLabel}
      labels={props.labels}
      anchor={anchor}
    />
  )

  if (props.multiple)
    return <MultiCombobox {...props} removePrefix={l.remove} onKeyDown={onKeyDown} rootProps={rootProps} inputProps={inputProps} created={model.created} popup={popup} />

  return (
    <SingleCombobox {...props} rootProps={rootProps} created={model.created}>
      <div className={cn('relative w-full', className)}>
        {props.leading && (
          <BaseCombobox.Value>
            {(v: string | null) =>
              v != null && (
                <span data-leading="" className="pointer-events-none absolute inset-y-0 start-3 flex items-center">{props.leading?.(v)}</span>
              )
            }
          </BaseCombobox.Value>
        )}
        <BaseCombobox.Input
          {...inputProps}
          placeholder={placeholder}
          onKeyDown={onKeyDown}
          className={cn(
            controlClasses,
            props.clearable === false ? 'pe-10' : 'pe-18',
            'ps-3 [[data-leading]~&]:ps-9',
            'text-sm',
            sizes[size],
          )}
        />
        <div className="absolute inset-y-0 end-1 flex items-center text-fg-muted">
          {props.clearable !== false && (
            <BaseCombobox.Clear aria-label={l.clear} className={iconButtonClasses}>
              <X aria-hidden="true" className="size-4" />
            </BaseCombobox.Clear>
          )}
          <BaseCombobox.Trigger aria-label={l.open} className={iconButtonClasses}>
            <ChevronDown aria-hidden="true" className="size-4" />
          </BaseCombobox.Trigger>
        </div>
      </div>
      {popup()}
    </SingleCombobox>
  )
}

const iconButtonClasses =
  'inline-flex size-8 cursor-pointer items-center justify-center rounded-chip hover:bg-surface-hover hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed'

/** Base UI clears the whole selection on Escape when closed; keep it. */
const keepOnEscape = (e: InputKeyEvent) => {
  if (e.key === 'Escape' && e.currentTarget.getAttribute('aria-expanded') !== 'true') e.preventBaseUIHandler()
}

type RootProps = ReturnType<typeof useComboboxItems>['rootProps'] & {
  disabled?: boolean
  required?: boolean
  name?: string
}
type Created = ReturnType<typeof useComboboxItems>['created']

function SingleCombobox({
  value,
  defaultValue,
  onValueChange,
  clearOnSelect = false,
  options,
  rootProps,
  created,
  children,
}: ComboboxSingleProps & { rootProps: RootProps; created: Created; children: ReactNode }) {
  const [current, set] = useControlled<string | null>(clearOnSelect ? null : emptyToNull(value, options), emptyToNull(defaultValue ?? null, options), useFormEdit(rootProps.name, onValueChange))
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  return (
    <BaseCombobox.Root
      {...rootProps}
      open={open}
      onOpenChange={setOpen}
      {...(clearOnSelect && {
        inputValue: text,
        onInputValueChange: (next: string, details: { reason: string }) => {
          const shown = details.reason === 'item-press' ? '' : next
          setText(shown)
          rootProps.onInputValueChange(shown)
        },
      })}
      value={current}
      onValueChange={(v, details) => {
        // Emptying the text starts a new search, it does not clear the value (the clear button does). The list opens,
        // and Base UI puts the label back when it closes without a pick.
        if (details.reason === 'input-clear') {
          details.cancel()
          setOpen(true)
        } else if (!created(v)) set(v)
      }}
    >
      {children}
    </BaseCombobox.Root>
  )
}

function MultiCombobox({
  value,
  defaultValue,
  onValueChange,
  options,
  placeholder,
  renderOption,
  removePrefix,
  size = 'md',
  className,
  rootProps,
  inputProps,
  created,
  onKeyDown,
  popup,
}: ComboboxMultiProps & {
  rootProps: RootProps
  removePrefix: string
  inputProps: object
  created: Created
  onKeyDown: (e: InputKeyEvent) => void
  popup: (anchor: RefObject<HTMLElement | null>) => ReactNode
}) {
  const [current, set] = useControlled<string[]>(value, defaultValue ?? [], useFormEdit(rootProps.name, onValueChange))
  const anchor = useRef<HTMLDivElement>(null)
  const byValue = useOptionLookup(options)
  return (
    <BaseCombobox.Root {...rootProps} multiple value={current} onValueChange={(v) => created(v) || set(v)}>
      <BaseCombobox.Chips
        ref={anchor}
        className={cn(
          'flex w-full cursor-text flex-wrap items-center gap-1 rounded-control border border-input bg-surface-2 p-1 text-sm text-fg-strong has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus has-[[aria-invalid=true]]:border-tone-danger has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50',
          minSizes[size],
          className,
        )}
      >
        {current.map((v) => {
          const option = byValue.get(v) ?? { value: v, label: v }
          return (
            <BaseCombobox.Chip
              key={v}
              aria-label={option.label}
              className="rounded-pill outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {/* Keys on the remove button stay with the button (Base UI's chip handler would swallow Enter). */}
              <span className="contents" onKeyDown={(e) => e.stopPropagation()}>
                <RemovableChip
                  labels={{ remove: `${removePrefix} ${option.label}`, removeItem: () => `${removePrefix} ${option.label}` }}
                  disabled={rootProps.disabled}
                  onRemove={() => {
                    // The focused button goes away: move to a neighbour, so touch does not open the keyboard, else to the input.
                    const buttons = [...(anchor.current?.querySelectorAll('button') ?? [])]
                    const i = current.indexOf(v)
                    ;(buttons[i + 1] ?? buttons[i - 1] ?? anchor.current?.querySelector('input'))?.focus()
                    set(current.filter((x) => x !== v))
                  }}
                >
                  {renderOption ? <span className="flex items-center gap-1.5">{renderOption(option)}</span> : option.label}
                </RemovableChip>
              </span>
            </BaseCombobox.Chip>
          )
        })}
        <BaseCombobox.Input
          {...inputProps}
          placeholder={current.length === 0 ? placeholder : undefined}
          onKeyDown={onKeyDown}
          className="h-7 min-w-24 flex-1 bg-transparent px-2 text-fg-strong outline-none placeholder:text-fg-muted disabled:cursor-not-allowed"
        />
      </BaseCombobox.Chips>
      {popup(anchor)}
    </BaseCombobox.Root>
  )
}
