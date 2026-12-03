import { expect, test, type Page } from '@playwright/test'

// Nachtrag 1 zum Bauauftrag Regionsseiten Welle 1 (03.12.2026, 14:43): H1 of the
// start page, third tile in the host band, no "Shop" in the package "Auftritt", no
// shop care, hourly rate 110 €, hub meta description within 160 characters.

const graphText = async (page: Page) => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('')

test('Startseite: H1 „Websites, Werbung und Sichtbarkeit …“, Hervorhebung bleibt', async ({ page }) => {
  await page.goto('/de')
  const h1 = page.getByRole('heading', { level: 1 })
  await expect(h1).toHaveText('Websites, Werbung und Sichtbarkeit für Betriebe im Norden.')
  await expect(h1.locator('em')).toHaveText('im Norden.')
})

test('Kachel-Band: drei Kacheln, dritte für Event-Verleiher, nebeneinander und mobil untereinander', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/de')
  const band = page.locator('main section', { has: page.getByRole('heading', { name: 'Spezialisiert auf Gastgeber im Norden' }) })
  await expect(band).toContainText(
    'Restaurants, Wirtshäuser, Landgasthöfe, Ferienwohnungen, Event-Verleih – wir bauen Websites, die Gäste bringen, und das Werkzeug dahinter: digitale Speisekarte, Reservierung, Belegungskalender, Online-Buchung. Aus Satrup bei Flensburg.',
  )
  const tiles = band.locator('li')
  await expect(tiles).toHaveCount(3)
  await expect(tiles.nth(2)).toContainText('Für Event-Verleiher')
  await expect(tiles.nth(2)).toContainText('Website mit Gerätekatalog, Online-Buchung und Betriebs-App fürs Handy')
  await expect(band.getByRole('link', { name: /Mehr für Verleiher/ })).toHaveAttribute('href', '/de/gastgeber/event-verleih')

  const tops = async () => tiles.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
  const desktop = await tops()
  expect(new Set(desktop).size, `nebeneinander: ${desktop}`).toBe(1)
  await page.setViewportSize({ width: 390, height: 844 })
  const mobile = await tops()
  expect(mobile[0] < mobile[1] && mobile[1] < mobile[2], `untereinander: ${mobile}`).toBe(true)
})

test('Paket „Auftritt“ ohne „Shop“ – Startseite, Agentur, Mega-Menü, in allen drei Sprachen', async ({ page }) => {
  const texts: Record<string, [string, string, string]> = {
    de: ['Website, fertig eingerichtet', 'Auftritt', 'Website'],
    da: ['Hjemmeside, færdigt opsat', 'Tilstedeværelse', 'Hjemmeside'],
    en: ['Website, fully set up', 'Presence', 'Website'],
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const [locale, [item, title, note]] of Object.entries(texts)) {
    for (const path of [`/${locale}`, `/${locale}/agentur`]) {
      await page.goto(path)
      const packages = page.locator('main article', { hasText: item })
      await expect(packages, path).toHaveCount(1)
      await expect(packages, path).toContainText(title)
      expect(await packages.innerText(), path).not.toMatch(/shop/i)
    }
    // Mega menu "Agentur": the package line is "Website · ab 1.900 €" (da: "Hjemmeside · …").
    const nav = page.getByRole('navigation').first()
    await nav.getByRole('button', { name: /^(Agentur|Bureau|Agency)$/ }).click()
    const panel = page.locator(`[id="${await nav.getByRole('button', { name: /^(Agentur|Bureau|Agency)$/ }).getAttribute('aria-controls')}"]`)
    const line = panel.locator('li, a', { hasText: title }).first()
    await expect(line, locale).toBeVisible()
    await expect(line, locale).toContainText(`${note} · `)
    // ("print shops" in the description of Druck & Werbemittel is not the package.)
    expect(await line.innerText(), locale).not.toMatch(/shop/i)
  }
})

test('Keine Shop-Betreuung mehr – Paket „Betrieb“, Preistabelle, Leistungsseite, JSON-LD (de/da/en)', async ({ page }) => {
  const SHOP_CARE = /Shop-Betreuung|Shop-support|Shop support/
  for (const locale of ['de', 'da', 'en']) {
    for (const path of [`/${locale}`, `/${locale}/agentur`, `/${locale}/agentur/betreuung-pflege`]) {
      await page.goto(path)
      expect(await page.locator('main').innerText(), path).not.toMatch(SHOP_CARE)
      expect(await graphText(page), path).not.toMatch(SHOP_CARE)
    }
  }
  await page.goto('/de')
  await expect(page.locator('#preise')).toContainText('Plus 119 € / Monat · Pro 249 € / Monat')
  await page.goto('/de/agentur/betreuung-pflege')
  const offers = JSON.parse((await page.locator('script[type="application/ld+json"]').allTextContents()).find((t) => t.includes('"Service"'))!)[
    '@graph'
  ].find((n: { '@type': string }) => n['@type'] === 'Service').offers as { name: string }[]
  expect(offers.map((o) => o.name)).toEqual(['Basis', 'Plus', 'Pro'])
})

test('Stundensatz 110 € – Paket-Hinweis, Preistabelle, Leistungsseiten (de/da/en)', async ({ page }) => {
  const short: Record<string, string> = {
    de: 'Kleine Aufgaben zwischendurch: 110 € pro Stunde.',
    da: 'Små opgaver ind imellem: 110 € i timen.',
    en: 'Small tasks in between: 110 € per hour.',
  }
  for (const [locale, text] of Object.entries(short)) {
    await page.goto(`/${locale}`)
    await expect(page.locator('#preise'), locale).toContainText(text)
    await page.goto(`/${locale}/agentur`)
    await expect(page.locator('#preisliste'), locale).toContainText('110 €')
    await page.goto(`/${locale}/agentur/websites`)
    await expect(page.locator('main'), locale).toContainText('110 €')
    for (const path of [`/${locale}`, `/${locale}/agentur`, `/${locale}/agentur/websites`]) {
      await page.goto(path)
      expect(await page.locator('main').innerText(), path).not.toMatch(/100 €\s*(pro Stunde|i timen|per hour)/)
    }
  }
})

test('Hub: neue Meta-Description, höchstens 160 Zeichen', async ({ page }) => {
  await page.goto('/de/gastgeber')
  const description =
    'Websites, Speisekarte, Reservierung und Online-Buchung für Restaurants, Ferienwohnungen und Verleiher in Schleswig-Holstein – aus Satrup, vom Koch gebaut.'
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
  expect([...description].length).toBeLessThanOrEqual(160)
})

test('Nicht angefasst: Markenhaus-Text und Fjella', async ({ page }) => {
  await page.goto('/de')
  await expect(page.locator('main')).toContainText('Websites, Shops und Apps bauen wir auch für unsere eigenen Marken.')
  await page.goto('/de/marken')
  await expect(page.locator('main')).toContainText('Unser eigener Shopify-Shop.')
})
