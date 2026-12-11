import { EvmAddressInput } from '@avalancheteam1/ui/evm-address-input'

export const meta = {
  group: 'Forms',
  name: 'EvmAddressInput',
  description: 'Labelled input for an EVM address (0x + 40 hex). Trims on blur and validates after the first blur.',
}

export function DefaultExample() {
  return (
    <div className="w-full max-w-sm">
      <EvmAddressInput description="The address that receives the funds." />
    </div>
  )
}

export function RequiredExample() {
  return (
    <div className="w-full max-w-sm">
      <EvmAddressInput required />
    </div>
  )
}

export function InvalidExample() {
  return (
    <div className="w-full max-w-sm">
      <EvmAddressInput error="This address is not valid." defaultValue="0x1234" />
    </div>
  )
}

export function DisabledExample() {
  return (
    <div className="w-full max-w-sm">
      <EvmAddressInput disabled defaultValue="0x52908400098527886E0F7030069857D2E4169EE7" />
    </div>
  )
}

export function ValidMessageExample() {
  return (
    <div className="w-full max-w-sm">
      <EvmAddressInput validMessage="Valid address" defaultValue="0x52908400098527886E0F7030069857D2E4169EE7" />
    </div>
  )
}
