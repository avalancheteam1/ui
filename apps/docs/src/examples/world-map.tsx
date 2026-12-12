import { WorldMap, type WorldMapSelection } from '@avalancheteam1/ui/world-map'
import { useState } from 'react'

export const meta = {
  group: 'Data',
  name: 'WorldMap',
  description:
    'Dot-matrix or country-outline world map (Natural Earth). Countries coloured by value (ISO alpha-2 codes), hover tooltip, markers with non-overlapping labels, select, zoom via buttons, Ctrl+scroll, drag and pinch. A plain scroll always scrolls the page.',
}

export function ValuesExample() {
  // ISO 3166-1 alpha-2 codes: Austria, Germany, Nigeria, Brazil, India, United States
  const members = { AT: 48, DE: 22, NG: 61, BR: 15, IN: 34, US: 9 }
  return (
    <WorldMap
      className="w-full"
      aria-label="Members per country"
      values={members}
      formatValue={(n) => (n === undefined ? 'No members yet' : `${n} ${n === 1 ? 'member' : 'members'}`)}
    />
  )
}

export function ShapesExample() {
  // variant="shapes": country outlines, loaded on demand. Same values, markers and interaction as the dots.
  const members = { AT: 48, DE: 22, NG: 61, BR: 15, IN: 34, US: 9, SG: 12 }
  return (
    <WorldMap
      className="w-full"
      variant="shapes"
      aria-label="Members per country (outlines)"
      values={members}
      markers={[{ id: 'dach', label: 'DACH', description: '81 members', countries: ['AT', 'DE', 'CH'] }]}
      pinOnClick
    />
  )
}

export function MarkersExample() {
  const chapters = [
    { id: 'austria', lat: 48.21, lng: 16.37, label: 'Austria', description: '48 members' },
    { id: 'germany', lat: 52.52, lng: 13.4, label: 'Germany', description: '22 members' },
    { id: 'switzerland', lat: 46.95, lng: 7.45, label: 'Switzerland', description: '11 members' },
    { id: 'czechia', lat: 50.08, lng: 14.43, label: 'Czechia', description: '7 members' },
    { id: 'hungary', lat: 47.5, lng: 19.04, label: 'Hungary', description: '5 members' },
    { id: 'nigeria', lat: 6.52, lng: 3.38, label: 'Nigeria', description: '61 members' },
    { id: 'brazil', lat: -23.55, lng: -46.63, label: 'Brazil', description: '15 members' },
  ]
  return <WorldMap className="w-full" aria-label="Chapters" markers={chapters} />
}

export function SelectableExample() {
  const [selected, setSelected] = useState<WorldMapSelection | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <WorldMap
        className="w-full"
        aria-label="Select a country or chapter"
        values={{ AT: 48, NG: 61, BR: 15 }}
        markers={[
          // countries: the area a marker stands for, highlighted while it is selected.
          { id: 'vienna', lat: 48.21, lng: 16.37, label: 'Vienna', description: 'AT, DE, CH', countries: ['AT', 'DE', 'CH'] },
          { id: 'lagos', lat: 6.52, lng: 3.38, label: 'Lagos' },
        ]}
        selected={selected}
        onSelect={setSelected}
      />
      <p className="text-sm text-fg-muted" aria-live="polite">
        {selected ? `Selected ${selected.type}: ${selected.id}` : 'Click a country or a marker.'}
      </p>
    </div>
  )
}

export function EmptyExample() {
  return <WorldMap className="w-full" aria-label="World map without data" />
}

// Chapters as country groups, positioned from their countries (no coordinates).
const chapterAreas = [
  { id: 'dach', label: 'DACH', description: '81 members', countries: ['AT', 'DE', 'CH'] },
  { id: 'nordics', label: 'Nordics', description: '19 members', countries: ['SE', 'NO', 'DK', 'FI'] },
  { id: 'west-africa', label: 'West Africa', description: '74 members', countries: ['NG', 'GH', 'SN', 'CI'] },
  { id: 'latam', label: 'LatAm', description: '33 members', countries: ['BR', 'AR', 'CL', 'CO'] },
]

export function ChapterAreasExample() {
  const [selected, setSelected] = useState<WorldMapSelection | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <WorldMap
        className="w-full"
        aria-label="Chapters"
        markers={chapterAreas}
        selected={selected}
        onSelect={setSelected}
        onDeselect={() => setSelected(null)}
      />
      <p className="text-sm text-fg-muted" aria-live="polite">
        {selected ? `Selected ${selected.type}: ${selected.id}. Click the sea or press Escape to clear.` : 'Hover a country to see its chapter; click to select it.'}
      </p>
    </div>
  )
}

const partners: Record<string, string[]> = {
  AT: ['Alpine Labs', 'Danube DAO'],
  NG: ['Lagos Chain', 'Naija Pay', 'Eko Ventures'],
  BR: ['Rio Rollups'],
  IN: ['Chennai Nodes', 'Delhi DeFi'],
}
const regionName = new Intl.DisplayNames(['en'], { type: 'region' })
const partnerCounts = Object.fromEntries(Object.entries(partners).map(([code, list]) => [code, list.length]))

export function PinnedTooltipExample() {
  return (
    <WorldMap
      className="w-full"
      aria-label="Partners per country"
      values={partnerCounts}
      pinOnClick
      renderTooltip={(code, { pinned }) => {
        const list = partners[code] ?? []
        return (
          <div className="flex flex-col gap-1.5 whitespace-normal">
            <p className="text-sm font-medium text-fg-strong">{regionName.of(code)}</p>
            <p className="text-xs text-fg-muted">
              {list.length} {list.length === 1 ? 'partner' : 'partners'}
              {!pinned && list.length > 0 && ' · click to see them'}
            </p>
            {pinned && (
              <ul className="flex flex-col gap-1">
                {list.map((name) => (
                  <li key={name}>
                    <a href="#/world-map" className="text-sm text-fg-accent hover:underline">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      }}
    />
  )
}

export function RegionHeroExample() {
  return (
    <div className="relative w-full overflow-hidden rounded-card bg-background">
      <WorldMap className="w-full opacity-80" focus={['AT', 'DE', 'CH']} focusOnly decorative />
      <p className="absolute bottom-4 left-4 font-heading text-2xl text-fg-strong">team1 DACH</p>
    </div>
  )
}

export function StaticExample() {
  // Display-only: hover tooltip, no zoom controls.
  return <WorldMap className="w-full" aria-label="Members per country" values={{ AT: 48, NG: 61, BR: 15, IN: 34 }} zoomable={false} />
}

/** Every marker's area stays tinted, so the chapters are visible without hovering. */
export function FilledAreasExample() {
  return <WorldMap className="w-full" aria-label="Chapters" markers={chapterAreas} fillMarkerAreas />
}
