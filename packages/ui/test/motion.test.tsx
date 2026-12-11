import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Combobox } from '../src/combobox'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../src/menu'
import { Popover, PopoverContent, PopoverTrigger } from '../src/popover'
import { Tooltip } from '../src/tooltip'

// Every anchored popup shares the enter/exit recipe from src/internal/motion.ts.
function expectMotion(el: Element | null) {
  expect(el).not.toBeNull()
  expect(el!.classList.contains('motion-reduce:transition-none')).toBe(true)
  expect(el!.classList.contains('data-[starting-style]:opacity-0')).toBe(true)
}

describe('popup motion', () => {
  it('Popover', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent>Body</PopoverContent>
      </Popover>,
    )
    expectMotion(await screen.findByRole('dialog'))
  })

  it('Menu', async () => {
    render(
      <Menu defaultOpen>
        <MenuTrigger>Open</MenuTrigger>
        <MenuContent>
          <MenuItem>One</MenuItem>
        </MenuContent>
      </Menu>,
    )
    expectMotion(await screen.findByRole('menu'))
  })

  it('Tooltip', async () => {
    render(
      <Tooltip content="Hint" delay={0}>
        <button>Target</button>
      </Tooltip>,
    )
    await userEvent.setup().hover(screen.getByRole('button', { name: 'Target' }))
    expectMotion((await screen.findByText('Hint')).closest('[data-side]'))
  })

  it('Combobox', async () => {
    render(<Combobox aria-label="City" options={[{ value: 'at', label: 'Vienna' }]} />)
    await userEvent.setup().click(screen.getByRole('combobox', { name: 'City' }))
    expectMotion((await screen.findByRole('listbox')).closest('[data-side]'))
  })
})
