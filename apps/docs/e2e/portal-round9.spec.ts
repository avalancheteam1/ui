import { devices, expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('FormDialog: nothing can be typed while it saves, then it closes', async ({ page, errors }) => {
  await openDocs(page, 'light', 'form-dialog')
  await page.getByRole('button', { name: 'New project' }).first().click()
  const name = page.getByRole('dialog').getByRole('textbox', { name: 'Name' })
  await name.fill('Alpha')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.getByRole('button', { name: 'Create', includeHidden: true })).toHaveAttribute('aria-busy', 'true')
  await page.keyboard.type('lost')
  expect(await page.locator('form input[name="name"]').first().inputValue()).toBe('Alpha')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(errors).toEqual([])
})

test.describe('phone', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7']
  test.use({ viewport, hasTouch, isMobile, userAgent })

  test('SortableList: a finger drags a row by its handle', async ({ page, errors }) => {
    await openDocs(page, 'light', 'sortable-list')
    const list = page.getByRole('list', { name: 'Speakers' })
    await list.scrollIntoViewIfNeeded()
    const handle = (i: number) => list.locator('li').nth(i).locator('[draggable="true"]').first()
    const from = (await handle(0).boundingBox())!
    const to = (await handle(2).boundingBox())!
    const x = from.x + from.width / 2
    const cdp = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x, y }] })
    const start = from.y + from.height / 2
    const end = to.y + to.height / 2
    await touch('touchStart', start)
    for (let i = 1; i <= 10; i++) await touch('touchMove', start + ((end - start) * i) / 10)
    await touch('touchEnd')
    await expect(page.getByText('s2, s3, s1, s4')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('PageHeader: a long row of actions wraps instead of leaving the screen', async ({ page }) => {
    await openDocs(page, 'light', 'page-header')
    const actions = page.locator('header h1, header h2').first().locator('xpath=ancestor::header[1]/div/div[last()]')
    await actions.evaluate((el) => {
      for (let i = 0; i < 5; i++) el.append(el.firstElementChild!.cloneNode(true))
    })
    const box = (await actions.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width)
  })

  test('Dialog: sits inside the area above the on-screen keyboard', async ({ page }) => {
    await openDocs(page, 'light', 'form-dialog')
    await page.getByRole('button', { name: 'New project' }).first().click()
    const popup = page.getByRole('dialog')
    await expect(popup).toBeVisible()
    // Chromium has no emulated keyboard: shrink the visual viewport the way one does.
    const height = await page.evaluate(() => {
      const h = Math.round(window.innerHeight * 0.55)
      Object.defineProperty(window.visualViewport!, 'height', { value: h, configurable: true })
      window.visualViewport!.dispatchEvent(new Event('resize'))
      return h
    })
    await expect.poll(async () => {
      const box = (await popup.boundingBox())!
      return box.y >= 0 && box.y + box.height <= height + 1
    }).toBe(true)
  })
})
