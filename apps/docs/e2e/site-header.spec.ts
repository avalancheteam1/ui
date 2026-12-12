import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { openDocs, test } from './helpers'

test('SiteHeader collapses the navigation into a drawer on phones', async ({ page, errors }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await openDocs(page, 'light', 'site-header')
  const menu = page.getByRole('button', { name: 'Open menu' })
  await expect(menu).toBeVisible()
  // The inline nav is display:none, so no "Main" navigation is exposed until the drawer opens.
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Account menu for Ada Lovelace' })).toBeVisible()
  await menu.click()
  const drawer = page.getByRole('dialog', { name: 'Menu' })
  await expect(drawer).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(1)
  const link = drawer.getByRole('link', { name: 'Ecosystem' })
  await expect(link).toBeVisible()
  // pinnedActions stay in the bar; the CTA in `actions` moves into the drawer.
  await expect(drawer.getByRole('button', { name: 'Join' })).toBeVisible()
  await expect(drawer.getByRole('button', { name: 'Account menu for Ada Lovelace' })).toHaveCount(0)
  await link.click()
  await expect(drawer).toBeHidden()
  await expect(page.getByText('Current page: /ecosystem')).toBeVisible()
  await expect(menu).toBeFocused()
  expect(errors).toEqual([])
})

test('SiteHeader shows the inline navigation and actions on desktop', async ({ page, errors }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openDocs(page, 'light', 'site-header')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav).toHaveCount(1)
  await expect(nav.getByRole('link', { name: 'Events' })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Account menu for Ada Lovelace' })).toBeVisible()
  expect(errors).toEqual([])
})

// Long or translated link labels must never run under the actions between the phone and wide layouts.
for (const width of [800, 1024, 1100]) {
  test(`SiteHeader: the navigation does not overlap the actions at ${width}px`, async ({ page, errors }) => {
    await page.setViewportSize({ width, height: 800 })
    await openDocs(page, 'light', 'site-header')
    const header = page.locator('header', { has: page.getByRole('link', { name: 'team1 Hub, home' }) }).first()
    await expect(header.getByRole('button', { name: 'Account menu for Ada Lovelace' })).toBeVisible()
    const overlaps = await header.evaluate((h) => {
      const box = (el: Element) => el.getBoundingClientRect()
      const hit = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
      const nav = h.querySelector('nav')
      const navBox = nav && nav.checkVisibility() ? box(nav) : null
      const headerBox = box(h)
      const bad: string[] = []
      for (const b of h.querySelectorAll('button')) {
        if (!b.checkVisibility()) continue
        const r = box(b)
        const name = b.getAttribute('aria-label') ?? b.textContent ?? ''
        if (navBox && hit(r, navBox)) bad.push(`${name} overlaps the nav`)
        if (r.right > headerBox.right + 0.5 || r.left < headerBox.left - 0.5) bad.push(`${name} outside the header`)
      }
      return bad
    })
    expect(overlaps).toEqual([])
    expect(errors).toEqual([])
  })
}

test('UserMenu: the sign out error is announced outside the menu, with no axe violations', async ({ page, errors }) => {
  await openDocs(page, 'light', 'user-menu')
  await page.getByRole('button', { name: 'Account menu for Grace Hopper' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  const alert = page.getByRole('alert').filter({ hasText: 'Could not sign out' })
  await expect(alert).toBeVisible()
  await expect(page.getByRole('menu')).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([])
  expect(errors).toEqual([])
})
