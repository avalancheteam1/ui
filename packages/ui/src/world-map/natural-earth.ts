import data from './world-dots.json'

/**
 * Dot grid (built by scripts/build-world-dots.ts): flat triples `x, y, index into codes`
 * in map units on a `width` x `height` canvas, plus the Natural Earth scale/translate
 * the dots were projected with.
 */
type WorldDots = {
  width: number
  height: number
  step: number
  scale: number
  translate: number[]
  codes: string[]
  names: string[]
  dots: number[]
}

const MAP = data as WorldDots

export const MAP_WIDTH = MAP.width
export const MAP_HEIGHT = MAP.height
export const DOT_STEP = MAP.step

export type Dot = { x: number; y: number; code: string }

export const DOTS: Dot[] = Array.from({ length: MAP.dots.length / 3 }, (_, i) => ({
  x: MAP.dots[i * 3]!,
  y: MAP.dots[i * 3 + 1]!,
  code: MAP.codes[MAP.dots[i * 3 + 2]!]!,
}))

/** English country name from the dot data (Natural Earth short names). */
export const COUNTRY_NAMES: Record<string, string> = Object.fromEntries(MAP.codes.map((c, i) => [c, MAP.names[i]!]))

const RAD = Math.PI / 180
const [TX, TY] = MAP.translate as [number, number]

/** Natural Earth I forward projection (same formula as d3-geo `geoNaturalEarth1`) into map units. */
export function project(lng: number, lat: number): [number, number] {
  const lambda = lng * RAD
  const phi = lat * RAD
  const phi2 = phi * phi
  const phi4 = phi2 * phi2
  const x = lambda * (0.8707 - 0.131979 * phi2 + phi4 * (-0.013791 + phi4 * (0.003971 * phi2 - 0.001529 * phi4)))
  const y = phi * (1.007226 + phi2 * (0.015085 + phi4 * (-0.044475 + 0.028874 * phi2 - 0.005916 * phi4)))
  return [TX + MAP.scale * x, TY - MAP.scale * y]
}

// Grid index for hit testing: the pointer picks the nearest dot (dots are tiny, so
// testing the element under the cursor would drop out in every gap).
const cell = (v: number) => Math.round(v / DOT_STEP - 0.5)
const GRID = new Map<number, Dot[]>()
for (const dot of DOTS) {
  const key = cell(dot.y) * 10000 + cell(dot.x)
  GRID.set(key, [...(GRID.get(key) ?? []), dot])
}

/** ISO code of the dot nearest to a map point, or null when no dot is within ~1 step. */
export function nearestCode(x: number, y: number): string | null {
  const col = cell(x)
  const row = cell(y)
  let best: string | null = null
  let bestD = (DOT_STEP * 1.2) ** 2
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      for (const dot of GRID.get((row + dr) * 10000 + col + dc) ?? []) {
        const d = (dot.x - x) ** 2 + (dot.y - y) ** 2
        if (d < bestD) {
          bestD = d
          best = dot.code
        }
      }
    }
  }
  return best
}
