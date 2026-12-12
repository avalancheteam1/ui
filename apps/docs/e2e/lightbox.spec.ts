import { expect, type Page } from '@playwright/test'
import { openDocs, test } from './helpers'

const first = 'Dashboard with the weekly totals'
const second = 'Swap form with two token fields'

async function openGallery(page: Page) {
  const thumb = page.getByRole('button', { name: first, exact: true })
  await thumb.click()
  const dialog = page.getByRole('dialog', { name: 'Image viewer' })
  await expect(dialog).toBeVisible()
  return { thumb, dialog, image: dialog.locator('img') }
}

test('Lightbox at phone width: the image fits, previous/next step, Escape returns focus to the thumbnail', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'lightbox')
  const { thumb, dialog, image } = await openGallery(page)
  await expect(image).toHaveAttribute('alt', first)
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
  const box = (await image.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(390)
  expect(box.y + box.height).toBeLessThanOrEqual(800)

  await dialog.getByRole('button', { name: 'Next image' }).click()
  await expect(image).toHaveAttribute('alt', second)
  await dialog.getByRole('button', { name: 'Previous image' }).click()
  await expect(image).toHaveAttribute('alt', first)

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(thumb).toBeFocused()
  expect(errors).toEqual([])
})

test('Lightbox in right-to-left: ArrowLeft shows the next image', async ({ page, errors }) => {
  await openDocs(page, 'light', 'lightbox')
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const { image } = await openGallery(page)
  await expect(image).toHaveAttribute('alt', first)
  await page.keyboard.press('ArrowLeft')
  await expect(image).toHaveAttribute('alt', second)
  await page.keyboard.press('ArrowRight')
  await expect(image).toHaveAttribute('alt', first)
  expect(errors).toEqual([])
})
