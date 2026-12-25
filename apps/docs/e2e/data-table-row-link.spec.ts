import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

// The row link's ::after covers the whole row; only a real browser hit-tests it.
test('DataTable with rowHref: the mouse reaches the checkbox and the expand button', async ({ page, errors }) => {
  await openDocs(page, 'light', 'data-table')
  const table = page.locator('table', { has: page.locator('[data-row-link]') }).filter({ has: page.locator('tbody [role="checkbox"]') }).first()
  const row = table.locator('tbody tr').first()
  await row.scrollIntoViewIfNeeded()
  const url = page.url()
  const clickCentre = async (target: ReturnType<typeof row.locator>) => {
    const box = (await target.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  }
  await clickCentre(row.getByRole('checkbox'))
  await expect(row.getByRole('checkbox')).toBeChecked()
  await clickCentre(row.locator('button[aria-expanded]'))
  await expect(row.locator('button[aria-expanded]')).toHaveAttribute('aria-expanded', 'true')
  expect(page.url()).toBe(url)
  await clickCentre(row.locator('td').nth(3))
  await expect(page).not.toHaveURL(url)
  expect(errors).toEqual([])
})
