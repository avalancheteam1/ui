/**
 * Pure label-declutter pass (ported from the member portal chapter map): given
 * fixed-size label cards anchored at projected points, iteratively pushes
 * overlapping cards apart so every label stays readable (Europe!).
 */

/** Card height in CSS px. */
export const LABEL_HEIGHT = 34

/** Card width in CSS px for a label text. */
export function labelWidth(text: string): number {
  return Math.max(82, text.length * 6.5 + 22)
}

export interface LabelBox {
  /** Projected anchor position `[x, y]`. */
  anchor: [number, number]
  width: number
  height: number
}

/** Minimum gap kept between two cards, in map units. */
const PADDING = 4
// ponytail: O(n² · iterations), fine for tens of markers; add a spatial index for hundreds.
const MAX_ITERATIONS = 30

/**
 * Resolves overlaps between label cards. Positions start at each box's anchor;
 * every overlapping pair is pushed apart along its axis of least penetration
 * (half the overlap each) until nothing intersects or the iteration cap is hit.
 * Cards are clamped inside the map bounds on every pass. A dense cluster against
 * an edge can make that oscillate, so a final pass moves any card that still
 * overlaps an earlier one to the nearest free spot on a spiral around it.
 * Deterministic: stable input order in, stable positions out.
 */
export function declutterLabels(boxes: LabelBox[], mapWidth: number, mapHeight: number): [number, number][] {
  const pos = boxes.map((b) => [b.anchor[0], b.anchor[1]] as [number, number])
  const clamp = (i: number, p = pos[i]!) => {
    const b = boxes[i]!
    p[0] = Math.min(mapWidth - b.width / 2, Math.max(b.width / 2, p[0]))
    p[1] = Math.min(mapHeight - b.height / 2, Math.max(b.height / 2, p[1]))
    return p
  }
  const overlaps = (i: number, p: [number, number], j: number) =>
    (boxes[i]!.width + boxes[j]!.width) / 2 + PADDING > Math.abs(p[0] - pos[j]![0]) &&
    (boxes[i]!.height + boxes[j]!.height) / 2 + PADDING > Math.abs(p[1] - pos[j]![1])

  for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
    let moved = false
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!
        const b = boxes[j]!
        const pa = pos[i]!
        const pb = pos[j]!
        const overlapX = (a.width + b.width) / 2 + PADDING - Math.abs(pa[0] - pb[0])
        const overlapY = (a.height + b.height) / 2 + PADDING - Math.abs(pa[1] - pb[1])
        if (overlapX <= 0 || overlapY <= 0) continue
        moved = true
        // Identical anchors: break the tie by input order so the pair separates.
        if (overlapY <= overlapX) {
          const dir = pa[1] < pb[1] || (pa[1] === pb[1] && i < j) ? -1 : 1
          pa[1] += (dir * overlapY) / 2
          pb[1] -= (dir * overlapY) / 2
        } else {
          const dir = pa[0] < pb[0] || (pa[0] === pb[0] && i < j) ? -1 : 1
          pa[0] += (dir * overlapX) / 2
          pb[0] -= (dir * overlapX) / 2
        }
        clamp(i)
        clamp(j)
      }
    }
    if (!moved) break
  }

  // ponytail: spiral search, gives up (keeps the overlap) only when the map is full.
  for (let i = 1; i < boxes.length; i++) {
    const free = (p: [number, number]) => !pos.slice(0, i).some((_, j) => overlaps(i, p, j))
    if (free(pos[i]!)) continue
    const stepSize = boxes[i]!.height / 2
    const [x0, y0] = pos[i]!
    search: for (let r = stepSize; r < mapWidth + mapHeight; r += stepSize) {
      for (let a = 0; a < 16; a++) {
        const angle = (a / 16) * 2 * Math.PI
        const p = clamp(i, [x0 + r * Math.cos(angle), y0 + r * Math.sin(angle)])
        if (free(p)) {
          pos[i] = p
          break search
        }
      }
    }
  }
  return pos
}
