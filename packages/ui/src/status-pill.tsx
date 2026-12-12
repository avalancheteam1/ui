import { textRuns } from './button'
import { Badge, type BadgeProps } from './badge'

export interface StatusPillProps extends BadgeProps {
  /** Leading dot in the tone colour. */
  dot?: boolean
  /** Pulsing dot for live states (implies `dot`). Static under `prefers-reduced-motion`. */
  pulse?: boolean
}

/** Badge with an optional status dot, pulsing for live states. Same tones and variants as Badge. */
export function StatusPill({ dot, pulse, children, ...props }: StatusPillProps) {
  return (
    <Badge {...props}>
      {(dot || pulse) && (
        <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
          {pulse && (
            <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-75 motion-reduce:animate-none" />
          )}
          <span className="relative size-1.5 rounded-full bg-current" />
        </span>
      )}
      {textRuns(children)}
    </Badge>
  )
}
