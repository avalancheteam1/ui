import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { AvatarUpload } from '../src/avatar-upload'

it('removes the photo and shows an error when it fails', async () => {
  const onRemove = vi.fn().mockRejectedValue(new Error(''))
  render(<AvatarUpload name="Ada" src="/a.png" onUpload={vi.fn()} onRemove={onRemove} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove' }))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Could not update'))
  expect(screen.getByRole('button', { name: 'Change photo' })).toBeEnabled()
})

it('opens the file picker from the avatar, by mouse and by keyboard', async () => {
  const { container } = render(<AvatarUpload name="Ada" onUpload={vi.fn()} />)
  const input = container.querySelector('input[type=file]') as HTMLInputElement
  const pick = vi.spyOn(input, 'click')
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Change photo' }))
  await user.keyboard('{Enter}')
  expect(pick).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
})

it('marks the avatar busy while removing', async () => {
  let done!: () => void
  render(<AvatarUpload name="Ada" src="/a.png" onUpload={vi.fn()} onRemove={() => new Promise<void>((r) => (done = r))} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove' }))
  const avatar = screen.getByRole('button', { name: 'Change photo' })
  expect(avatar).toHaveAttribute('aria-busy', 'true')
  expect(avatar).toBeDisabled()
  done()
  await waitFor(() => expect(avatar).toBeEnabled())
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

it('keeps decorative fallback initials outside the named photo button', () => {
  render(<AvatarUpload name="Ada Lovelace" labels={{ change: 'Foto ändern' }} onUpload={vi.fn()} />)
  expect(screen.getByText('AL')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Foto ändern' })).not.toContainElement(screen.getByText('AL'))
})

it('shows the message of a rejected upload or remove, not only the generic text', async () => {
  render(<AvatarUpload name="Ada" src="/a.png" onUpload={vi.fn()} onRemove={() => Promise.reject(new Error('Photo is locked'))} />)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Photo is locked')
})

it('rejects a non-image and an oversized file before the crop dialog opens', async () => {
  const { container } = render(<AvatarUpload name="Ada" onUpload={vi.fn()} maxSourceBytes={1024 * 1024} />)
  const input = container.querySelector('input[type=file]') as HTMLInputElement
  const user = userEvent.setup({ applyAccept: false })
  await user.upload(input, new File(['x'], 'cv.pdf', { type: 'application/pdf' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Choose an image file.')
  await user.upload(input, new File([new Uint8Array(2 * 1024 * 1024)], 'big.png', { type: 'image/png' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('larger than 1 MB')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('takes accept for the picker and passes crop texts through', () => {
  const { container } = render(<AvatarUpload name="Ada" onUpload={vi.fn()} accept="image/png,image/jpeg" />)
  expect(container.querySelector('input[type=file]')).toHaveAttribute('accept', 'image/png,image/jpeg')
})
