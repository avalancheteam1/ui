import { fireEvent, render, screen } from '@testing-library/react'
import type { ComponentProps, ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { AccessDenied } from '../src/access-denied'
import { BackLink } from '../src/back-link'
import { Breadcrumbs } from '../src/breadcrumbs'
import { Button } from '../src/button'
import { Card } from '../src/card'
import { CardFooterLink } from '../src/card-footer-link'
import { DataTable } from '../src/data-table'
import { AppLink, LinkProvider } from '../src/link-provider'
import { Menu, MenuContent, MenuLinkItem, MenuTrigger } from '../src/menu'
import { NavTab } from '../src/nav-tabs'
import { StatCard } from '../src/stat-card'
import { TextLink } from '../src/text-link'
import { ToggleChip } from '../src/toggle-chip'

const Router = (props: ComponentProps<'a'>) => <a data-router="" {...props} />
const show = (ui: ReactNode) => render(<LinkProvider component={Router}>{ui}</LinkProvider>)

describe('LinkProvider', () => {
  it.each([
    ['Button', <Button href="/x">go</Button>],
    ['TextLink', <TextLink href="/x">go</TextLink>],
    ['BackLink', <BackLink href="/x">go</BackLink>],
    ['NavTab', <NavTab href="/x">go</NavTab>],
    ['CardFooterLink', <CardFooterLink href="/x">go</CardFooterLink>],
    ['ToggleChip', <ToggleChip href="/x">go</ToggleChip>],
    ['Card', <Card href="/x">go</Card>],
    ['StatCard', <StatCard href="/x" label="go" value={1} />],
    ['Breadcrumbs', <Breadcrumbs items={[{ label: 'go', href: '/x' }, { label: 'here' }]} />],
    ['AccessDenied', <AccessDenied backHref="/x" />],
    ['DataTable', <DataTable data={[{ id: '1' }]} columns={[{ key: 'id', label: 'Id' }]} rowHref={() => '/x'} />],
    ['MenuLinkItem', <Menu defaultOpen><MenuTrigger>m</MenuTrigger><MenuContent><MenuLinkItem href="/x">go</MenuLinkItem></MenuContent></Menu>],
  ])('%s goes through the router link', (_, ui) => {
    const { baseElement } = show(ui)
    const link = baseElement.querySelector('a[data-router]')
    expect(link).toHaveAttribute('href', '/x')
    expect(link).not.toHaveAttribute('type')
  })

  it.each(['https://example.com', '//example.com', '/\\example.com', 'mailto:a@example.com', '#top'])('leaves %s to the browser', (href) => {
    show(<AppLink href={href}>go</AppLink>)
    expect(screen.getByText('go')).not.toHaveAttribute('data-router')
  })

  it('leaves new tabs and downloads to the browser, takes queries', () => {
    show(<><AppLink href="/a" target="_blank">tab</AppLink><AppLink href="/b" download>file</AppLink><AppLink href="?tab=2">query</AppLink></>)
    expect(screen.getByText('tab')).not.toHaveAttribute('data-router')
    expect(screen.getByText('file')).not.toHaveAttribute('data-router')
    expect(screen.getByText('query')).toHaveAttribute('data-router')
  })

  it('renders a plain link without a provider, and `render` wins over it', () => {
    render(<Button href="/x">plain</Button>)
    expect(screen.getByRole('link', { name: 'plain' })).toHaveAttribute('href', '/x')
    show(<Button href="/x" render={<a href="/y" />}>own</Button>)
    expect(screen.getByRole('link', { name: 'own' })).toHaveAttribute('href', '/y')
    expect(screen.getByRole('link', { name: 'own' })).not.toHaveAttribute('data-router')
  })

  it('a disabled link button does not navigate', () => {
    const onClick = vi.fn()
    show(<Button href="/x" disabled onClick={onClick}>go</Button>)
    expect(fireEvent.click(screen.getByRole('link', { name: 'go' }))).toBe(false)
    expect(onClick).not.toHaveBeenCalled()
  })
})
