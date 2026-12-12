import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Field } from '../src/field'
import { FormGroup } from '../src/form-group'
import { MarkdownField } from '../src/markdown-field'

describe('MarkdownField', () => {
  it('is labelled by the Field and previews the uncontrolled text', () => {
    render(
      <Field label="About" description="Help">
        <MarkdownField defaultValue="**hi**" name="about" />
      </Field>,
    )
    const box = screen.getByLabelText('About')
    expect(box).toHaveAccessibleDescription(/Help/)
    fireEvent.change(box, { target: { value: '**bold**' } })
    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }))
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    // Still mounted (hidden) so it stays in the form's FormData.
    expect(document.querySelector('textarea[name="about"]')).toHaveValue('**bold**')
  })

  it('controlled: reports changes and counts characters past maxLength', () => {
    const spy = vi.fn()
    function Controlled() {
      const [v, setV] = useState('abc')
      return <MarkdownField aria-label="Text" value={v} onValueChange={(t) => (spy(t), setV(t))} maxLength={5} />
    }
    render(<Controlled />)
    expect(screen.getByText('3/5')).toBeInTheDocument()
    const box = screen.getByLabelText('Text')
    fireEvent.change(box, { target: { value: 'abcdefg' } })
    expect(spy).toHaveBeenCalledWith('abcdefg')
    expect(screen.getByText('7/5').parentElement).toHaveTextContent('7/5 - too long')
    expect(box).toHaveAttribute('aria-invalid', 'true')
  })

  it('switches back to Write when the hidden textarea is invalid', () => {
    render(<MarkdownField aria-label="Text" required labels={{ empty: 'Empty!' }} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Preview' }))
    expect(screen.getByText('Empty!')).toBeInTheDocument()
    fireEvent.invalid(screen.getByLabelText('Text', { selector: 'textarea' }))
    expect(screen.getByRole('tab', { name: 'Write' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('FormGroup', () => {
  it('names the group by its legend and disables its controls', () => {
    render(
      <FormGroup legend="Contact" disabled>
        <input aria-label="Email" />
      </FormGroup>,
    )
    expect(screen.getByRole('group', { name: 'Contact' })).toBeDisabled()
    expect(screen.getByLabelText('Email')).toBeDisabled()
  })
})
