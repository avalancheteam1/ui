import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EvmAddressInput } from '../src/evm-address-input'

const VALID = '0x52908400098527886E0F7030069857D2E4169EE7'

async function blurAfterTyping(text: string, props: Parameters<typeof EvmAddressInput>[0] = {}) {
  render(<EvmAddressInput {...props} />)
  const input = screen.getByLabelText(/EVM address/)
  if (text) await userEvent.type(input, text)
  else await userEvent.click(input)
  await userEvent.tab()
  return input
}

describe('EvmAddressInput', () => {
  it('shows no error for a valid address', async () => {
    const input = await blurAfterTyping(VALID)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it.each([
    ['wrong length', '0x1234'],
    ['non-hex', '0x' + 'g'.repeat(40)],
    ['missing 0x', VALID.slice(2)],
  ])('shows an error with aria-invalid for %s', async (_name, text) => {
    const input = await blurAfterTyping(text)
    expect(screen.getByRole('alert')).toHaveTextContent('EVM address')
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows no error when empty, unless required', async () => {
    const { unmount } = render(<EvmAddressInput />)
    await userEvent.click(screen.getByLabelText(/EVM address/))
    await userEvent.tab()
    expect(screen.queryByRole('alert')).toBeNull()
    unmount()

    const input = await blurAfterTyping('', { required: true })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
  })

  it('trims whitespace on blur and onChange receives the trimmed value', async () => {
    const onChange = vi.fn()
    const input = await blurAfterTyping(`  ${VALID}  `, { onValueChange: onChange })
    expect(input).toHaveValue(VALID)
    expect(onChange).toHaveBeenLastCalledWith(VALID)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('works controlled', async () => {
    const onChange = vi.fn()
    render(<EvmAddressInput value={`  ${VALID}`} onValueChange={onChange} />)
    await userEvent.click(screen.getByLabelText(/EVM address/))
    await userEvent.tab()
    expect(onChange).toHaveBeenLastCalledWith(VALID)
  })
})
