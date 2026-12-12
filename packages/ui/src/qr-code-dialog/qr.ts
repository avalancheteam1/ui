import QRCode from 'qrcode'
import { TEAM1_SYMBOL_PATHS, TEAM1_SYMBOL_VIEWBOX } from './team1-symbol'

export type QrMode = 'light' | 'dark'

export interface QrOptions {
  /** Rendered width/height in px (SVG attributes and PNG raster size). */
  size?: number
  /** light = black modules on white; dark = white modules on black. Independent of the site theme. */
  mode?: QrMode
  /** Draw a logo badge in the middle (default true). */
  logo?: boolean
  /** `badge` (default): the logo fills a plate in the code colour. `plain`: a plate in the background colour with the logo fitted inside it, for a logo that has its own shape (transparent PNG, wordmark). */
  logoStyle?: 'badge' | 'plain'
  /** Custom centre logo as a data: URI. Falls back to the Team1 symbol when omitted. */
  logoImage?: string
  /** Colour of the symbol's top part ("1"). Any SVG colour value, not a CSS variable (it ends up in downloads). */
  logoColor?: string
  /** Omit the background rect so the code floats on whatever it is placed on (default false). */
  transparent?: boolean
}

/** Escapes a value for an XML attribute: caller-supplied logo values end up in downloadable SVG markup. */
export function escapeXmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

const QUIET_ZONE = 3 // modules of padding around the code
const BADGE_FRACTION = 0.24 // badge width relative to code width; safe with EC level H (30%)

/**
 * Self-contained QR SVG string for `value`. Pure, safe in tests and on the server.
 * Colours are the named colours black and white. The badge behind the symbol is the code
 * colour and the symbol's lower part is the background colour, so the symbol shows in both modes.
 */
export function buildQrSvg(
  value: string,
  { size = 2000, mode = 'light', logo = true, logoStyle = 'badge', logoImage, logoColor = 'red', transparent = false }: QrOptions = {},
): string {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: 'H' })
  const n = modules.size
  const total = n + QUIET_ZONE * 2
  const bg = mode === 'dark' ? 'black' : 'white'
  const fg = mode === 'dark' ? 'white' : 'black'
  // Only embedded raster/vector images are allowed as the logo; anything else falls back to the Team1 symbol.
  const safeLogoImage = logoImage && /^data:image\/[a-z0-9.+-]+[;,]/i.test(logoImage) ? escapeXmlAttr(logoImage) : undefined
  const safeLogoColor = escapeXmlAttr(logoColor)

  let d = ''
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      // BitMatrix is (row, col).
      if (modules.get(y, x)) d += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`
    }
  }

  let badge = ''
  if (logo) {
    // Opaque rounded badge masks the modules underneath (recoverable thanks to EC level H).
    const bw = total * BADGE_FRACTION
    const bx = (total - bw) / 2
    const r = bw * 0.18
    const plain = logoStyle === 'plain' && !!safeLogoImage
    const plate = `<rect x="${bx}" y="${bx}" width="${bw}" height="${bw}" rx="${r}" fill="${plain ? bg : fg}"/>`
    if (plain) {
      const inset = bw * 0.1
      badge = plate + `<image x="${bx + inset}" y="${bx + inset}" width="${bw - inset * 2}" height="${bw - inset * 2}" href="${safeLogoImage}" preserveAspectRatio="xMidYMid meet"/>`
    } else if (safeLogoImage) {
      // Custom logo fills the badge edge to edge ("slice" = cover, whatever the image's own ratio).
      badge =
        `<clipPath id="qrLogoClip"><rect x="${bx}" y="${bx}" width="${bw}" height="${bw}" rx="${r}"/></clipPath>` +
        plate +
        `<image x="${bx}" y="${bx}" width="${bw}" height="${bw}" href="${safeLogoImage}" preserveAspectRatio="xMidYMid slice" clip-path="url(#qrLogoClip)"/>`
    } else {
      // The symbol is tall (ratio ~0.57): fit to 60% of the badge height, centred.
      const lh = bw * 0.6
      const [, , vw = 1, vh = 1] = TEAM1_SYMBOL_VIEWBOX.split(' ').map(Number)
      const lw = lh * (vw / vh)
      badge =
        plate +
        `<svg x="${(total - lw) / 2}" y="${(total - lh) / 2}" width="${lw}" height="${lh}" viewBox="${TEAM1_SYMBOL_VIEWBOX}">` +
        `<path fill="${safeLogoColor}" d="${TEAM1_SYMBOL_PATHS.top}"/><path fill="${bg}" d="${TEAM1_SYMBOL_PATHS.bottom}"/></svg>`
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}">` +
    (transparent ? '' : `<rect width="${total}" height="${total}" fill="${bg}"/>`) +
    `<path d="${d}" fill="${fg}"/>` +
    badge +
    `</svg>`
  )
}

const dataUriCache = new Map<string, string>()

/**
 * Fetch an image (same-origin URL or data: URI) and inline it as a data: URI, so it can be embedded in a
 * downloadable SVG and rasterised to canvas without tainting it. Returns null on any failure; callers fall
 * back to the built-in symbol.
 */
export async function toDataUri(url: string): Promise<string | null> {
  if (url.startsWith('data:')) return url
  const cached = dataUriCache.get(url)
  if (cached) return cached
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const blob = await res.blob()
    const uri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
    dataUriCache.set(url, uri)
    return uri
  } catch {
    return null
  }
}
