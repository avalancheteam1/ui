import { ClampText } from '@avalancheteam1/ui/clamp-text'

export const meta = { group: 'Display', name: 'ClampText', description: 'Text clamped to a few lines with a Read more toggle when it overflows' }

export function BasicExample() {
  return (
    <div className="max-w-md">
      <ClampText lines={2}>
        Team1 is a global community of builders. Members run local chapters, host events, ship open-source tools and help each other find their next role, from first commit to first hire.
      </ClampText>
    </div>
  )
}
