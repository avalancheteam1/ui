import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('SocialLinksInput stacks the custom row name, link and extra in a narrow list, and lines them up when wide', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'social-links-input')
  const name = page.getByLabel('Name of link 2')
  const link = page.getByLabel('Profile links 2', { exact: true })
  const extra = page.getByLabel('Visibility of link 2')
  await expect(name).toBeVisible()
  const boxes = async () => {
    const [n, k, x] = await Promise.all([name, link, extra].map(async (l) => (await l.boundingBox())!))
    return [n!, k!, x!] as const
  }
  const [n, k, x] = await boxes()
  expect(n.y + n.height).toBeLessThanOrEqual(k.y)
  expect(k.y + k.height).toBeLessThanOrEqual(x.y)
  // From 28rem (`@md`) the row is one line.
  await name.evaluate((el) => {
    const list = el.closest('fieldset')!
    list.parentElement!.style.maxWidth = 'none'
    list.style.width = '40rem'
  })
  const [wn, wk, wx] = await boxes()
  expect(wn.x + wn.width).toBeLessThanOrEqual(wk.x)
  expect(Math.abs(wn.y + wn.height / 2 - (wk.y + wk.height / 2))).toBeLessThan(4)
  expect(wx.x).toBeGreaterThan(wk.x)
  expect(errors).toEqual([])
})

// A real pointer: the mousedown blurs the emptied row (which goes away) before the click lands.
test('SocialLinksInput: a click into a later row stays on that row when the emptied row above it goes away', async ({ page, errors }) => {
  await openDocs(page, 'light', 'social-links-input')
  await page.getByLabel('Socials 1', { exact: true }).fill('')
  await page.getByLabel('Socials 2', { exact: true }).click()
  await expect(page.locator('input:focus')).toHaveValue('https://team1.network')
  await expect(page.getByLabel('Socials 2', { exact: true })).toHaveCount(0)
  expect(errors).toEqual([])
})
