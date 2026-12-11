import { SecretLinkField } from '@avalancheteam1/ui/secret-link-field'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'SecretLinkField',
  description: 'Shareable secret URL with copy, confirmed Regenerate and Disable, and a Create link state.',
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const token = () => Math.random().toString(36).slice(2, 10)

export function SecretLinkFieldExample() {
  const [url, setUrl] = useState<string | null>('https://example.com/share/k3j9x2ab')
  const make = async () => {
    await wait(500)
    setUrl(`https://example.com/share/${token()}`)
  }
  return (
    <div className="w-full max-w-lg">
      <SecretLinkField
        url={url}
        onCreate={make}
        onRegenerate={make}
        onDisable={async () => {
          await wait(500)
          setUrl(null)
        }}
      />
    </div>
  )
}
