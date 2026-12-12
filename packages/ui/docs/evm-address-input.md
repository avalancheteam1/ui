# EvmAddressInput

`import { EvmAddressInput } from '@avalancheteam1/ui/evm-address-input'`

Labelled input for an EVM address (`0x` plus 40 hex characters); trims on blur and shows a validation message.

| Prop | Type | Notes |
| --- | --- | --- |
| `label`, `description` | `ReactNode` | |
| `value`, `defaultValue` | `string` | |
| `onValueChange` | `(value: string) => void` | Raw text while typing, trimmed on blur |
| `error` | `ReactNode` | Overrides built-in validation (e.g. server error) |
| `invalidMessage`, `requiredMessage` | `ReactNode` | |
| `validMessage` | `ReactNode` | Confirmation (with a check) shown in place of `description` while the address is valid |
| (other `<input>` attributes) | | |

```tsx
<EvmAddressInput label="Wallet address" value={address} onValueChange={setAddress} />
```

`labels` overrides the strings of this component per instance (keys `label`, `placeholder`, `invalid`, `required`; precedence: defaults, `LabelsProvider`, `labels`).
