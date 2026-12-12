import { NewsletterSignup } from '@avalancheteam1/ui/newsletter-signup'

export const meta = { group: 'Forms', name: 'NewsletterSignup', description: 'Email signup form with validation, pending, error and success states.' }

const wait = () => new Promise((r) => setTimeout(r, 800))

export function DefaultExample() {
  return (
    <div className="w-full max-w-lg">
      <NewsletterSignup doubleOptIn onSubscribe={wait} />
    </div>
  )
}

export function ErrorExample() {
  return (
    <div className="w-full max-w-lg">
      <NewsletterSignup
        hideLabel
        onSubscribe={async () => {
          await wait()
          throw new Error('This address is already subscribed.')
        }}
      />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-xs">
      <NewsletterSignup disabled onSubscribe={() => {}} />
    </div>
  )
}
