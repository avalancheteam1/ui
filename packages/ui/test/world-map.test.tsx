import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { geoNaturalEarth1 } from 'd3-geo'
import { describe, expect, it, vi } from 'vitest'
import { WorldMap, fitView } from '../src/world-map'
import { declutterLabels } from '../src/world-map/declutter'
import { DOTS, project } from '../src/world-map/natural-earth'
import data from '../src/world-map/world-dots.json'

function nearestDotCode(lng: number, lat: number): string {
  const [x, y] = project(lng, lat)
  let best = ''
  let bestD = Infinity
  for (const dot of DOTS) {
    const d = (dot.x - x) ** 2 + (dot.y - y) ** 2
    if (d < bestD) {
      bestD = d
      best = dot.code
    }
  }
  return best
}

describe('world-map projection', () => {
  it.each([
    ['Vienna', 16.37, 48.21, 'AT'],
    ['Sao Paulo', -46.63, -23.55, 'BR'],
    ['Lagos', 3.38, 6.52, 'NG'],
  ])('%s lands on a dot of its country', (_city, lng, lat, code) => {
    expect(nearestDotCode(lng, lat)).toBe(code)
  })

  it('matches d3 geoNaturalEarth1 with the stored constants', () => {
    const d3 = geoNaturalEarth1()
      .scale(data.scale)
      .translate(data.translate as [number, number])
    for (const [lng, lat] of [
      [16.37, 48.21],
      [-120, -40],
      [179, 80],
      [0, 0],
    ] as const) {
      const [x, y] = project(lng, lat)
      const [dx, dy] = d3([lng, lat])!
      expect(x).toBeCloseTo(dx, 6)
      expect(y).toBeCloseTo(dy, 6)
    }
  })

  it('has no dot without an ISO alpha-2 code (same codes as CountrySelect)', () => {
    expect(DOTS.length).toBeGreaterThan(4000)
    expect(DOTS.every((d) => /^[A-Z]{2}$/.test(d.code))).toBe(true)
  })

  it('includes small states the 110m atlas leaves out', () => {
    for (const code of ['SG', 'MT', 'BH', 'LI', 'MC', 'MV', 'MU']) expect(data.codes).toContain(code)
  })
})

describe('declutterLabels', () => {
  it('leaves no overlapping label rects for a dense cluster', () => {
    const boxes = Array.from({ length: 14 }, (_, i) => ({
      anchor: [540 + (i % 4), 98 + (i % 3)] as [number, number],
      width: 60 + (i % 5) * 10,
      height: 34,
    }))
    const pos = declutterLabels(boxes, 1000, 436)
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!
        const b = boxes[j]!
        const overlapX = (a.width + b.width) / 2 - Math.abs(pos[i]![0] - pos[j]![0])
        const overlapY = (a.height + b.height) / 2 - Math.abs(pos[i]![1] - pos[j]![1])
        expect(overlapX <= 0 || overlapY <= 0, `labels ${i} and ${j} overlap`).toBe(true)
      }
    }
  })
})

describe('WorldMap', () => {
  const markers = [
    { id: 'austria', lat: 48.21, lng: 16.37, label: 'Austria', description: '12 members' },
    { id: 'nigeria', lat: 6.52, lng: 3.38, label: 'Nigeria' },
  ]

  it('clicking a country dot selects the country', () => {
    const onSelect = vi.fn()
    const { container } = render(<WorldMap values={{ AT: 12 }} onSelect={onSelect} />)
    const dot = container.querySelector('[data-code="AT"] circle')!
    fireEvent.click(dot)
    expect(onSelect).toHaveBeenCalledWith({ type: 'country', id: 'AT' })
  })

  it('clicking a marker selects the marker', async () => {
    const onSelect = vi.fn()
    render(<WorldMap markers={markers} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: /Nigeria/ }))
    expect(onSelect).toHaveBeenCalledWith({ type: 'marker', id: 'nigeria' })
  })

  it('hover shows the country name and value', () => {
    const { container } = render(<WorldMap values={{ AT: 1234 }} />)
    fireEvent.pointerMove(container.querySelector('[data-code="AT"] circle')!)
    const tip = screen.getByRole('status')
    expect(tip).toHaveTextContent('Austria')
    expect(tip).toHaveTextContent('1,234')
  })

  it('zoom buttons change the zoom level', async () => {
    render(<WorldMap />)
    const zoomOut = screen.getByRole('button', { name: 'Zoom out' })
    expect(zoomOut).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(zoomOut).toBeEnabled()
  })

  it('a plain wheel scrolls the page (with a hint); Ctrl/Cmd + wheel zooms', () => {
    const { container } = render(<WorldMap />)
    const svg = container.querySelector('svg')!
    expect(fireEvent.wheel(svg, { deltaY: -100 })).toBe(true)
    expect(screen.getByText('Hold Ctrl and scroll to zoom').className).toContain('opacity-100')
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
    expect(fireEvent.wheel(svg, { deltaY: -100, ctrlKey: true })).toBe(false)
    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
    // Zoomed in, a plain wheel still belongs to the page.
    expect(fireEvent.wheel(svg, { deltaY: 100 })).toBe(true)
    expect(fireEvent.wheel(svg, { deltaY: 100, metaKey: true })).toBe(false)
  })

  it('never traps vertical touch scrolling, even zoomed in', async () => {
    const { container } = render(<WorldMap />)
    const svg = container.querySelector('svg')!
    await userEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(svg).toHaveClass('touch-pan-y')
  })

  it('zooms with + and -, and pans with arrows when zoomed', () => {
    const { container } = render(<WorldMap />)
    const svg = container.querySelector('svg')!
    const zoomOut = screen.getByRole('button', { name: 'Zoom out' })
    fireEvent.keyDown(svg, { key: '+' })
    expect(zoomOut).toBeEnabled()
    const group = svg.querySelector('g')!
    const before = group.getAttribute('style')
    fireEvent.keyDown(svg, { key: 'ArrowRight' })
    expect(group.getAttribute('style')).not.toBe(before)
    fireEvent.keyDown(svg, { key: '-' })
    expect(zoomOut).toBeDisabled()
  })

  it('selects a country with the keyboard picker', async () => {
    const onSelect = vi.fn()
    render(<WorldMap values={{ AT: 12 }} onSelect={onSelect} />)
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Select country' }), 'AT')
    expect(onSelect).toHaveBeenCalledWith({ type: 'country', id: 'AT' })
  })
})

describe('WorldMap parity features', () => {
  const chapter = { id: 'dach', label: 'DACH', description: '40 members', countries: ['AT', 'DE', 'CH'] }
  const scaleOf = (c: HTMLElement) => Number(/scale\(([\d.]+)\)/.exec(c.querySelector('svg > g')!.getAttribute('style') ?? '')?.[1])

  it('hovering a country of a marker area highlights the whole area and the label', () => {
    const { container } = render(<WorldMap markers={[chapter]} />)
    fireEvent.pointerMove(container.querySelector('[data-code="AT"] circle')!)
    const highlighted = container.querySelectorAll('circle.fill-accent:not(.stroke-background)').length
    const areaDots = ['AT', 'DE', 'CH'].reduce((n, code) => n + container.querySelectorAll(`[data-code="${code}"] circle`).length, 0)
    expect(highlighted).toBe(areaDots)
    expect(screen.getByText('DACH').parentElement!.className).toContain('border-accent')
  })

  it('places a marker without coordinates at its countries and selects it from a country click', () => {
    const onSelect = vi.fn()
    const { container } = render(<WorldMap markers={[chapter]} onSelect={onSelect} />)
    expect(screen.getByRole('button', { name: /DACH/ })).toBeInTheDocument()
    fireEvent.click(container.querySelector('[data-code="DE"] circle')!)
    expect(onSelect).toHaveBeenCalledWith({ type: 'marker', id: 'dach' })
  })

  it('pins a custom tooltip on click and closes it with the button or Escape', async () => {
    const onDeselect = vi.fn()
    const { container } = render(
      <WorldMap pinOnClick onDeselect={onDeselect} renderTooltip={(code, { pinned }) => <a href={`/c/${code}`}>{pinned ? 'pinned ' : ''}{code} projects</a>} />,
    )
    fireEvent.click(container.querySelector('[data-code="AT"] circle')!)
    const dialog = screen.getByRole('dialog', { name: 'Austria' })
    expect(within(dialog).getByRole('link', { name: 'pinned AT projects' })).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onDeselect).toHaveBeenCalledTimes(1)

    fireEvent.click(container.querySelector('[data-code="AT"] circle')!)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onDeselect).toHaveBeenCalledTimes(2)
  })

  it('calls onDeselect for a click on empty map', () => {
    const onDeselect = vi.fn()
    render(<WorldMap onSelect={vi.fn()} onDeselect={onDeselect} />)
    // jsdom has no layout, so a click on the svg itself hits no country.
    fireEvent.click(screen.getByRole('img', { name: 'World map' }))
    expect(onDeselect).toHaveBeenCalled()
  })

  it('zoomable={false} hides zoom but keeps the tooltip; decorative is static and hidden', () => {
    const { container, unmount } = render(<WorldMap zoomable={false} values={{ AT: 3 }} />)
    expect(screen.queryByRole('button', { name: 'Zoom in' })).not.toBeInTheDocument()
    fireEvent.wheel(screen.getByRole('img'), { deltaY: -100 })
    expect(scaleOf(container)).toBe(1)
    fireEvent.pointerMove(container.querySelector('[data-code="AT"] circle')!)
    expect(screen.getByRole('status')).toHaveTextContent('Austria')
    unmount()

    const deco = render(<WorldMap decorative markers={[chapter]} />)
    expect(deco.container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('fits the view to focus countries, draws only them with focusOnly, and resets there', async () => {
    const { container } = render(<WorldMap focus={['AT', 'CH']} focusOnly />)
    const z = scaleOf(container)
    expect(z).toBeGreaterThan(1)
    expect(container.querySelectorAll('[data-code]')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Reset view' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Zoom out' }))
    await userEvent.click(screen.getByRole('button', { name: 'Reset view' }))
    expect(scaleOf(container)).toBe(z)
    expect(fitView(['XX'])).toEqual({ z: 1, cx: expect.any(Number), cy: expect.any(Number) })
  })

  it('pinch zooms with two pointers', () => {
    const { container } = render(<WorldMap />)
    const svg = screen.getByRole('img')
    fireEvent.pointerDown(svg, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerDown(svg, { pointerId: 2, button: 0, clientX: 120, clientY: 100 })
    fireEvent.pointerMove(svg, { pointerId: 2, clientX: 160, clientY: 100 })
    expect(scaleOf(container)).toBeCloseTo(3, 5)
    fireEvent.pointerUp(svg, { pointerId: 1 })
    fireEvent.pointerUp(svg, { pointerId: 2 })
  })

  it('wheelZoom={false} leaves the wheel to the page', () => {
    const { container } = render(<WorldMap wheelZoom={false} />)
    expect(fireEvent.wheel(screen.getByRole('img'), { deltaY: -100, ctrlKey: true })).toBe(true)
    expect(scaleOf(container)).toBe(1)
  })

  it('pans with two fingers while pinching', () => {
    const { container } = render(<WorldMap />)
    const svg = screen.getByRole('img')
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1000, height: 436, right: 1000, bottom: 436, x: 0, y: 0, toJSON: () => ({}) })
    fireEvent.pointerDown(svg, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerDown(svg, { pointerId: 2, button: 0, clientX: 140, clientY: 100 })
    fireEvent.pointerMove(svg, { pointerId: 2, clientX: 180, clientY: 100 })
    const before = container.querySelector('svg > g')!.getAttribute('style')
    // Both fingers move left by the same amount: same zoom, map follows.
    fireEvent.pointerMove(svg, { pointerId: 1, clientX: 50, clientY: 100 })
    fireEvent.pointerMove(svg, { pointerId: 2, clientX: 130, clientY: 100 })
    const after = container.querySelector('svg > g')!.getAttribute('style')
    expect(scaleOf(container)).toBeCloseTo(2, 5)
    expect(after).not.toBe(before)
  })
})

describe('WorldMap variant="shapes"', () => {
  it('loads country outlines, colours valued countries and keeps selection', async () => {
    const onSelect = vi.fn()
    const { container } = render(<WorldMap variant="shapes" values={{ AT: 12, SG: 3 }} onSelect={onSelect} />)
    // Empty until the lazy import resolves.
    expect(container.querySelector('[data-code]')).toBeNull()
    await waitFor(() => expect(container.querySelector('[data-code="AT"] > path')).toBeInTheDocument())
    const at = container.querySelector('[data-code="AT"] > path')!
    expect(at.getAttribute('d')).toMatch(/^m[\d.]+ [\d.]+/)
    expect(container.querySelector('[data-code="AT"]')!.getAttribute('style')).toContain('var(--t1-accent) 100%')
    expect(container.querySelector('[data-code="DE"]')).toHaveClass('fill-fg-muted/30')
    // Small states that are only a dot in the dot map still get a (circle) shape.
    expect(container.querySelector('[data-code="SG"] > path')).toBeInTheDocument()
    expect(container.querySelectorAll('[data-code] circle')).toHaveLength(0)
    fireEvent.click(at)
    expect(onSelect).toHaveBeenCalledWith({ type: 'country', id: 'AT' })
  })
})

describe('WorldMap fillMarkerAreas', () => {
  const chapter = { id: 'dach', label: 'DACH', countries: ['AT', 'DE'] }

  it('tints the countries of every marker all the time, and only with the prop', () => {
    const { container, rerender } = render(<WorldMap markers={[chapter]} />)
    expect(container.querySelector('[data-code="AT"]')).toHaveClass('fill-fg-muted/30')
    rerender(<WorldMap markers={[chapter]} fillMarkerAreas />)
    expect(container.querySelector('[data-code="AT"]')).toHaveClass('fill-accent/40')
    expect(container.querySelector('[data-code="DE"]')).toHaveClass('fill-accent/40')
    // Countries outside every marker stay quiet.
    expect(container.querySelector('[data-code="FR"]')).toHaveClass('fill-fg-muted/30')
  })

  it('keeps the value colour of a country that has a value', () => {
    const { container } = render(<WorldMap markers={[chapter]} values={{ AT: 5 }} fillMarkerAreas />)
    expect(container.querySelector('[data-code="AT"]')).not.toHaveClass('fill-accent/40')
    expect(container.querySelector('[data-code="DE"]')).toHaveClass('fill-accent/40')
  })
})
