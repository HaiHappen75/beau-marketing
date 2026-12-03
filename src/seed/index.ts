import path from 'node:path'
import type { Payload } from 'payload'

import {
  AUTHORS,
  BRANDS,
  CASES,
  CATEGORIES,
  ENGAGEMENTS,
  NAV_FOOTER_LEGAL,
  NAV_HEADER,
  RELEASE,
  RETIRED_PACKAGES,
  RETIRED_SERVICES,
  SEED_MEDIA,
  SERVICES,
  SITE_SETTINGS,
  TRUST_MEDIA,
  TRUST_SERVER_NOTE,
  type SeedMediaKey,
} from './data'
import {
  display,
  emptyPlan,
  ensureMedia,
  fillGlobal,
  fillRowLabels,
  fillRowsByKey,
  insertBlocks,
  mergePlans,
  newSummary,
  removeRetiredRows,
  replaceBlocks,
  sameBlockContent,
  upsertDoc,
} from './fill'
import type { Plan } from './fill'
import {
  isLegacyUrl,
  LEGACY_AREA_SERVED,
  LEGACY_BRAND_DESCRIPTIONS,
  LEGACY_BRAND_NAMES,
  LEGACY_BRAND_ORDER,
  LEGACY_BLOCK_HEADINGS,
  LEGACY_BLOCK_KICKERS,
  LEGACY_BLOCK_TEXTS,
  LEGACY_FLENSBURG,
  LEGACY_HOURLY_RATE,
  LEGACY_BRAND_TAGLINES,
  LEGACY_BRAND_TAGLINES_REDESIGN,
  LEGACY_CASE_CHIPS,
  LEGACY_LOCATION_FAQ,
  LEGACY_PACKAGE_INCLUDES,
  LEGACY_PACKAGE_ITEMS,
  LEGACY_PACKAGE_TERMS,
  LEGACY_PAGE_META,
  LEGACY_SERVICE_TEXTS,
  LEGACY_PLACEHOLDER_PARAGRAPH,
  LEGACY_SITE_NAME,
} from './legacy'
import { isRichText, nodeText, rt } from './richtext'
import { PAGES, SERVICE_CONTENT, SERVICE_HIGHLIGHTS, type BlockSeed, type PageSeed } from './content'
import { LOCATIONS } from './locations'
import { REGION_PAGES, REGIONS, type RegionSeed } from './regions'
import { fillTranslations } from './translations'
import { isInsertedBlock, type SeedLocale, type SeedSummary } from './types'

// Idempotent master-data seed: `pnpm seed` locally, admin button (POST /api/seed)
// in production. Fill-only — see src/seed/fill.ts for the rules.

const PUBLIC_DIR = path.resolve(process.cwd(), 'public')
const TRUST_DIR = path.join(PUBLIC_DIR, 'brand', 'trust')

type Obj = Record<string, unknown>

const websiteLink = (url: string) => [{ label: 'Website', url, type: 'website' }]

// ── Page seeds: images by name, blocks for existing pages ─────────────────────

const isMediaRef = (v: unknown): v is { $media: SeedMediaKey } =>
  Boolean(v && typeof v === 'object' && '$media' in (v as object))

/** File names of all images a seed block refers to, at any depth. */
const mediaKeysOf = (value: unknown): SeedMediaKey[] => {
  if (isMediaRef(value)) return [value.$media]
  if (Array.isArray(value)) return value.flatMap(mediaKeysOf)
  if (value && typeof value === 'object') return Object.values(value).flatMap(mediaKeysOf)
  return []
}

/** Replaces every image reference by its media id and drops the seed-only `_insert` and `_replaces`. */
const withMediaIds = (value: unknown, ids: Partial<Record<SeedMediaKey, number>>, lenient = false): unknown => {
  if (isMediaRef(value)) {
    const id = ids[value.$media]
    if (id) return id
    // Replaced blocks keep the images of their existing rows — those need no upload.
    if (lenient) return null
    throw new Error(`Seed: Bild „${value.$media}“ wird gebraucht, wurde aber nicht angelegt.`)
  }
  // Rich text is finished data — nothing to resolve inside.
  if (isRichText(value)) return value
  if (Array.isArray(value)) return value.map((v) => withMediaIds(v, ids, lenient))
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => k !== '_insert' && k !== '_replaces')
        .map(([k, v]) => [k, withMediaIds(v, ids, lenient)]),
    )
  }
  return value
}

/**
 * Images a replaced block needs uploaded: only those of list rows the page does
 * not have yet (e.g. the third hub tile). Existing rows keep their images, so a
 * placeholder replaced in the admin is not uploaded again.
 */
const replaceMediaKeys = (b: BlockSeed, row: Obj): SeedMediaKey[] =>
  Object.entries(b).flatMap(([k, v]) => {
    if (k === '_replaces' || k === '_insert') return []
    if (Array.isArray(v)) {
      const have = Array.isArray(row[k]) ? (row[k] as unknown[]).length : 0
      return v.slice(have).flatMap(mediaKeysOf)
    }
    return mediaKeysOf(v)
  })

/**
 * Guards for the page seeds, checked before anything is written:
 *  - a legacy rule matches rows by block type (fillRowsByKey) — with two blocks
 *    of that type on the page it would give both the text of the first;
 *  - `_insert` identifies a block by its type, so a page takes one per type, and
 *    no other block of that type;
 *  - inserting the marked blocks into the rest of the layout must give exactly
 *    the seed order: a new database and an existing one end up the same.
 */
function assertPageSeeds() {
  for (const page of PAGES) {
    const types = page.layout.map((b) => b.blockType as string)
    const count = (type: string) => types.filter((t) => t === type).length
    for (const type of new Set([
      ...Object.keys(LEGACY_BLOCK_HEADINGS[page.slug] ?? {}),
      ...Object.keys(LEGACY_BLOCK_TEXTS[page.slug] ?? {}),
      ...Object.keys(LEGACY_BLOCK_KICKERS[page.slug] ?? {}),
    ])) {
      if (count(type) > 1) throw new Error(`Seed ${page.slug}: Altwert-Regel für „${type}“, der Blocktyp kommt aber ${count(type)}× vor.`)
    }
    for (const b of page.layout.filter((x) => x._replaces)) {
      for (const old of b._replaces!) {
        if (old.blockType !== b.blockType) throw new Error(`Seed ${page.slug}: „_replaces“ an „${b.blockType}“ nennt einen Block vom Typ „${old.blockType}“.`)
        if (sameBlockContent(withMediaIds(b, new Proxy({}, { get: () => 1 })), old)) {
          throw new Error(`Seed ${page.slug}: „_replaces“ an „${b.blockType}“ – alte und neue Fassung sind gleich.`)
        }
      }
    }
    const marked = page.layout.filter((b) => b._insert)
    if (marked.length === 0) continue
    for (const b of marked) {
      if (count(b.blockType) > 1) throw new Error(`Seed ${page.slug}: „_insert“ an „${b.blockType}“, der Blocktyp kommt aber ${count(b.blockType)}× vor.`)
    }
    const rest = page.layout.filter((b) => !b._insert) as unknown as Obj[]
    const plan = insertBlocks(rest, marked.map((b) => ({ block: b as unknown as Obj, at: b._insert! })))
    const order = ((plan.patch.layout as Obj[] | undefined) ?? rest).map((b) => b.blockType)
    if (order.join() !== types.join()) {
      throw new Error(`Seed ${page.slug}: Anker ergeben ${order.join(' › ')}, die Seed-Reihenfolge ist ${types.join(' › ')}.`)
    }
  }
}

/**
 * Brand rules beyond plain fields: legacy link rows and legacy description
 * paragraphs. An empty link list is filled by planFill (links are part of the
 * create data); here only rows with an invented URL are removed or replaced.
 */
function brandCustom(slug: string, url: string | null) {
  return (current: Obj, locale: SeedLocale): Plan => {
    const plan = emptyPlan()

    const description = current.description
    if (isRichText(description)) {
      const legacyParas = [LEGACY_PLACEHOLDER_PARAGRAPH[locale], LEGACY_BRAND_DESCRIPTIONS[slug]?.[locale]].filter(
        Boolean,
      )
      const children = description.root.children
      const kept = children.filter((node) => !legacyParas.includes(nodeText(node).trim()))
      if (kept.length !== children.length) {
        const next = kept.some((n) => nodeText(n).trim() !== '')
          ? { ...description, root: { ...description.root, children: kept } }
          : null
        plan.patch.description = next
        plan.legacy.push({ field: 'description', from: display(description), to: next ? display(next) : null })
      }
    }

    if (locale === 'de') {
      const rows = Array.isArray(current.links) ? (current.links as Obj[]) : []
      const kept = rows.filter((r) => !isLegacyUrl(r.url))
      for (const r of rows.filter((row) => isLegacyUrl(row.url))) {
        plan.legacy.push({ field: 'links', from: String(r.url), to: kept.length === 0 && url ? url : null })
      }
      if (kept.length !== rows.length) {
        plan.patch.links = kept.length === 0 && url ? websiteLink(url) : kept
      }
    }
    return plan
  }
}

/** Same list, same questions and answers (row ids and empty rows aside). */
const sameRows = (have: unknown, want: unknown[] | undefined, pick: (r: Obj) => unknown) =>
  JSON.stringify((Array.isArray(have) ? (have as Obj[]) : []).map(pick)) === JSON.stringify((want ?? []).map((w) => pick(w as Obj)))

/**
 * The Flensburg page still shows only seed text in its older template (fields of
 * PR #11/#16, unchanged or empty)? Only then it gets its sections — they replace
 * that template on the page, and a text written by hand would disappear behind them.
 */
function olderTemplateUntouched(doc: Obj): boolean {
  const seed = LOCATIONS.find((l) => l.slug === 'flensburg')
  if (!seed) return false
  const same = (have: unknown, want: unknown) => isEmptyValue(have) || have === want
  return (
    same(doc.introHeading, seed.introHeading) &&
    same(doc.intro, seed.intro) &&
    same(doc.visitInfo, seed.visitInfo) &&
    (isEmptyValue(doc.highlights) || sameRows(doc.highlights, seed.highlights?.map((item) => ({ item })), (r) => r.item)) &&
    (isEmptyValue(doc.faq) || sameRows(doc.faq, seed.faq, (r) => [r.question, r.answer]))
  )
}

const isEmptyValue = (v: unknown) => v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)

/**
 * Region pages (src/seed/regions.ts): first the web design pages (the regions),
 * then their neighbours, then the service pages below them. Fill-only like the
 * rest — an existing page only gets empty fields; Flensburg's title, H1 and lead
 * of PR #16 count as legacy values (LEGACY_FLENSBURG).
 */
async function seedRegionPages(payload: Payload, summary: SeedSummary) {
  const s = (summary.locations ??= newSummary())
  const find = async (where: Record<string, unknown>) =>
    (
      await payload.find({
        collection: 'locations',
        where: where as never,
        locale: 'de',
        fallbackLocale: false,
        depth: 0,
        limit: 1,
        draft: true,
        pagination: false,
      })
    ).docs[0] as unknown as Obj | undefined

  // The portrait of the closing band — only uploaded when a page gets its sections in this run.
  let portraitId: number | undefined
  const portrait = async () =>
    (portraitId ??= await ensureMedia(
      payload,
      {
        filename: 'stephan-beau.webp',
        filePath: path.join(PUBLIC_DIR, ...SEED_MEDIA['stephan-beau.webp'].dir, 'stephan-beau.webp'),
        alt: SEED_MEDIA['stephan-beau.webp'].alt,
        credit: SEED_MEDIA['stephan-beau.webp'].credit,
      },
      summary,
    ))
  const layoutOf = async (page: RegionSeed) => withMediaIds(page.layout, { 'stephan-beau.webp': await portrait() }) as Obj[]

  const regionIds: Partial<Record<keyof typeof REGIONS, number>> = {}
  for (const page of REGION_PAGES) {
    const region = REGIONS[page.region]
    const isRegion = page.serviceType === 'webdesign'
    const parentId = isRegion ? undefined : regionIds[page.region]
    if (!isRegion && !parentId) {
      s.skipped.push(`${page.key} (Region ${page.region} fehlt)`)
      continue
    }
    const where = isRegion
      ? { and: [{ slug: { equals: page.key } }, { serviceType: { equals: 'webdesign' } }] }
      : { and: [{ parent: { equals: parentId } }, { serviceType: { equals: page.serviceType } }] }
    const existing = await find(where)

    // Sections only where the page has none yet; on Flensburg only while its
    // older template is untouched (otherwise nothing changes — reported).
    const writesLayout = !existing || isEmptyValue(existing.layout)
    if (existing && writesLayout && page.key === 'flensburg' && !olderTemplateUntouched(existing)) {
      s.skipped.push('flensburg (älterer Aufbau von Hand geändert – nicht umgestellt, Anleitung im PR)')
      regionIds[page.region] = existing.id as number
      continue
    }

    const doc = await upsertDoc(
      payload,
      'locations',
      {
        key: page.key,
        where: where as never,
        status: 'published',
        data: {
          de: {
            title: page.title,
            slug: page.key,
            place: region.place,
            ...(isRegion ? { region: region.region, areaType: region.areaType } : { parent: parentId }),
            serviceType: page.serviceType,
            // German only (R5). On an existing page (Flensburg: false since the start)
            // a checkbox is never "empty" — this only applies to new pages.
            germanOnly: true,
            meta: page.meta,
            headline: page.headline,
            lead: page.lead,
            ...(writesLayout ? { layout: await layoutOf(page) } : {}),
          },
        },
        legacy: (field, value) =>
          page.key === 'flensburg' &&
          (field === 'title' || field === 'headline' || field === 'lead') &&
          LEGACY_FLENSBURG[field].includes(value as string),
      },
      summary,
    )
    if (doc && isRegion) regionIds[page.region] = doc.id as number
  }

  // Neighbours ("Auch in der Nähe"): only while the list is empty — the admin may extend it.
  for (const [slug, region] of Object.entries(REGIONS) as [keyof typeof REGIONS, (typeof REGIONS)[keyof typeof REGIONS]][]) {
    const id = regionIds[slug]
    const nearby = region.nearby.map((n) => regionIds[n]).filter((x): x is number => Boolean(x))
    if (!id || nearby.length === 0) continue
    await upsertDoc(
      payload,
      'locations',
      { key: `${slug} (Auch in der Nähe)`, where: { id: { equals: id } }, createIfMissing: false, data: { de: { nearby } } },
      summary,
    )
  }
}

export async function runSeed(payload: Payload): Promise<SeedSummary> {
  const summary: SeedSummary = {}

  // ── Media (trust badges, byte-identical files from public/brand/trust) ────────
  const media: Record<keyof typeof TRUST_MEDIA, number> = { sh: 0, erecht24: 0 }
  for (const key of Object.keys(TRUST_MEDIA) as (keyof typeof TRUST_MEDIA)[]) {
    const m = TRUST_MEDIA[key]
    media[key] = await ensureMedia(
      payload,
      { filename: m.filename, filePath: path.join(TRUST_DIR, m.filename), alt: m.alt, credit: m.credit },
      summary,
    )
  }

  // ── Services ──────────────────────────────────────────────────────────────────
  // Services other services point to ("Danach"-Karte) are handled first.
  const serviceIds: Record<string, number> = {}
  const referenced = new Set(Object.values(SERVICE_CONTENT).map((c) => c.aftercare?.service).filter(Boolean))
  const serviceOrder = [...SERVICES].sort((a, b) => Number(referenced.has(b.slug)) - Number(referenced.has(a.slug)))
  for (const s of serviceOrder) {
    const content = SERVICE_CONTENT[s.slug]
    const packages = s.packages.map((p) => ({
      name: p.name,
      kicker: content?.packages[p.name]?.kicker,
      display: content?.packages[p.name]?.display ?? 'card',
      description: content?.packages[p.name]?.description,
      price: p.price,
      priceIsFrom: p.priceIsFrom,
      unit: p.unit,
      term: p.term,
      includes: p.includes.map((item) => ({ item })),
    }))
    const aftercareId = content?.aftercare ? serviceIds[content.aftercare.service] : undefined
    const doc = await upsertDoc(
      payload,
      'services',
      {
        key: s.slug,
        where: { slug: { equals: s.slug } },
        status: RETIRED_SERVICES.includes(s.slug) ? 'draft' : 'published',
        data: {
          de: {
            title: s.title,
            slug: s.slug,
            shortDescription: s.shortDescription,
            order: s.order,
            packages,
            ...(content
              ? {
                  shortLabel: content.shortLabel,
                  meta: content.meta,
                  teaser: content.teaser,
                  headline: content.headline,
                  promise: content.promise,
                  deliverables: {
                    heading: content.deliverables.heading,
                    text: content.deliverables.text,
                    items: content.deliverables.items.map((item) => ({ item })),
                  },
                  aftercare: aftercareId ? { service: aftercareId, packageName: content.aftercare!.packageName } : undefined,
                  steps: content.steps,
                  faq: content.faq,
                  inHouse: content.inHouse
                    ? { ...content.inHouse, items: content.inHouse.items.map((item) => ({ item })) }
                    : undefined,
                  cta: { heading: content.cta.heading },
                }
              : {}),
          },
        },
        // Legacy service copy (e.g. Druck & Werbemittel before 23.09.): exact old
        // strings, or an item list that still equals the old list as a whole.
        legacy: (field, value) =>
          (LEGACY_SERVICE_TEXTS[s.slug] ?? []).some(
            (l) =>
              l.field === field &&
              l.values.some((v) =>
                Array.isArray(v)
                  ? Array.isArray(value) &&
                    JSON.stringify((value as Obj[]).map((r) => r.item)) === JSON.stringify(v)
                  : v === value,
              ),
          ),
        // Existing packages: fill new sub-fields per package (matched by name),
        // replace legacy terms and reword legacy items — prices and everything
        // else stay untouched. Then retired packages leave (Nachtrag 1) — on top of
        // the same rows, so both travel in ONE patch of `packages`.
        custom: (current, locale) => {
          if (locale !== 'de') return emptyPlan()
          const filled = fillRowsByKey(
                current.packages,
                packages.map(({ name, kicker, description, display, term }) => ({ name, kicker, description, display, term })),
                'packages',
                'name',
                locale,
                (field, value) => {
                  const name = /^packages\[(.+)\]\.term$/.exec(field)?.[1]
                  return Boolean(name && (LEGACY_PACKAGE_TERMS[name] ?? []).includes(value as string))
                },
                (row, _want, plan, path) => {
                  const items = Array.isArray(row.includes) ? (row.includes as Obj[]) : []
                  // A whole item list that still equals an old seed list is replaced.
                  const texts = items.map((it) => String(it.item))
                  const oldLists = LEGACY_PACKAGE_INCLUDES[String(row.name)] ?? []
                  const fresh = packages.find((p) => p.name === row.name)?.includes
                  if (fresh && oldLists.some((l) => JSON.stringify(l) === JSON.stringify(texts))) {
                    plan.legacy.push({
                      field: `${path}.includes`,
                      from: texts.join(' / '),
                      to: fresh.map((f) => f.item).join(' / '),
                    })
                    return { ...row, includes: fresh }
                  }
                  let changed = false
                  const next = items.map((it) => {
                    const replacement = LEGACY_PACKAGE_ITEMS[String(it.item)]
                    if (!replacement) return it
                    changed = true
                    plan.legacy.push({ field: `${path}.includes`, from: String(it.item), to: replacement })
                    return { ...it, item: replacement }
                  })
                  return changed ? { ...row, includes: next } : row
                },
              )
          const retired = removeRetiredRows(filled.patch.packages ?? current.packages, RETIRED_PACKAGES[s.slug], 'packages')
          for (const name of retired.edited) {
            ;(summary.services ??= newSummary()).skipped.push(`${s.slug} (Paket ${name} von Hand geändert – nicht entfernt)`)
          }
          return {
            patch: { ...filled.patch, ...retired.patch },
            filled: filled.filled,
            legacy: [...filled.legacy, ...retired.legacy],
          }
        },
      },
      summary,
    )
    if (doc) serviceIds[s.slug] = doc.id as number
  }

  // ── Retired services (03.12.2026): unpublished, never deleted ─────────────────
  // Shopify-Shops belongs to the Beau·Vollertsen GbR since 01.12.2026. A deleted
  // service would come back with the next run (rule 1), so it stays as a draft —
  // menu, footer, tiles, price table, contact form, sitemap and JSON-LD only read
  // published services. Reported like a legacy value. Note: published again by
  // hand, the next run takes it offline again — remove it from RETIRED_SERVICES first.
  for (const slug of RETIRED_SERVICES) {
    const { docs } = await payload.find({
      collection: 'services',
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
      depth: 0,
      limit: 1,
      pagination: false,
    })
    if (!docs[0]) continue
    await payload.update({ collection: 'services', id: docs[0].id, depth: 0, data: { _status: 'draft' } })
    ;(summary.services ??= newSummary()).legacyReplaced.push({
      doc: slug,
      field: 'Status (Leistung zurückgezogen)',
      from: 'veröffentlicht',
      to: 'Entwurf',
    })
  }

  // ── Guide taxonomy ───────────────────────────────────────────────────────────
  for (const [i, c] of CATEGORIES.entries()) {
    await upsertDoc(
      payload,
      'categories',
      { key: c.slug, where: { slug: { equals: c.slug } }, data: { de: { title: c.title, slug: c.slug, order: i + 1, noindex: true } } },
      summary,
    )
  }
  for (const a of AUTHORS) {
    await upsertDoc(
      payload,
      'authors',
      { key: a.slug, where: { slug: { equals: a.slug } }, data: { de: { name: a.name, slug: a.slug, role: a.role, aboutPath: a.aboutPath } } },
      summary,
    )
  }

  // ── Brands ────────────────────────────────────────────────────────────────────
  const { docs: existingBrands } = await payload.find({ collection: 'brands', depth: 0, limit: 100, pagination: false })
  const legacyOrderIntact =
    existingBrands.length > 0 &&
    existingBrands.every((b) => b.slug && LEGACY_BRAND_ORDER[b.slug] === b.order)
  for (const b of BRANDS) {
    const legacyTagline = LEGACY_BRAND_TAGLINES[b.slug]
    await upsertDoc(
      payload,
      'brands',
      {
        key: b.slug,
        where: { slug: { equals: b.slug } },
        createIfMissing: b.create,
        data: {
          de: {
            name: b.name,
            slug: b.slug,
            status: b.status,
            tagline: b.tagline,
            order: b.order,
            category: b.category,
            links: b.url ? websiteLink(b.url) : undefined,
          },
          // Only clears legacy claims; new en/da claims come with the translations.
          ...(legacyTagline ? { en: { tagline: null }, da: { tagline: null } } : {}),
        },
        legacy: (field, value, locale) =>
          (field === 'name' && (LEGACY_BRAND_NAMES[b.slug] ?? []).includes(value as string)) ||
          (field === 'order' && legacyOrderIntact && LEGACY_BRAND_ORDER[b.slug] === value) ||
          (field === 'tagline' && legacyTagline?.[locale] === value) ||
          (field === 'tagline' && locale === 'de' && (LEGACY_BRAND_TAGLINES_REDESIGN[b.slug] ?? []).includes(value as string)),
        custom: brandCustom(b.slug, b.url),
      },
      summary,
    )
  }

  // ── Cases ─────────────────────────────────────────────────────────────────────
  const caseIds: Record<string, number> = {}
  for (const c of CASES) {
    const caseDoc = await upsertDoc(
      payload,
      'cases',
      {
        key: c.slug,
        where: { slug: { equals: c.slug } },
        status: c.status,
        data: {
          de: {
            client: c.client,
            slug: c.slug,
            industry: c.industry,
            place: c.place,
            url: c.url,
            chips: c.chips.map((label) => ({ label })),
            services: c.services.map((slug) => serviceIds[slug]).filter(Boolean),
            hasDetailPage: c.hasDetailPage,
            featuredOnHome: c.featuredOnHome,
            order: c.order,
            releaseDate: RELEASE.date,
            releaseNote: RELEASE.note,
            ...(c.detail
              ? { summary: c.detail.summary, solution: rt([c.detail.solution]), result: rt([c.detail.result]) }
              : {}),
          },
        },
        // Reworded chips: only the chip row itself is replaced, the rest stays.
        custom: (current, locale) => {
          const map = LEGACY_CASE_CHIPS[c.slug]
          const plan = emptyPlan()
          if (locale !== 'de' || !map || !Array.isArray(current.chips)) return plan
          let changed = false
          const next = (current.chips as Obj[]).map((row) => {
            const to = map[String(row.label)]
            if (!to) return row
            changed = true
            plan.legacy.push({ field: 'chips', from: String(row.label), to })
            return { ...row, label: to }
          })
          if (changed) plan.patch.chips = next
          return plan
        },
      },
      summary,
    )
    if (caseDoc) caseIds[c.slug] = caseDoc.id as number
  }

  // ── Local landing pages ──────────────────────────────────────────────────────
  for (const l of LOCATIONS) {
    await upsertDoc(
      payload,
      'locations',
      {
        key: l.slug,
        where: { slug: { equals: l.slug } },
        status: l.status,
        data: {
          de: {
            title: l.title,
            slug: l.slug,
            place: l.place,
            region: l.region,
            headline: l.headline,
            lead: l.lead,
            introHeading: l.introHeading,
            intro: l.intro,
            highlights: l.highlights?.map((item) => ({ item })),
            localReference: l.regionalNote ? { type: 'regional', regionalNote: l.regionalNote } : undefined,
            cases: l.cases?.map((slug) => caseIds[slug]).filter(Boolean),
            visitInfo: l.visitInfo,
            distance: l.distance,
            faq: l.faq,
          },
        },
        // FAQ list of an earlier seed: replaced only while it is exactly that list.
        legacy: (field, value) =>
          field === 'faq' &&
          Array.isArray(value) &&
          (LEGACY_LOCATION_FAQ[l.slug] ?? []).some(
            (old) =>
              JSON.stringify((value as Obj[]).map((r) => [r.question, r.answer])) ===
              JSON.stringify(old.map((r) => [r.question, r.answer])),
          ),
      },
      summary,
    )
  }

  // ── Region pages, wave 1 (03.12.2026): Flensburg and Angeln, four pages each ──
  await seedRegionPages(payload, summary)

  // ── Engagements (photos stay empty until real ones exist) ────────────────────
  for (const e of ENGAGEMENTS) {
    await upsertDoc(
      payload,
      'engagements',
      {
        key: e.institution,
        where: { institution: { equals: e.institution } },
        data: { de: { institution: e.institution, place: e.place, kind: e.kind, order: e.order, visible: true } },
      },
      summary,
    )
  }

  // ── Globals ───────────────────────────────────────────────────────────────────
  await fillGlobal(
    payload,
    {
      slug: 'site-settings',
      data: { de: SITE_SETTINGS },
      legacy: (field, value) =>
        (field === 'siteName' && LEGACY_SITE_NAME.includes(value as string)) ||
        // Hourly rate of the first seed → 110 € (since 07.10.2026, Nachtrag 1).
        (field === 'company.hourlyRate' && LEGACY_HOURLY_RATE.includes(value as number)) ||
        // The areas as the earlier seed wrote them (all rows, same order) → + Kreis Schleswig-Flensburg.
        (field === 'company.areaServed' &&
          Array.isArray(value) &&
          LEGACY_AREA_SERVED.some((old) => JSON.stringify((value as Obj[]).map((r) => r.name)) === JSON.stringify(old))),
    },
    summary,
  )

  await fillGlobal(
    payload,
    {
      slug: 'navigation',
      data: {
        de: {
          header: NAV_HEADER.map((n) => ({ label: n.de, href: n.href })),
          footerLegal: NAV_FOOTER_LEGAL.map((n) => ({ label: n.de, href: n.href })),
        },
      },
      custom: (current, locale) =>
        locale === 'de'
          ? emptyPlan()
          : mergePlans(
              fillRowLabels(current.header, NAV_HEADER.map((n) => n[locale]), 'header'),
              fillRowLabels(current.footerLegal, NAV_FOOTER_LEGAL.map((n) => n[locale]), 'footerLegal'),
            ),
    },
    summary,
  )

  await fillGlobal(
    payload,
    {
      slug: 'trust',
      data: {
        de: {
          badges: [
            { name: TRUST_MEDIA.sh.name, href: TRUST_MEDIA.sh.href, image: media.sh },
            {
              name: TRUST_MEDIA.erecht24.name,
              href: TRUST_MEDIA.erecht24.href,
              image: media.erecht24,
              caption: TRUST_MEDIA.erecht24.caption,
            },
          ],
          serverNote: TRUST_SERVER_NOTE.de,
          googleReviews: { show: false },
        },
        en: { serverNote: TRUST_SERVER_NOTE.en },
        da: { serverNote: TRUST_SERVER_NOTE.da },
      },
      // Badge captions (Paket 2) for badges that already exist.
      custom: (current, locale) =>
        locale !== 'de'
          ? emptyPlan()
          : fillRowsByKey(
              current.badges,
              [{ name: TRUST_MEDIA.erecht24.name, caption: TRUST_MEDIA.erecht24.caption }],
              'badges',
              'name',
              locale,
            ),
    },
    summary,
  )

  // ── Pages (start, agentur, kontakt, …, offer pages) ─────────────────────────
  assertPageSeeds()

  // What exists decides what this run writes: a whole layout (new page, or one
  // without blocks) or only the blocks marked `_insert` whose type the page lacks.
  const { docs: existingPages } = await payload.find({
    collection: 'pages',
    where: { slug: { in: PAGES.map((p) => p.slug) } },
    locale: 'de',
    fallbackLocale: false,
    depth: 0,
    limit: PAGES.length,
    draft: true,
    pagination: false,
  })
  const haveLayout = new Map(existingPages.map((p) => [p.slug, (p.layout ?? []) as unknown as Obj[]]))
  const writesAll = (page: PageSeed) => (haveLayout.get(page.slug) ?? []).length === 0
  const dueBlocks = (page: PageSeed): BlockSeed[] => {
    if (writesAll(page)) return page.layout
    const have = haveLayout.get(page.slug)!
    return page.layout.filter(
      (b) =>
        (b._insert && !have.some((row) => row.blockType === b.blockType)) ||
        (b._replaces && have.some((row) => b._replaces!.some((old) => sameBlockContent(row, old)))),
    )
  }

  // Images only for blocks written in this run. Once a page stands, its images
  // belong to the admin: a placeholder that was replaced or deleted there must
  // not come back with the next run.
  const seedMedia: Partial<Record<SeedMediaKey, number>> = {}
  const neededMedia = (page: PageSeed): SeedMediaKey[] =>
    dueBlocks(page).flatMap((b) => {
      if (writesAll(page) || !b._replaces) return mediaKeysOf(b)
      const row = haveLayout.get(page.slug)!.find((r) => b._replaces!.some((old) => sameBlockContent(r, old)))
      return row ? replaceMediaKeys(b, row) : []
    })
  for (const key of new Set(PAGES.flatMap(neededMedia))) {
    const m = SEED_MEDIA[key]
    seedMedia[key] = await ensureMedia(
      payload,
      { filename: key, filePath: path.join(PUBLIC_DIR, ...m.dir, key), alt: m.alt, credit: m.credit },
      summary,
    )
  }

  /** Seed block → Payload data: service slugs and image names become ids, plain paragraphs rich text. */
  const toBlock = (b: BlockSeed, lenient = false): Obj => {
    let block: Obj = b
    if (b.blockType === 'hero' && b.checks) {
      block = {
        ...b,
        checks: b.checks
          .map((c) => (c.kind === 'service' ? { kind: 'service', service: serviceIds[c.service] } : c))
          .filter((c) => c.kind === 'text' || (c as { service?: number }).service),
      }
    }
    if (b.blockType === 'textImage') block = { ...b, body: rt(b.body) }
    return withMediaIds(block, seedMedia, lenient) as Obj
  }

  const pageIds: Record<string, number> = {}
  for (const page of PAGES) {
    const due = dueBlocks(page)
    const pageDoc = await upsertDoc(
      payload,
      'pages',
      {
        key: page.slug,
        where: { slug: { equals: page.slug } },
        status: 'published',
        data: {
          // The layout only where it is written as a whole; an existing one is never compared.
          de: { title: page.title, slug: page.slug, meta: page.meta, ...(writesAll(page) ? { layout: page.layout.map((b) => toBlock(b)) } : {}) },
        },
        legacy: (field, value, locale) => locale === 'de' && (LEGACY_PAGE_META[page.slug]?.[field] ?? []).includes(value as string),
        custom: (current, locale) => {
          if (locale !== 'de') return emptyPlan()
          // 1. Reworded block headings, kickers and texts of existing pages (matched by block type).
          const legacyHeadings = LEGACY_BLOCK_HEADINGS[page.slug] ?? {}
          const legacyTexts = LEGACY_BLOCK_TEXTS[page.slug] ?? {}
          const legacyKickers = LEGACY_BLOCK_KICKERS[page.slug] ?? {}
          const desired = page.layout
            .filter((b) => b.blockType in legacyHeadings || b.blockType in legacyTexts || b.blockType in legacyKickers)
            .map((b) => {
              const block = b as { blockType: string; heading?: string; text?: string; kicker?: string }
              return {
                blockType: block.blockType,
                ...(block.blockType in legacyHeadings ? { heading: block.heading } : {}),
                ...(block.blockType in legacyTexts ? { text: block.text } : {}),
                ...(block.blockType in legacyKickers ? { kicker: block.kicker } : {}),
              }
            })
          const isLegacy = (field: string, value: unknown, legacy: Record<string, string[]>, suffix: string) =>
            field.endsWith(suffix) && Object.values(legacy).some((list) => list.includes(value as string))
          const reworded =
            desired.length === 0
              ? emptyPlan()
              : fillRowsByKey(
                  current.layout,
                  desired,
                  'layout',
                  'blockType',
                  locale,
                  (field, value) =>
                    isLegacy(field, value, legacyHeadings, '.heading') ||
                    isLegacy(field, value, legacyTexts, '.text') ||
                    isLegacy(field, value, legacyKickers, '.kicker'),
                )
          // 2. Whole blocks still holding an earlier seed version (fill.ts, rule 5).
          const replaced = writesAll(page)
            ? emptyPlan()
            : replaceBlocks(
                reworded.patch.layout ?? current.layout,
                due
                  .filter((b) => b._replaces)
                  .map((b) => ({ block: toBlock(b, true), replaces: b._replaces as unknown as Obj[] })),
              )
          // 3. New blocks for an existing page (fill.ts, rule 4) — on top of the rows
          //    from steps 1 and 2, so all changes travel in ONE layout patch
          //    (mergePlans would drop one of two patches of the same field).
          const inserted = writesAll(page)
            ? emptyPlan()
            : insertBlocks(
                replaced.patch.layout ?? reworded.patch.layout ?? current.layout,
                due.filter((b) => b._insert).map((b) => ({ block: toBlock(b), at: b._insert ?? [] })),
                'layout',
                // With unpublished changes the update only reaches the draft, not the live page.
                current._status === 'draft' ? ', nur im Entwurf – Seite hat unveröffentlichte Änderungen' : '',
              )
          return {
            patch: { ...reworded.patch, ...replaced.patch, ...inserted.patch },
            filled: [...reworded.filled, ...inserted.filled],
            legacy: [...reworded.legacy, ...replaced.legacy],
          }
        },
      },
      summary,
    )
    if (pageDoc) pageIds[page.slug] = pageDoc.id as number
  }

  // ── Pointer boxes on services to offer pages (need the page ids) ─────────────
  for (const [slug, h] of Object.entries(SERVICE_HIGHLIGHTS)) {
    const pageId = pageIds[h.page]
    if (!pageId) continue
    await upsertDoc(
      payload,
      'services',
      {
        key: `${slug} (Hinweis-Kasten)`,
        where: { slug: { equals: slug } },
        createIfMissing: false,
        data: { de: { highlight: { page: pageId, kicker: h.kicker, heading: h.heading, text: h.text, linkLabel: h.linkLabel } } },
      },
      summary,
    )
  }

  // ── Translations (da complete, en core pages) — after everything they refer to ─
  await fillTranslations(payload, summary)

  return summary
}

/** Human-readable summary for the CLI. */
export function formatSummary(summary: SeedSummary): string {
  const lines: string[] = []
  for (const [collection, s] of Object.entries(summary)) {
    lines.push(
      `${collection}: angelegt ${s.created.length} · ergänzt ${s.filled.length} · übersprungen ${s.skipped.length} · Altwert ersetzt ${s.legacyReplaced.length}`,
    )
    for (const x of s.skipped.filter(
      (k) => k.includes('deutscher Text geändert') || k.includes('Dokument fehlt') || k.includes('Block fehlt'),
    )) {
      lines.push(`  ↳ nicht übersetzt: ${x}`)
    }
    for (const x of s.skipped.filter((k) => k.includes('nicht umgestellt') || k.includes('nicht entfernt') || k.includes('(Region '))) {
      lines.push(`  ↳ nicht geändert: ${x}`)
    }
    for (const x of s.filledFields.filter(isInsertedBlock)) {
      lines.push(`  ↳ Block eingefügt: ${x}`)
    }
    for (const l of s.legacyReplaced) {
      lines.push(`  ↳ Altwert ersetzt: ${l.doc} · ${l.field}${l.locale ? ` (${l.locale})` : ''}: „${l.from}“ → ${l.to === null ? '(geleert)' : `„${l.to}“`}`)
    }
  }
  return lines.join('\n')
}
