import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { openDocs, test, type Theme } from './helpers'

// Page list comes from the built index, so a new example is covered without touching this file.
for (const theme of ['dark', 'light'] as Theme[]) {
  test(`every docs page: no console errors, no serious axe violations (${theme})`, async ({ page, errors }) => {
    // One test walks every page; give it room as the component list grows.
    test.setTimeout(600_000)
    await openDocs(page, theme)
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    await page.locator('main li a[href^="#/"]').first().waitFor()
    const routes = await page.locator('main li a[href^="#/"]').evaluateAll((as) =>
      as.map((a) => a.getAttribute('href')!.slice(2)),
    )
    expect(routes.length).toBeGreaterThan(0)

    // Overview lists every component and demo app; styles and ai are the other top-level pages.
    for (const route of ['', 'styles', 'ai', ...routes]) {
      const name = (route || 'index').replace(/\//g, '_')
      await page.goto(`/#/${route}`)
      await page.locator('h1').first().waitFor()
      // Component pages, demo apps and the AI page load on demand: wait until no loading placeholder is left.
      await expect(page.locator('main [data-page-loading]')).toHaveCount(0)
      await page.waitForLoadState('networkidle')
      await expect.soft(page.locator('html')).toHaveAttribute('data-theme', theme)

      await page.screenshot({ path: `e2e/screenshots/${name}-${theme}.png`, fullPage: true })

      const { violations } = await new AxeBuilder({ page }).analyze()
      const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect
        .soft(
          bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`),
          `axe on ${name} (${theme})`,
        )
        .toEqual([])
      expect.soft(errors.splice(0), `console errors on ${name} (${theme})`).toEqual([])
    }
  })
}
