/**
 * Builds src/world-map/world-dots.json and src/world-map/world-shapes.json (country
 * outlines as SVG path strings, same projection, for `variant="shapes"`).
 *
 * world-dots.json: a dot grid over the world, projected with
 * Natural Earth (fitWidth 1000, Antarctica excluded) and tagged per dot with the
 * country's ISO 3166-1 alpha-2 code (same codes as CountrySelect). Dev-only:
 * d3-geo, topojson-client, world-atlas and i18n-iso-countries never ship in src.
 *
 * Run: pnpm --filter @avalancheteam1/ui exec tsx scripts/build-world-dots.ts
 *
 * Same projection as the team1-network redesign dots (verified: every grid dot of
 * that file is reproduced). The step is 4.8 instead of 5.2 because at 5.2 the
 * nearest dot to Lagos belongs to Benin.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import {
  geoBounds,
  geoContains,
  geoNaturalEarth1,
  geoPath,
  type ExtendedFeatureCollection,
  type ExtendedFeature,
  type GeoGeometryObjects,
} from 'd3-geo'
import { feature } from 'topojson-client'
import isoCountries from 'i18n-iso-countries'

const WIDTH = 1000
const STEP = 4.8
const OUT = path.resolve(import.meta.dirname, '../src/world-map/world-dots.json')
const SHAPES_OUT = path.resolve(import.meta.dirname, '../src/world-map/world-shapes.json')

// world-atlas 110m features without an ISO numeric id. Kosovo has no ISO numeric
// code; 383 is the unofficial numeric code some datasets use for it.
const ID_FALLBACK: Record<string, { code: string; name: string }> = {
  'N. Cyprus': { code: '196', name: 'Cyprus' },
  Somaliland: { code: '706', name: 'Somalia' },
  Kosovo: { code: '383', name: 'Kosovo' },
}

const require = createRequire(import.meta.url)
type Country = ExtendedFeature<GeoGeometryObjects, { name: string }>
const topo = JSON.parse(readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'))
const collection = feature(topo, topo.objects.countries) as unknown as ExtendedFeatureCollection<Country>
const all = collection.features.filter((f) => f.properties.name !== 'Antarctica')

/** ISO numeric -> alpha-2. Kosovo has no ISO code; XK is the user-assigned code in common use. */
function toAlpha2(numeric: string, name: string): string {
  if (numeric === '383') return 'XK'
  const a2 = isoCountries.numericToAlpha2(numeric)
  if (!a2) throw new Error(`No alpha-2 code for ${name} (${numeric})`)
  return a2
}

const countries = all.map((f) => {
  const fallback = ID_FALLBACK[f.properties.name]
  const numeric = f.id === undefined ? fallback?.code : String(f.id)
  if (!numeric) throw new Error(`No ISO code for ${f.properties.name}`)
  const name = fallback?.name ?? f.properties.name
  return { feature: f, code: toAlpha2(numeric, name), name, bounds: geoBounds(f) }
})

const projection = geoNaturalEarth1().fitWidth(WIDTH, { type: 'FeatureCollection', features: all })
const height = Math.ceil(geoPath(projection).bounds({ type: 'FeatureCollection', features: all })[1][1])

const codes: string[] = []
const names: string[] = []
const dots: number[] = []
const round = (n: number) => Math.round(n * 10) / 10

function codeIndex(code: string, name: string): number {
  let i = codes.indexOf(code)
  if (i === -1) {
    i = codes.push(code) - 1
    names.push(name)
  }
  return i
}

function inside(c: (typeof countries)[number], [lng, lat]: [number, number]): boolean {
  const [[w, s], [e, n]] = c.bounds
  // Antimeridian-crossing bounds have w > e.
  const inLng = w <= e ? lng >= w && lng <= e : lng >= w || lng <= e
  return inLng && lat >= s && lat <= n && geoContains(c.feature, [lng, lat])
}

// Outlines: one path per code (N. Cyprus and Somaliland join their country's path).
const toPath = geoPath(projection).digits(1)
const shapes: Record<string, string> = {}
for (const c of countries) shapes[c.code] = (shapes[c.code] ?? '') + (toPath(c.feature) ?? '')
for (const code in shapes) shapes[code] = toRelative(shapes[code]!)

/**
 * Absolute M/L path from d3 -> relative commands (shorter numbers, smaller file). The first `m`
 * of a path is absolute by SVG rules; after `z` the pen is back at the ring start.
 */
function toRelative(d: string): string {
  let out = ''
  let [px, py] = [0, 0]
  let start: [number, number] = [0, 0]
  for (const [, cmd, args] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
    if (cmd === 'Z') {
      out += 'z'
      ;[px, py] = start
      continue
    }
    const [x, y] = args!.split(',').map(Number) as [number, number]
    const [dx, dy] = [round(x - px), round(y - py)]
    // Points that round onto the previous one add nothing.
    if (cmd === 'L' && dx === 0 && dy === 0) continue
    // After `m`, further pairs are implicit relative line-tos.
    out += `${cmd === 'L' ? ' ' : 'm'}${num(dx)} ${num(dy)}`
    ;[px, py] = [x, y]
    if (cmd === 'M') start = [x, y]
  }
  return out.replace(/ -/g, '-')
}

function num(n: number): string {
  return String(n).replace(/^(-?)0\./, '$1.')
}

/** Small states only present as a single centroid dot get a small circle in the shapes map. */
const circle = (x: number, y: number) => `M${round(x - 2)} ${round(y)}a2 2 0 1 0 4 0a2 2 0 1 0-4 0z`

const covered = new Set<string>()
for (let row = 0; (row + 0.5) * STEP < height; row++) {
  for (let col = 0; (col + 0.5) * STEP < WIDTH; col++) {
    const x = round((col + 0.5) * STEP)
    const y = round((row + 0.5) * STEP)
    const lngLat = projection.invert?.([x, y])
    if (!lngLat) continue
    const country = countries.find((c) => inside(c, lngLat))
    if (!country) continue
    dots.push(x, y, codeIndex(country.code, country.name))
    covered.add(country.code)
  }
}

// Countries too small for the grid get one dot at their centroid.
for (const c of countries) {
  if (covered.has(c.code)) continue
  const [x, y] = geoPath(projection).centroid(c.feature)
  dots.push(round(x), round(y), codeIndex(c.code, c.name))
  // Too small to show as an outline at this size: a circle keeps its value visible.
  shapes[c.code] += circle(x, y)
  covered.add(c.code)
}

// The 110m atlas leaves out many small states (Singapore, Malta, Bahrain, ...). Add one
// centroid dot for every country the 50m atlas has but the grid does not.
const topo50 = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'))
const small = (feature(topo50, topo50.objects.countries) as unknown as ExtendedFeatureCollection<Country>).features
for (const f of small) {
  // Features without an ISO id in the 50m atlas are disputed areas or dependencies already covered above.
  if (f.id === undefined || f.properties.name === 'Antarctica') continue
  const a2 = isoCountries.numericToAlpha2(String(f.id))
  if (!a2 || covered.has(a2)) continue
  const [x, y] = geoPath(projection).centroid(f)
  if (!Number.isFinite(x) || !Number.isFinite(y)) continue
  dots.push(round(x), round(y), codeIndex(a2, f.properties.name))
  shapes[a2] = circle(x, y)
  covered.add(a2)
}

const [tx, ty] = projection.translate()
writeFileSync(
  OUT,
  JSON.stringify({ width: WIDTH, height, step: STEP, scale: projection.scale(), translate: [tx, ty], codes, names, dots }) + '\n',
)
writeFileSync(SHAPES_OUT, JSON.stringify(shapes) + '\n')
console.log(`${Object.keys(shapes).length} country shapes -> ${path.relative(process.cwd(), SHAPES_OUT)}`)
console.log(`${dots.length / 3} dots, ${codes.length} countries -> ${path.relative(process.cwd(), OUT)}`)
