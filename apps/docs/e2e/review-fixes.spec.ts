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

test('MonthCalendar day buttons name their events at phone width', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'month-calendar')
  const day = page.getByRole('button', { name: /, \d+ events?$/ }).first()
  await expect(day).toBeVisible()
  // The chips are hidden below sm: the titles stay reachable as the day's description.
  await expect(day).toHaveAccessibleDescription(/\S/)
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
