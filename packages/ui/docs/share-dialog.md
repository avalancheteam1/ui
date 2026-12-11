# ShareDialog

`import { ShareDialog } from '@avalancheteam1/ui/share-dialog'`

Dialog to share a link: CopyField, a native share button (only where `navigator.share` exists) and an inline QrCodePanel behind a "QR code" toggle. The QR part (and `qrcode`) is loaded on first use; pass `qr={false}` to drop it.

| Prop | Type | Notes |
| --- | --- | --- |
| `url` | `string` | Required; the link |
| `title`, `description` | `ReactNode` | Default title `Share`; put context (e.g. a referral note with a sign-in link) in `description` |
| `trigger`, `open`, `defaultOpen`, `onOpenChange` | | As Dialog |
| `shareTitle`, `shareText` | `string` | Passed to `navigator.share` |
| `qr` | `boolean` | Offer the QR code; default `true` (needs `qrcode`) |
| `filename` | `string` | QR download base name; default `qr-code` |
| `labels` | `Partial<{ link, copy, copied, copyFailed, share, qr, loadingQr }>` | |
| `qrLabels` | `Partial<QrCodeDialogLabels>` | Passed to the QR panel |
| `children` | `ReactNode` | Extra content below the actions |

```tsx
<ShareDialog trigger={<Button variant="secondary">Invite a friend</Button>} title="Invite a friend" url={inviteUrl} shareTitle={event.name} filename="invite" />
```
