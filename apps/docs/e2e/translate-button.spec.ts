import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

// The bundled Chromium has no Translator API, so a fake with the same shape stands in for it.
const fakeTranslator = () => {
  ;(window as unknown as { Translator: unknown }).Translator = {
    create: async ({ targetLanguage }: { targetLanguage: string }) => ({
      translate: async (text: string) => `[${targetLanguage}] ${text}`,
      destroy() {},
    }),
  }
}

test('the Translate button translates a demo app in place, survives interaction and restores the original', async ({ page, errors }) => {
  await page.addInitScript(fakeTranslator)
  await openDocs(page, 'dark', 'apps/marketplace')
  const app = page.locator('[data-ready]')
  await app.waitFor()
  const before = await app.innerText()

  await page.getByRole('button', { name: 'Translate' }).click()
  await page.getByRole('menuitemradio', { name: 'Deutsch' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Deutsch' })).toBeAttached()
  await expect(app.locator('font[data-t1-translated]').first()).toBeAttached()
  expect(await app.innerText()).toContain('[de] ')
  await expect(page.locator('body')).toHaveAttribute('lang', 'de')

  // Use the translated app: every click re-renders React next to translated text.
  const buttons = app.locator('button:visible, [role=tab]:visible')
  const count = Math.min(await buttons.count(), 25)
  for (let i = 0; i < count; i++) {
    await buttons.nth(i).click({ timeout: 700 }).catch(() => {})
    await page.keyboard.press('Escape').catch(() => {})
  }
  // Content that appeared after the first pass is translated too.
  await expect.poll(() => app.evaluate((el) => [...el.querySelectorAll('h1,h2,h3,button')].filter((n) => /\p{L}/u.test(n.textContent ?? '') && !n.closest('[translate="no"]') && !n.querySelector('font')).length)).toBeLessThan(3)
  expect(errors.filter((e) => /NotFoundError|removeChild|insertBefore|pageerror/.test(e))).toEqual([])

  await page.getByRole('button', { name: /Translate/ }).click()
  await page.getByRole('menuitemradio').first().click()
  await expect(page.locator('font[data-t1-translated]')).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveAttribute('lang', 'de')
  expect(before.length).toBeGreaterThan(0)
})

const noTranslator = () => Object.defineProperty(window, 'Translator', { value: undefined })

test('without the Translator API the toolbar still offers the pseudo-language, and it rewrites the app', async ({ page, errors }) => {
  await page.addInitScript(noTranslator)
  await openDocs(page, 'dark', 'apps/marketplace')
  const app = page.locator('[data-ready]')
  await app.waitFor()
  await page.getByRole('button', { name: 'Translate' }).click()
  await expect(page.getByRole('menuitemradio', { name: 'Deutsch' })).toHaveCount(0)
  await page.getByRole('menuitemradio', { name: /Pseudo/ }).click()
  await expect(app.locator('font[data-t1-translated]').first()).toBeAttached()
  expect(await app.innerText()).toContain(' ·')
  expect(errors.filter((e) => /NotFoundError|removeChild|insertBefore|pageerror/.test(e))).toEqual([])
})

test('without the Translator API and without a custom translator the menu says so and the languages are disabled', async ({ page }) => {
  await page.addInitScript(noTranslator)
  await openDocs(page, 'dark', 'translate-button')
  await page.locator('main [role=tabpanel]').getByRole('button', { name: 'Translate' }).first().click()
  await expect(page.getByText('no built-in translation')).toBeVisible()
  await expect(page.getByRole('menuitemradio', { name: 'Deutsch' })).toHaveAttribute('aria-disabled', 'true')
})
