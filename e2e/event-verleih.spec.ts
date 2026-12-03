import { expect, test, type Page } from '@playwright/test'

// Landing page for rental businesses /de/gastgeber/event-verleih (Bauauftrag
// 03.12.2026, Teil E). Copy from "beau-marketing.de – Zielseiten Gastgeber Texte
// (lebend)", section "Event-Verleih (DE)". German only, no price → no Offer.
// Menu, footer, sitemap, hub tile and contact topic: gastgeber-bereich.spec.ts.

const RENTAL = '/de/gastgeber/event-verleih'

const graphOf = async (page: Page) => {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocks.flatMap((b) => JSON.parse(b)['@graph']) as Record<string, unknown>[]
}

test('Event-Verleih: 200, Title, Meta und H1 wie in der Datei, Abschnitte in Reihenfolge', async ({ page }) => {
  const res = await page.goto(RENTAL)
  expect(res?.status()).toBe(200)
  await expect(page).toHaveTitle('Website mit Online-Buchung für Verleiher | beau marketing')
  expect([...(await page.title())].length).toBeLessThanOrEqual(65)
  const description =
    'Websites mit Online-Buchung, Betriebs-App und Werbung für Verleiher von Hüpfburgen, Fahrgeschäften, Zelten und Eventtechnik – aus Satrup, mit echter Referenz.'
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
  expect([...description].length).toBeLessThanOrEqual(160)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Für Verleiher: Website, Online-Buchung und Werbung aus einer Hand.')
  const main = page.locator('main')
  await expect(main).toContainText('„Ist die Hüpfburg am 14. noch frei?“')
  expect(await main.getByRole('heading', { level: 2 }).allTextContents()).toEqual([
    'Was Verleiher brauchen',
    'Was wir für Verleiher bauen',
    'Gefunden werden',
    'Werbung, die zum Verleih passt',
    'Referenz: Hüpfburgen OWL, Detmold',
    'Nicht nur im Norden',
    'Was es kostet',
    'So geht es los',
    'Fragen von Verleihern',
    'Weniger Telefon, mehr Vermietung. Lass uns reden.',
  ])
  await expect(main.getByRole('link', { name: 'laufende Suchmaschinenoptimierung' })).toHaveAttribute('href', '/de/agentur/lokale-sichtbarkeit')
  await expect(main.getByRole('link', { name: 'gestaltet bei uns' })).toHaveAttribute('href', '/de/agentur/druck-werbemittel')
  // The closing button preselects the topic "Event-Verleih"; the portrait stands beside it.
  await expect(main.getByRole('link', { name: 'Termin ausmachen' })).toHaveAttribute('href', '/de/kontakt?anliegen=event-verleih')
  await expect(main.getByRole('img', { name: 'Stephan Beau, Geschäftsführer der Beau Marketing GmbH' })).toBeAttached()
  // No price block — only the care plan in the running text.
  expect((await main.innerText()).match(/\d+\s?€/g)).toEqual(['49 €'])
})

test('Event-Verleih: Referenzbild (echter Screenshot) und Link auf huepfburg-owl.de im neuen Tab', async ({ page, request }) => {
  await page.goto(RENTAL)
  const ref = page.locator('section', { has: page.getByRole('heading', { name: 'Referenz: Hüpfburgen OWL, Detmold' }) })
  const link = ref.getByRole('link', { name: 'huepfburg-owl.de' })
  await expect(link).toHaveAttribute('href', 'https://huepfburg-owl.de')
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
  const img = ref.getByRole('img', { name: 'Die Website von Hüpfburgen OWL am Desktop und auf dem Handy' })
  await expect(img).toBeVisible()
  const src = await img.getAttribute('src')
  expect(src).toContain('referenz-huepfburgen-owl-desktop-mobil')
  expect((await request.get(src!)).status()).toBe(200)
  // No placeholder on this page.
  const alts = await page.locator('main img').evaluateAll((els) => els.map((e) => e.getAttribute('alt') ?? ''))
  expect(alts.filter((a) => /platzhalter/i.test(a))).toEqual([])
})

test('Event-Verleih JSON-LD: Service ohne Offer, FAQPage, Brotkrume Start › Gastgeber › Event-Verleih', async ({ page }) => {
  await page.goto(RENTAL)
  const graph = await graphOf(page)
  const service = graph.find((n) => n['@type'] === 'Service') as Record<string, unknown>
  expect(service).toBeTruthy()
  expect(String((service.provider as { '@id': string })['@id'])).toMatch(/\/#agentur$/)
  expect(service).not.toHaveProperty('offers')
  expect(JSON.stringify(graph)).not.toContain('"Offer"')
  const faq = graph.find((n) => n['@type'] === 'FAQPage') as { mainEntity: { name: string }[] }
  expect(faq.mainEntity.map((q) => q.name)).toEqual([
    'Funktioniert das nur für Hüpfburgen?',
    'Muss ich jede Anfrage annehmen?',
    'Was passiert bei schlechtem Wetter?',
    'Kann ich Kaution und eigene Mietbedingungen hinterlegen?',
    'Kann ich meine bestehende Website behalten?',
    'Arbeitet ihr auch für Verleiher außerhalb Schleswig-Holsteins?',
  ])
  const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList') as { itemListElement: { name: string; item: string }[] }
  expect(crumbs.itemListElement.map((i) => [i.name, new URL(i.item).pathname])).toEqual([
    ['Startseite', '/de'],
    ['Gastgeber', '/de/gastgeber'],
    ['Event-Verleih', RENTAL],
  ])
  // German only: self-canonical, no hreflang.
  expect(new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!).pathname).toBe(RENTAL)
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
})
