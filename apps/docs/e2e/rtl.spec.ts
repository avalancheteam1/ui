import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

// Right-to-left behaviour that CSS alone cannot show: scrolling, switch thumb, drawer side.
const rtl = (page: import('@playwright/test').Page) => page.evaluate(() => (document.documentElement.dir = 'rtl'))

test('ScrollRow scrolls in right-to-left', async ({ page, errors }) => {
  await openDocs(page, 'light', 'scroll-row')
  await rtl(page)
  const row = page.getByLabel('Upcoming sessions')
  const next = page.getByRole('button', { name: 'Next' }).first()
  const prev = page.getByRole('button', { name: 'Previous' }).first()
  await expect(prev).toBeDisabled()
  await next.click()
  await expect(prev).toBeEnabled()
  expect(await row.evaluate((el) => el.scrollLeft)).toBeLessThan(0)
  expect(errors).toEqual([])
})

test('Switch thumb moves to the start side when checked in right-to-left', async ({ page, errors }) => {
  await openDocs(page, 'light', 'switch')
  await rtl(page)
  const sw = page.getByRole('switch', { name: 'Enable feature' })
  const thumb = sw.locator('span').first()
  const centre = async (l: typeof sw) => {
    const b = (await l.boundingBox())!
    return b.x + b.width / 2
  }
  const off = await centre(thumb)
  const mid = await centre(sw)
  expect(off).toBeGreaterThan(mid)
  await sw.click()
  await expect(sw).toBeChecked()
  await page.waitForTimeout(300)
  expect(await centre(thumb)).toBeLessThan(mid)
  expect(errors).toEqual([])
})

test('AppShell mobile drawer opens from the right in right-to-left', async ({ page, errors }) => {
  await page.setViewportSize({ width: 600, height: 900 })
  await openDocs(page, 'light', 'app-shell')
  await rtl(page)
  await page.getByRole('button', { name: 'Menu', exact: true }).last().click()
  const drawer = page.locator('[data-side="start"]')
  await expect(drawer).toBeVisible()
  await page.waitForTimeout(400)
  const box = (await drawer.boundingBox())!
  expect(box.x + box.width / 2).toBeGreaterThan(300)
  expect(errors).toEqual([])
})
