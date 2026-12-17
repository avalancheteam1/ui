'use client'

import { Minus, Plus, RotateCcw, X } from 'lucide-react'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { IconButton } from './icon-button'
import { useLabels, useLocale, type LabelsOf } from './labels'
import { canonicalLocale } from './internal/locale'
import { numberFormat } from './internal/number-format'
import { cn } from './utils'
import { LABEL_HEIGHT, declutterLabels, labelWidth } from './world-map/declutter'
import { COUNTRY_NAMES, DOTS, DOT_STEP, MAP_HEIGHT as H, MAP_WIDTH as W, nearestCode, project, type Dot } from './world-map/natural-earth'

export type WorldMapSelection = { type: 'country' | 'marker'; id: string }

export interface WorldMapMarker {
  id: string
  /** Position. Leave both out to place the marker at the centre of its `countries`. */
  lat?: number
  lng?: number
  /** Card title, e.g. a chapter name. */
  label: string
  /** Optional second line, e.g. "12 members". */
  description?: string
  /**
   * ISO alpha-2 codes of the area the marker stands for (e.g. a chapter's countries). Hovering one of
   * them highlights the whole area and the label, clicking one selects the marker, and the area stays
   * highlighted while the marker is selected.
   */
  countries?: string[]
}

export interface WorldMapProps {
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'worldMap'>
  /** `'dots'` (default): dot matrix. `'shapes'`: country outlines, loaded on demand (~24 kB gzip) so dot-only apps never download them. */
  variant?: 'dots' | 'shapes'
  /** Value per country, keyed by ISO 3166-1 alpha-2 code (`'AT'`, same codes as CountrySelect). Higher values are more red. Keep the object stable (module-level or `useMemo`): a new object every render repaints every dot. */
  values?: Record<string, number>
  /** Labelled markers; overlapping labels are pushed apart. */
  markers?: WorldMapMarker[]
  /** Highlighted country or marker. */
  selected?: WorldMapSelection | null
  /** Called with the clicked country or marker. Without it (and without `pinOnClick`) clicks only show the tooltip. */
  onSelect?: (selection: WorldMapSelection) => void
  /** Called on a click on empty map (sea) and on Escape, to clear the selection. */
  onDeselect?: () => void
  /** Tooltip value line. Default: the number, or "No data". */
  formatValue?: (value: number | undefined, code: string) => ReactNode
  /** Replaces the whole tooltip body for a country, e.g. a list of projects. Pinned tooltips can hold links and buttons. */
  renderTooltip?: (code: string, state: { pinned: boolean }) => ReactNode
  /** A click keeps the country's tooltip open (with a close button) until closed, Escape, or a click on empty map. */
  pinOnClick?: boolean
  /** The data is still loading: the map dims and shows "Loading map data…" (announced), clicks and zoom stay off until it arrives. */
  busy?: boolean
  /** There is nothing to show (no values, no markers): the map dims and says so. `busy` wins while both are set. */
  empty?: boolean
  /** Tint the area (`countries`) of every marker all the time, not only on hover and selection. Countries with a `values` entry keep their value colour. */
  fillMarkerAreas?: boolean
  /** Fit the view to these countries (ISO alpha-2), e.g. a chapter's area. Reset returns here. */
  focus?: string[]
  /** With `focus`: draw only the focused countries (a region map). */
  focusOnly?: boolean
  /** Zoom buttons, drag, pinch, wheel and keyboard zoom (default true). `false` keeps hover and clicks. */
  zoomable?: boolean
  /** Ctrl/Cmd + wheel and trackpad-pinch zoom (default true). A plain wheel always scrolls the page and shows `wheelHintLabel`. */
  wheelZoom?: boolean
  /**
   * Shown briefly when someone scrolls over the map. Default "Hold Ctrl (⌘ on Mac) and scroll to zoom".
   * @deprecated Use `labels.wheelHintMac` and `labels.wheelHintOther`.
   */
  wheelHintLabel?: string
  /** Static picture: no hover, clicks, zoom or focus stop, and hidden from screen readers. For hero backgrounds. */
  decorative?: boolean
  /** Country name overrides by ISO alpha-2 code (defaults are English short names). */
  countryNames?: Record<string, string>
  'aria-label'?: string
  /**
   * @deprecated Use `labels.zoomIn`.
   */
  zoomInLabel?: string
  /**
   * @deprecated Use `labels.zoomOut`.
   */
  zoomOutLabel?: string
  /**
   * @deprecated Use `labels.reset`.
   */
  resetViewLabel?: string
  /**
   * @deprecated Use `labels.close`.
   */
  closeLabel?: string
  /**
   * Name of the keyboard country picker (shown when the map has `values` and `onSelect`, or `pinOnClick`).
   * @deprecated Use `labels.selectCountry`.
   */
  selectCountryLabel?: string
  className?: string
}

// Stable default so the memoised dot layer does not repaint on every hover.
const NO_VALUES: Record<string, number> = {}

const R = DOT_STEP * 0.34
const ZOOM_MAX = 8
const ZOOM_STEP = 1.5

const BY_CODE = new Map<string, Dot[]>()
for (const dot of DOTS) BY_CODE.set(dot.code, [...(BY_CODE.get(dot.code) ?? []), dot])

/** Country outlines (SVG path per ISO code, same projection as the dots), built by scripts/build-world-dots.ts. */
type Shapes = Record<string, string>
let shapesCache: Shapes | null = null
let shapesPromise: Promise<Shapes> | undefined
// Dynamic import: bundlers (and the tsup build) put the outlines in their own file.
const loadShapes = () =>
  (shapesPromise ??= import('./world-map/world-shapes.json').then((m) => (shapesCache = m.default as Shapes)))

type View = { z: number; cx: number; cy: number }
const HOME: View = { z: 1, cx: W / 2, cy: H / 2 }

/** Keeps the visible viewport inside the map. */
function clampView({ z, cx, cy }: View): View {
  const hw = W / (2 * z)
  const hh = H / (2 * z)
  return { z, cx: Math.min(W - hw, Math.max(hw, cx)), cy: Math.min(H - hh, Math.max(hh, cy)) }
}

/** Zooms so the map point under screen point `s` (map units at zoom 1) stays put. */
function zoomView(v: View, nextZ: number, s: [number, number] = [W / 2, H / 2]): View {
  const z = Math.min(ZOOM_MAX, Math.max(1, nextZ))
  const mx = v.cx + (s[0] - W / 2) / v.z
  const my = v.cy + (s[1] - H / 2) / v.z
  return clampView({ z, cx: mx - (s[0] - W / 2) / z, cy: my - (s[1] - H / 2) / z })
}

/** View that fits the given countries' dots with some margin; HOME when none have dots. */
export function fitView(codes: readonly string[]): View {
  const dots = codes.flatMap((c) => BY_CODE.get(c) ?? [])
  if (!dots.length) return HOME
  const xs = dots.map((d) => d.x)
  const ys = dots.map((d) => d.y)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  // Margin of 30% plus a few dots, so a one-dot country is not zoomed to fill the box.
  const z = Math.min(ZOOM_MAX, W / ((x1 - x0) * 1.3 + DOT_STEP * 6), H / ((y1 - y0) * 1.3 + DOT_STEP * 6))
  return clampView({ z: Math.max(1, z), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 })
}

/** Centre of a set of countries: the mean of their dots, so larger countries weigh more. */
export function countriesCentre(codes: readonly string[]): [number, number] | null {
  const dots = codes.flatMap((c) => BY_CODE.get(c) ?? [])
  if (!dots.length) return null
  return [dots.reduce((s, d) => s + d.x, 0) / dots.length, dots.reduce((s, d) => s + d.y, 0) / dots.length]
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

/** Base layer, one group per country so a value change recolours a single `fill`. Outlines with `shapes`, else dots. */
const CountryLayer = memo(function CountryLayer({ values, only, areas, shapes }: { values: Record<string, number>; only?: string; areas?: string; shapes?: Shapes | null }) {
  const max = Math.max(0, ...Object.values(values)) || 1
  const onlySet = only ? new Set(only.split(',')) : null
  const areaSet = areas ? new Set(areas.split(',')) : null
  return (
    <g className={shapes ? 'stroke-background' : undefined} strokeWidth={shapes ? 0.5 : undefined}>
      {[...BY_CODE].map(([code, dots]) => {
        if (onlySet && !onlySet.has(code)) return null
        const value = values[code]
        // sqrt so one dominant country does not wash out the rest
        const pct = value === undefined ? 0 : Math.round(35 + 65 * Math.sqrt(Math.max(0, value) / max))
        return (
          <g
            key={code}
            data-code={code}
            className={value === undefined ? (onlySet ? 'fill-accent' : areaSet?.has(code) ? 'fill-accent/40' : 'fill-fg-muted/30') : undefined}
            style={value === undefined ? undefined : { fill: `color-mix(in srgb, var(--t1-accent) ${pct}%, transparent)` }}
          >
            {shapes ? <path d={shapes[code]} vectorEffect="non-scaling-stroke" /> : dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={R} />)}
          </g>
        )
      })}
    </g>
  )
})

type Tip = { code: string; x: number; y: number }

/**
 * Dot-matrix (or, with `variant="shapes"`, outline) world map (Natural Earth). Countries are coloured by `values`, hover shows
 * name and value, markers get labels that never overlap, zoom via buttons, wheel, drag and pinch.
 * Keyboard: focus the map, arrow keys pan when zoomed, +/- zoom, 0 resets, Escape deselects;
 * a hidden country picker selects.
 */
export function WorldMap({
  variant = 'dots',
  values = NO_VALUES,
  markers = [],
  selected = null,
  onSelect,
  onDeselect,
  formatValue: formatValueProp,
  renderTooltip,
  pinOnClick = false,
  focus,
  focusOnly = false,
  fillMarkerAreas = false,
  busy = false,
  empty = false,
  zoomable = true,
  wheelZoom = true,
  decorative = false,
  countryNames,
  'aria-label': ariaLabelProp,
  zoomInLabel,
  zoomOutLabel,
  resetViewLabel,
  wheelHintLabel,
  closeLabel,
  selectCountryLabel,
  labels: labelOverrides,
  className,
}: WorldMapProps) {
  const locale = useLocale()
  const t = useLabels('worldMap', labelOverrides, {
    label: ariaLabelProp,
    zoomIn: zoomInLabel,
    zoomOut: zoomOutLabel,
    reset: resetViewLabel,
    close: closeLabel,
    selectCountry: selectCountryLabel,
    wheelHintMac: wheelHintLabel,
    wheelHintOther: wheelHintLabel,
  })
  const numbers = numberFormat(locale)
  const formatValue = formatValueProp ?? ((value: number | undefined) => (value === undefined ? t.noData : numbers.format(value)))
  const ariaLabel = t.label
  const canZoom = zoomable && !decorative
  const focusKey = focus?.join(',') ?? ''
  const home = useMemo(() => (focusKey ? fitView(focusKey.split(',')) : HOME), [focusKey])
  const [view, setView] = useState<View>(home)
  const [hover, setHover] = useState<Tip | null>(null)
  const [pinned, setPinned] = useState<Tip | null>(null)
  const [labelHover, setLabelHover] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [boxWidth, setBoxWidth] = useState(W)
  const boxRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; view: View; moved: boolean } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinchRef = useRef<{ dist: number; mid: [number, number]; view: View } | null>(null)
  const [wheelHint, setWheelHint] = useState(false)
  const [shapes, setShapes] = useState(shapesCache)
  const loading = variant === 'shapes' && !shapes

  useEffect(() => {
    if (loading) void loadShapes().then(setShapes)
  }, [loading])

  // A new focus moves the view there.
  const [prevHome, setPrevHome] = useState(home)
  if (prevHome !== home) {
    setPrevHome(home)
    setView(home)
  }

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    let hintTimer: ReturnType<typeof setTimeout> | undefined
    // Native listener: React's wheel handler is passive and cannot stop the page (or browser) zooming.
    const onWheel = (e: WheelEvent) => {
      // A plain wheel always scrolls the page, so the map never traps scrolling. Ctrl/Cmd + wheel
      // zooms; trackpad pinch arrives as a ctrl wheel too.
      if (!e.ctrlKey && !e.metaKey) {
        setWheelHint(true)
        clearTimeout(hintTimer)
        hintTimer = setTimeout(() => setWheelHint(false), 1200)
        return
      }
      e.preventDefault()
      setWheelHint(false)
      const box = el.getBoundingClientRect()
      const s: [number, number] = box.width
        ? [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
        : [W / 2, H / 2]
      // Proportional, so a trackpad pinch (small deltas) is smooth and a mouse notch is one step.
      const factor = Math.min(1.25, Math.max(1 / 1.25, Math.exp(-e.deltaY * 0.01)))
      setView((v) => zoomView(v, v.z * factor, s))
    }
    if (canZoom && wheelZoom) el.addEventListener('wheel', onWheel, { passive: false })
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(([entry]) => entry && entry.contentRect.width && setBoxWidth(entry.contentRect.width))
    ro?.observe(el)
    return () => {
      clearTimeout(hintTimer)
      el.removeEventListener('wheel', onWheel)
      ro?.disconnect()
    }
  }, [canZoom, wheelZoom])

  const { z, cx, cy } = view
  /** Map point -> screen position in map units at zoom 1. */
  const toScreen = (x: number, y: number): [number, number] => [W / 2 + z * (x - cx), H / 2 + z * (y - cy)]

  // Country -> marker whose area it belongs to (first marker wins).
  const markerByCountry = useMemo(() => {
    const m = new Map<string, WorldMapMarker>()
    for (const marker of markers) for (const code of marker.countries ?? []) if (!m.has(code)) m.set(code, marker)
    return m
  }, [markers])

  // Label cards keep their CSS px size, so in map units they shrink as the map zooms in.
  const placed = useMemo(() => {
    const k = W / boxWidth / z
    const items = markers.flatMap((m) => {
      const anchor = m.lat !== undefined && m.lng !== undefined ? project(m.lng, m.lat) : countriesCentre(m.countries ?? [])
      if (!anchor) return []
      return [{ marker: m, anchor, width: labelWidth(m.description && m.description.length > m.label.length ? m.description : m.label) }]
    })
    const pos = declutterLabels(
      items.map((it) => ({ anchor: it.anchor, width: it.width * k, height: LABEL_HEIGHT * k })),
      W,
      H,
    )
    return items.map((it, i) => ({ ...it, position: pos[i]!, k }))
  }, [markers, boxWidth, z])

  // A country inside a marker's area with no value: the highlighted label already says it all.
  const quietHover = hover && !renderTooltip && values[hover.code] === undefined && markerByCountry.has(hover.code) ? null : hover
  const tip = decorative ? null : (pinned ?? quietHover)
  // The marker whose area is under the pointer (or whose label is hovered).
  const hoverMarker = labelHover ? markers.find((m) => m.id === labelHover) : hover ? markerByCountry.get(hover.code) : undefined
  const selectedMarker = selected?.type === 'marker' ? markers.find((m) => m.id === selected.id) : undefined
  const highlight = new Set<string>(
    [hover?.code, pinned?.code, selected?.type === 'country' ? selected.id : undefined, ...(selectedMarker?.countries ?? []), ...(hoverMarker?.countries ?? [])].filter(
      (c): c is string => !!c,
    ),
  )

  // Keep the tooltip inside the map: shift it sideways at the edges, below the pointer near the top.
  const [tipShift, setTipShift] = useState({ x: 0, below: false })
  useLayoutEffect(() => {
    const el = tipRef.current
    const box = boxRef.current
    if (!tip || !el || !box) return
    const w = el.offsetWidth
    const half = w / 2
    const x = Math.min(Math.max(tip.x, half + 4), box.clientWidth - half - 4) - tip.x
    const below = tip.y < el.offsetHeight + 18
    setTipShift((s) => (s.x === x && s.below === below ? s : { x, below }))
  }, [tip])

  function codeAt(e: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>): string | null {
    const hit = (e.target as Element).closest?.('[data-code]')?.getAttribute('data-code')
    if (hit) return hit
    const box = e.currentTarget.getBoundingClientRect()
    if (!box.width) return null
    const sx = ((e.clientX - box.left) / box.width) * W
    const sy = ((e.clientY - box.top) / box.height) * H
    const code = nearestCode(cx + (sx - W / 2) / z, cy + (sy - H / 2) / z)
    return focusOnly && code && !focus?.includes(code) ? null : code
  }

  function tipAt(e: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>, code: string | null): Tip | null {
    const box = e.currentTarget.getBoundingClientRect()
    return code ? { code, x: e.clientX - box.left, y: e.clientY - box.top } : null
  }

  /** Screen position of a pointer in map units at zoom 1. */
  function screenPoint(svg: SVGSVGElement, x: number, y: number): [number, number] {
    const box = svg.getBoundingClientRect()
    return box.width ? [((x - box.left) / box.width) * W, ((y - box.top) / box.height) * H] : [W / 2, H / 2]
  }

  function onPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (!canZoom || e.button !== 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      // Second finger: pinch zoom takes over from dragging.
      const [a, b] = [...pointers.current.values()]
      const mid = screenPoint(e.currentTarget, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2)
      pinchRef.current = { dist: Math.hypot(a!.x - b!.x, a!.y - b!.y) || 1, mid, view }
      dragRef.current = { x: 0, y: 0, view, moved: true }
      setDragging(true)
      e.currentTarget.setPointerCapture?.(e.pointerId)
      return
    }
    if (z === 1) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY, view, moved: false }
  }

  function onPointerMove(e: PointerEvent<SVGSVGElement>) {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pinch = pinchRef.current
    if (pinch && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y)
      const mid = screenPoint(e.currentTarget, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2)
      setHover(null)
      // Zoom around where the fingers started, then follow the fingers: two-finger pan.
      const zoomed = zoomView(pinch.view, pinch.view.z * (dist / pinch.dist), pinch.mid)
      setView(clampView({ z: zoomed.z, cx: zoomed.cx - (mid[0] - pinch.mid[0]) / zoomed.z, cy: zoomed.cy - (mid[1] - pinch.mid[1]) / zoomed.z }))
      return
    }
    const drag = dragRef.current
    if (!drag) {
      if (!decorative) setHover(tipAt(e, codeAt(e)))
      return
    }
    if (pinch) return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    drag.moved = true
    setDragging(true)
    setHover(null)
    const k = W / (e.currentTarget.getBoundingClientRect().width || W) / drag.view.z
    setView(clampView({ z: drag.view.z, cx: drag.view.cx - dx * k, cy: drag.view.cy - dy * k }))
  }

  function endPointer(e: PointerEvent<SVGSVGElement>) {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinchRef.current = null
    if (pointers.current.size > 0) return
    setDragging(false)
    // Cleared after the click that follows pointerup, so a drag never selects.
    setTimeout(() => (dragRef.current = null))
  }

  function deselect() {
    setPinned(null)
    onDeselect?.()
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      if (!pinned && !selected) return
      deselect()
      e.preventDefault()
      return
    }
    // Zoom and pan keys only on the map itself, not inside a pinned tooltip or label.
    if (e.target !== svgRef.current || !canZoom) return
    const step = W / z / 8
    const pan: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (e.key in pan && z > 1) {
      const [dx, dy] = pan[e.key]!
      setView((v) => clampView({ ...v, cx: v.cx + dx, cy: v.cy + dy }))
    } else if (e.key === '+' || e.key === '=') setView((v) => zoomView(v, v.z * ZOOM_STEP))
    else if (e.key === '-') setView((v) => zoomView(v, v.z / ZOOM_STEP))
    else if (e.key === '0') setView(home)
    else return
    e.preventDefault()
  }

  function onClick(e: MouseEvent<SVGSVGElement>) {
    if (dragRef.current?.moved) return
    dragRef.current = null
    const code = codeAt(e)
    if (!code) return deselect()
    const t = tipAt(e, code)
    if (pinOnClick) setPinned((p) => (p?.code === code ? null : t))
    // Touch has no hover: a tap shows the tooltip too.
    else setHover(t)
    const marker = markerByCountry.get(code)
    onSelect?.(marker ? { type: 'marker', id: marker.id } : { type: 'country', id: code })
  }

  const nameOf = (code: string) => countryNames?.[code] ?? COUNTRY_NAMES[code] ?? code
  // Keyboard way to pick a country: the ones that carry a value, or every one that can be pinned.
  const countryCodes = (pinOnClick ? [...BY_CODE.keys()] : Object.keys(values))
    .filter((code) => BY_CODE.has(code))
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b), canonicalLocale(locale)))
  const transition = cn(!dragging && 'transition-[transform,left,top,opacity] duration-(--t1-duration) ease-t1 motion-reduce:transition-none')
  const atHome = Math.abs(z - home.z) < 1e-6 && Math.abs(cx - home.cx) < 1e-6 && Math.abs(cy - home.cy) < 1e-6
  const isPinned = !!pinned && tip === pinned

  return (
    <div
      ref={boxRef}
      aria-hidden={decorative || undefined}
      onKeyDown={decorative ? undefined : onKeyDown}
      aria-busy={busy || undefined}
      className={cn('relative w-full overflow-hidden select-none', decorative && 'pointer-events-none', className)}
    >
      {(busy || empty) && !decorative && (
        <div role="status" className="absolute inset-0 z-10 flex items-center justify-center bg-surface/70 p-4 text-center text-sm text-fg-muted">
          <span key={busy ? 'busy' : 'empty'}>{busy ? t.loadingData : t.emptyData}</span>
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : ariaLabel}
        className={cn(
          'block h-auto w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
          // Vertical swipes always scroll the page, even zoomed in, so a full-width map on a phone never
          // traps scrolling. Horizontal drags and pinch (with two-finger pan) belong to the map.
          'touch-pan-y',
          (onSelect || pinOnClick) && hover && 'cursor-pointer',
          canZoom && z > 1 && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
        )}
        tabIndex={decorative ? undefined : 0}
        onPointerDown={decorative ? undefined : onPointerDown}
        onPointerMove={decorative ? undefined : onPointerMove}
        onPointerUp={decorative ? undefined : endPointer}
        onPointerCancel={decorative ? undefined : endPointer}
        onPointerLeave={decorative ? undefined : () => setHover(null)}
        onClick={decorative ? undefined : onClick}
      >
        <g
          className={transition}
          style={{ transform: `translate(${W / 2}px, ${H / 2}px) scale(${z}) translate(${-cx}px, ${-cy}px)` }}
        >
          {/* While the outlines load, the svg keeps its size and stays empty. */}
          {!loading && (
            <CountryLayer values={values} only={focusOnly && focusKey ? focusKey : undefined} areas={fillMarkerAreas ? [...markerByCountry.keys()].sort().join(',') : undefined} shapes={variant === 'shapes' ? shapes : null} />
          )}
          {[...highlight].map((code) =>
            variant === 'shapes' ? (
              shapes?.[code] && (
                <path
                  key={code}
                  d={shapes[code]}
                  className={cn('stroke-background', values[code] === undefined && !markerByCountry.has(code) ? 'fill-fg-strong/60' : 'fill-accent')}
                  strokeWidth={0.5}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
              )
            ) : BY_CODE.get(code)?.map((d, i) => (
              <circle
                key={`${code}-${i}`}
                cx={d.x}
                cy={d.y}
                r={R * 1.35}
                className={values[code] === undefined && !markerByCountry.has(code) ? 'fill-fg-strong/60' : 'fill-accent'}
                pointerEvents="none"
              />
            )),
          )}
          {placed.map(({ marker, anchor, position, k }) =>
            Math.hypot(position[0] - anchor[0], position[1] - anchor[1]) > 6 * k ? (
              <line
                key={`line-${marker.id}`}
                x1={anchor[0]}
                y1={anchor[1]}
                x2={position[0]}
                y2={position[1]}
                className="stroke-border-strong"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                pointerEvents="none"
              />
            ) : null,
          )}
          {placed.map(({ marker, anchor }) => (
            <circle
              key={`pin-${marker.id}`}
              cx={anchor[0]}
              cy={anchor[1]}
              r={3 / z}
              className="fill-accent stroke-background"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          ))}
        </g>
      </svg>

      {placed.map(({ marker, position, width }) => {
        const [sx, sy] = toScreen(position[0], position[1])
        const isSelected = selected?.type === 'marker' && selected.id === marker.id
        const isHovered = hoverMarker?.id === marker.id
        const Tag = onSelect && !decorative ? 'button' : 'div'
        // Outside the viewport when zoomed: clipped, so keep it out of the tab order too.
        const offscreen = sx < 0 || sx > W || sy < 0 || sy > H
        return (
          <Tag
            key={marker.id}
            {...(Tag === 'button' && {
              type: 'button' as const,
              'aria-pressed': isSelected,
              onClick: () => onSelect?.({ type: 'marker', id: marker.id }),
            })}
            onMouseEnter={decorative ? undefined : () => setLabelHover(marker.id)}
            onMouseLeave={decorative ? undefined : () => setLabelHover(null)}
            style={{ left: `${(sx / W) * 100}%`, top: `${(sy / H) * 100}%`, width, height: LABEL_HEIGHT }}
            className={cn(
              'absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-chip border bg-surface-glass px-2 text-[11px] leading-tight backdrop-blur-md',
              isSelected || isHovered ? 'border-accent' : 'border-border-strong',
              Tag === 'button' && 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              offscreen && 'invisible',
              transition,
            )}
          >
            <span className="max-w-full truncate font-semibold text-fg-strong">{marker.label}</span>
            {marker.description && <span className="max-w-full truncate text-fg-muted">{marker.description}</span>}
          </Tag>
        )
      })}

      {/* Before the pinned card, so the next Tab stop after choosing a country is the card's content. */}
      {(onSelect || pinOnClick) && !decorative && countryCodes.length > 0 && (
        <select
          aria-label={t.selectCountry}
          value={selected?.type === 'country' ? selected.id : (pinned?.code ?? '')}
          onChange={(e) => {
            const code = e.target.value
            if (!code) return
            // Keyboard route to the pinned tooltip: anchor it at the country's centre.
            const centre = pinOnClick ? countriesCentre([code]) : null
            if (centre) {
              const [sx, sy] = toScreen(centre[0], centre[1])
              setPinned({ code, x: (sx / W) * boxWidth, y: (sy / W) * boxWidth })
            }
            onSelect?.({ type: 'country', id: code })
          }}
          className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:start-2 focus:rounded-control focus:border focus:border-input focus:bg-surface-2 focus:px-2 focus:py-1 focus:text-sm focus:text-fg-strong"
        >
          <option value="">{t.selectCountry}</option>
          {countryCodes.map((code) => (
            <option key={code} value={code}>
              {nameOf(code)}
            </option>
          ))}
        </select>
      )}

      {tip && (
        <div
          ref={tipRef}
          role={isPinned ? 'dialog' : 'status'}
          aria-label={isPinned ? nameOf(tip.code) : undefined}
          className={cn(
            'absolute z-10 max-w-[min(20rem,90%)] -translate-x-1/2 rounded-control border border-border bg-surface-glass px-3.5 py-2.5 shadow-overlay backdrop-blur-xl',
            tipShift.below ? 'translate-y-3.5' : '-translate-y-[calc(100%+14px)]',
            isPinned ? 'pointer-events-auto max-h-72 overflow-y-auto pe-9' : 'pointer-events-none whitespace-nowrap',
          )}
          style={{ left: tip.x + tipShift.x, top: tip.y }}
        >
          {renderTooltip ? (
            renderTooltip(tip.code, { pinned: isPinned })
          ) : (
            <>
              <p className="text-sm font-medium text-fg-strong">{nameOf(tip.code)}</p>
              <p className={cn('text-xs', values[tip.code] === undefined ? 'text-fg-muted' : 'text-fg-accent')}>
                {formatValue(values[tip.code], tip.code)}
              </p>
            </>
          )}
          {isPinned && (
            <IconButton variant="ghost" size="sm" aria-label={t.close} onClick={deselect} className="absolute top-1 end-1">
              <X aria-hidden="true" className="size-4" />
            </IconButton>
          )}
        </div>
      )}

      {canZoom && wheelZoom && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 flex items-center justify-center bg-background/50 text-sm font-medium text-fg-strong transition-opacity duration-(--t1-duration) motion-reduce:transition-none',
            wheelHint ? 'opacity-100' : 'opacity-0',
          )}
        >
          {isMac() ? t.wheelHintMac : t.wheelHintOther}
        </div>
      )}

      {canZoom && (
        <div className="absolute top-2 end-2 flex flex-col gap-1">
          <IconButton
            variant="secondary"
            size="sm"
            aria-label={t.zoomIn}
            disabled={z >= ZOOM_MAX}
            onClick={() => setView((v) => zoomView(v, v.z * ZOOM_STEP))}
          >
            <Plus aria-hidden="true" className="size-4" />
          </IconButton>
          <IconButton
            variant="secondary"
            size="sm"
            aria-label={t.zoomOut}
            disabled={z <= 1}
            onClick={() => setView((v) => zoomView(v, v.z / ZOOM_STEP))}
          >
            <Minus aria-hidden="true" className="size-4" />
          </IconButton>
          {!atHome && (
            <IconButton variant="secondary" size="sm" aria-label={t.reset} onClick={() => setView(home)}>
              <RotateCcw aria-hidden="true" className="size-4" />
            </IconButton>
          )}
        </div>
      )}
    </div>
  )
}
