// Region pages, wave 1: Flensburg and Angeln, four pages each (Bauauftrag
// 03.12.2026 "Regionsseiten Welle 1"). Copy word for word from the SecondBrain
// page "beau-marketing.de – Regionsseiten Texte (lebend)", approved by Stephan on
// 03.12.2026 (12:36). German only (R5). No numbers, no placeholders.
//
// Reading of the source: Title → meta.title (the layout appends "| beau marketing"),
// Meta-Description → meta.description, H1 → headline, "Einstieg" → lead. Each H2
// becomes a block: running text → prose, a list with bold starts → points (bold
// part = title), a numbered list → points/steps, the service list with prices →
// pricing rows, the partner section → prose with the SH badge, the FAQ → faq, the
// closing → cta with the portrait. "(→ X)" becomes a link on the matching words or
// a short link text (Bauauftrag, Teil C). Notes like "– Preise aus dem
// Preis-Global" are not page text. Prices: there is no price global — numbers in
// the pricing rows as everywhere on the site (net note from Site.priceNote).

import { media, type BlockSeed } from './content'

export type RegionSeed = {
  /** Seed key and slug of the document (service pages: <region>-<service>, set by the collection hook too). */
  key: string
  region: 'flensburg' | 'angeln'
  serviceType: 'webdesign' | 'seo' | 'sea' | 'werbung'
  title: string
  meta: { title: string; description: string }
  headline: string
  lead: string
  layout: BlockSeed[]
}

const PORTRAIT = media('stephan-beau.webp')
const WEBSITE_REQUEST = '/kontakt?leistung=websites'
const SEO_REQUEST = '/kontakt?leistung=lokale-sichtbarkeit'
const PRINT_REQUEST = '/kontakt?leistung=druck-werbemittel'
const CONTACT = '/kontakt'

const prose = (heading: string, text: string, tone: 'white' | 'offwhite' = 'white', badge = false): BlockSeed => ({
  blockType: 'prose',
  tone,
  deOnly: false,
  heading,
  text,
  ...(badge ? { badge: true } : {}),
})

const steps = (heading: string, items: { title?: string; text?: string }[], tone: 'white' | 'offwhite' = 'white'): BlockSeed => ({
  blockType: 'points',
  style: 'steps',
  tone,
  deOnly: false,
  heading,
  items,
})

const points = (
  heading: string,
  items: { title: string; text: string }[],
  extra: { intro?: string; outro?: string; tone?: 'white' | 'offwhite' } = {},
): BlockSeed => ({
  blockType: 'points',
  style: 'icons',
  tone: extra.tone ?? 'white',
  deOnly: false,
  heading,
  ...(extra.intro ? { intro: extra.intro } : {}),
  items,
  ...(extra.outro ? { outro: extra.outro } : {}),
})

const faq = (heading: string, items: { question: string; answer: string }[]): BlockSeed => ({ blockType: 'faq', heading, items })

const closing = (heading: string, label: string, href: string): BlockSeed => ({
  blockType: 'cta',
  heading,
  button: { label, href },
  portrait: PORTRAIT,
})

/** The price list of the web design pages (same six lines in Flensburg and Angeln, links to the region's pages). */
const webdesignPrices = (heading: string, region: 'flensburg' | 'angeln', place: string): BlockSeed => ({
  blockType: 'pricing',
  deOnly: false,
  heading,
  offers: [
    { display: 'row', name: 'Websites', price: 1900, priceIsFrom: true, unit: 'once' },
    {
      display: 'row',
      name: 'Betreuung & Pflege',
      price: 49,
      priceIsFrom: true,
      unit: 'month',
      text: 'Updates, Sicherung, Rechtstexte immer aktuell',
    },
    {
      display: 'row',
      name: 'Lokale Sichtbarkeit (SEO)',
      price: 490,
      priceIsFrom: true,
      unit: 'month',
      text: `[Mehr zu SEO in ${place}](/region/${region}/seo)`,
      // Ergänzung Stephan 03.12.2026: the Offer belongs to the SEO page.
      schemaSkip: true,
    },
    {
      display: 'row',
      name: 'Google-Anzeigen (SEA)',
      note: 'Festpreis nach Erstgespräch',
      text: `[Mehr zu Google Ads in ${place}](/region/${region}/sea)`,
    },
    {
      display: 'row',
      name: 'Werbung & Drucksachen',
      note: 'Festpreis nach Absprache',
      text: `[Mehr zu Werbung in ${place}](/region/${region}/werbung)`,
    },
    {
      display: 'row',
      name: 'Einstieg: Website-Check',
      price: 290,
      priceIsFrom: false,
      unit: 'once',
      text: 'voll angerechnet, wenn du danach mit uns arbeitest',
    },
  ],
})

/** "Was es kostet" of the SEO pages: the paragraph of the source, the monthly price as a row (→ Offer). */
const seoPrice = (text: string): BlockSeed => ({
  blockType: 'pricing',
  deOnly: false,
  heading: 'Was es kostet',
  intro: text,
  offers: [{ display: 'row', name: 'Lokale Sichtbarkeit', price: 490, priceIsFrom: true, unit: 'month' }],
})

// ── Flensburg ────────────────────────────────────────────────────────────────

const FLENSBURG_WEBDESIGN: RegionSeed = {
  key: 'flensburg',
  region: 'flensburg',
  serviceType: 'webdesign',
  title: 'Webdesign Flensburg',
  meta: {
    title: 'Webdesign Flensburg – Websites für Betriebe',
    description:
      'Webdesign für Flensburg: Homepage erstellen lassen bei einer Agentur aus Satrup, 20 Minuten entfernt. Festpreis ab 1.900 €, Termin vor Ort.',
  },
  headline: 'Webdesign für Flensburg – von einer Agentur aus der Region.',
  lead: 'Wir sitzen in Satrup, rund 20 Minuten von der Flensburger Innenstadt entfernt. Seit 2016 erstellen wir Internetseiten für Betriebe im Norden – für Läden, Handwerksbetriebe, Gastronomie und Dienstleister. Wenn du in Flensburg eine Homepage erstellen lassen willst oder deine alte nicht mehr zu deinem Betrieb passt, kommen wir zu dir in den Betrieb, hören zu und machen dir ein Festpreisangebot.',
  layout: [
    points(
      'Was Betriebe in Flensburg brauchen',
      [
        {
          title: 'Handel in der Innenstadt',
          text: 'Öffnungszeiten, Sortiment, Anfahrt – und ein Google-Profil, das bei „in der Nähe“ auftaucht.',
        },
        { title: 'Handwerk und Dienstleister', text: 'klare Leistungen, Einzugsgebiet, ein Formular, das wirklich ankommt.' },
        {
          title: 'Gastronomie und Gastgeber',
          text: 'Speisekarte, Reservierung, Veranstaltungen – dafür haben wir [eigene Lösungen](/gastgeber).',
        },
      ],
      {
        intro:
          'Flensburg ist Grenzstadt. Viele deiner Kundinnen und Kunden kommen aus Dänemark, andere aus dem Umland, aus Glücksburg, Harrislee oder Handewitt, und ein großer Teil sucht zuerst am Handy. Deine Website muss deshalb drei Dinge können: schnell zeigen, was du anbietest, auf dem Handy funktionieren und auf Google gefunden werden – im besten Fall auch auf Dänisch.',
      },
    ),
    webdesignPrices('Webdesign in Flensburg: Was wir für dich machen', 'flensburg', 'Flensburg'),
    steps('So läuft es ab', [
      { title: 'Du rufst an oder schreibst uns.' },
      { title: 'Wir kommen zu dir nach Flensburg oder sprechen per Video – wie es dir lieber ist.' },
      { title: 'Du bekommst ein Festpreisangebot. Keine Stundenzettel, keine Überraschungen.' },
    ]),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Nicht, weil es gut aussieht, sondern weil wir hier leben und arbeiten. Wenn du einen Ansprechpartner suchst, der den Norden kennt und in einer halben Stunde bei dir ist, bist du bei uns richtig.',
      'offwhite',
      true,
    ),
    prose(
      'Deutsch und Dänisch',
      'In Flensburg spricht ein Teil deiner Kundschaft Dänisch. Wir bauen deine Website auf Wunsch zweisprachig – mit echten Übersetzungen, nicht mit einem Übersetzungs-Knopf. So finden dich auch Kundinnen und Kunden von der anderen Seite der Grenze.',
    ),
    prose('Referenz', 'Keramikwerkstatt Hinrichsen, Mittelangeln: Onlineshop, erste Suchmaschinenoptimierung, Beratung.', 'offwhite'),
    faq('Fragen aus Flensburg', [
      {
        question: 'Kommt ihr wirklich nach Flensburg in den Betrieb?',
        answer: 'Ja. Für das Erstgespräch kommen wir kostenlos zu dir, von Satrup sind es rund 20 Minuten.',
      },
      {
        question: 'Was kostet es, in Flensburg eine Homepage erstellen zu lassen?',
        answer: 'Eine Website startet bei 1.900 € netto. Den genauen Preis bekommst du nach dem Erstgespräch als Festpreis.',
      },
      { question: 'Könnt ihr die Website auch auf Dänisch machen?', answer: 'Ja. Wir bauen zweisprachige Websites mit echten Übersetzungen.' },
      {
        question: 'Lohnt sich ein Google-Profil für einen Laden in der Innenstadt?',
        answer: 'Unbedingt. Wer „in der Nähe“ sucht, sieht zuerst die Karte – und dort zählt das Google-Profil mehr als die Website.',
      },
      {
        question: 'Wie lange dauert es, bis meine Website online ist?',
        answer: 'Meist vier bis acht Wochen, je nachdem, wie schnell Texte und Fotos da sind.',
      },
      {
        question: 'Macht ihr auch Flyer, Visitenkarten und Logos?',
        answer: 'Ja, [gestaltet bei uns](/region/flensburg/werbung) und gedruckt bei Partnerdruckereien.',
      },
    ]),
    closing('Moin Flensburg. Ruf einfach an.', 'Termin vor Ort ausmachen', WEBSITE_REQUEST),
  ],
}

const FLENSBURG_SEO: RegionSeed = {
  key: 'flensburg-seo',
  region: 'flensburg',
  serviceType: 'seo',
  title: 'SEO Flensburg',
  meta: {
    title: 'SEO Flensburg – Suchmaschinenoptimierung',
    description:
      'SEO-Agentur für Flensburg: Google-Profil, Website-Technik und Inhalte aus Satrup. Ab 490 € im Monat, Bericht jeden Monat, Termin vor Ort.',
  },
  headline: 'SEO in Flensburg – damit dich die richtigen Leute finden.',
  lead: 'Wenn in Flensburg jemand „Elektriker Flensburg“, „Friseur in der Nähe“ oder „Ferienwohnung Glücksburg“ sucht, entscheidet Google in Sekunden, wer gefunden wird. Viele SEO-Agenturen, die bei Google für Flensburg vorne stehen, sitzen gar nicht in Flensburg. Wir sitzen in Satrup, 20 Minuten von der Förde, und kümmern uns darum, dass dein Betrieb in Flensburg und Umgebung gefunden wird – bei Google und zunehmend auch in Antworten von ChatGPT & Co.',
  layout: [
    prose(
      'Lokale Suche in Flensburg',
      'Bei Suchen mit Ortsbezug zeigt Google zuerst eine Karte mit drei Betrieben. Dort landest du nicht mit Glück, sondern mit einem gepflegten Google-Unternehmensprofil, echten Bewertungen und einer Website, die sauber sagt, was du wo anbietest. Für Flensburg kommt dazu: Ein Teil der Kundschaft sucht auf Dänisch – „frisør Flensborg“, „håndværker Flensborg“. Wer das mitdenkt, hat hier oft kaum Konkurrenz.',
    ),
    steps(
      'Suchmaschinenoptimierung in Flensburg: unser Vorgehen in fünf Schritten',
      [
        {
          title: 'Analyse',
          text: 'Wo stehst du heute bei Google, wer steht vor dir, wonach suchen deine Kundinnen und Kunden in Flensburg wirklich?',
        },
        {
          title: 'Technik',
          text: 'Ladezeit, Handy-Ansicht, saubere Seitenstruktur und Zusatzangaben im Code, die Google lesen kann – damit Google deine Website versteht.',
        },
        {
          title: 'Inhalte',
          text: 'Seiten für deine wichtigsten Leistungen und Orte, Texte, die Fragen beantworten, auf Wunsch auch auf Dänisch.',
        },
        {
          title: 'Google-Profil und Verzeichnisse',
          text: 'vollständiges Profil, Fotos, Beiträge, einheitliche Angaben in den wichtigen Verzeichnissen, ein einfacher Weg zu Bewertungen.',
        },
        { title: 'Messen', text: 'Jeden Monat ein kurzer Bericht – Plätze bei Google, Klicks, Anfragen. Du siehst, was passiert.' },
      ],
      'offwhite',
    ),
    seoPrice(
      'Lokale Sichtbarkeit gibt es ab 490 € netto im Monat, mit drei Monaten Mindestlaufzeit, danach monatlich kündbar. Wenn du erst wissen willst, wo du stehst: Der Website-Check kostet 290 € netto und wird voll angerechnet, wenn wir danach zusammenarbeiten.',
    ),
    prose(
      'Woran du merkst, dass es wirkt',
      'Du bekommst jeden Monat schwarz auf weiß, wie sich deine Sichtbarkeit entwickelt – und wir sagen dir ehrlich, wenn eine Maßnahme nichts bringt.',
    ),
    prose(
      'Auch in KI-Antworten gefunden werden',
      'Immer mehr Menschen fragen ChatGPT, Gemini oder die KI-Übersicht von Google nach einem Betrieb. Dort tauchen vor allem Firmen auf, deren Angaben klar, einheitlich und gut belegt sind – Adresse, Leistungen, Bewertungen. Genau daran arbeiten wir bei der lokalen SEO ohnehin mit.',
      'offwhite',
    ),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Für dich heißt das: ein Ansprechpartner aus der Region, der Flensburg kennt und vorbeikommt, wenn es etwas zu besprechen gibt.',
      'white',
      true,
    ),
    faq('Fragen zu SEO in Flensburg', [
      {
        question: 'Wie lange dauert es, bis SEO wirkt?',
        answer:
          'Erste Bewegungen siehst du oft nach vier bis acht Wochen, stabile Plätze brauchen meist drei bis sechs Monate. Bei wenig Konkurrenz, wie in vielen Flensburger Nischen, geht es schneller.',
      },
      {
        question: 'Was kostet SEO für einen Betrieb in Flensburg?',
        answer: 'Ab 490 € netto im Monat. Was genau sinnvoll ist, sagen wir dir nach dem Website-Check.',
      },
      {
        question: 'Garantiert ihr Platz 1 bei Google?',
        answer: 'Nein. Das kann niemand seriös versprechen. Wir versprechen dir ein klares Vorgehen und jeden Monat einen ehrlichen Bericht.',
      },
      {
        question: 'Brauche ich dafür eine neue Website?',
        answer:
          'Nicht unbedingt. Oft reicht es, die bestehende Seite technisch zu verbessern und gezielt Inhalte zu ergänzen. Das zeigt der Website-Check.',
      },
      {
        question: 'Lohnt sich SEO auf Dänisch?',
        answer:
          'Für viele Flensburger Betriebe ja – die Konkurrenz bei dänischen Suchbegriffen ist gering, die Kundschaft von nördlich der Grenze ist groß.',
      },
      {
        question: 'Warum eine SEO-Agentur aus der Nähe von Flensburg?',
        answer:
          'Weil wir die Orte, die Suchbegriffe und die Kundschaft hier kennen. Und weil wir vorbeikommen, wenn es etwas zu besprechen gibt – das Erstgespräch vor Ort ist kostenlos.',
      },
    ]),
    closing('Wo stehst du heute bei Google?', 'Website-Check anfragen', SEO_REQUEST),
  ],
}

const FLENSBURG_SEA: RegionSeed = {
  key: 'flensburg-sea',
  region: 'flensburg',
  serviceType: 'sea',
  title: 'Google Ads Flensburg',
  meta: {
    title: 'Google Ads Agentur Flensburg',
    description:
      'Google Ads für Betriebe in Flensburg: Einrichtung, Betreuung und ehrlicher Monatsbericht von einer Agentur aus Satrup. Termin vor Ort.',
  },
  headline: 'Google Ads in Flensburg – Anzeigen, die sich rechnen.',
  lead: 'SEO braucht Zeit. Anzeigen bei Google bringen dich sofort nach oben – wenn sie richtig eingestellt sind. Genau da hapert es oft: zu breite Suchbegriffe, ein zu großes Gebiet, keine Messung, ob aus einem Klick eine Anfrage wird. Dann zahlt man für Klicks aus München, die nie bei dir anrufen. Wir sitzen in Satrup, 20 Minuten von Flensburg, richten deine Anzeigen so ein, dass sie dort erscheinen, wo deine Kundschaft sucht, und zeigen dir jeden Monat, was dein Geld gebracht hat. (Fachleute sagen dazu SEA – Suchmaschinenwerbung. Gemeint ist dasselbe.)',
  layout: [
    points(
      'Wann sich Google Ads in Flensburg lohnen',
      [
        { title: 'Du startest neu', text: 'oder hast ein neues Angebot und willst nicht ein halbes Jahr warten, bis SEO greift.' },
        {
          title: 'Dein Geschäft hat Saison',
          text: 'Gastronomie, Ferienvermietung, Gartenbau. Anzeigen laufen genau dann, wenn gebucht und bestellt wird.',
        },
        {
          title: 'Ein Auftrag ist viel wert',
          text: 'Handwerk, Dienstleistung, Beratung. Dann rechnet sich auch ein Klick für ein paar Euro.',
        },
        {
          title: 'Deine Kundschaft kommt auch aus Dänemark.',
          text: 'Anzeigen lassen sich auf Dänisch und für Gebiete nördlich der Grenze schalten.',
        },
      ],
      { outro: 'Und manchmal lohnen sie sich nicht. Wenn das bei dir so ist, sagen wir es dir im Erstgespräch.' },
    ),
    steps(
      'Google Ads in Flensburg: unser Vorgehen',
      [
        { title: 'Ziel und Budget klären', text: 'Was soll passieren – Anruf, Anfrage, Bestellung? Was darf eine Anfrage kosten?' },
        {
          title: 'Konto und Messung einrichten',
          text: 'Das Werbekonto läuft auf deinen Namen. Wir messen Anrufe, Formulare und Bestellungen, damit klar ist, was wirkt.',
        },
        {
          title: 'Kampagnen aufsetzen',
          text: 'passende Suchbegriffe, ein enges Gebiet rund um Flensburg, Anzeigentexte und eine Seite auf deiner Website, die genau zur Anzeige passt.',
        },
        {
          title: 'Laufend verbessern',
          text: 'Suchbegriffe ausschließen, die nur Geld kosten, festlegen, was ein Klick kosten darf, Texte testen.',
        },
        {
          title: 'Bericht jeden Monat',
          text: 'Kosten, Klicks, Anfragen und was eine Anfrage gekostet hat – in einer Seite, nicht in fünfzig.',
        },
      ],
      'offwhite',
    ),
    prose(
      'Was es kostet',
      'Was Anzeigen kosten, hängt von deiner Branche, deinem Gebiet und deinem Ziel ab – deshalb gibt es hier keinen Pauschalpreis. Nach dem kostenlosen Erstgespräch bekommst du ein Festpreisangebot für Einrichtung und Betreuung. Das Werbebudget zahlst du direkt an Google – so siehst du jeden Cent und behältst die Kontrolle.',
    ),
    prose(
      'Anzeigen und SEO zusammen',
      'Anzeigen bringen sofort Besucher, SEO bringt sie langfristig ohne Klickpreis. Am besten wirken beide zusammen: Die Anzeigen zeigen schnell, welche Suchbegriffe in Flensburg wirklich Anfragen bringen – genau auf diese Begriffe richten wir dann die [SEO](/region/flensburg/seo) aus.',
      'offwhite',
    ),
    prose(
      'Selbst ausprobiert',
      'Wir schalten Google-Anzeigen auch für unsere eigene Marke Fjella – mit eigenem Geld. Was wir dir empfehlen, kennen wir also aus der eigenen Kasse.',
    ),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Für dich heißt das: ein Ansprechpartner, der Flensburg kennt, ans Telefon geht und vorbeikommt, wenn es etwas zu besprechen gibt.',
      'offwhite',
      true,
    ),
    faq('Fragen zu Google Ads in Flensburg', [
      {
        question: 'Wie viel Werbebudget brauche ich?',
        answer:
          'Das hängt von deiner Branche ab. Ein Klick auf „werbeagentur flensburg“ kostet zum Beispiel rund 4,40 € (SISTRIX, Dezember 2026), in anderen Branchen sind es ein paar Cent. Im Erstgespräch rechnen wir dir aus, womit du sinnvoll startest.',
      },
      {
        question: 'Wem gehört das Werbekonto?',
        answer: 'Dir. Wir arbeiten in deinem Konto, du hast jederzeit vollen Zugriff, auch wenn wir einmal nicht mehr zusammenarbeiten.',
      },
      {
        question: 'Kann ich Anzeigen auch für Kundschaft aus Dänemark schalten?',
        answer: 'Ja – mit dänischen Anzeigentexten und einem eigenen Gebiet nördlich der Grenze.',
      },
      {
        question: 'Brauche ich dafür eine neue Website?',
        answer:
          'Nicht unbedingt. Die Seite, auf die die Anzeige führt, muss aber zur Anzeige passen und auf dem Handy funktionieren. Wenn sie das nicht tut, sagen wir es dir vorher.',
      },
      {
        question: 'Wie schnell sehe ich Ergebnisse?',
        answer: 'Anzeigen laufen ab dem ersten Tag. Belastbare Zahlen, was eine Anfrage kostet, hast du meist nach vier bis sechs Wochen.',
      },
      { question: 'Kommt ihr für Termine nach Flensburg?', answer: 'Ja, das Erstgespräch vor Ort ist kostenlos.' },
    ]),
    closing('Lohnen sich Anzeigen für dich? Lass uns rechnen.', 'Termin ausmachen', CONTACT),
  ],
}

const FLENSBURG_WERBUNG: RegionSeed = {
  key: 'flensburg-werbung',
  region: 'flensburg',
  serviceType: 'werbung',
  title: 'Werbeagentur Flensburg',
  meta: {
    title: 'Werbeagentur Flensburg – Logo, Flyer & Co.',
    description:
      'Werbeagentur für Flensburg: Logo, Flyer, Speisekarten und Werbemittel – gestaltet in Satrup, teils selbst gefertigt. Festpreis, Termin vor Ort.',
  },
  headline: 'Werbeagentur für Flensburg – alles aus einer Hand.',
  lead: 'Deine Website, deine Visitenkarte, der Flyer auf dem Tresen und das Schild an der Tür sollen nach einem Betrieb aussehen – nach deinem. Wir sind eine kleine Werbe- und Marketingagentur aus Satrup, 20 Minuten von Flensburg, und machen beides: online und gedruckt. Du hast einen Ansprechpartner, der dein Erscheinungsbild kennt, statt drei Dienstleister, die sich gegenseitig nichts sagen.',
  layout: [
    points('Was wir für Betriebe in Flensburg gestalten', [
      {
        title: 'Logo und Erscheinungsbild',
        text: 'Logo, Farben, Schriften – so festgehalten, dass alles Weitere einheitlich aussieht.',
      },
      { title: 'Drucksachen', text: 'Visitenkarten, Flyer, Plakate, Broschüren, Gutscheine.' },
      {
        title: 'Für Gastronomie und Gastgeber',
        text: 'Speisekarten, Tischsets, Untersetzer, Aufsteller – und aus unserer eigenen Werkstatt individuelle Stücke wie gelaserte Untersetzer oder kleine Schilder. [Mehr für Gastgeber](/gastgeber)',
      },
      {
        title: 'Online',
        text: '[Website](/region/flensburg), [Google-Anzeigen](/region/flensburg/sea), [Google-Profil](/region/flensburg/seo).',
      },
    ]),
    prose(
      'Gestaltet bei uns, gedruckt bei Partnern',
      'Wir gestalten, kümmern uns um die Druckdaten und stimmen alles mit unseren Partnerdruckereien ab. Du bekommst die fertige Ware und eine Rechnung – und musst dich nicht mit Beschnittzugaben und Farbprofilen herumschlagen.',
      'offwhite',
    ),
    prose(
      'Klein anfangen ist ausdrücklich erlaubt',
      'Du brauchst nur neue Visitenkarten? Auch gut. Viele unserer Kundinnen und Kunden haben mit einem Flyer angefangen. Wenn es passt, wird daraus mehr – wenn nicht, hast du gute Visitenkarten.',
    ),
    prose(
      'Was es kostet',
      'Jede Gestaltung bekommst du als Festpreis, nachdem wir besprochen haben, was du brauchst. Druckkosten stehen getrennt im Angebot, damit du siehst, was wofür anfällt.',
      'offwhite',
    ),
    prose('Deutsch und Dänisch', 'Flyer, Speisekarten und Schilder für Flensburg gestalten wir auf Wunsch zweisprachig – mit echten Übersetzungen.'),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Als Werbeagentur aus Schleswig-Holstein sind wir offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Wir leben und arbeiten hier – und kommen für die Abstimmung gern zu dir in den Betrieb.',
      'offwhite',
      true,
    ),
    faq('Fragen an die Werbeagentur', [
      { question: 'Gestaltet ihr auch Logos?', answer: 'Ja. Ein Logo ist oft der Anfang – danach passen Website, Visitenkarte und Flyer zusammen.' },
      {
        question: 'Druckt ihr selbst?',
        answer:
          'Flyer, Visitenkarten und Plakate drucken unsere Partnerdruckereien. Vieles andere fertigen wir selbst in unserer Werkstatt – gelaserte Schilder, Aufsteller, Untersetzer und Gravuren. Gestaltung, Druckdaten und Abstimmung übernehmen wir, du bekommst die fertige Ware.',
      },
      {
        question: 'Was unterscheidet euch von einer Online-Druckerei?',
        answer:
          'Die Online-Druckerei druckt, was du hochlädst. Wir sorgen dafür, dass es gut aussieht, zu deinem Betrieb passt und fehlerfrei in den Druck geht.',
      },
      {
        question: 'Wie schnell bekomme ich meine Drucksachen?',
        answer: 'Das hängt vom Produkt und der Druckerei ab. Den Liefertermin nennen wir dir im Angebot.',
      },
      { question: 'Was kostet das?', answer: 'Gestaltung als Festpreis nach dem Erstgespräch, Druckkosten getrennt ausgewiesen.' },
      { question: 'Kommt ihr nach Flensburg?', answer: 'Ja, das Erstgespräch vor Ort ist kostenlos.' },
    ]),
    closing('Moin Flensburg. Was darf es sein?', 'Termin ausmachen', PRINT_REQUEST),
  ],
}

// ── Angeln ───────────────────────────────────────────────────────────────────

const ANGELN_WEBDESIGN: RegionSeed = {
  key: 'angeln',
  region: 'angeln',
  serviceType: 'webdesign',
  title: 'Webdesign Angeln',
  meta: {
    title: 'Webdesign Angeln – Agentur aus Satrup',
    description:
      'Webdesign in Angeln: Websites für Betriebe von Kappeln bis Glücksburg – Agentur in Satrup, Festpreise ab 1.900 €, Termin bei dir.',
  },
  headline: 'Webdesign in Angeln – von nebenan.',
  lead: 'Wir sitzen in Satrup, mitten in Angeln. Bis Kappeln, Süderbrarup, Sörup oder Glücksburg ist es für uns keine halbe Stunde. Seit 2016 machen wir Webdesign für Betriebe im Norden – für Gastgeber, Hofläden, Handwerksbetriebe und Dienstleister. Wenn deine Website nicht mehr zu deinem Betrieb passt oder du noch gar keine hast, kommen wir vorbei, trinken einen Kaffee mit dir und machen dir danach ein Festpreisangebot.',
  layout: [
    points(
      'Was Betriebe in Angeln brauchen',
      [
        {
          title: 'Gastgeber an Ostsee und Schlei',
          text: 'Ferienwohnung, Café, Restaurant – Fotos, die Lust machen, klare Preise, ein einfacher Weg zur Anfrage oder Buchung. [Mehr für Gastgeber](/gastgeber)',
        },
        {
          title: 'Hofläden und Direktvermarkter',
          text: 'Öffnungszeiten, was es gerade gibt, wie man hinfindet – auch für Gäste, die nur ein Wochenende da sind.',
        },
        {
          title: 'Handwerk und Dienstleister',
          text: 'klare Leistungen, Einzugsgebiet von Kappeln bis Flensburg, ein Formular, das wirklich ankommt.',
        },
      ],
      {
        intro:
          'Angeln lebt von der Ostsee, der Schlei und vom Land dazwischen. Deine Gäste und Kunden suchen selten nach „Angeln“ – sie suchen nach dem Ort: „Ferienwohnung Kappeln“, „Café Glücksburg“, „Tischler Süderbrarup“. Und viele suchen erst, wenn sie schon hier sind, am Handy.',
      },
    ),
    webdesignPrices('Was wir für dich machen', 'angeln', 'Angeln'),
    steps('So läuft es ab', [
      { title: 'Du rufst an oder schreibst uns.' },
      { title: 'Wir kommen zu dir – in Angeln sind wir schnell da.' },
      { title: 'Du bekommst ein Festpreisangebot. Keine Stundenzettel, keine Überraschungen.' },
    ]),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Wir leben und arbeiten in Angeln und wollen, dass die Betriebe um uns herum gut gefunden werden.',
      'offwhite',
      true,
    ),
    prose(
      'Deutsch und Dänisch',
      'Viele Gäste an Ostsee und Schlei kommen aus Dänemark. Wir bauen deine Website auf Wunsch zweisprachig – mit echten Übersetzungen, nicht mit einem Übersetzungs-Knopf.',
    ),
    prose('Referenz aus Angeln', 'Keramikwerkstatt Hinrichsen, Mittelangeln: Onlineshop, erste Suchmaschinenoptimierung, Beratung.', 'offwhite'),
    faq('Fragen aus Angeln', [
      {
        question: 'Macht ihr auch Webdesign für Betriebe in Kappeln?',
        answer: 'Ja. Kappeln ist von Satrup aus rund eine halbe Stunde entfernt – für Termine kommen wir zu dir.',
      },
      {
        question: 'Kann ich einfach bei euch vorbeikommen?',
        answer: 'Gern – ruf vorher kurz an, wir sind oft bei Kunden unterwegs. Meist ist es einfacher, wenn wir zu dir kommen.',
      },
      {
        question: 'Macht ihr auch Websites für Ferienwohnungen an der Schlei?',
        answer:
          'Ja – mit Fotos, die Lust machen, klaren Preisen, Belegungskalender und einem einfachen Weg zur Buchungsanfrage. Sprich uns an, dann zeigen wir dir, [wie das aussieht](/gastgeber/ferienwohnung).',
      },
      {
        question: 'Was kostet eine Website für einen Betrieb in Angeln?',
        answer: 'Eine Website startet bei 1.900 € netto. Den genauen Preis bekommst du nach dem Erstgespräch als Festpreis.',
      },
      {
        question: 'Lohnt sich eine Website für einen kleinen Hofladen?',
        answer:
          'Oft reicht am Anfang eine schlanke Seite mit Öffnungszeiten, Sortiment und Anfahrt – zusammen mit einem gepflegten Google-Profil. Mehr muss es nicht sein.',
      },
      { question: 'Könnt ihr die Website auch auf Dänisch machen?', answer: 'Ja, mit echten Übersetzungen.' },
      {
        question: 'Wie lange dauert es, bis meine Website online ist?',
        answer: 'Meist vier bis acht Wochen – vor der Saison lieber früh anfangen.',
      },
    ]),
    closing('Moin aus Satrup. Wir sind gleich um die Ecke.', 'Termin ausmachen', WEBSITE_REQUEST),
  ],
}

const ANGELN_SEO: RegionSeed = {
  key: 'angeln-seo',
  region: 'angeln',
  serviceType: 'seo',
  title: 'SEO Angeln',
  meta: {
    title: 'SEO Angeln – gefunden in Kappeln & Satrup',
    description:
      'SEO für Betriebe in Angeln: Google-Profil, Website und Inhalte, damit Gäste und Kunden dich finden. Agentur aus Satrup, ab 490 € im Monat, Bericht jeden Monat.',
  },
  headline: 'SEO für Angeln – damit Gäste und Kunden dich finden.',
  lead: 'In Angeln sucht kaum jemand nach „Angeln“. Gesucht wird „Ferienwohnung Kappeln“, „Hofladen in der Nähe“ oder „Dachdecker Sörup“. Wer bei diesen Suchen oben steht, bekommt die Anfragen – und auf dem Land ist der Abstand zwischen Platz 1 und Platz 8 oft nur ein gepflegtes Google-Profil. Wir sitzen in Satrup, kennen die Orte und kümmern uns darum, dass dein Betrieb gefunden wird – bei Google und zunehmend auch in Antworten von ChatGPT & Co.',
  layout: [
    prose(
      'Lokale Suche in Angeln und Kappeln',
      'Bei Suchen mit Ortsbezug zeigt Google zuerst eine Karte. In vielen Dörfern Angelns gibt es kaum Betriebe, die ihr Google-Profil richtig pflegen – das ist deine Chance. Dazu kommen Gäste: Wer an der Schlei Urlaub macht, sucht spontan nach Café, Fahrradverleih oder Hofladen und entscheidet nach Fotos und Bewertungen. Und wer im Sommer gefunden werden will, sollte im Frühjahr damit anfangen.',
    ),
    steps(
      'Suchmaschinenoptimierung in Angeln: unser Vorgehen in fünf Schritten',
      [
        {
          title: 'Analyse',
          text: 'Wo stehst du heute bei Google, wer steht vor dir, wonach suchen deine Gäste und Kunden wirklich – mit welchen Ortsnamen?',
        },
        { title: 'Technik', text: 'Ladezeit, Handy-Ansicht, saubere Seitenstruktur und Zusatzangaben im Code, die Google lesen kann.' },
        {
          title: 'Inhalte',
          text: 'Seiten für deine wichtigsten Leistungen und die Orte, aus denen deine Kundschaft kommt – von Kappeln bis Glücksburg.',
        },
        {
          title: 'Google-Profil und Verzeichnisse',
          text: 'vollständiges Profil, Fotos aus deinem Betrieb, Beiträge zur Saison, einheitliche Angaben, ein einfacher Weg zu Bewertungen.',
        },
        { title: 'Messen', text: 'Jeden Monat ein kurzer Bericht – Plätze bei Google, Klicks, Anfragen.' },
      ],
      'offwhite',
    ),
    seoPrice(
      'Lokale Sichtbarkeit gibt es ab 490 € netto im Monat, mit drei Monaten Mindestlaufzeit, danach monatlich kündbar. Wenn du erst wissen willst, wo du stehst: Der Website-Check kostet 290 € netto und wird voll angerechnet, wenn wir danach zusammenarbeiten.',
    ),
    prose(
      'Woran du merkst, dass es wirkt',
      'Du bekommst jeden Monat schwarz auf weiß, wie sich deine Sichtbarkeit entwickelt – und wir sagen dir ehrlich, wenn eine Maßnahme nichts bringt.',
    ),
    prose(
      'Auch in KI-Antworten gefunden werden',
      'Wer ChatGPT fragt „Wo kann ich in Kappeln gut frühstücken?“, bekommt Betriebe genannt, deren Angaben klar, einheitlich und gut belegt sind – Adresse, Öffnungszeiten, Bewertungen. Daran arbeiten wir bei der lokalen SEO ohnehin mit.',
      'offwhite',
    ),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Für dich heißt das: ein Ansprechpartner aus Angeln, der vorbeikommt, wenn es etwas zu besprechen gibt.',
      'white',
      true,
    ),
    faq('Fragen zu SEO in Angeln', [
      {
        question: 'Lohnt sich SEO für einen kleinen Betrieb auf dem Dorf?',
        answer:
          'Gerade dort. Die Konkurrenz ist klein, oft reichen ein gepflegtes Google-Profil und eine gute Seite, um bei den Suchen aus der Umgebung vorne zu stehen.',
      },
      {
        question: 'Wann sollte ich vor der Saison anfangen?',
        answer: 'Am besten im Winter oder frühen Frühjahr. Stabile Plätze brauchen meist drei bis sechs Monate.',
      },
      {
        question: 'Was kostet SEO für einen Betrieb in Angeln?',
        answer: 'Ab 490 € netto im Monat. Was genau sinnvoll ist, sagen wir dir nach dem Website-Check.',
      },
      {
        question: 'Garantiert ihr Platz 1 bei Google?',
        answer: 'Nein. Das kann niemand seriös versprechen. Wir versprechen dir ein klares Vorgehen und jeden Monat einen ehrlichen Bericht.',
      },
      {
        question: 'Brauche ich dafür eine neue Website?',
        answer: 'Nicht unbedingt. Oft reicht es, die bestehende Seite zu verbessern und gezielt Inhalte zu ergänzen. Das zeigt der Website-Check.',
      },
      { question: 'Kommt ihr zu mir in den Betrieb?', answer: 'Ja, in Angeln sind wir schnell da. Das Erstgespräch ist kostenlos.' },
    ]),
    closing('Wo stehst du heute bei Google?', 'Website-Check anfragen', SEO_REQUEST),
  ],
}

const ANGELN_SEA: RegionSeed = {
  key: 'angeln-sea',
  region: 'angeln',
  serviceType: 'sea',
  title: 'Google Ads Angeln',
  meta: {
    title: 'Google Ads in Angeln – Agentur aus Satrup',
    description:
      'Google-Anzeigen für Gastgeber und Betriebe in Angeln: zur Saison, im richtigen Gebiet, mit Bericht jeden Monat. Agentur aus Satrup, Erstgespräch kostenlos.',
  },
  headline: 'Google Ads in Angeln – Anzeigen zur richtigen Zeit.',
  lead: 'In Angeln entscheidet oft die Saison. Wer im Frühjahr seine Ferienwohnung an der Schlei füllen oder zum Hoffest einladen will, kann nicht warten, bis SEO greift. Google-Anzeigen laufen ab dem ersten Tag – und lassen sich genau steuern: wann, wo und für wen. Wir sitzen in Satrup und richten deine Anzeigen so ein, dass dein Budget dort landet, wo es Anfragen bringt.',
  layout: [
    points('Was Anzeigen in Angeln besonders macht', [
      {
        title: 'Gäste suchen von zu Hause aus.',
        text: 'Wer im Sommer an der Schlei Urlaub machen will, sucht im Winter in Hamburg oder im Ruhrgebiet. Anzeigen für Ferienwohnungen schalten wir deshalb dort, wo deine Gäste wohnen – nicht nur in Angeln.',
      },
      {
        title: 'Kundschaft aus der Nähe sucht vor Ort.',
        text: 'Für Handwerk, Hofladen und Dienstleister halten wir das Gebiet eng: Kappeln, Süderbrarup, Satrup, Sörup und Umgebung.',
      },
      { title: 'Kurze Anlässe lassen sich gezielt bewerben', text: 'Hoffest, Saisonstart, Weihnachtsverkauf.' },
      { title: 'Dänische Gäste', text: 'erreichst du mit dänischen Anzeigen.' },
    ]),
    steps(
      'Google Ads in Angeln: unser Vorgehen',
      [
        { title: 'Ziel und Budget klären', text: 'Buchung, Anruf, Besuch im Laden – was soll passieren, und was darf es kosten?' },
        { title: 'Konto und Messung einrichten', text: 'Das Werbekonto läuft auf deinen Namen, wir messen Anfragen und Buchungen.' },
        { title: 'Kampagnen aufsetzen', text: 'Suchbegriffe, Gebiet, Zeitraum, Anzeigentexte und eine passende Seite auf deiner Website.' },
        {
          title: 'Laufend verbessern',
          text: 'unnötige Suchbegriffe ausschließen, festlegen, was ein Klick kosten darf, Texte anpassen.',
        },
        { title: 'Bericht jeden Monat', text: 'Kosten, Klicks, Anfragen – auf einer Seite.' },
      ],
      'offwhite',
    ),
    prose(
      'Was es kostet',
      'Einen Pauschalpreis gibt es hier nicht – dafür sind Gastgeber, Hofläden und Handwerk zu verschieden. Nach dem kostenlosen Erstgespräch bekommst du ein Festpreisangebot für Einrichtung und Betreuung. Das Werbebudget zahlst du direkt an Google. Auf Wunsch laufen die Anzeigen nur in der Saison.',
    ),
    prose(
      'Anzeigen und SEO zusammen',
      'Anzeigen bringen sofort Besucher, SEO bringt sie langfristig ohne Klickpreis. Viele Betriebe in Angeln starten mit Anzeigen zur Saison und bauen parallel ihr [Google-Profil](/region/angeln/seo) auf.',
      'offwhite',
    ),
    prose(
      'Selbst ausprobiert',
      'Wir schalten Google-Anzeigen auch für unsere eigene Marke Fjella – mit eigenem Geld. Was wir dir empfehlen, kennen wir also aus der eigenen Kasse.',
    ),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Und wir sitzen in Angeln – für die Abstimmung kommen wir gern bei dir vorbei.',
      'offwhite',
      true,
    ),
    faq('Fragen zu Google Ads in Angeln', [
      {
        question: 'Lohnen sich Anzeigen für eine einzelne Ferienwohnung?',
        answer:
          'Oft nicht – da bringen ein gutes Google-Profil und die Buchungsportale mehr. Ab mehreren Unterkünften oder mit eigener Buchung auf der Website kann es sich rechnen. Wir sagen dir ehrlich, was bei dir passt.',
      },
      {
        question: 'Kann ich die Anzeigen nur in der Saison laufen lassen?',
        answer: 'Ja. Anzeigen lassen sich jederzeit pausieren und wieder starten.',
      },
      {
        question: 'Wie viel Werbebudget brauche ich?',
        answer: 'Das hängt von Branche und Gebiet ab. Im Erstgespräch rechnen wir dir aus, womit du sinnvoll startest.',
      },
      { question: 'Wem gehört das Werbekonto?', answer: 'Dir. Du hast jederzeit vollen Zugriff.' },
      {
        question: 'Brauche ich dafür eine neue Website?',
        answer: 'Nicht unbedingt, aber die Seite, auf die die Anzeige führt, muss zur Anzeige passen und auf dem Handy funktionieren.',
      },
      { question: 'Kommt ihr zu mir?', answer: 'Ja, in Angeln sind wir schnell da. Das Erstgespräch ist kostenlos.' },
    ]),
    closing('Lohnen sich Anzeigen für dich? Lass uns rechnen.', 'Termin ausmachen', CONTACT),
  ],
}

const ANGELN_WERBUNG: RegionSeed = {
  key: 'angeln-werbung',
  region: 'angeln',
  serviceType: 'werbung',
  title: 'Werbeagentur Angeln',
  meta: {
    title: 'Werbeagentur Angeln & Kappeln',
    description:
      'Werbeagentur für Angeln und Kappeln: Logo, Flyer, Schilder und Speisekarten – gestaltet in Satrup, teils selbst gefertigt. Festpreis.',
  },
  headline: 'Werbeagentur in Angeln – von Kappeln bis Glücksburg.',
  lead: 'Das Schild am Hofladen, der Flyer in der Ferienwohnung, die Speisekarte im Café am Hafen, die Visitenkarte im Handwerkerauto – das alles ist Werbung, und alles soll nach deinem Betrieb aussehen. Wir sind eine kleine Agentur aus Satrup, mitten in Angeln. Wir gestalten online und gedruckt, und du hast einen Ansprechpartner für alles.',
  layout: [
    points('Was wir für Betriebe in Angeln und Kappeln gestalten', [
      { title: 'Logo und Erscheinungsbild', text: 'Logo, Farben, Schriften – damit alles zusammenpasst.' },
      { title: 'Drucksachen', text: 'Visitenkarten, Flyer, Plakate, Gutscheine, Preislisten.' },
      {
        title: 'Für Gastgeber',
        text: 'Speisekarten, Tischsets, Untersetzer, Gästemappen für die Ferienwohnung – und aus unserer eigenen Werkstatt individuelle Stücke wie gelaserte Untersetzer oder kleine Schilder. [Mehr für Gastgeber](/gastgeber)',
      },
      { title: 'Für Hofläden', text: 'Schilder, Preistafeln, Saisonflyer.' },
      {
        title: 'Online',
        text: '[Website](/region/angeln), [Google-Anzeigen](/region/angeln/sea), [Google-Profil](/region/angeln/seo).',
      },
    ]),
    prose(
      'Gestaltet bei uns, gedruckt bei Partnern',
      'Wir gestalten, kümmern uns um die Druckdaten und stimmen alles mit unseren Partnerdruckereien ab. Du bekommst die fertige Ware.',
      'offwhite',
    ),
    prose(
      'Klein anfangen ist ausdrücklich erlaubt',
      'Du brauchst nur einen neuen Flyer für die Saison? Auch gut. Viele Zusammenarbeiten fangen klein an.',
    ),
    prose(
      'Was es kostet',
      'Jede Gestaltung bekommst du als Festpreis, nachdem wir besprochen haben, was du brauchst. Druckkosten stehen getrennt im Angebot.',
      'offwhite',
    ),
    prose(
      'Partner der Landesmarke Schleswig-Holstein',
      'Wir sind offizieller Partner der Landesmarke „Schleswig-Holstein. Der echte Norden.“ Wir leben und arbeiten in Angeln und kommen für die Abstimmung gern zu dir.',
      'white',
      true,
    ),
    faq('Fragen an die Werbeagentur', [
      {
        question: 'Seid ihr eine Werbeagentur in Kappeln?',
        answer: 'Unser Sitz ist in Satrup, rund eine halbe Stunde von Kappeln. Für Termine kommen wir gern zu dir nach Kappeln.',
      },
      { question: 'Gestaltet ihr auch Logos?', answer: 'Ja. Danach passen Website, Visitenkarte und Flyer zusammen.' },
      {
        question: 'Druckt ihr selbst?',
        answer:
          'Flyer und Visitenkarten drucken unsere Partnerdruckereien. Schilder, Preistafeln, Aufsteller und Untersetzer fertigen wir oft selbst in unserer Werkstatt.',
      },
      {
        question: 'Macht ihr auch Drucksachen auf Dänisch?',
        answer: 'Ja, mit echten Übersetzungen – praktisch für Gästemappen und Speisekarten.',
      },
      { question: 'Was kostet das?', answer: 'Gestaltung als Festpreis nach dem Erstgespräch, Druckkosten getrennt ausgewiesen.' },
      { question: 'Kommt ihr zu mir?', answer: 'Ja, das Erstgespräch vor Ort ist kostenlos.' },
    ]),
    closing('Moin aus Satrup. Was darf es sein?', 'Termin ausmachen', PRINT_REQUEST),
  ],
}

/** Web design pages first: the service pages need their region, `nearby` needs both regions. */
export const REGION_PAGES: RegionSeed[] = [
  FLENSBURG_WEBDESIGN,
  ANGELN_WEBDESIGN,
  FLENSBURG_SEO,
  FLENSBURG_SEA,
  FLENSBURG_WERBUNG,
  ANGELN_SEO,
  ANGELN_SEA,
  ANGELN_WERBUNG,
]

/** Region data of the web design pages (place, district, kind of area, neighbours). */
export const REGIONS = {
  flensburg: { place: 'Flensburg', region: 'kreisfreie Stadt', areaType: 'city', nearby: ['angeln'] },
  angeln: { place: 'Angeln', region: 'Kreis Schleswig-Flensburg', areaType: 'place', nearby: ['flensburg'] },
} as const
