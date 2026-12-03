import { expect, test } from '@playwright/test'

// Shopify belongs to the Beau·Vollertsen GbR since 01.12.2026, no longer to the
// GmbH (Bauauftrag 03.12.2026, Teil F): the service is unpublished (seed), its page
// redirects to the websites page, the start page is reworded in German.
// Not changed on purpose: the brand Fjella ("Unser eigener Shopify-Shop"), guide
// articles, a Shopify partner badge.

test('Footer und Menü ohne „Shopify-Shops“ – in allen drei Sprachen', async ({ page }) => {
  for (const locale of ['de', 'da', 'en']) {
    await page.goto(`/${locale}`)
    await expect(page.locator('footer'), locale).not.toContainText(/Shopify-shops|Shopify-Shops|Shopify shops/)
    await expect(page.locator('header a[href*="shopify"], footer a[href*="shopify"]'), locale).toHaveCount(0)
  }
})

test('/xx/agentur/shopify-shops → 301 auf die Websites-Seite der Sprache, Ziel 200', async ({ request }) => {
  for (const locale of ['de', 'da', 'en']) {
    const res = await request.get(`/${locale}/agentur/shopify-shops`, { maxRedirects: 0 })
    expect(res.status(), locale).toBe(301)
    expect(new URL(res.headers()['location'], 'http://x').pathname, locale).toBe(`/${locale}/agentur/websites`)
    expect((await request.get(`/${locale}/agentur/websites`, { maxRedirects: 0 })).status(), locale).toBe(200)
  }
  // The old WordPress shop URL goes there in one hop, not via the Shopify page.
  const old = await request.get('/onlineshop-erstellen-lassen', { maxRedirects: 0 })
  expect(old.status()).toBe(301)
  expect(new URL(old.headers()['location'], 'http://x').pathname).toBe('/de/agentur/websites')
})

test('Leistungsübersicht: fünf Leistungen, durchnummeriert, ohne Shopify', async ({ page }) => {
  await page.goto('/de/agentur')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fünf Leistungen. Drei Pakete.')
  const main = page.locator('main')
  expect(await main.innerText()).not.toMatch(/Shopify/)
  await page.goto('/de/agentur/druck-werbemittel')
  // Numbering follows the published services: Druck & Werbemittel is the fifth now.
  await expect(page.locator('main')).toContainText('05 · Druck & Werbemittel')
  await page.goto('/da/agentur')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fem ydelser. Tre pakker.')
  expect(await page.locator('main').innerText()).not.toMatch(/Shopify/)
})

test('Startseite (de): neue Texte ohne Shopify; da/en nur Leistungsliste und Footer geändert', async ({ page }) => {
  await page.goto('/de')
  const main = page.locator('main')
  await expect(main).toContainText(
    'Wir bauen Websites, machen dich bei Google sichtbar und gestalten deine Werbung – für Handwerk, Handel und Gastgeber in Schleswig-Holstein, Hamburg und Dänemark.',
  )
  await expect(main).toContainText('Fünf Leistungen')
  // Only the brand Fjella may still say "Shopify" (unchanged on purpose).
  const withoutBrands = await main.evaluate((el) => {
    const copy = el.cloneNode(true) as HTMLElement
    copy.querySelectorAll('section').forEach((s) => s.textContent?.includes('Fjella') && s.remove())
    return copy.innerText ?? copy.textContent ?? ''
  })
  expect(withoutBrands).not.toContain('Shopify')
  // Package "Auftritt": only the website now.
  await expect(main).not.toContainText('Website oder Shopify-Shop')
  await expect(main).not.toContainText('Website oder Shop')

  for (const [locale, kicker] of [
    ['da', 'Fem ydelser'],
    ['en', 'Five services'],
  ]) {
    await page.goto(`/${locale}`)
    await expect(page.locator('main'), locale).toContainText(kicker)
    // Hero, title and meta stay as they are (Danish on hold) — listed in the PR.
    await expect(page.locator('main'), locale).toContainText(locale === 'da' ? 'Shopify-shops' : 'Shopify shops')
  }
})

test('Sitemap und JSON-LD ohne die Shopify-Seite', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).not.toContain('shopify-shops')
  await page.goto('/de/agentur')
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join('')
  expect(ld).not.toContain('Shopify-Shops')
})

test('Nicht geändert: Fjella bleibt „Unser eigener Shopify-Shop“', async ({ page }) => {
  await page.goto('/de/marken')
  await expect(page.locator('main')).toContainText('Unser eigener Shopify-Shop.')
})
