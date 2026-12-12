# Lightbox

`import { Lightbox } from '@avalancheteam1/ui/lightbox'`

Full-screen image viewer on Base UI Dialog for screenshots and galleries. Focus is trapped while open and returns to the element that opened it; Escape and the close button close it.

| Prop | Type | Notes |
|---|---|---|
| `images` | `LightboxImage[]` | `{ src, alt, caption?, width?, height? }`. `alt` is required; `caption` (ReactNode) shows under the image; `width`/`height` reserve the aspect ratio. Empty: renders nothing, not even the trigger, and an open viewer closes (`onOpenChange(false)`), so refilling the list does not reopen it. |
| `index` | `number` | Shown image, 0-based. Out of range or not a number is clamped. Pass it with `onIndexChange` to control it. |
| `defaultIndex` | `number` | Uncontrolled start index. Default 0 |
| `onIndexChange` | `(index: number) => void` | Called on every step |
| `open` | `boolean` | Controlled open state |
| `defaultOpen` | `boolean` | Default false |
| `onOpenChange` | `(open: boolean) => void` | |
| `trigger` | `ReactElement` | Opens the viewer at the current index, e.g. a `Button`. For a thumbnail grid control `open` and `index` instead (see below). |
| `labels` | `LabelsOf<'lightbox'>` | Per-instance strings (keys `title`, `close`, `previous`, `next`, `position`, `announcement`, `zoom`, `error`). |

```tsx
const [open, setOpen] = useState(false)
const [index, setIndex] = useState(0)

{shots.map((shot, i) => (
  <Button key={shot.src} variant="plain" onClick={() => { setIndex(i); setOpen(true) }}>
    <img src={shot.src} alt={shot.alt} />
  </Button>
))}
<Lightbox images={shots} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} />
```

One image behind one trigger: `<Lightbox images={[cover]} trigger={<Button variant="plain">…</Button>} />`.

## Behaviour

- **Navigation wraps around**: next on the last image shows the first. Previous/next buttons, ArrowLeft/ArrowRight (direction-aware: in right-to-left ArrowLeft is next), Home/End, and a horizontal swipe of 40px or more with one finger. Keys with Alt, Ctrl or Meta are left to the browser (Alt+ArrowLeft is "back"); a second finger or a cancelled touch cancels the swipe. With one image there are no previous/next controls.
- **Position**: the visible "2 of 12" (`position(current, total)`, hidden from screen readers) and a polite live region that says the position and what the image is, "2 of 12: Swap form" (`announcement(current, total, alt)`). Numbers arrive formatted for the `LabelsProvider` locale; a malformed locale falls back instead of throwing.
- **Zoom** is a toggle between fit-to-screen and the image's natural size: the `zoom` button (fixed name, state in `aria-pressed`) or a mouse click on the image. Zoomed, the image area scrolls to pan (it becomes focusable, so arrow keys pan it while it has focus) and swipes are off. Showing another image, closing (also by a controlled `open`) or a load error resets zoom. No pinch zoom.
- **Broken image**: an icon, the `alt` text and the `error` label (in `role="alert"`, so it is announced) replace it; the zoom button stays in place but is `aria-disabled`, so focus does not leave the dialog.
- Neighbouring images are not preloaded.

`labels` overrides the strings of this component per instance (keys `title`, `close`, `previous`, `next`, `position`, `announcement`, `zoom`, `error`; precedence: defaults, `LabelsProvider`, `labels`).
