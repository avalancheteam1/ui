'use client'

import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import {
  APP_ICON,
  SYMBOL_VARIANTS,
  SYMBOLS,
  SYMBOLS_SQUARED,
  WORDMARK_VARIANTS,
  WORDMARKS,
  type LogoData,
  type SymbolVariant,
  type WordmarkVariant,
} from './team1-logo/logos'
import { useLabels, type LabelsOf } from './labels'
import { cn } from './utils'

export { SYMBOL_VARIANTS, WORDMARK_VARIANTS, type SymbolVariant, type WordmarkVariant }

interface LogoProps extends Omit<ComponentProps<'span'>, 'children' | 'title'> {
  /** Accessible name (default `team1`). `''` makes the logo decorative, e.g. next to visible text. */
  title?: string
  /** Per-instance strings; override the defaults and the `LabelsProvider`. */
  labels?: LabelsOf<'team1Logo'>
}

// Fallbacks keep the dark variant if theme.css isn't loaded.
const onDark: CSSProperties = { display: 'var(--t1-logo-on-dark, inline)' }
const onLight: CSSProperties = { display: 'var(--t1-logo-on-light, none)' }

const paths = (logo: LogoData) => logo.paths.map((p, i) => <path key={i} d={p.d} fill={p.fill} />)

function Svg({ logo, style }: { logo: LogoData; style?: CSSProperties }) {
  return (
    <svg viewBox={logo.viewBox} fill="none" aria-hidden="true" focusable="false" data-logo={logo.file} className="h-full w-auto" style={style}>
      {logo.frame ? (
        <>
          <rect width={logo.frame.width} height={logo.frame.height} rx={logo.frame.rx} fill={logo.frame.fill} />
          <g transform={logo.frame.transform}>{paths(logo)}</g>
        </>
      ) : (
        paths(logo)
      )}
    </svg>
  )
}

/**
 * The official logo (one variant, or the dark/light pair) in a sized box. With no variant both
 * defaults render and the nearest `data-theme` decides which shows, so it is right without JS.
 */
function Logo({ title, labels, className, pair, ...props }: LogoProps & { pair: [LogoData] | [LogoData, LogoData] }) {
  title = useLabels('team1Logo', labels, { title }).title
  return (
    <span
      {...props}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={cn('inline-flex h-6 shrink-0 items-center', className)}
    >
      {pair.length === 1 ? (
        <Svg logo={pair[0]} />
      ) : (
        <>
          <Svg logo={pair[0]} style={onDark} />
          <Svg logo={pair[1]} style={onLight} />
        </>
      )}
    </span>
  )
}

export interface Team1WordmarkProps extends LogoProps {
  /**
   * Official file `Team1_<variant>.svg`. Default: `MAIN_WHITE` on dark themes, `BLACK_MAIN` on light,
   * switched by the nearest `data-theme`.
   */
  variant?: WordmarkVariant
  /** Product name after a divider, e.g. `Hub`. */
  label?: ReactNode
}

/** The team1 wordmark (symbol + lettering), from the official brand files. Size it with a height class, e.g. `h-8`. */
export function Team1Wordmark({ variant, label, className, ...props }: Team1WordmarkProps) {
  const logo = (
    <Logo {...props} className={label ? 'h-full' : className} pair={variant ? [WORDMARKS[variant]] : [WORDMARKS.MAIN_WHITE, WORDMARKS.BLACK_MAIN]} />
  )
  if (!label) return logo
  return (
    <span className={cn('inline-flex h-6 items-center gap-2', className)}>
      {logo}
      <span className="border-s border-border ps-2 text-sm whitespace-nowrap text-fg-muted">{label}</span>
    </span>
  )
}

export interface Team1SymbolProps extends LogoProps {
  /**
   * Official file `Team1_Symbol_<variant>.svg`. Default: `Main` (red + white) on dark themes,
   * `Black_AvaRed` on light, switched by the nearest `data-theme`.
   */
  variant?: SymbolVariant
  /** The square-canvas version (`squared/`), for avatars and app icons. */
  squared?: boolean
}

/** The team1 symbol on its own, from the official brand files. Size it with a height class, e.g. `h-8`. */
export function Team1Symbol({ variant, squared, ...props }: Team1SymbolProps) {
  const set = squared ? SYMBOLS_SQUARED : SYMBOLS
  return <Logo {...props} pair={variant ? [set[variant]] : [set.Main, set.Black_AvaRed]} />
}

/**
 * The official team1 app icon (`favicon/originals/favicon.svg`): the symbol on a black rounded square
 * with the brand's padding. Use it for avatars, app icons and profile pictures. Size it with e.g. `h-12`.
 */
export function Team1AppIcon({ className, ...props }: LogoProps) {
  return <Logo {...props} className={cn('h-10', className)} pair={[APP_ICON]} />
}
