import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('CommandPalette keeps the highlighted item in view while the arrow keys move', async ({ page }) => {
  await openDocs(page, 'dark')
  await page.getByRole('navigation', { name: 'Components' }).getByRole('button', { name: /^Search/ }).waitFor()
  await page.keyboard.press('ControlOrMeta+k')
  const search = page.getByRole('combobox', { name: 'Search components…' })
  await expect(search).toBeFocused()
  const active = page.locator('[role="option"][aria-selected="true"]')
  const first = await active.textContent()
  for (let i = 0; i < 25; i++) await search.press('ArrowDown')
  expect(await active.textContent()).not.toBe(first)
  await expect(active).toBeInViewport({ ratio: 0.9 })
})

for (const [name, index] of [['without a limit', 0], ['with a min date', 1]] as const) {
  test(`DatePicker: a date can be typed key by key ${name}`, async ({ page }) => {
    await openDocs(page, 'dark', 'date-picker')
    const trigger = page.getByRole('button', { name: index ? /Start date/ : /Due date/ })
    await trigger.click()
    const input = page.locator('input[type="date"]')
    const type = async (keys: string) => {
      await input.press('ControlOrMeta+a')
      await input.pressSequentially(keys, { delay: 30 })
    }
    await input.click({ position: { x: 12, y: 12 } })
    await type('01152031')
    await expect(input).toHaveValue('2031-01-15')
    // Again over an existing value: the year passes through 0002, 0020 and 0203.
    await page.keyboard.press('Escape')
    await expect(input).toBeHidden()
    await trigger.click()
    await input.click({ position: { x: 12, y: 12 } })
    await type('02162032')
    await expect(input).toHaveValue('2032-02-16')
    await page.keyboard.press('Escape')
    await expect(trigger).toContainText('2032')
  })
}

test('InlineEdit: the focus returns to the edit button after saving, and to the input after an error', async ({ page }) => {
  await openDocs(page, 'dark', 'inline-edit')
  const edit = page.getByRole('button', { name: 'Edit Document title' })
  await edit.click()
  await page.getByRole('textbox', { name: 'Document title' }).fill('Annual report')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Annual report')).toBeVisible()
  await expect(edit).toBeFocused()

  await page.getByRole('button', { name: 'Edit Nickname' }).click()
  await page.keyboard.type('ada')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Nickname is already taken')).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Nickname' })).toBeFocused()
})

test.describe('on a tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true })
  test('InlineEdit shows its edit button without hover', async ({ page }) => {
    await openDocs(page, 'dark', 'inline-edit')
    await expect(page.getByRole('button', { name: 'Edit Document title' })).toHaveCSS('opacity', '1')
  })
})
