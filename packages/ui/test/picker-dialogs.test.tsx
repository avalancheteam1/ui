import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { IconPicker } from '../src/icon-picker'
import { ImageCropDialog } from '../src/image-crop-dialog'

it('IconPicker opens, filters by search and reports the selection', async () => {
  const user = userEvent.setup()
  const onValueChange = vi.fn()
  const options = [
    { value: 'cat', label: 'Cat', icon: <i /> },
    { value: 'dog', label: 'Dog', icon: <i /> },
  ]
  render(<IconPicker options={options} onValueChange={onValueChange} />)
  await user.click(screen.getByRole('button', { name: 'Choose icon' }))
  await user.type(await screen.findByRole('searchbox', { name: 'Search icons' }), 'do')
  expect(screen.queryByRole('button', { name: 'Cat' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Dog' }))
  expect(onValueChange).toHaveBeenCalledWith('dog')
})

it('ImageCropDialog shows the Cancel and confirm buttons and takes label overrides', async () => {
  // Always replaced: Vitest cannot read the Blob of a jsdom that has its own createObjectURL.
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
  const file = new File(['x'], 'a.png', { type: 'image/png' })
  const { unmount } = render(<ImageCropDialog file={file} onClose={vi.fn()} onCropped={vi.fn()} />)
  expect(await screen.findByRole('dialog', { name: 'Crop your photo' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  unmount()
  render(<ImageCropDialog file={file} onClose={vi.fn()} onCropped={vi.fn()} labels={{ confirm: 'Apply' }} />)
  expect(await screen.findByRole('button', { name: 'Apply' })).toBeInTheDocument()
})
