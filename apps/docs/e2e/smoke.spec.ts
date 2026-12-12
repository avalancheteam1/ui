import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test.afterEach(({ errors }) => {
  expect(errors).toEqual([])
})

test('dialog opens and closes via keyboard', async ({ page }) => {
  await openDocs(page, 'dark', 'dialog')
  const trigger = page.getByRole('button', { name: 'Open dialog' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Edit profile' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('menu opens', async ({ page }) => {
  await openDocs(page, 'dark', 'menu')
  await page.getByRole('button', { name: 'Actions' }).click()
  await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible()
})

test('combobox selects an option', async ({ page }) => {
  await openDocs(page, 'dark', 'combobox')
  const input = page.getByRole('combobox', { name: 'City' }).first()
  await input.click()
  await page.getByRole('option', { name: 'Istanbul' }).click()
  await expect(page.getByText('Value: ist')).toBeVisible()
})

test('data table sorts', async ({ page }) => {
  await openDocs(page, 'dark', 'data-table')
  const table = page.getByRole('table').first()
  const name = table.getByRole('columnheader', { name: 'Name' })
  await name.getByRole('button').click()
  await expect(name).toHaveAttribute('aria-sort', 'ascending')
  await name.getByRole('button').click()
  await expect(name).toHaveAttribute('aria-sort', 'descending')
})

test('toast shows', async ({ page }) => {
  await openDocs(page, 'dark', 'toast')
  await page.getByRole('button', { name: 'Success', exact: true }).click()
  await expect(page.getByText('Profile updated', { exact: true })).toBeVisible()
})

test('world map zoom and marker select', async ({ page }) => {
  await openDocs(page, 'dark', 'world-map')
  const map = page.locator('section', { has: page.getByRole('heading', { name: 'Selectable' }) })
  const zoomOut = map.getByRole('button', { name: 'Zoom out' })
  await expect(zoomOut).toBeDisabled()
  await map.getByRole('button', { name: 'Zoom in' }).click()
  await expect(zoomOut).toBeEnabled()
  await map.getByRole('button', { name: 'Vienna' }).click()
  await expect(map.getByText('Selected marker: vienna')).toBeVisible()
})

test('copy button copies', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openDocs(page, 'dark', 'copy-button')
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'With Text' }) })
  await section.getByRole('button', { name: 'Copy link' }).first().click()
  await expect(section.getByRole('button', { name: 'Copied' }).first()).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('https://team1.network')
})

test('demo app goes full screen and back', async ({ page }) => {
  await openDocs(page, 'dark', 'apps/marketplace')
  await page.getByRole('button', { name: 'Full screen' }).click()
  const exit = page.getByRole('button', { name: 'Exit full screen' })
  await expect(exit).toBeVisible()
  // The docs header is covered: what sits at the top-left corner belongs to the app, not the header.
  expect(await page.evaluate(() => !!document.elementFromPoint(20, 20)?.closest('header.sticky'))).toBe(false)
  await exit.click()
  await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible()
})

test('Cmd/Ctrl+K and the sidebar trigger open the search palette, Enter opens the first hit', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openDocs(page, 'dark')
  const trigger = page.getByRole('navigation', { name: 'Components' }).getByRole('button', { name: /^Search/ })
  await trigger.waitFor()
  const search = page.getByRole('combobox', { name: 'Search components…' })
  await page.keyboard.press('ControlOrMeta+k')
  await expect(search).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(search).toBeHidden()
  await trigger.click()
  await search.fill('daterange')
  await expect(page.getByRole('option', { name: 'DateRangePicker' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Button', exact: true })).toHaveCount(0)
  await search.press('Enter')
  await expect(page).toHaveURL(/#\/date-range-picker$/)
  await expect(search).toBeHidden()
})

test('shape switch toggles round and sharp buttons', async ({ page }) => {
  await openDocs(page, 'dark', 'button')
  const primary = page.getByRole('button', { name: 'Primary', exact: true }).first()
  const radius = () => primary.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)
  expect(await radius()).toBe('8px')
  await page.getByRole('button', { name: 'Switch to round shapes' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-shape', 'round')
  expect(await radius()).not.toBe('8px')
  // Badges and chips follow the preset too (4px by default, pill when round).
  await page.goto('/#/badge')
  const badge = page.locator('main span.inline-flex.rounded-pill').first()
  expect(await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).not.toBe('4px')
  await page.getByRole('button', { name: 'Switch to sharp shapes' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-shape', 'sharp')
  expect(await badge.evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe('4px')
})

test('import line has a copy button', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await openDocs(page, 'dark', 'button')
  await page.getByRole('button', { name: 'Copy import' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("import { Button } from '@avalancheteam1/ui/button'")
})

test('kanban: mouse drag and keyboard move cards between columns', async ({ page }) => {
  await openDocs(page, 'dark', 'kanban-board')
  const board = page.locator('main').first()
  const col = (name: string) => board.getByRole('region', { name }).first()
  // Mouse: drag "Book venue" onto "Done".
  await col('To do').getByText('Book venue').dragTo(col('Done'))
  await expect(col('Done').getByText('Book venue')).toBeVisible()
  // Keyboard: Space picks up, ArrowLeft moves one column back, Space drops.
  const card = col('Done').locator('[data-card-id="b"]')
  await card.focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  await expect(col('In progress').getByText('Book venue')).toBeVisible()
})
