import type { BlockData } from './content'
import type { SeedLocale } from './types'

// Values written by the seed of the first site version (June–August 2026).
// They count as EMPTY for the fill-only seed: a field holding exactly one of
// these was never edited by hand, so replacing it cannot undo anyone's work.
// Anything else in a field — even one character different — is left alone.
//
// Brand claims: a legacy claim counts as legacy in all three languages when its
// German text differs from the corrected brand list (Huusbook's matches and
// stays, en/da included). Descriptions: the filler paragraph always goes; the
// remaining old text only where it describes the brand wrongly or with
// unverified feature claims (Tappi's real product text stays).

/** Invented hosts from the old seed. */
export const isLegacyUrl = (url: unknown): boolean =>
  typeof url === 'string' && /^https?:\/\/[a-z0-9-]+\.example\.com\/?$/i.test(url.trim())

export const LEGACY_SITE_NAME = ['Beau-Marketing']

export const LEGACY_BRAND_NAMES: Record<string, string[]> = {
  'family-manager': ['Family Manager'],
}

/**
 * Sort order from the old seed, per brand slug. Small numbers collide easily with
 * a deliberate choice, so the order only counts as legacy while ALL brands still
 * carry exactly this order — i.e. nobody has ever sorted by hand.
 */
export const LEGACY_BRAND_ORDER: Record<string, number> = {
  fjella: 1,
  'family-manager': 2,
  thingr: 3,
  anwurf: 4,
  huusbook: 5,
  tappi: 6,
}

export const LEGACY_BRAND_TAGLINES: Record<string, Record<SeedLocale, string>> = {
  fjella: {
    de: 'Skandinavischer Lifestyle, kuratiert.',
    en: 'Scandinavian lifestyle, curated.',
    da: 'Skandinavisk livsstil, kurateret.',
  },
  'family-manager': {
    de: 'Der Familienalltag, organisiert.',
    en: 'Family life, organized.',
    da: 'Familielivet, organiseret.',
  },
  thingr: {
    de: 'Vereinsführung, leicht gemacht.',
    en: 'Club management made easy.',
    da: 'Foreningsledelse, gjort let.',
  },
  anwurf: {
    de: 'Angeln an Nord- und Ostsee.',
    en: 'Fishing the North & Baltic Sea.',
    da: 'Fiskeri i Nord- og Østersøen.',
  },
  tappi: {
    de: 'Digitale Visitenkarte. Einmal tippen, immer aktuell.',
    en: 'Digital business card. Tap once, always current.',
    da: 'Digitalt visitkort. Tap én gang, altid opdateret.',
  },
}

/** The filler paragraph the old seed appended to descriptions. */
export const LEGACY_PLACEHOLDER_PARAGRAPH: Record<SeedLocale, string> = {
  de: 'Platzhaltertext – der finale Text folgt.',
  en: 'Placeholder text – final copy to follow.',
  da: 'Pladsholdertekst – endelig tekst følger.',
}

/** Old description paragraphs of the brands whose claim was wrong. */
export const LEGACY_BRAND_DESCRIPTIONS: Record<string, Record<SeedLocale, string>> = {
  fjella: {
    de: 'Fjella ist ein Online-Store für Lifestyle-Produkte mit skandinavischer Handschrift – reduziert, hochwertig und alltagstauglich.',
    en: 'Fjella is an online store for lifestyle products with a Scandinavian signature — understated, high quality and made for everyday life.',
    da: 'Fjella er en webshop for livsstilsprodukter med skandinavisk signatur – enkel, i høj kvalitet og til hverdagsbrug.',
  },
  'family-manager': {
    de: 'Family Manager bündelt alles, was eine Familie täglich organisieren muss – Termine, Aufgaben, Listen und mehr an einem Ort.',
    en: 'Family Manager brings together everything a family organizes day to day — calendars, tasks, lists and more in one place.',
    da: 'Family Manager samler alt, hvad en familie skal organisere til daglig – kalendere, opgaver, lister og meget mere ét sted.',
  },
  thingr: {
    de: 'ThingR ist Software für die Vereinsführung – Mitglieder, Beiträge, Termine und Kommunikation, ohne den üblichen Verwaltungsaufwand.',
    en: 'ThingR is software for running clubs and associations — members, fees, events and communication, without the usual admin overhead.',
    da: 'ThingR er software til foreningsledelse – medlemmer, kontingenter, arrangementer og kommunikation uden det sædvanlige administrative besvær.',
  },
  anwurf: {
    de: 'Anwurf ist die Angel-App für Nord- und Ostsee – mit Spots, Gezeiten und allem, was Angler vor Ort brauchen.',
    en: 'Anwurf is the fishing app for the North and Baltic Sea — with spots, tides and everything anglers need on the water.',
    da: 'Anwurf er fiskeappen til Nord- og Østersøen – med spots, tidevand og alt, hvad lystfiskere har brug for på stedet.',
  },
}

/**
 * Package items of the first redesign seed (Paket 1) that were reworded.
 * RDG: we implement mandatory information, we do not sell legal checks.
 */
export const LEGACY_PACKAGE_ITEMS: Record<string, string> = {
  'CCD-II-Check der Zahlarten': 'Zahlarten nach CCD II einrichten',
}

/**
 * Package terms of the redesign seed (Paket 1), by package name.
 * Sichtbarkeit, decision 04.10.2026: three months minimum, then monthly.
 */
export const LEGACY_PACKAGE_TERMS: Record<string, string[]> = {
  Sichtbarkeit: ['Mindestlaufzeit 6 Monate'],
}

/** Brand claims of the redesign seed (Paket 1) that were replaced later. */
export const LEGACY_BRAND_TAGLINES_REDESIGN: Record<string, string[]> = {
  fjella: ['Nordisches Interior – „Zuhause, nordisch gedacht.“ Unser eigener Shopify-Shop.'],
}

/**
 * Package item lists of the redesign seed (Paket 1) replaced as a whole — only
 * when the list is exactly this, i.e. nobody has touched it.
 */
export const LEGACY_PACKAGE_INCLUDES: Record<string, string[][]> = {
  'Website Start': [['Onepager']],
}

/**
 * Druck & Werbemittel before the decision of 23.09.2026 (design and print via
 * partner printers; the workshop is not offered as a service).
 */
export const LEGACY_SERVICE_TEXTS: Record<string, { field: string; values: (string | string[])[] }[]> = {
  'druck-werbemittel': [
    { field: 'shortDescription', values: ['Flyer, Schilder, Textil, Lasergravur.'] },
    { field: 'teaser', values: ['Flyer, Schilder, Textil, Lasergravur – aus der eigenen Werkstatt.'] },
    {
      field: 'promise',
      values: [
        'Gestaltung und Druck von Flyern, Visitenkarten, Bannern und Textil. Schilder und Lasergravur entstehen in der eigenen Werkstatt in Satrup.',
      ],
    },
    {
      field: 'deliverables.items',
      values: [
        [
          'Gestaltung',
          'Flyer und Visitenkarten',
          'Banner und Roll-ups',
          'Textil, z. B. Trikots und Warnwesten',
          'Schilder und Lasergravur aus der eigenen Werkstatt',
        ],
      ],
    },
  ],
}

/**
 * Block headings of the Paket-2 page seed that were reworded (page slug → block type).
 * Agentur, 03.12.2026: five services — Shopify-Shops left the GmbH.
 */
export const LEGACY_BLOCK_HEADINGS: Record<string, Record<string, string[]>> = {
  // Nachtrag 1 (03.12.2026): H1 of the start page without "Shops".
  start: { caseTeaser: ['Echte Betriebe, echte Seiten.'], hero: ['Websites, Shops und Sichtbarkeit für Betriebe *im Norden.*'] },
  agentur: { hero: ['Sechs Leistungen. *Drei Pakete.*'] },
}

/** Block kickers that were reworded (page slug → block type). 03.12.2026: five services. */
export const LEGACY_BLOCK_KICKERS: Record<string, Record<string, string[]>> = {
  start: { serviceTiles: ['Sechs Leistungen'] },
  agentur: { serviceTiles: ['Sechs Leistungen'] },
}

/**
 * Block texts of the Paket-2 page seed that were reworded (page slug → block type).
 * Start page, 05.10.2026: the region band links the Flensburg landing page.
 */
export const LEGACY_BLOCK_TEXTS: Record<string, Record<string, string[]>> = {
  start: {
    engagementBand: [
      'Wenn der Sportverein Trikots braucht oder die Erstklässler Warnwesten, machen wir das. Ohne großes Tamtam – hier nur, damit du weißt, wer wir sind.',
    ],
    // 03.12.2026 (Teil F): Shopify belongs to the GbR now — hero and SEO text of PR #11/#20.
    hero: [
      'Wir bauen Websites und Shopify-Shops für Handwerk, Handel und Gastro in Schleswig-Holstein, Hamburg und Dänemark – und halten sie danach am Laufen.',
    ],
    prose: [
      [
        'beau marketing ist eine Agentur für Webdesign, Shopify-Shops und Software aus Satrup in Angeln, zwischen Flensburg und Schleswig. Seit 2016 bauen wir Websites und Onlineshops – zuerst für den eigenen Shop, heute für Betriebe in ganz Schleswig-Holstein: Handwerk, Gastronomie, Vermieter, Vereine und Immobilienmakler. Was wir anbieten, benutzen wir selbst: Unsere eigenen Marken laufen auf derselben Technik, mit derselben Betreuung, die auch unsere Kunden bekommen.',
        'Du bekommst bei uns keine Baukasten-Seite und keinen Freelancer, der nach dem Launch verschwindet. Wir übernehmen Hosting, Backups, Updates und halten Impressum und Datenschutzerklärung automatisch aktuell. Wer einen Onlineshop braucht, bekommt ihn als Shopify-Partner-Agentur aus einer Hand – vom Aufbau bis zur laufenden Pflege. Und wer eine App oder ein eigenes Werkzeug für seinen Betrieb braucht, bekommt es von uns entwickelt statt zusammengeklickt.',
        'Unsere Spezialisierung sind Gastgeber im Norden: Restaurants, Wirtshäuser, Landgasthöfe und Ferienvermieter zwischen Nordsee, Schlei und Flensburger Förde. Für sie haben wir ein eigenes Paket aus Website, digitaler Speisekarte, Online-Reservierung und Veranstaltungen entwickelt – mehr dazu auf der Seite für Gastgeber. Du sitzt in Flensburg, Kiel oder Lübeck? Wir kommen vorbei: [Webdesign Flensburg](/region/flensburg).',
      ].join('\n\n'),
    ],
  },
  agentur: {
    hero: [
      'Websites, Shopify-Shops, Betreuung, lokale Sichtbarkeit, Apps und Druck – für Betriebe in Schleswig-Holstein, Hamburg und Dänemark. Einzeln buchbar, zu festen Preisen.',
    ],
  },
}

/**
 * Blocks of the hub as the seed of PR #20 wrote them (03.12.2026, Teil E). The hub
 * has two tiles blocks, so the rules by block type above cannot tell them apart —
 * these whole blocks are matched by content instead (BlockSeed._replaces). Images
 * do not count for the match (they may have been replaced in the admin) and are
 * kept from the page.
 */
export const LEGACY_HUB_BLOCKS = {
  offers: {
    blockType: 'tiles',
    style: 'cards',
    tone: 'white',
    deOnly: false,
    heading: 'Zwei Angebote, ein Prinzip',
    items: [
      {
        title: 'Gastronomie',
        text: 'Website im eigenen Design, digitale Speisekarte mit QR-Code am Tisch, Online-Reservierung, Veranstaltungen mit Anmeldung. Dein Team pflegt Karte und Termine selbst – in Sekunden, nicht in Tagen.',
        link: { label: 'Mehr für Restaurants', href: '/gastgeber/gastronomie' },
      },
      {
        title: 'Ferienwohnung & Ferienhaus',
        text: 'Eigene Website statt nur Portal: Belegungskalender mit Portal-Abgleich, Buchungsanfrage, Rechtstexte, Google-Profil – zum Festpreis, fertig in vier Wochen.',
        link: { label: 'Mehr für Vermieter', href: '/gastgeber/ferienwohnung' },
      },
    ],
  },
  aroundTheTable: {
    blockType: 'offer',
    style: 'columns',
    heading: 'Rund um den Tisch',
    text: 'Manchmal fängt es klein an: neue Untersetzer, ein Tischaufsteller mit QR-Code, eine frisch gesetzte Speisekarte zum Drucken. Auch das machen wir – und wer möchte, bekommt später die ganze Technik dazu.',
    items: [
      'Tischaufsteller mit QR-Code aus Holz, aus unserer eigenen Werkstatt – zweiseitig, zum Beispiel Speisekarte und Bewertung',
      'Gedruckte Speisekarte, gesetzt aus derselben Datenbank wie die digitale – eine Änderung, beide Karten aktuell',
      'Tischsets und Untersetzer mit deinem Design',
      'Beschilderung und Gravuren für Tresen, Eingang und Außenbereich',
      'Flyer und Aushänge für Veranstaltungen',
    ].map((item) => ({ item })),
    link: { label: 'Anfragen', href: '/kontakt?anliegen=rund-um-den-tisch' },
  },
  otherTrades: {
    blockType: 'tiles',
    style: 'cards',
    tone: 'white',
    deOnly: false,
    items: [
      {
        title: 'Du bist Immobilienmakler oder Eventanbieter?',
        text: 'Dann sprich uns an – für beide Bereiche entsteht gerade eine eigene Variante. Bis dahin: [Websites](/agentur/websites) und [Betreuung & Pflege](/agentur/betreuung-pflege).',
      },
    ],
  },
} satisfies Record<string, BlockData>

/**
 * The Flensburg landing page as the seed of PR #11/#16 wrote it (src/seed/locations.ts
 * at that time). 03.12.2026, Regionsseiten Welle 1: title, H1 and lead are replaced
 * while they hold exactly these values; the page gets its sections only while the
 * texts of the older template are still these (nobody edited the page by hand).
 */
export const LEGACY_FLENSBURG = {
  title: ['Werbeagentur & Webdesign Flensburg'],
  headline: ['Werbeagentur & Webdesign für *Flensburg.*'],
  lead: [
    'Wir sitzen in Satrup, gut 20 km vor der Stadt. Websites, Shops und Google-Profile für Betriebe zwischen Förde, Angeln und der Grenze.',
  ],
}

/**
 * The host band of the start page as the seed of PR #20 wrote it (two tiles).
 * Nachtrag 1 (03.12.2026): the rental page joins as third tile (BlockSeed._replaces).
 */
export const LEGACY_HOME_BLOCKS = {
  hostTiles: {
    blockType: 'tiles',
    style: 'cards',
    tone: 'offwhite',
    deOnly: true,
    heading: 'Spezialisiert auf Gastgeber im Norden',
    intro:
      'Restaurants, Wirtshäuser, Landgasthöfe, Ferienwohnungen – wir bauen Websites, die Gäste bringen, und das Werkzeug dahinter: digitale Speisekarte, Reservierung, Belegungskalender. Aus Satrup bei Flensburg.',
    items: [
      {
        title: 'Für Restaurants und Gasthöfe',
        text: 'Website, Speisekarte per QR, Reservierung und Veranstaltungen aus einer Hand',
        link: { label: 'Mehr für Restaurants', href: '/gastgeber/gastronomie' },
      },
      {
        title: 'Für Vermieter von Ferienwohnungen',
        text: 'Eigene Website statt nur Portal – Festpreis, fertig in vier Wochen',
        link: { label: 'Mehr für Vermieter', href: '/gastgeber/ferienwohnung' },
      },
    ],
    link: { label: 'Alle Gastgeber-Angebote', href: '/gastgeber' },
  },
} satisfies Record<string, BlockData>

/** Hourly rate of the first seed; 110 € since 07.10.2026 (Nachtrag 1, 03.12.2026). */
export const LEGACY_HOURLY_RATE: number[] = [100]

/** Areas of the agency (site-settings) before Angeln was added (03.12.2026, Teil D). */
export const LEGACY_AREA_SERVED: string[][] = [['Schleswig-Holstein', 'Hamburg', 'Dänemark']]

/** Case chips replaced later (Hüpfburgen OWL: online booking is not released). */
export const LEGACY_CASE_CHIPS: Record<string, Record<string, string>> = {
  'huepfburgen-owl': { Buchungssystem: 'Verleih-Dashboard' },
}

/**
 * Start page meta from Paket 2 and the Paket-5 proposal, replaced by the Xovi-checked title.
 * Offer page, 22.10.2026: shorter title through the layout template (brand in lower case).
 */
export const LEGACY_PAGE_META: Record<string, Record<string, string[]>> = {
  start: {
    'meta.title': [
      'Beau Marketing – Websites, Shops und Sichtbarkeit für Betriebe im Norden',
      'Webdesign & Shops in Schleswig-Holstein – Beau Marketing',
      // 03.12.2026 (Teil F): Shopify belongs to the GbR now.
      'Webdesign & Shopify in Schleswig-Holstein | beau marketing',
    ],
    'meta.description': [
      'Wir bauen Websites und Shopify-Shops für Handwerk, Handel und Gastro in Schleswig-Holstein, Hamburg und Dänemark – und halten sie danach am Laufen.',
      'Websites, Shopify-Shops und lokale Sichtbarkeit für Betriebe in Schleswig-Holstein, Hamburg und Dänemark – feste Preise, Betreuung aus Satrup in Angeln.',
      'Websites, Shopify-Shops und lokale Sichtbarkeit für Betriebe in Schleswig-Holstein, Hamburg und Dänemark – transparente Preise, Betreuung aus Satrup in Angeln.',
    ],
  },
  agentur: {
    'meta.title': ['Agentur für Websites, Shopify-Shops und lokale Sichtbarkeit'],
    'meta.description': [
      'Sechs Leistungen, drei Pakete, feste Preise: Websites, Shopify-Shops, Betreuung, lokale Sichtbarkeit, Apps und Druck für Betriebe im Norden.',
    ],
  },
  'website-ferienwohnung': {
    'meta.title': ['Website für Ferienwohnung und Ferienhaus – Festpreis 2.900 € | Beau Marketing'],
  },
  // 03.12.2026: the hub names the rental page too (Teil E).
  gastgeber: {
    'meta.title': ['Gastgeber im Norden – Gastronomie & Vermieter'],
    // Nachtrag 1: 177 characters, with the rental businesses now within 160.
    'meta.description': [
      'Website, digitale Speisekarte, Reservierung und Belegungskalender für Restaurants, Gasthöfe und Ferienwohnungen in Schleswig-Holstein. Aus Satrup bei Flensburg, vom Koch gebaut.',
    ],
  },
}

/**
 * FAQ lists of the landing-page seed (Paket 5), replaced as a whole — only when
 * the list is exactly this (questions and answers), i.e. nobody has touched it.
 * Flensburg, 22.10.2026: three more questions (prices, timeline, print).
 */
export const LEGACY_LOCATION_FAQ: Record<string, { question: string; answer: string }[][]> = {
  flensburg: [
    [
      {
        question: 'Kommt ihr wirklich nach Flensburg in den Betrieb?',
        answer: 'Ja. Das Erstgespräch machen wir gern bei dir vor Ort. Von Satrup nach Flensburg sind es gut 20 km.',
      },
      {
        question: 'Könnt ihr die Website auch auf Dänisch machen?',
        answer: 'Ja. Wir bauen die Seite zweisprachig und kümmern uns darum, dass Google beide Sprachen richtig zuordnet.',
      },
      {
        question: 'Mein Laden ist in der Innenstadt. Lohnt sich das Google-Profil?',
        answer:
          'Ein gepflegtes Google-Profil zeigt Adresse, Öffnungszeiten und Fotos dort, wo Menschen in der Nähe suchen – in der Google-Suche und in Google Maps. Wir richten es ein und halten es aktuell.',
      },
    ],
  ],
}
