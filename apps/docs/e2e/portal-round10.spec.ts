import { devices, expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('FormDialog: Enter in a field saves and gives the focus back to the trigger', async ({ page, errors }) => {
  await openDocs(page, 'light', 'form-dialog')
  const trigger = page.getByRole('button', { name: 'New project' }).first()
  await trigger.click()
  await page.getByRole('dialog').getByRole('textbox', { name: 'Name' }).fill('Alpha')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  expect(errors).toEqual([])
})

test('LinkProvider: paths use the router, other origins do not', async ({ page, errors }) => {
  await openDocs(page, 'light', 'link-provider')
  await page.getByRole('link', { name: 'Members' }).click()
  await expect(page.getByText('Router path:')).toHaveText('Router path: /members')
  await page.getByRole('link', { name: 'Events' }).click()
  await expect(page.getByText('Router path:')).toHaveText('Router path: /events')
  await expect(page.getByRole('link', { name: 'Website' })).toHaveAttribute('target', '_blank')
  expect(errors).toEqual([])
})

/** Puts one demo element of a docs page alone into a box of the given width. */
const box = (el: Element, width: number) => {
  const host = document.createElement('div')
  host.id = 'box'
  host.style.cssText = `width:${width}px;position:relative`
  el.replaceWith(host)
  host.append(el)
}

test('TextLink external: its hidden text does not widen the page from a truncated box', async ({ page, errors }) => {
  await openDocs(page, 'light', 'text-link')
  const link = page.locator('a[target="_blank"]:has(.sr-only)').first()
  await link.evaluate((el) => {
    const host = document.createElement('div')
    host.style.cssText = 'width:200px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis'
    host.style.marginInlineStart = `${document.documentElement.clientWidth - 200}px`
    el.firstChild!.textContent = 'a very long link text '.repeat(20)
    document.body.append(host)
    host.append(el)
  })
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  expect(errors).toEqual([])
})

for (const width of [150, 175, 230])
  test(`StatCard: nothing is cut off at ${width}px`, async ({ page, errors }) => {
    await openDocs(page, 'light', 'stat-card')
    const card = page.locator('.rounded-card:has(.tabular-nums):has(svg)').filter({ has: page.locator('p.tabular-nums') }).last()
    await card.evaluate(box, width)
    const cut = await page.locator('#box').evaluate((host) => {
      const value = host.querySelector('p.tabular-nums')!
      value.firstElementChild!.textContent = '15,000'
      const edge = host.getBoundingClientRect().right
      return [...host.querySelectorAll('p, svg, span')].filter((el) => el.getBoundingClientRect().right > edge || (el as HTMLElement).scrollWidth > (el as HTMLElement).clientWidth + 1 && getComputedStyle(el).overflow === 'hidden' && !el.classList.contains('sr-only')).map((el) => el.outerHTML.slice(0, 120))
    })
    expect(cut).toEqual([])
    expect(errors).toEqual([])
  })

test('RowActions: the buttons stay on one line in a narrow cell', async ({ page, errors }) => {
  await openDocs(page, 'light', 'row-actions')
  const row = page.locator('[data-no-row-click]:has(button + button)').first()
  await row.evaluate(box, 40)
  const tops = await page.locator('#box button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
  expect(tops.length).toBeGreaterThan(1)
  expect(new Set(tops).size).toBe(1)
  expect(errors).toEqual([])
})

test('PageHeader: a long title wraps beside its icon', async ({ page, errors }) => {
  await openDocs(page, 'light', 'page-header')
  const header = page.locator('header:has(h1, h2)').filter({ has: page.locator('span[aria-hidden] > svg.lucide') }).last()
  await header.evaluate(box, 260)
  const { icon, title } = await page.locator('#box').evaluate((host) => {
    const h = host.querySelector('h1, h2')!
    ;(h.querySelector('span') ?? h).textContent = 'A rather long title of a page that wraps'
    const r = (el: Element) => { const { left, right, top, bottom } = el.getBoundingClientRect(); return { left, right, top, bottom } }
    return { icon: r(host.querySelector('span[aria-hidden]')!), title: r(h) }
  })
  expect(title.left).toBeGreaterThanOrEqual(icon.right)
  expect(title.top).toBeLessThan(icon.bottom)
  expect(errors).toEqual([])
})

test('Banner: in a narrow box the action goes below the text', async ({ page, errors }) => {
  await openDocs(page, 'light', 'banner')
  const banner = page.locator('[role="status"], [role="alert"]').filter({ has: page.locator('button:not([aria-label]), a') }).first()
  const place = () => banner.evaluate((el) => {
    const r = (found: Element | null | undefined) => found!.getBoundingClientRect()
    return { text: r(el.querySelector('p')?.parentElement), action: r(el.querySelector('button:not([aria-label]), a')) }
  })
  await banner.evaluate(box, 700)
  const wide = await place()
  expect(wide.action.left).toBeGreaterThan(wide.text.left + 200)
  await page.locator('#box').evaluate((el) => { el.style.width = '260px' })
  const narrow = await place()
  expect(narrow.action.top).toBeGreaterThanOrEqual(narrow.text.bottom)
  expect(errors).toEqual([])
})

test('Dialog: the body leaves room for the focus ring of its first control', async ({ page, errors }) => {
  await openDocs(page, 'light', 'dialog')
  await page.getByRole('button', { name: 'Open dialog' }).click()
  // Not measured: the opening animation scales the popup.
  const room = await page.locator('[data-modal-body]').evaluate((body) => parseFloat(getComputedStyle(body).paddingTop))
  expect(room).toBeGreaterThanOrEqual(4)
  expect(errors).toEqual([])
})

test('CollapsibleCard: closes and opens again', async ({ page, errors }) => {
  await openDocs(page, 'light', 'collapsible-card')
  const header = page.getByRole('button', { name: /Week 1/ })
  await header.click()
  await expect(page.getByText('Meet the team')).toHaveCount(0)
  await header.press('Enter')
  await expect(page.getByText('Meet the team')).toBeVisible()
  expect(errors).toEqual([])
})

test('FilterBar: one row on a desktop, without the phone button', async ({ page, errors }) => {
  await openDocs(page, 'light', 'filter-bar')
  await expect(page.getByRole('combobox', { name: 'Status' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^Filters/ })).toBeHidden()
  const search = (await page.getByRole('searchbox').last().boundingBox())!
  const status = (await page.getByRole('combobox', { name: 'Status' }).boundingBox())!
  expect(Math.abs(search.y + search.height / 2 - status.y - status.height / 2)).toBeLessThan(4)
  expect(errors).toEqual([])
})

test.describe('phone', () => {
  const { viewport, hasTouch, isMobile, userAgent } = devices['Pixel 7']
  test.use({ viewport, hasTouch, isMobile, userAgent })

  test('FilterBar: the filters sit behind the button', async ({ page, errors }) => {
    await openDocs(page, 'light', 'filter-bar')
    const status = page.getByRole('combobox', { name: 'Status' })
    await expect(status).toBeHidden()
    await page.getByRole('button', { name: 'Filters' }).tap()
    await status.selectOption('open')
    await expect(page.getByRole('button', { name: 'Filters (1)' })).toBeVisible()
    expect(errors).toEqual([])
  })
})
