import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ImageTile } from '../src/image-tile'

it('falls back to the initial on load error and uploads picked files', () => {
  const onUpload = vi.fn()
  const { container } = render(<ImageTile name="acme" src="/x.png" onUpload={onUpload} />)
  fireEvent.error(screen.getByRole('img', { name: 'acme' }))
  expect(screen.getByRole('img', { name: 'acme' })).toHaveTextContent('A')
  const file = new File(['x'], 'a.png', { type: 'image/png' })
  fireEvent.change(container.querySelector('input[type=file]')!, { target: { files: [file] } })
  expect(onUpload).toHaveBeenCalledWith(file)
})
