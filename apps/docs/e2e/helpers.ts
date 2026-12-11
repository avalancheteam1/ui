import { test as base, type Page } from '@playwright/test'

export type Theme = 'dark' | 'light'

/** Collects console errors and uncaught page errors; stubs third-party requests so the run is offline. */
export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, provide) => {
    const errors: string[] = []
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({ contentType: 'application/javascript', body: '' }),
    )
    // The Avatar demo points at an unresolvable host to show its fallback; a 200 with a
    // non-image body fires the image error handler without a network console error.
    await page.route('https://invalid.invalid/**', (route) =>
      route.fulfill({ contentType: 'image/png', body: 'not an image' }),
    )
    await provide(errors)
  },
})

/** Opens the docs with the given theme persisted (same key the theme switch uses). */
export async function openDocs(page: Page, theme: Theme, route = '') {
  await page.addInitScript((t) => localStorage.setItem('t1-docs-theme', t), theme)
  await page.goto(`/#/${route}`)
}
