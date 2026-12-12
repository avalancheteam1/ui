import { expect, type Locator, type Page } from '@playwright/test'
import { openDocs, test } from './helpers'

const order = (page: Page) => page.locator('p', { hasText: 'Order:' }).first()

/**
 * Native drag and drop needs real intermediate moves: locator.dragTo() jumps to the target in one
 * step, so Chromium fires no dragenter on the rows in between and nothing reorders.
 */
async function drag(page: Page, from: Locator, to: Locator, release = true) {
  const a = (await from.boundingBox())!
  const b = (await to.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  const dy = b.y + b.height / 2 - (a.y + a.height / 2)
  for (let i = 1; i <= 10; i++) await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + (dy * i) / 10)
  if (release) await page.mouse.up()
}

test('SortableList reorders by dragging the handle', async ({ page, errors }) => {
  await openDocs(page, 'light', 'sortable-list')
  const rows = page.getByRole('list', { name: 'Speakers' }).locator('> li')
  await expect(order(page)).toHaveText('Order: s1, s2, s3, s4')
  await drag(page, rows.nth(0).locator('[draggable="true"]'), rows.nth(2))
  await expect(order(page)).toHaveText('Order: s2, s3, s1, s4')
  await expect(page.getByRole('status').filter({ hasText: 'dropped' })).toHaveText('Ada Lovelace dropped. Position 3 of 4')
  expect(errors).toEqual([])
})

test('SortableList: dragging a row body does not start a drag', async ({ page, errors }) => {
  await openDocs(page, 'light', 'sortable-list')
  const rows = page.getByRole('list', { name: 'Speakers' }).locator('> li')
  await drag(page, rows.nth(0).getByText('Ada Lovelace'), rows.nth(2))
  await expect(order(page)).toHaveText('Order: s1, s2, s3, s4')
  expect(errors).toEqual([])
})

test('SortableList on a phone: move buttons are visible and keep focus', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'sortable-list')
  const up = page.getByRole('button', { name: 'Move Alan Turing up' })
  await expect(up).toBeVisible()
  await expect.poll(() => up.evaluate((el) => getComputedStyle(el.parentElement!).opacity)).toBe('1')
  await up.click()
  await expect(order(page)).toHaveText('Order: s1, s3, s2, s4')
  await expect(up).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
  expect(errors).toEqual([])
})
