import { expect } from '@playwright/test'
import { test } from './helpers'

// Simulates browser page translation (what Google Translate does): every text node becomes
// <font><font>text</font></font>, then the example controls are clicked and typed into.
// Only crashes (React NotFoundError, uncaught errors) fail; stale text in hand-written examples is not a library defect.
const SHARDS = 4
const MAX_CLICKS = 30

const mutate = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  while (walker.nextNode()) {
    const n = walker.currentNode as Text
    const p = n.parentElement
    if (!n.nodeValue?.trim() || !p || p.closest('script,style,noscript,svg,textarea,[translate="no"],font')) continue
    nodes.push(n)
  }
  for (const n of nodes) {
    const outer = document.createElement('font')
    const inner = document.createElement('font')
    inner.textContent = n.nodeValue
    outer.append(inner)
    n.replaceWith(outer)
  }
}

for (let shard = 0; shard < SHARDS; shard++) {
  test(`page translation does not crash the docs (shard ${shard + 1}/${SHARDS})`, async ({ page, errors }) => {
    test.setTimeout(600_000)
    page.on('dialog', (d) => d.dismiss().catch(() => {}))
    await page.goto('/#/')
    await page.locator('main li a[href^="#/"]').first().waitFor()
    const all = await page.locator('main li a[href^="#/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!.slice(2)))
    const routes = all.filter((_, i) => i % SHARDS === shard)
    expect(all.length).toBeGreaterThan(0)

    for (const route of routes) {
      await page.goto(`/#/${route}`)
      await page.reload()
      await page.locator('h1').first().waitFor()
      await expect(page.locator('main [data-page-loading]')).toHaveCount(0)
      errors.length = 0
      await page.evaluate(mutate)

      const P = 'main [role=tabpanel]'
      const sel = ['button', '[role=tab]', '[role=switch]', '[role=checkbox]', '[role=radio]', 'summary'].map((x) => `${P} ${x}:visible`).join(', ')
      let last = ''
      const count = Math.min(await page.locator(sel).count(), MAX_CLICKS)
      for (let i = 0; i < count; i++) {
        last = `click #${i}: ${(await page.locator(sel).nth(i).textContent({ timeout: 700 }).catch(() => '?'))?.trim().slice(0, 40)}`
        try {
          await page.locator(sel).nth(i).click({ timeout: 700 })
        } catch {
          await page.keyboard.press('Escape').catch(() => {})
          continue
        }
        await page.waitForTimeout(150)
        await page.evaluate(mutate).catch(() => {})
        await page.keyboard.press('Escape').catch(() => {})
        await page.waitForTimeout(100)
        if (errors.length) break
      }

      const inputs = page.locator(
        `${P} input:visible:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=color]):not([type=date]):not([type=time]):not([readonly]), ${P} textarea:visible`,
      )
      const n = errors.length ? 0 : Math.min(await inputs.count(), 6)
      for (let i = 0; i < n; i++) {
        last = `typing in input #${i}`
        try {
          await inputs.nth(i).fill('abc', { timeout: 700 })
          await page.waitForTimeout(80)
          await inputs.nth(i).fill('', { timeout: 700 })
          await inputs.nth(i).blur({ timeout: 700 })
        } catch {
          /* not fillable */
        }
        if (errors.length) break
      }
      const crashes = errors.splice(0).filter((e) => /NotFoundError|removeChild|insertBefore|pageerror/.test(e))
      expect.soft(crashes, `crash on ${route} after ${last}`).toEqual([])
    }
  })
}
