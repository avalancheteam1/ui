import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { AvatarUpload } from '../src/avatar-upload'

it('removes the photo and shows an error when it fails', async () => {
  const onRemove = vi.fn().mockRejectedValue(new Error('x'))
  render(<AvatarUpload name="Ada" src="/a.png" onUpload={vi.fn()} onRemove={onRemove} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove' }))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not update'))
  expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument()
})

it('shows the read error when the picked image cannot be decoded', async () => {
  class BadImage {
    onerror: (() => void) | null = null
    set src(_: string) {
      queueMicrotask(() => this.onerror?.())
    }
  }
  vi.stubGlobal('Image', BadImage)
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }))
  const { container } = render(<AvatarUpload name="Ada" onUpload={vi.fn()} />)
  const input = container.querySelector('input[type=file]') as HTMLInputElement
  await userEvent.setup({ applyAccept: false }).upload(input, new File(['x'], 'a.png', { type: 'image/png' }))
  await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
  expect(screen.getByRole('alert')).toHaveTextContent('Could not read that image')
  vi.unstubAllGlobals()
})
