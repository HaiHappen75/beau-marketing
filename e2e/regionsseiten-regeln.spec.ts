import { expect, test } from '@playwright/test'

import { LOCAL_PAGE_MIN_CHARS, layoutText, localContentErrors } from '../src/lib/localContent'
import { legacyUrlTarget } from '../src/lib/legacyUrls'
import { isRegionSubpage, regionPath } from '../src/lib/regionServices'
import { removeRetiredRows, replaceBlocks, sameBlockContent } from '../src/seed/fill'
import { LEGACY_HUB_BLOCKS } from '../src/seed/legacy'

// Rules of the region pages and the seed (03.12.2026). Pure functions, no browser,
// no database — the runs against real databases are documented in the PR.

type Row = Record<string, unknown>

/** The "Zwei Angebote" tiles as Payload stores them: ids, empty fields as null, defaults, image ids. */
const storedOffers = (): Row => ({
  id: 'b1',
  blockName: null,
  blockType: 'tiles',
  style: 'cards',
  kicker: null,
  heading: 'Zwei Angebote, ein Prinzip',
  intro: null,
  tone: 'white',
  deOnly: false,
  link: { label: null, href: null },
  items: LEGACY_HUB_BLOCKS.offers.items.map((it, i) => ({ id: `i${i}`, image: 40 + i, qr: false, ...it })),
})

const NEW_OFFERS: Row = {
  ...LEGACY_HUB_BLOCKS.offers,
  heading: 'Drei Angebote, ein Prinzip',
  items: [
    { ...LEGACY_HUB_BLOCKS.offers.items[0], image: null },
    { ...LEGACY_HUB_BLOCKS.offers.items[1], image: null },
    { title: 'Event-Verleih', text: '…', link: { label: 'Mehr für Verleiher', href: '/gastgeber/event-verleih' }, image: 99 },
  ],
}

test('Block nach Inhalt erkennen: gespeicherte Form = alte Seed-Fassung, Handänderung nicht', () => {
  expect(sameBlockContent(storedOffers(), LEGACY_HUB_BLOCKS.offers)).toBe(true)
  // A different image does not count (swapped in the admin).
  expect(sameBlockContent({ ...storedOffers(), items: (storedOffers().items as Row[]).map((i) => ({ ...i, image: 7 })) }, LEGACY_HUB_BLOCKS.offers)).toBe(true)
  // Any text, a kicker added or a tile removed is an edit.
  expect(sameBlockContent({ ...storedOffers(), heading: 'Zwei Angebote, ein Prinzip!' }, LEGACY_HUB_BLOCKS.offers)).toBe(false)
  expect(sameBlockContent({ ...storedOffers(), kicker: 'Neu' }, LEGACY_HUB_BLOCKS.offers)).toBe(false)
  expect(sameBlockContent({ ...storedOffers(), items: (storedOffers().items as Row[]).slice(0, 1) }, LEGACY_HUB_BLOCKS.offers)).toBe(false)
  expect(sameBlockContent({ ...storedOffers(), tone: 'offwhite' }, LEGACY_HUB_BLOCKS.offers)).toBe(false)
  // The other tiles block of the hub is not this one.
  expect(sameBlockContent(storedOffers(), LEGACY_HUB_BLOCKS.otherTrades)).toBe(false)
})

test('Block ersetzen: neue Fassung, Zeilen-ids und Bilder bleiben, Rest der Seite unberührt', () => {
  const other: Row = { id: 'p1', blockType: 'points', heading: 'Was Gastgeber von uns bekommen' }
  const rows = [storedOffers(), other]
  const plan = replaceBlocks(rows, [{ block: NEW_OFFERS, replaces: [LEGACY_HUB_BLOCKS.offers] }])
  const next = plan.patch.layout as Row[]
  expect(next[1]).toBe(other)
  expect(next[0].id).toBe('b1')
  expect(next[0].heading).toBe('Drei Angebote, ein Prinzip')
  const items = next[0].items as Row[]
  expect(items.map((i) => [i.id, i.image])).toEqual([
    ['i0', 40],
    ['i1', 41],
    [undefined, 99],
  ])
  expect(plan.legacy).toEqual([{ field: 'layout · tiles', from: 'Zwei Angebote, ein Prinzip', to: 'Drei Angebote, ein Prinzip' }])
  // Second run: nothing matches the old version any more.
  expect(replaceBlocks(next, [{ block: NEW_OFFERS, replaces: [LEGACY_HUB_BLOCKS.offers] }])).toEqual({ patch: {}, filled: [], legacy: [] })
  // Edited by hand: left alone.
  expect(replaceBlocks([{ ...storedOffers(), heading: 'Unsere Angebote' }], [{ block: NEW_OFFERS, replaces: [LEGACY_HUB_BLOCKS.offers] }]).patch).toEqual({})
})

test(`Sperre gegen dünne Seiten: mit Abschnitten zählt die ganze Seite, ab ${LOCAL_PAGE_MIN_CHARS} Zeichen`, () => {
  const text = (n: number) => 'x'.repeat(n)
  const layout = (n: number) => [{ blockType: 'prose', heading: 'H', text: text(n), tone: 'white', deOnly: false }]
  // Sections: no local reference needed, lead + sections count together.
  expect(localContentErrors({ lead: text(500), layout: layout(1000) })).toEqual([])
  expect(localContentErrors({ lead: text(400), layout: layout(1000) })[0].path).toBe('layout')
  // Settings and link targets do not count, link texts do.
  expect(layoutText([{ blockType: 'points', style: 'steps', items: [{ title: 'A', text: '[SEO](/region/flensburg/seo)', icon: 'website' }] }])).toBe('A SEO')
  // Without sections the older rule stays: intro ≥ 600 and a local reference.
  expect(localContentErrors({ intro: text(700) }).map((e) => e.path)).toEqual(['localReference'])
  expect(localContentErrors({ intro: text(700), localReference: { type: 'regional', regionalNote: 'Grenzregion' } })).toEqual([])
})

test('Paket zurückziehen (Nachtrag 1): nur die unveränderte Zeile geht, die anderen bleiben dieselben Objekte', () => {
  const retired = [{ name: 'Shop-Betreuung', price: 149, unit: 'month' }]
  const basis: Row = { id: 'p0', name: 'Basis', price: 49, unit: 'month' }
  const shop: Row = { id: 'p3', name: 'Shop-Betreuung', price: 149, priceIsFrom: true, unit: 'month' }
  const plan = removeRetiredRows([basis, shop], retired, 'packages')
  expect(plan.patch.packages).toEqual([basis])
  expect((plan.patch.packages as Row[])[0]).toBe(basis)
  expect(plan.legacy).toEqual([{ field: 'packages[Shop-Betreuung]', from: 'Shop-Betreuung (149 €)', to: null }])
  // Second run: nothing left to remove.
  expect(removeRetiredRows([basis], retired, 'packages')).toEqual({ patch: {}, filled: [], legacy: [], edited: [] })
  // Price changed by hand: stays, reported.
  const edited = removeRetiredRows([basis, { ...shop, price: 159 }], retired, 'packages')
  expect(edited.patch).toEqual({})
  expect(edited.edited).toEqual(['Shop-Betreuung'])
})

test('Pfade der Regionsseiten und Shopify-Weiterleitung', () => {
  expect(regionPath('flensburg')).toBe('/region/flensburg')
  expect(regionPath('angeln', 'seo')).toBe('/region/angeln/seo')
  expect(['seo', 'sea', 'werbung'].every(isRegionSubpage)).toBe(true)
  expect(isRegionSubpage('webdesign')).toBe(false)
  for (const locale of ['de', 'da', 'en']) {
    expect(legacyUrlTarget(`/${locale}/agentur/shopify-shops/`, '?x=1', 'https://beau-marketing.de')).toEqual({
      status: 301,
      location: `https://beau-marketing.de/${locale}/agentur/websites?x=1`,
    })
  }
})
