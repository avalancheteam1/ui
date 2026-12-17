import { Button } from '@avalancheteam1/ui/button'
import { QrCodeDialog, QrCodePanel } from '@avalancheteam1/ui/qr-code-dialog'

export const meta = {
  group: 'Overlays',
  name: 'QrCodeDialog',
  description:
    'QR code dialog with Light/Dark tabs (independent of the site theme), transparent option and SVG/PNG download. Centre logo is the built-in Team1 symbol or your own via logoSrc. Needs the optional peer qrcode.',
}

// Inline data URI as the centre logo (a same-origin URL works too).
const logoSvg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="steelblue"/><circle cx="50" cy="50" r="28" fill="white"/></svg>'
const logoSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg)}`

export function BasicExample() {
  return (
    <QrCodeDialog
      trigger={<Button>Show QR code</Button>}
      value="https://team1.network"
      filename="team1"
      title="Team1 website"
    />
  )
}

export function DarkExample() {
  return (
    <QrCodeDialog
      trigger={<Button variant="secondary">Dark by default</Button>}
      value="https://team1.network/events"
      filename="events"
      defaultMode="dark"
    />
  )
}

export function CustomLogoExample() {
  return (
    <QrCodeDialog
      trigger={<Button variant="secondary">Custom logo</Button>}
      value="https://team1.network/chapters"
      filename="chapters"
      logoSrc={logoSrc}
    />
  )
}

export function LogoColourExample() {
  return (
    <QrCodeDialog
      trigger={<Button variant="secondary">Blue symbol</Button>}
      value="https://team1.network/blue"
      filename="blue"
      logoColor="royalblue"
    />
  )
}

export function FooterExample() {
  return (
    <QrCodeDialog trigger={<Button variant="secondary">With footer link</Button>} value="https://team1.network/join" filename="join">
      <p className="text-center text-xs text-fg-muted">
        Need another style? <a href="#/qr-code-dialog" className="text-fg-accent underline">Open the QR generator</a>
      </p>
    </QrCodeDialog>
  )
}

// The body without the dialog, e.g. on a page or inside a share dialog.
export function InlinePanelExample() {
  return (
    <div className="w-full max-w-sm">
      <QrCodePanel value="https://team1.network/inline" filename="inline" />
    </div>
  )
}

/** Variants: several logos per mode, each its own tab and download name. */
export function VariantsExample() {
  return (
    <QrCodePanel
      value="https://team1.network"
      filename="team1"
      variants={[
        { id: 'light', label: 'Light', mode: 'light' },
        { id: 'light-black', label: 'Light black', mode: 'light', logoColor: 'black' },
        { id: 'dark', label: 'Dark', mode: 'dark' },
        { id: 'dark-white', label: 'Dark white', mode: 'dark', logoColor: 'white' },
      ]}
    />
  )
}
