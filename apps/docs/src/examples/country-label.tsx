import { CountryLabel } from '@avalancheteam1/ui/country-label'

export const meta = { group: 'Display', name: 'CountryLabel', description: 'Read-only country with its flag, from an ISO 3166-1 alpha-2 code' }

export function BasicExample() {
  return (
    <div className="flex flex-col gap-2 text-sm text-fg">
      <CountryLabel code="AT" />
      <CountryLabel code="NG" locale="de" />
      <CountryLabel code="TR" hideFlag />
    </div>
  )
}
