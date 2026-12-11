import { Share2 } from 'lucide-react'
import { Button } from '@avalancheteam1/ui/button'
import { ShareDialog } from '@avalancheteam1/ui/share-dialog'

export const meta = {
  group: 'Overlays',
  name: 'ShareDialog',
  description:
    'Share a link: copy field, the native share sheet where the browser has one, and an inline QR code loaded on demand. The QR part needs the optional peer qrcode.',
}

export function BasicExample() {
  return (
    <ShareDialog
      trigger={
        <Button variant="secondary">
          <Share2 aria-hidden="true" className="size-4" /> Invite a friend
        </Button>
      }
      title="Invite a friend"
      description="Your referral code is in this link: everyone who signs up through it counts as your onboarding."
      url="https://team1.network/events/summit?ref=ada42"
      shareTitle="Team1 Summit"
      filename="summit-invite"
    />
  )
}

export function WithoutQrExample() {
  return <ShareDialog trigger={<Button variant="secondary">Share (no QR)</Button>} url="https://team1.network" qr={false} />
}
