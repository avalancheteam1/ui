import { useState } from 'react'
import { Button } from '@avalancheteam1/ui/button'
import { Turnstile } from '@avalancheteam1/ui/turnstile'

export const meta = {
  group: 'Forms',
  name: 'Turnstile',
  description:
    'Cloudflare Turnstile captcha. Loads Cloudflare script itself (no dependency). The examples use Cloudflare test site keys, they never verify real visitors.',
}

// Cloudflare test keys: always passes / always fails.
const PASS_KEY = '1x00000000000000000000AA'
const FAIL_KEY = '2x00000000000000000000AB'

export function BasicExample() {
  const [token, setToken] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-3">
      <Turnstile siteKey={PASS_KEY} onVerify={setToken} onExpire={() => setToken(null)} />
      <p className="text-sm text-fg-muted" role="status">
        {token ? `Verified, token received (${token.length} characters).` : 'Waiting for the challenge.'}
      </p>
    </div>
  )
}

export function CompactDarkExample() {
  return <Turnstile siteKey={PASS_KEY} size="compact" theme="dark" onVerify={() => {}} />
}

// The always-fail test key triggers onError.
export function ErrorExample() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex flex-col gap-3">
      <Turnstile siteKey={FAIL_KEY} onVerify={() => {}} onError={() => setFailed(true)} />
      {failed && (
        <p role="alert" className="text-sm text-tone-danger">
          The challenge failed. Let the visitor retry.
        </p>
      )}
    </div>
  )
}

// Tokens are single-use: change resetKey after each submit to get a fresh widget.
export function ResetExample() {
  const [resetKey, setResetKey] = useState(0)
  const [token, setToken] = useState<string | null>(null)
  return (
    <div className="flex flex-col items-start gap-3">
      <Turnstile siteKey={PASS_KEY} resetKey={resetKey} onVerify={setToken} />
      <Button
        variant="secondary"
        size="sm"
        disabled={!token}
        onClick={() => {
          setToken(null)
          setResetKey((k) => k + 1)
        }}
      >
        Submit
      </Button>
    </div>
  )
}
