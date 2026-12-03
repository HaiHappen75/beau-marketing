import { expect, test, type Page } from '@playwright/test'

// Region pages, wave 1 (Bauauftrag 03.12.2026): Flensburg and Angeln, four pages
// each — web design /de/region/<ort>, SEO /seo, Google Ads /sea, Werbung /werbung.
// German only. Title, meta and H1 as in the SecondBrain page "beau-marketing.de –
// Regionsseiten Texte (lebend)" (written out here, independent of the seed).
// Runs against a seeded database (pnpm seed), like the other specs.

type Expected = { path: string; title: string; description: string; h1: string; service: string }

const PAGES: Expected[] = [
  {
    path: '/de/region/flensburg',
    service: 'Webdesign',
    title: 'Webdesign Flensburg – Websites für Betriebe | beau marketing',
    description:
      'Webdesign für Flensburg: Homepage erstellen lassen bei einer Agentur aus Satrup, 20 Minuten entfernt. Festpreis ab 1.900 €, Termin vor Ort.',
    h1: 'Webdesign für Flensburg – von einer Agentur aus der Region.',
  },
  {
    path: '/de/region/flensburg/seo',
    service: 'SEO',
    title: 'SEO Flensburg – Suchmaschinenoptimierung | beau marketing',
    description:
      'SEO-Agentur für Flensburg: Google-Profil, Website-Technik und Inhalte aus Satrup. Ab 490 € im Monat, Bericht jeden Monat, Termin vor Ort.',
    h1: 'SEO in Flensburg – damit dich die richtigen Leute finden.',
  },
  {
    path: '/de/region/flensburg/sea',
    service: 'Google Ads',
    title: 'Google Ads Agentur Flensburg | beau marketing',
    description:
      'Google Ads für Betriebe in Flensburg: Einrichtung, Betreuung und ehrlicher Monatsbericht von einer Agentur aus Satrup. Termin vor Ort.',
    h1: 'Google Ads in Flensburg – Anzeigen, die sich rechnen.',
  },
  {
    path: '/de/region/flensburg/werbung',
    service: 'Werbung',
    title: 'Werbeagentur Flensburg – Logo, Flyer & Co. | beau marketing',
    description:
      'Werbeagentur für Flensburg: Logo, Flyer, Speisekarten und Werbemittel – gestaltet in Satrup, teils selbst gefertigt. Festpreis, Termin vor Ort.',
    h1: 'Werbeagentur für Flensburg – alles aus einer Hand.',
  },
  {
    path: '/de/region/angeln',
    service: 'Webdesign',
    title: 'Webdesign Angeln – Agentur aus Satrup | beau marketing',
    description:
      'Webdesign in Angeln: Websites für Betriebe von Kappeln bis Glücksburg – Agentur in Satrup, Festpreise ab 1.900 €, Termin bei dir.',
    h1: 'Webdesign in Angeln – von nebenan.',
  },
  {
    path: '/de/region/angeln/seo',
    service: 'SEO',
    title: 'SEO Angeln – gefunden in Kappeln & Satrup | beau marketing',
    description:
      'SEO für Betriebe in Angeln: Google-Profil, Website und Inhalte, damit Gäste und Kunden dich finden. Agentur aus Satrup, ab 490 € im Monat, Bericht jeden Monat.',
    h1: 'SEO für Angeln – damit Gäste und Kunden dich finden.',
  },
  {
    path: '/de/region/angeln/sea',
    service: 'Google Ads',
    title: 'Google Ads in Angeln – Agentur aus Satrup | beau marketing',
    description:
      'Google-Anzeigen für Gastgeber und Betriebe in Angeln: zur Saison, im richtigen Gebiet, mit Bericht jeden Monat. Agentur aus Satrup, Erstgespräch kostenlos.',
    h1: 'Google Ads in Angeln – Anzeigen zur richtigen Zeit.',
  },
  {
    path: '/de/region/angeln/werbung',
    service: 'Werbung',
    title: 'Werbeagentur Angeln & Kappeln | beau marketing',
    description:
      'Werbeagentur für Angeln und Kappeln: Logo, Flyer, Schilder und Speisekarten – gestaltet in Satrup, teils selbst gefertigt. Festpreis.',
    h1: 'Werbeagentur in Angeln – von Kappeln bis Glücksburg.',
  },
]

const SERVICE_TYPES: Record<string, string> = {
  Webdesign: 'Webdesign',
  SEO: 'Suchmaschinenoptimierung',
  'Google Ads': 'Suchmaschinenwerbung (Google Ads)',
  Werbung: 'Werbeagentur',
}

const graphOf = async (page: Page) => {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocks.flatMap((b) => JSON.parse(b)['@graph']) as Record<string, unknown>[]
}
const pathOf = (url: string) => new URL(url).pathname
const regionOf = (path: string) => path.split('/')[3] as 'flensburg' | 'angeln'
const placeOf = (path: string) => (regionOf(path) === 'flensburg' ? 'Flensburg' : 'Angeln')

for (const p of PAGES) {
  test(`${p.path}: 200, Title, Meta und H1 wie in der Datei, Canonical, nur Deutsch`, async ({ page }) => {
    const res = await page.goto(p.path)
    expect(res?.status()).toBe(200)
    await expect(page).toHaveTitle(p.title)
    expect([...(await page.title())].length, 'Title ≤ 65').toBeLessThanOrEqual(65)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', p.description)
    expect([...p.description].length, 'Meta ≤ 160').toBeLessThanOrEqual(160)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.h1)
    expect(pathOf((await page.locator('link[rel="canonical"]').getAttribute('href'))!)).toBe(p.path)
    // Flensburg's web design page keeps its fallback (no hreflang either: no translation).
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
  })

  test(`${p.path}: Leistungs-Reiter mit aktiver Seite, Brotkrume, Nachbarregion`, async ({ page }) => {
    await page.goto(p.path)
    const place = placeOf(p.path)
    const region = regionOf(p.path)
    const tabs = page.getByRole('navigation', { name: `Leistungen in ${place}` })
    await expect(tabs.getByRole('listitem')).toHaveText(['Webdesign', 'SEO', 'Google Ads', 'Werbung'])
    await expect(tabs).toContainText(`in ${place}`)
    await expect(tabs.locator('[aria-current="page"]')).toHaveText(p.service)
    const others = await tabs.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(others).toHaveLength(3)
    expect(others).not.toContain(p.path)
    for (const href of others) expect(href).toMatch(new RegExp(`^/de/region/${region}(/(seo|sea|werbung))?$`))

    // Breadcrumb: Start › Region › Ort › Leistung (Ort is the page itself on the web design page).
    const crumbs = page.getByRole('navigation', { name: 'Brotkrumen' }).getByRole('listitem').filter({ hasNotText: '/' })
    const expected = p.service === 'Webdesign' ? ['Startseite', 'Region', place] : ['Startseite', 'Region', place, p.service]
    await expect(crumbs).toHaveText(expected)

    // "Auch in der Nähe": the same service in the other region, above the closing band.
    const nearby = page.locator('section', { has: page.getByRole('heading', { name: 'Auch in der Nähe' }) })
    const other = region === 'flensburg' ? 'angeln' : 'flensburg'
    const otherPlace = other === 'flensburg' ? 'Flensburg' : 'Angeln'
    const target = p.path.replace(`/region/${region}`, `/region/${other}`)
    await expect(nearby.getByRole('link', { name: `${p.service} in ${otherPlace}` })).toHaveAttribute('href', target)
    const sections = await page.locator('main section').evaluateAll((els) => els.map((e) => e.className))
    expect(sections.at(-1)).toContain('bg-ink')
  })

  test(`${p.path}: JSON-LD Service, FAQPage, BreadcrumbList`, async ({ page }) => {
    await page.goto(p.path)
    const graph = await graphOf(page)
    const service = graph.find((n) => n['@type'] === 'Service') as Record<string, unknown>
    expect(service.serviceType).toBe(SERVICE_TYPES[p.service])
    expect(String((service.provider as { '@id': string })['@id'])).toMatch(/\/#agentur$/)
    expect(graph.some((n) => n['@type'] === 'ProfessionalService')).toBe(true)
    const area = service.areaServed as Record<string, unknown>
    if (regionOf(p.path) === 'flensburg') expect(area).toEqual({ '@type': 'City', name: 'Flensburg' })
    else expect(area).toEqual({ '@type': 'Place', name: 'Angeln', containedInPlace: { '@type': 'AdministrativeArea', name: 'Kreis Schleswig-Flensburg' } })

    // Offers only where the page shows a price (Ergänzung Stephan: SEO is no offer of the web design page).
    const offers = ((service.offers as { name: string; priceSpecification: Record<string, unknown> }[] | undefined) ?? []).map((o) => [
      o.name,
      o.priceSpecification.minPrice ?? o.priceSpecification.price,
      o.priceSpecification.unitCode ?? null,
    ])
    if (p.service === 'Webdesign') {
      expect(offers).toEqual([
        ['Websites', 1900, null],
        ['Betreuung & Pflege', 49, 'MON'],
        ['Einstieg: Website-Check', 290, null],
      ])
    } else if (p.service === 'SEO') expect(offers).toEqual([['Lokale Sichtbarkeit', 490, 'MON']])
    else expect(service).not.toHaveProperty('offers')

    const faq = graph.filter((n) => n['@type'] === 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] }[]
    expect(faq).toHaveLength(1)
    // The question is the first text of <summary>; the "+" after it is decoration.
    const visible = await page.locator('main details summary').evaluateAll((els) => els.map((e) => e.childNodes[0]?.textContent ?? ''))
    expect(faq[0].mainEntity.map((q) => q.name)).toEqual(visible.map((q) => q.trim()))
    for (const q of faq[0].mainEntity) expect(q.acceptedAnswer.text).not.toMatch(/\]\(|→/)

    const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList') as { itemListElement: { name: string; item: string }[] }
    const region = regionOf(p.path)
    expect(crumbs.itemListElement.map((i) => [i.name, pathOf(i.item)])).toEqual([
      ['Startseite', '/de'],
      [placeOf(p.path), `/de/region/${region}`],
      ...(p.service === 'Webdesign' ? [] : [[p.service, p.path]]),
    ])
  })
}

test('Regionsseiten: Partner-SH-Siegel mit Pflichtlink, Porträt im Abschluss, keine Platzhalterbilder', async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p.path)
    const badge = page.locator('main a[href="https://partner-sh.de"]')
    await expect(badge, p.path).toHaveCount(1)
    await expect(badge, p.path).toHaveAttribute('target', '_blank')
    await expect(page.getByRole('img', { name: 'Stephan Beau, Geschäftsführer der Beau Marketing GmbH' }), p.path).toBeAttached()
    const alts = await page.locator('main img').evaluateAll((els) => els.map((e) => e.getAttribute('alt') ?? ''))
    expect(alts.filter((a) => /platzhalter/i.test(a)), p.path).toEqual([])
  }
})

test('Regionsseiten: interne Links nach Zuordnung (Teil C), kein Pfeil im Text', async ({ page }) => {
  await page.goto('/de/region/flensburg')
  const main = page.locator('main')
  await expect(main.getByRole('link', { name: 'eigene Lösungen' })).toHaveAttribute('href', '/de/gastgeber')
  await expect(main.getByRole('link', { name: 'Mehr zu SEO in Flensburg' })).toHaveAttribute('href', '/de/region/flensburg/seo')
  await expect(main.getByRole('link', { name: 'Mehr zu Google Ads in Flensburg' })).toHaveAttribute('href', '/de/region/flensburg/sea')
  await expect(main.getByRole('link', { name: 'Mehr zu Werbung in Flensburg' })).toHaveAttribute('href', '/de/region/flensburg/werbung')
  expect(await main.innerText()).not.toContain('→ ')

  await page.goto('/de/region/flensburg/werbung')
  await expect(page.locator('main').getByRole('link', { name: 'Google-Profil' })).toHaveAttribute('href', '/de/region/flensburg/seo')
  await expect(page.locator('main').getByRole('link', { name: 'Mehr für Gastgeber' })).toHaveAttribute('href', '/de/gastgeber')

  await page.goto('/de/region/angeln')
  await page.locator('main summary', { hasText: 'Ferienwohnungen an der Schlei' }).click()
  await expect(page.locator('main').getByRole('link', { name: 'wie das aussieht' })).toHaveAttribute('href', '/de/gastgeber/ferienwohnung')

  // Google Ads has no service page: the SEA pages link the SEO page and the contact.
  await page.goto('/de/region/angeln/sea')
  await expect(page.locator('main').getByRole('link', { name: 'Google-Profil' })).toHaveAttribute('href', '/de/region/angeln/seo')
  await expect(page.locator('main a[href^="/de/agentur/"]')).toHaveCount(0)
  await expect(page.locator('main').getByRole('link', { name: 'Termin ausmachen' })).toHaveAttribute('href', '/de/kontakt')
})

test('Regionsseiten: Preise netto mit dem üblichen Zusatz, SEA und Werbung ohne Preis', async ({ page }) => {
  await page.goto('/de/region/angeln')
  const prices = page.locator('section', { has: page.getByRole('heading', { name: 'Was wir für dich machen' }) })
  await expect(prices).toContainText('1.900 €')
  await expect(prices).toContainText('Festpreis nach Erstgespräch')
  await expect(prices).toContainText('zzgl. USt., Angebot für Unternehmen')
  for (const path of ['/de/region/flensburg/sea', '/de/region/angeln/werbung']) {
    await page.goto(path)
    // Only the quote from SISTRIX (4,40 €) on the Flensburg SEA page is a euro amount there.
    const text = (await page.locator('main').innerText()).replace('4,40 €', '')
    expect(text, path).not.toMatch(/\d\s?€/)
  }
})

test('Sprachen: neue Seiten 404 unter /da und /en, Flensburg wie vorher (Fallback mit Canonical auf /de)', async ({ request, page }) => {
  for (const locale of ['da', 'en']) {
    for (const p of PAGES.filter((x) => x.path !== '/de/region/flensburg')) {
      const path = p.path.replace('/de/', `/${locale}/`)
      expect((await request.get(path)).status(), path).toBe(404)
    }
    await page.goto(`/${locale}/region/flensburg`)
    expect(pathOf((await page.locator('link[rel="canonical"]').getAttribute('href'))!)).toBe('/de/region/flensburg')
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
    await expect(page.locator('main div[lang="de"]').first()).toBeAttached()
    // Links on the German fallback lead to the German pages, which exist.
    const tabs = page.getByRole('navigation', { name: 'Leistungen in Flensburg' })
    await expect(tabs.getByRole('link', { name: 'SEO' })).toHaveAttribute('href', '/de/region/flensburg/seo')
  }
  // Unknown combinations and old paths.
  for (const path of ['/de/region/flensburg/foo', '/de/region/kiel/seo', '/de/region/flensburg-seo', '/de/region/angeln/webdesign']) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

test('Sprachumschalter: auf Nur-Deutsch-Seiten zur Startseite der anderen Sprache', async ({ page }) => {
  await page.goto('/de/region/angeln/seo')
  const switcher = page.locator('footer [role="group"]').first()
  await expect(switcher.getByRole('link', { name: /Dansk|Danish/i })).toHaveAttribute('href', '/da')
  await expect(switcher.getByRole('link', { name: /English|Englisch/i })).toHaveAttribute('href', '/en')
  // Flensburg (no German-only checkbox) keeps its path, as before.
  await page.goto('/de/region/flensburg')
  await expect(page.locator('footer [role="group"]').first().getByRole('link', { name: /Dansk|Danish/i })).toHaveAttribute(
    'href',
    '/da/region/flensburg',
  )
})

test('Sitemap: die 7 neuen Regionsseiten je einmal, nur Deutsch, ohne hreflang', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1]))
  for (const p of PAGES) expect(locs.filter((l) => l === p.path), p.path).toHaveLength(1)
  expect(locs.filter((l) => l.includes('/region/'))).toHaveLength(8)
  const entry = xml.slice(xml.indexOf('/de/region/angeln/seo</loc>'), xml.indexOf('</url>', xml.indexOf('/de/region/angeln/seo</loc>')))
  expect(entry).not.toContain('hreflang')
})

test('Footer: Angeln unter Flensburg, nur auf Deutsch', async ({ page }) => {
  await page.goto('/de')
  const links = await page.locator('footer a[href^="/de/region/"]').evaluateAll((els) => els.map((e) => [e.textContent?.trim(), e.getAttribute('href')]))
  expect(links).toEqual([
    ['Webdesign Flensburg', '/de/region/flensburg'],
    ['Webdesign Angeln', '/de/region/angeln'],
  ])
  await page.goto('/da')
  await expect(page.locator('footer a[href*="/region/"]')).toHaveCount(0)
})

test('Leistungsseiten verlinken die Regionsseiten ihrer Leistung', async ({ page }) => {
  const cases: [string, [string, string][]][] = [
    ['/de/agentur/websites', [['Webdesign Flensburg', '/de/region/flensburg'], ['Webdesign Angeln', '/de/region/angeln']]],
    ['/de/agentur/lokale-sichtbarkeit', [['SEO Flensburg', '/de/region/flensburg/seo'], ['SEO Angeln', '/de/region/angeln/seo']]],
    ['/de/agentur/druck-werbemittel', [['Werbeagentur Flensburg', '/de/region/flensburg/werbung'], ['Werbeagentur Angeln', '/de/region/angeln/werbung']]],
  ]
  for (const [path, links] of cases) {
    await page.goto(path)
    const line = page.locator('main p', { hasText: 'Für Betriebe in Flensburg und Angeln:' })
    await expect(line, path).toHaveCount(1)
    for (const [name, href] of links) await expect(line.getByRole('link', { name }), `${path} ${name}`).toHaveAttribute('href', href)
  }
  // Not on the other language versions (the region pages are German only).
  await page.goto('/da/agentur/websites')
  await expect(page.locator('main a[href*="/region/"]')).toHaveCount(0)
})

test('Agentur: ProfessionalService mit Kreis Schleswig-Flensburg', async ({ page }) => {
  await page.goto('/de/region/angeln')
  const agency = (await graphOf(page)).find((n) => n['@type'] === 'ProfessionalService') as { areaServed: unknown[] }
  expect(agency.areaServed).toContainEqual({ '@type': 'AdministrativeArea', name: 'Kreis Schleswig-Flensburg' })
})
