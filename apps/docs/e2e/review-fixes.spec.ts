import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('NumberInput shows a 2px focus ring on its group after keyboard focus', async ({ page, errors }) => {
  await openDocs(page, 'light', 'number-input')
  const input = page.getByRole('button', { name: 'Increase' }).first().locator('xpath=..').locator('input')
  await page.keyboard.press('Tab')
  while (!(await input.evaluate((el) => el === document.activeElement))) await page.keyboard.press('Tab')
  const outline = await input.evaluate((el) => {
    const s = getComputedStyle(el.parentElement!)
    return { style: s.outlineStyle, width: s.outlineWidth }
  })
  expect(outline).toEqual({ style: 'solid', width: '2px' })
  expect(errors).toEqual([])
})

test('DetailList grid layout has two columns at desktop width', async ({ page, errors }) => {
  await openDocs(page, 'light', 'detail-list')
  const dl = page.locator('dl', { hasText: 'Joined' }).first()
  const columns = await dl.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
  expect(columns).toBe(2)
  const widths = await dl.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' '))
  expect(widths[0]).toBe(widths[1])
  const narrow = await dl.evaluate((el) => {
    el.style.width = '18rem'
    return getComputedStyle(el).gridTemplateColumns.split(' ').length
  })
  expect(narrow).toBe(1)
  expect(errors).toEqual([])
})

test('MonthCalendar names and opens individual events at phone width', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'month-calendar')
  const day = page.getByRole('button', { name: /, \d+ events?$/ }).first()
  await expect(day).toBeVisible()
  // The chips are hidden below sm: the titles stay reachable as the day's description.
  await expect(day).toHaveAccessibleDescription(/\S/)
  await day.focus()
  await page.keyboard.press('Enter')
  const event = page.getByRole('button', { name: 'Team lunch', exact: true })
  await expect(event).toBeVisible()
  await event.click()
  await expect(page.getByRole('status').filter({ hasText: 'Team lunch' })).toBeVisible()
  expect(errors).toEqual([])
})

test('a nested data-theme="dark" keeps the sharp shape preset', async ({ page, errors }) => {
  await openDocs(page, 'light')
  const radius = await page.evaluate(() => {
    document.documentElement.dataset.shape = 'round'
    const el = document.createElement('div')
    el.dataset.theme = 'dark'
    document.body.append(el)
    const sharp = getComputedStyle(el).getPropertyValue('--t1-radius-button').trim()
    const root = getComputedStyle(document.documentElement).getPropertyValue('--t1-radius-button').trim()
    return { sharp, root }
  })
  expect(radius).toEqual({ sharp: '9999px', root: '9999px' })
  expect(errors).toEqual([])
})

test('FormDialog preserves a newer draft when the previous save finishes', async ({ page }) => {
  await openDocs(page, 'light', 'form-dialog')
  await page.getByRole('button', { name: 'New project' }).click()
  const dialog = page.getByRole('dialog')
  const name = dialog.getByRole('textbox', { name: 'Name' })
  await name.fill('First draft')
  await dialog.getByRole('button', { name: 'Create' }).click()
  await name.fill('Updated draft')
  await expect(page.getByText('Created First draft', { exact: true })).toBeVisible()
  await expect(name).toHaveValue('Updated draft')
  await dialog.getByRole('button', { name: 'Create' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('status').filter({ hasText: 'Created Updated draft' })).toBeVisible()
})

test('DataTable rowHref link overlay covers the whole row', async ({ page, errors }) => {
  await openDocs(page, 'light', 'data-table')
  const link = page.locator('a[data-row-link]').first()
  await expect(link).toBeAttached()
  const boxes = await link.evaluate((el) => {
    const row = el.closest('tr')!.getBoundingClientRect()
    const s = getComputedStyle(el, '::after')
    return { link: getComputedStyle(el).position, w: parseFloat(s.width), h: parseFloat(s.height), rowW: row.width, rowH: row.height }
  })
  // The ::after's containing block is the row, not the empty link.
  expect(boxes.link).toBe('static')
  expect(boxes.w).toBeCloseTo(boxes.rowW, 0)
  expect(boxes.h).toBeCloseTo(boxes.rowH, 0)
  expect(errors).toEqual([])
})
