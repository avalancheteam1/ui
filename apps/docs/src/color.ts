/* eslint-disable no-restricted-syntax -- colour conversion: rgb()/hsl() are the CSS syntax being produced */
/**
 * Turn a computed CSS colour (`rgb(…)`, `rgba(…)` or `color(srgb …)`, which is what
 * color-mix() computes to) into the formats people paste: hex and rgb()/rgba().
 */
export function colorFormats(css: string): { hex: string; rgb: string } | null {
  let r: number, g: number, b: number
  let a = 1
  const rgb = css.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/)
  const srgb = css.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/)
  if (rgb) [r, g, b] = [rgb[1], rgb[2], rgb[3]].map(Number) as [number, number, number]
  else if (srgb) [r, g, b] = [srgb[1], srgb[2], srgb[3]].map((v) => Number(v) * 255) as [number, number, number]
  else return null
  const alpha = (rgb ?? srgb)![4]
  if (alpha !== undefined) a = alpha.endsWith('%') ? parseFloat(alpha) / 100 : Number(alpha)
  ;[r, g, b] = [r, g, b].map((v) => Math.round(v)) as [number, number, number]
  const hex2 = (v: number) => v.toString(16).padStart(2, '0')
  const opaque = a >= 1
  return {
    hex: `#${hex2(r)}${hex2(g)}${hex2(b)}${opaque ? '' : hex2(Math.round(a * 255))}`,
    rgb: opaque ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round(a * 100) / 100})`,
  }
}
