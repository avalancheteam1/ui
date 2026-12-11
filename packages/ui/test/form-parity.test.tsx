import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CheckboxList } from '../src/checkbox-list'
import { DateRangePicker } from '../src/date-range-picker'
import { EvmAddressInput } from '../src/evm-address-input'
import { Field } from '../src/field'
import { Input } from '../src/input'
import { SegmentedControl } from '../src/segmented-control'
import { Slider } from '../src/slider'

const options = [
  { value: 'de', label: 'Germany' },
  { value: 'at', label: 'Austria' },
  { value: 'ch', label: 'Switzerland' },
]

describe('CheckboxList search', () => {
  it('filters options by label and shows the empty text', async () => {
    render(<CheckboxList aria-label="Countries" options={options} value={['de']} onValueChange={() => {}} searchable emptyText="Nothing" />)
    const search = screen.getByRole('searchbox', { name: 'Search' })
    await userEvent.type(search, 'aus')
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.getByText('Austria')).toBeInTheDocument()
    await userEvent.clear(search)
    await userEvent.type(search, 'xyz')
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
    expect(screen.getByText('Nothing')).toBeInTheDocument()
  })
})

describe('DateRangePicker min/max', () => {
  it('disables days outside the bounds and the month buttons past them', async () => {
    const d = (day: number) => new Date(2024, 2, day)
    render(<DateRangePicker aria-label="Period" locale="en-US" defaultMonth={d(15)} min={d(5)} max={d(20)} />)
    await userEvent.click(screen.getByRole('button', { name: /Period/ }))
    await screen.findByRole('grid')
    const day = (n: number) => screen.getByRole('button', { name: new RegExp(`March ${n}, 2024$`) })
    expect(day(4)).toBeDisabled()
    expect(day(5)).toBeEnabled()
    expect(day(20)).toBeEnabled()
    expect(day(21)).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })

  it('stops keyboard focus at the bound', async () => {
    const d = (day: number) => new Date(2024, 2, day)
    const user = userEvent.setup()
    render(<DateRangePicker aria-label="Period" locale="en-US" defaultValue={{ from: d(18), to: d(19) }} max={d(20)} />)
    await user.click(screen.getByRole('button', { name: /Period/ }))
    const day = (n: number) => screen.getByRole('button', { name: new RegExp(`March ${n}, 2024$`) })
    await waitFor(() => expect(day(18)).toHaveFocus())
    await user.keyboard('{ArrowDown}')
    expect(day(20)).toHaveFocus()
  })
})

describe('Slider formatValue', () => {
  it('sets aria-valuetext and the readout', () => {
    render(<Slider aria-label="Size" defaultValue={60} formatValue={(v) => `${v}%`} showValue />)
    expect(screen.getByRole('slider', { name: 'Size' })).toHaveAttribute('aria-valuetext', '60%')
    expect(screen.getByText('60%')).toBeInTheDocument()
  })
})

describe('Field hint', () => {
  it('toggles the hint with an expandable info button', async () => {
    render(
      <Field label="Name" hint="Shown on your profile.">
        <Input />
      </Field>,
    )
    const button = screen.getByRole('button', { name: 'More information' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Shown on your profile.')).not.toBeVisible()
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Shown on your profile.')).toBeVisible()
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
  })
})

describe('SegmentedControl icon-only option', () => {
  it('is named by its aria-label', () => {
    render(
      <SegmentedControl
        aria-label="View"
        options={[
          { value: 'grid', icon: <svg />, 'aria-label': 'Grid' },
          { value: 'list', label: 'List' },
        ]}
      />,
    )
    expect(screen.getByRole('button', { name: 'Grid' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'List' })).toBeInTheDocument()
  })
})

describe('EvmAddressInput validMessage', () => {
  it('confirms a valid address', async () => {
    render(<EvmAddressInput validMessage="Valid address" defaultValue={`0x${'a'.repeat(40)}`} />)
    expect(screen.getByText('Valid address')).toBeInTheDocument()
  })
})
