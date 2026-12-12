import { render, screen, within } from '@testing-library/react'
import { LabelsProvider } from '../src/labels'
import { describe, expect, it, vi } from 'vitest'
import { SiteFooter, type SiteFooterLink } from '../src/site-footer'

const columns = [
  { title: 'Explore', links: [{ href: '/events', label: 'Events' }, { href: '/blog', label: 'Blog' }] },
  { title: 'Community', links: [{ href: 'https://discord.gg/team1', label: 'Discord' }] },
]

describe('SiteFooter', () => {
  it('renders columns as headed lists inside a footer nav, socials and the legal line', () => {
    render(
      <SiteFooter
        columns={columns}
        socials={[{ platform: 'x', href: 'https://x.com/AvaxTeam1' }, { platform: 'discord', href: 'https://discord.gg/team1', label: 'team1 on Discord' }]}
        legal={<span>© team1</span>}
        className="extra"
      />,
    )
    expect(screen.getByRole('contentinfo')).toHaveClass('extra')
    const nav = screen.getByRole('navigation', { name: 'Footer' })
    expect(within(nav).getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Explore', 'Community'])
    expect(within(nav).getAllByRole('list')).toHaveLength(2)
    expect(within(nav).getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog')
    const socials = screen.getByRole('list', { name: 'Social media' })
    expect(within(socials).getByRole('link', { name: 'X' })).toHaveAttribute('href', 'https://x.com/AvaxTeam1')
    expect(within(socials).getByRole('link', { name: 'team1 on Discord' })).toBeInTheDocument()
    expect(screen.getByText('© team1')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'team1' })).toBeInTheDocument()
  })

  it('renders column links through renderLink', () => {
    const renderLink = vi.fn((link: SiteFooterLink, props: object) => <a data-router="" href={link.href} {...props} />)
    render(<SiteFooter columns={columns} renderLink={renderLink} />)
    expect(screen.getByRole('link', { name: 'Events' })).toHaveAttribute('data-router')
    expect(renderLink).toHaveBeenCalledTimes(3)
  })

  it('names socials with the social label so a provider can translate the platform', () => {
    render(
      <LabelsProvider labels={{ siteFooter: { social: (p) => (p === 'Website' ? 'Webseite' : p) } }}>
        <SiteFooter socials={[{ platform: 'website', href: 'https://team1.network' }, { platform: 'x', href: 'https://x.com/AvaxTeam1' }]} />
      </LabelsProvider>,
    )
    expect(screen.getByRole('link', { name: 'Webseite' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'X' })).toBeInTheDocument()
  })

  it('renders duplicate hrefs without key warnings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <SiteFooter
        columns={[{ title: 'Explore', links: [{ href: '#', label: 'Events' }, { href: '#', label: 'Education' }] }]}
        socials={[{ platform: 'x', href: '#' }, { platform: 'discord', href: '#' }]}
      />,
    )
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('keeps 44px links on touch screens at every width', () => {
    render(<SiteFooter columns={columns} />)
    const link = screen.getByRole('link', { name: 'Events' })
    expect(link).toHaveClass('min-h-control-md', 'md:pointer-fine:min-h-8')
    expect(link).not.toHaveClass('md:min-h-8')
  })

  it('hides the logo with null, omits empty parts and reads labels', () => {
    render(<SiteFooter logo={null} columns={columns} labels={{ nav: 'Fußzeile' }} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Fußzeile' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Social media' })).not.toBeInTheDocument()
  })
})
