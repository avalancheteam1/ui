import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { PageHeader } from '../src/page-header'

it('renders the badge next to the title, outside the heading', () => {
  render(<PageHeader title="Members" badge={<span>Draft</span>} />)
  const heading = screen.getByRole('heading', { level: 1, name: 'Members' })
  expect(heading).not.toHaveTextContent('Draft')
  expect(screen.getByText('Draft').parentElement?.parentElement).toBe(heading.parentElement?.parentElement)
})

it('renders no badge wrapper without one', () => {
  const { container } = render(<PageHeader title="Members" />)
  expect(container.querySelector('h1')?.parentElement?.nextElementSibling).toBeNull()
})
