import { SYMBOL_MAIN } from '../team1-logo/logos'

/** The Team1 symbol as raw path data (from the official file), so generated SVGs can inline it with explicit fills. */
export const TEAM1_SYMBOL_VIEWBOX = SYMBOL_MAIN.viewBox

/** Top (the "1", accent colour in the main mark) and bottom (the "t") parts. */
export const TEAM1_SYMBOL_PATHS = {
  top: SYMBOL_MAIN.paths[0]!.d,
  bottom: SYMBOL_MAIN.paths[1]!.d,
}
