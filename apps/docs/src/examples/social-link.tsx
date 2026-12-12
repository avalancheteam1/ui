import { SocialLink } from '@avalancheteam1/ui/social-link'

export const meta = {
  group: 'Display',
  name: 'SocialLink',
  description:
    'External profile or website link as icon + handle (full URL on hover) with a copy-link button. Renders nothing for an empty or non-http(s) URL.',
}

export function ProfilesExample() {
  return (
    <div className="flex flex-col gap-1">
      <SocialLink platform="x" url="https://x.com/team1_network" />
      <SocialLink platform="github" url="https://github.com/avalancheteam1" />
      <SocialLink platform="linkedin" url="https://www.linkedin.com/company/team1" />
      <SocialLink platform="website" url="https://team1.network" />
    </div>
  )
}

export function CustomLabelExample() {
  return (
    <div className="flex flex-col gap-1">
      <SocialLink platform="custom" url="https://team1.network/handbook" label="Team handbook" />
      <SocialLink platform="blog" url="https://team1.network/blog" label="Blog" copyLabel="Copy blog link" />
    </div>
  )
}

// Truncates inside a narrow container.
export function LongHandleExample() {
  return (
    <div className="w-48">
      <SocialLink platform="github" url="https://github.com/a-very-long-organisation-name-that-does-not-fit" />
    </div>
  )
}

// A javascript: URL is rejected, nothing is rendered.
export function UnsafeUrlExample() {
  return (
    <p className="text-sm text-fg-muted">
      Unsafe URL renders nothing: <SocialLink platform="website" url="javascript:alert(1)" />
      (nothing here)
    </p>
  )
}

// Without platform, it is detected from the URL.
export function DetectedPlatformExample() {
  return (
    <div className="flex flex-col gap-1">
      <SocialLink url="https://t.me/team1_network" />
      <SocialLink url="https://example.com/about" />
    </div>
  )
}

// A stored handle plus its platform: the profile URL is built from it. A Discord username has no URL and shows as text to copy.
export function StoredValueExample() {
  return (
    <div className="flex flex-col gap-1">
      <SocialLink platform="telegram" value="team1_network" />
      <SocialLink platform="linkedin" value="company/team1" />
      <SocialLink platform="discord" value="team1.mod" />
    </div>
  )
}

export function ShowPlatformExample() {
  return <SocialLink platform="github" value="ada" showPlatform />
}
