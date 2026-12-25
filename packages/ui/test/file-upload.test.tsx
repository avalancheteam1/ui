import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { FileUpload } from '../src/file-upload'

describe('FileUpload', () => {
  it('lists accepted files, removes them and reports rejections', async () => {
    const onReject = vi.fn()
    render(
      <Field label="Docs">
        <FileUpload multiple accept=".txt" maxBytes={10} onReject={onReject} />
      </Field>,
    )
    const input = screen.getByLabelText('Docs')
    await userEvent.setup({ applyAccept: false }).upload(input, [
      new File(['hi'], 'a.txt', { type: 'text/plain' }),
      new File(['x'], 'b.png', { type: 'image/png' }),
      new File(['x'.repeat(20)], 'c.txt', { type: 'text/plain' }),
    ])
    expect(screen.getByText('a.txt')).toBeInTheDocument()
    expect(onReject.mock.calls[0]![0].map((r: { reason: string }) => r.reason)).toEqual(['type', 'size'])
    expect(screen.getByRole('alert')).toHaveTextContent('b.png')
    await userEvent.click(screen.getByRole('button', { name: 'Remove a.txt' }))
    expect(screen.queryByText('a.txt')).not.toBeInTheDocument()
  })

  it('single mode keeps the current file when a new one is rejected', async () => {
    render(
      <Field label="Doc">
        <FileUpload accept=".txt" />
      </Field>,
    )
    const user = userEvent.setup({ applyAccept: false })
    await user.upload(screen.getByLabelText('Doc'), new File(['hi'], 'a.txt', { type: 'text/plain' }))
    await user.upload(screen.getByLabelText('Doc'), new File(['x'], 'b.png', { type: 'image/png' }))
    expect(screen.getByText('a.txt')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('b.png')
  })
})

describe('FileUpload native input sync', () => {
  it('clears the native input when a controlled parent resets value', () => {
    class DT {
      list: File[] = []
      items = { add: (f: File) => this.list.push(f) }
      get files() {
        return this.list as unknown as FileList
      }
    }
    vi.stubGlobal('DataTransfer', DT)
    const file = new File(['hi'], 'a.txt', { type: 'text/plain' })
    let current: unknown
    // jsdom only accepts a real FileList: make `files` assignable.
    Object.defineProperty(HTMLInputElement.prototype, 'files', { configurable: true, get: () => current, set: (v) => (current = v) })
    const { rerender } = render(<FileUpload name="f" value={[file]} />)
    expect((current as File[]).length).toBe(1)
    rerender(<FileUpload name="f" value={[]} />)
    expect((current as File[]).length).toBe(0)
    vi.unstubAllGlobals()
    delete (HTMLInputElement.prototype as { files?: unknown }).files
  })
})

describe('FileUpload variant="button"', () => {
  it('is one button that opens the file dialog, with no dropzone and no file list', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { container } = render(<FileUpload variant="button" aria-label="Import CSV" accept=".csv" onValueChange={onValueChange} />)
    const button = screen.getByRole('button', { name: 'Import CSV' })
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const click = vi.spyOn(input, 'click')
    await user.click(button)
    expect(click).toHaveBeenCalled()
    await user.upload(input, new File(['a,b'], 'people.csv', { type: 'text/csv' }))
    expect(onValueChange).toHaveBeenCalledWith([expect.objectContaining({ name: 'people.csv' })])
    expect(screen.queryByText('people.csv')).not.toBeInTheDocument()
    // The input is not a second tab stop.
    expect(input).toHaveClass('hidden')
  })

  it('still reports rejected files, and can list files when asked', async () => {
    const user = userEvent.setup({ applyAccept: false })
    const { container } = render(<FileUpload variant="button" showFiles accept=".csv" aria-label="Import" />)
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    await user.upload(input, new File(['x'], 'ok.csv', { type: 'text/csv' }))
    expect(screen.getByText('ok.csv')).toBeInTheDocument()
    await user.upload(input, new File(['x'], 'bad.png', { type: 'image/png' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
  it('loading shows a busy, disabled trigger that does not open the dialog', async () => {
    const user = userEvent.setup()
    const { container } = render(<FileUpload variant="button" loading aria-label="Import CSV" />)
    const button = screen.getByRole('button', { name: 'Import CSV' })
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAttribute('aria-disabled', 'true')
    const click = vi.spyOn(container.querySelector('input[type="file"]') as HTMLInputElement, 'click')
    await user.click(button)
    expect(click).not.toHaveBeenCalled()
  })
})
