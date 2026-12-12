import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Avatar } from '../src/avatar'
import { CommentThread } from '../src/comment-thread'
import { FileUpload } from '../src/file-upload'
import { FormGroup } from '../src/form-group'
import { ImageTile } from '../src/image-tile'
import { SearchSelect } from '../src/search-select'
import { SecretLinkField } from '../src/secret-link-field'
import { SegmentedControl } from '../src/segmented-control'
import { buildQrSvg } from '../src/qr-code-dialog/qr'
import { QrCodePanel } from '../src/qr-code-dialog'
import { normalizeSocialValue, socialUrl, socialDisplay } from '../src/social-icon'
import { SocialIcon } from '../src/social-icon'
import { Textarea } from '../src/textarea'

describe('Avatar fallback, ImageTile fit, Textarea mono', () => {
  it('Avatar shows the fallback node instead of initials and keeps the name', () => {
    render(<Avatar name="Acme Inc" fallback="🏢" />)
    expect(screen.getByRole('img', { name: 'Acme Inc' })).toBeInTheDocument()
    expect(screen.getByText('🏢')).toBeInTheDocument()
    expect(screen.queryByText('AI')).not.toBeInTheDocument()
  })
  it('ImageTile contain keeps the whole image', () => {
    render(<ImageTile name="Logo" src="/logo.png" fit="contain" />)
    expect(screen.getByRole('img', { name: 'Logo' })).toHaveClass('object-contain')
  })
  it('Textarea mono uses the monospace font', () => {
    render(<Textarea aria-label="Key" mono />)
    expect(screen.getByRole('textbox', { name: 'Key' })).toHaveClass('font-mono')
  })
})

describe('SegmentedControl generic values', () => {
  it('passes the typed value to onValueChange', async () => {
    type View = 'list' | 'grid'
    const onValueChange = vi.fn<(v: View) => void>()
    render(<SegmentedControl<View> aria-label="View" options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }]} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'Grid' }))
    expect(onValueChange).toHaveBeenCalledWith('grid')
  })
})

describe('SearchSelect renderOption gets the original data', () => {
  it('hands the option back with its data', async () => {
    const renderOption = vi.fn((o: { label: string; data?: unknown }) => <span>{`${o.label}:${(o.data as { n: number }).n}`}</span>)
    render(<SearchSelect aria-label="Pick" options={[{ value: 'a', label: 'Alpha', data: { n: 7 } }]} renderOption={renderOption} />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(await screen.findByText('Alpha:7')).toBeInTheDocument()
  })
})

describe('FormGroup description and divider, SecretLinkField emptyDescription', () => {
  it('describes the group and switches to a divider', () => {
    const { container } = render(<FormGroup legend="Privacy" description="Who can see you" variant="divider">x</FormGroup>)
    const group = screen.getByRole('group', { name: 'Privacy' })
    expect(group).toHaveAccessibleDescription('Who can see you')
    expect(group).toHaveClass('border-t')
    expect(group).not.toHaveClass('rounded-card')
    expect(container).toBeTruthy()
  })
  it('SecretLinkField explains the empty state', () => {
    const noop = () => Promise.resolve()
    render(<SecretLinkField url={null} onCreate={noop} onRegenerate={noop} onDisable={noop} emptyDescription="Anyone with the link can join" />)
    expect(screen.getByText('Anyone with the link can join')).toBeInTheDocument()
  })
})

describe('QR code logo options', () => {
  const logo = 'data:image/png;base64,AAAA'
  it('plain puts the logo on a plate in the background colour, badge in the code colour', () => {
    expect(buildQrSvg('x', { logoImage: logo, logoStyle: 'plain' })).toMatch(/<rect[^>]*fill="white"\/><image[^>]*meet/)
    expect(buildQrSvg('x', { logoImage: logo })).toMatch(/fill="black"\/><image[^>]*slice/)
  })
  it('logo={false} draws no logo and a { light, dark } source picks by mode', () => {
    expect(buildQrSvg('x', { logo: false })).not.toContain('<image')
    const onModeChange = vi.fn()
    render(<QrCodePanel value="x" filename="f" mode="dark" onModeChange={onModeChange} logo={false} />)
    expect(screen.getAllByRole('tab', { selected: true })[0]).toHaveTextContent('Dark')
  })
})

describe('WhatsApp and Substack', () => {
  it('normalises, links and displays WhatsApp numbers', () => {
    expect(normalizeSocialValue('whatsapp', '+43 660 1234567')).toBe('436601234567')
    expect(normalizeSocialValue('whatsapp', 'https://wa.me/436601234567?text=hi')).toBe('436601234567')
    expect(socialUrl('whatsapp', '436601234567')).toBe('https://wa.me/436601234567')
    expect(socialDisplay('whatsapp', '436601234567')).toBe('+436601234567')
  })
  it('normalises and links Substack publications', () => {
    expect(normalizeSocialValue('substack', 'https://name.substack.com/p/post')).toBe('name')
    expect(normalizeSocialValue('substack', 'https://substack.com/@name')).toBe('name')
    expect(socialUrl('substack', 'name')).toBe('https://name.substack.com')
  })
  it('SocialIcon draws both', () => {
    const { container } = render(<><SocialIcon platform="whatsapp" /><SocialIcon platform="substack" /></>)
    expect(container.querySelectorAll('svg')).toHaveLength(2)
  })
})

describe('FileUpload uploads list', () => {
  it('lists uploaded files with link, progress and error, and removes by item', async () => {
    const onRemoveUpload = vi.fn()
    const items = [
      { id: '1', name: 'cv.pdf', size: 2048, href: '/cv.pdf' },
      { id: '2', name: 'big.zip', progress: 40 },
      { id: '3', name: 'bad.png', error: 'Server said no' },
    ]
    render(<FileUpload aria-label="Files" uploads={items} onRemoveUpload={onRemoveUpload} />)
    expect(screen.getByRole('link', { name: 'cv.pdf' })).toHaveAttribute('href', '/cv.pdf')
    expect(screen.getByRole('progressbar', { name: 'Uploading big.zip' })).toHaveAttribute('value', '40')
    expect(screen.getByRole('alert')).toHaveTextContent('Server said no')
    await userEvent.click(screen.getByRole('button', { name: 'Remove cv.pdf' }))
    expect(onRemoveUpload).toHaveBeenCalledWith(items[0])
  })
})

describe('CommentThread edit, internal notes, per-comment permissions, custom editor', () => {
  const base = { author: { name: 'Ada' }, body: 'Hello', createdAt: new Date() }
  it('edits a comment with its plain text and saves it', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined)
    render(<CommentThread comments={[{ ...base, id: '1', text: 'Hello', canEdit: true }]} onReply={vi.fn()} onEdit={onEdit} canPost={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
    const box = screen.getByRole('textbox')
    await userEvent.clear(box)
    await userEvent.type(box, 'Hi')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(onEdit).toHaveBeenCalledWith('1', 'Hi')
  })
  it('marks internal notes and edited comments, and hides Reply when canReply is false', () => {
    render(<CommentThread comments={[{ ...base, id: '1', internal: true, editedAt: new Date(), canReply: false }]} onReply={vi.fn()} />)
    expect(screen.getByText('Internal note')).toBeInTheDocument()
    expect(screen.getByText('(edited)')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reply' })).not.toBeInTheDocument()
  })
  it('sends the internal flag from the composer', async () => {
    const onReply = vi.fn().mockResolvedValue(undefined)
    render(<CommentThread comments={[]} onReply={onReply} allowInternal />)
    await userEvent.type(screen.getByRole('textbox'), 'Note')
    await userEvent.click(screen.getByRole('checkbox', { name: /Internal note/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Post' }))
    expect(onReply).toHaveBeenCalledWith(null, 'Note', { internal: true })
  })
  it('renderEditor replaces the text area and owns the string value', async () => {
    const onReply = vi.fn().mockResolvedValue(undefined)
    render(<CommentThread comments={[]} onReply={onReply} renderEditor={({ value, onValueChange }) => <input aria-label="Rich" value={value} onChange={(e) => onValueChange(e.target.value)} />} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Rich' }), 'Bold')
    await userEvent.click(screen.getByRole('button', { name: 'Post' }))
    expect(onReply).toHaveBeenCalledWith(null, 'Bold', { internal: false })
  })
})
