import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Linkify, linkifyParts } from '../src/linkify'
import { sparklinePaths } from '../src/sparkline'

describe('linkifyParts', () => {
  it('splits URLs and emails, trimming sentence punctuation', () => {
    expect(linkifyParts('See https://team1.network/a?b=1. Or mail hi@team1.network!')).toEqual([
      { type: 'text', value: 'See ' },
      { type: 'url', value: 'https://team1.network/a?b=1', href: 'https://team1.network/a?b=1' },
      { type: 'text', value: '. Or mail ' },
      { type: 'email', value: 'hi@team1.network', href: 'mailto:hi@team1.network' },
      { type: 'text', value: '!' },
    ])
  })

  it('keeps balanced parentheses and drops an unbalanced closing one', () => {
    expect(linkifyParts('(https://en.wikipedia.org/wiki/Foo_(bar))').map((p) => p.value)).toEqual([
      '(',
      'https://en.wikipedia.org/wiki/Foo_(bar)',
      ')',
    ])
  })

  it('never links other schemes', () => {
    expect(linkifyParts('javascript:alert(1) data:text/html,x ftp://x.y')).toEqual([
      { type: 'text', value: 'javascript:alert(1) data:text/html,x ftp://x.y' },
    ])
  })
})

describe('Linkify', () => {
  it('renders safe external links and mailto links', () => {
    render(<Linkify text="Go to https://x.example or a@b.co" />)
    const url = screen.getByRole('link', { name: 'https://x.example' })
    expect(url).toHaveAttribute('rel', 'noopener noreferrer nofollow')
    expect(url).toHaveAttribute('target', '_blank')
    const mail = screen.getByRole('link', { name: 'a@b.co' })
    expect(mail).toHaveAttribute('href', 'mailto:a@b.co')
    expect(mail).not.toHaveAttribute('target')
  })
})

describe('sparklinePaths', () => {
  it('scales from 0 to the max with a 2px inset', () => {
    expect(sparklinePaths([0, 5, 10], 100, 24).line).toBe('M 0 22 L 50 12 L 100 2')
  })

  it('closes the area along the bottom edge', () => {
    expect(sparklinePaths([1, 1], 10, 10).area).toBe('M 0 2 L 10 2 L 10 10 L 0 10 Z')
  })

  it('handles empty, single, all-zero and negative data', () => {
    expect(sparklinePaths([], 10, 10)).toEqual({ line: '', area: '' })
    expect(sparklinePaths([3], 10, 10).line).toBe('M 0 2 L 10 2')
    expect(sparklinePaths([0, 0], 10, 10).line).toBe('M 0 8 L 10 8')
    expect(sparklinePaths([-10, 10], 10, 10).line).toBe('M 0 8 L 10 2')
  })
})
