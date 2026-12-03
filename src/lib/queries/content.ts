import type { Where } from 'payload'
import { cache } from 'react'

import type { Case, Category, Engagement, Location, Page, Post, Service } from '@/payload-types'
import { getPayloadClient } from '@/lib/getPayload'
import { toPayloadLocale, type Locale } from '@/lib/locale'
import { isOfferPageSlug, OFFER_PAGE_SLUGS, OFFER_PAGES, offerPageAvailable, type OfferPageSlug } from '@/lib/offerPages'
import { REGION_SERVICES, regionPath, type RegionService } from '@/lib/regionServices'

// Page/section data. The Local API bypasses access control, so every query
// filters on published state itself — drafts never reach the frontend.

const opts = (locale: Locale) => ({
  locale: toPayloadLocale(locale),
  fallbackLocale: toPayloadLocale('de'),
})

const published = { _status: { equals: 'published' } } as const

export const getPageBySlug = cache(async (slug: string, locale: Locale): Promise<Page | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ slug: { equals: slug } }, published] },
    depth: 1,
    limit: 1,
    ...opts(locale),
  })
  return docs[0] ?? null
})

export const getServiceBySlug = cache(async (slug: string, locale: Locale): Promise<Service | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'services',
    where: { and: [{ slug: { equals: slug } }, published] },
    depth: 1,
    limit: 1,
    ...opts(locale),
  })
  return docs[0] ?? null
})

export const getFeaturedCases = cache(async (locale: Locale): Promise<Case[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cases',
    where: { and: [{ featuredOnHome: { equals: true } }, published] },
    sort: 'order',
    depth: 1,
    limit: 12,
    ...opts(locale),
  })
  return docs
})

export const getCasesByIds = cache(async (ids: number[], locale: Locale): Promise<Case[]> => {
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cases',
    where: { and: [{ id: { in: ids } }, published] },
    sort: 'order',
    depth: 1,
    limit: ids.length,
    ...opts(locale),
  })
  return docs
})

export const getCasesForService = cache(async (serviceId: number, locale: Locale): Promise<Case[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cases',
    where: { and: [{ services: { contains: serviceId } }, published] },
    sort: 'order',
    depth: 1,
    limit: 12,
    ...opts(locale),
  })
  return docs
})

export const getVisibleEngagements = cache(async (locale: Locale): Promise<Engagement[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'engagements',
    where: { visible: { equals: true } },
    sort: 'order',
    depth: 1,
    limit: 20,
    ...opts(locale),
  })
  return docs
})

/** Published guide articles whose publication date has arrived (future date = scheduled). */
export const getLatestPosts = cache(async (locale: Locale, limit = 3): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [published, { publishedAt: { less_than_equal: new Date().toISOString() } }] },
    sort: '-publishedAt',
    depth: 1,
    limit,
    ...opts(locale),
  })
  return docs
})

export const getPostsByIds = cache(async (ids: number[], locale: Locale): Promise<Post[]> => {
  if (ids.length === 0) return []
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: {
      and: [{ id: { in: ids } }, published, { publishedAt: { less_than_equal: new Date().toISOString() } }],
    },
    depth: 1,
    limit: ids.length,
    ...opts(locale),
  })
  return docs
})

/** Relationship values arrive as id or populated doc depending on depth. */
export const idOf = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' && 'id' in v ? Number((v as { id: unknown }).id) : null

export const getPublishedCases = cache(async (locale: Locale): Promise<Case[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cases',
    where: published,
    sort: 'order',
    depth: 1,
    limit: 100,
    ...opts(locale),
  })
  return docs
})

/** Detail pages exist only for published cases flagged hasDetailPage. */
export const getCaseDetail = cache(async (slug: string, locale: Locale): Promise<Case | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'cases',
    where: { and: [{ slug: { equals: slug } }, { hasDetailPage: { equals: true } }, published] },
    depth: 1,
    limit: 1,
    ...opts(locale),
  })
  return docs[0] ?? null
})

// ── Guide (Ratgeber) ─────────────────────────────────────────────────────────
// "Live" = published AND publishedAt reached (future date = scheduled).
const livePost = () => ({ and: [published, { publishedAt: { less_than_equal: new Date().toISOString() } }] })

/** Drives the guide's visibility: menu items, teaser, sitemap entry, indexing. */
/**
 * Offer pages (src/lib/offerPages.ts) that may be linked in this locale: the
 * locale is one of the page's languages and the CMS page is published — before
 * the seed has created it, nothing links to a 404.
 */
export const getOfferPageLinks = cache(
  async (locale: Locale): Promise<{ slug: OfferPageSlug; href: string; label: string }[]> => {
    const slugs = OFFER_PAGE_SLUGS.filter((s) => offerPageAvailable(s, locale))
    if (slugs.length === 0) return []
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      where: { and: [{ slug: { in: slugs } }, published] },
      select: { slug: true, title: true },
      depth: 0,
      limit: slugs.length,
      ...opts(locale),
    })
    // In the order of OFFER_PAGES (hub first), not in the order the database returns them.
    return docs
      .filter((d): d is typeof d & { slug: OfferPageSlug } => isOfferPageSlug(d.slug))
      .sort((a, b) => slugs.indexOf(a.slug) - slugs.indexOf(b.slug))
      .map((d) => ({ slug: d.slug, href: OFFER_PAGES[d.slug].path, label: d.title }))
  },
)

/**
 * Region pages linked in the footer: the web design page of each region,
 * published AND translated into this locale (marker field `title`, read without
 * fallback) — the footer never links a German fallback page under another
 * language. Oldest first: Flensburg, then Angeln, then later waves.
 */
export const getFooterLocations = cache(async (locale: Locale): Promise<{ slug: string; place: string }[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'locations',
    where: { and: [published, { serviceType: { equals: 'webdesign' } }] },
    locale: toPayloadLocale(locale),
    fallbackLocale: false,
    select: { slug: true, place: true, title: true },
    sort: 'createdAt',
    depth: 0,
    limit: 50,
    pagination: false,
  })
  return docs
    .filter((d): d is typeof d & { slug: string } => Boolean(d.slug && d.title?.trim()))
    .map((d) => ({ slug: d.slug, place: d.place }))
})

export type RegionLink = { slug: string; place: string; service: RegionService; path: string }

/**
 * Published region pages of one kind, oldest region first — the region line on
 * the service pages ("Für Betriebe in Flensburg und Angeln: …"). German only:
 * the region pages are.
 */
export const getRegionLinks = cache(async (service: RegionService): Promise<RegionLink[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'locations',
    where: { and: [published, { serviceType: { equals: service } }] },
    locale: 'de',
    fallbackLocale: false,
    select: { slug: true, place: true, serviceType: true, parent: true, createdAt: true, _status: true },
    depth: 1,
    limit: 100,
    pagination: false,
  })
  const links = docs.flatMap((d) => {
    const region = service === 'webdesign' ? d : typeof d.parent === 'object' ? d.parent : null
    if (!region?.slug || (service !== 'webdesign' && region._status !== 'published')) return []
    return [{ link: { slug: region.slug, place: d.place, service, path: regionPath(region.slug, service) }, since: region.createdAt }]
  })
  return links.sort((a, b) => a.since.localeCompare(b.since)).map((l) => l.link)
})

export const hasPublishedPosts = cache(async (): Promise<boolean> => {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({ collection: 'posts', where: livePost() })
  return totalDocs > 0
})

export const getPostBySlug = cache(async (slug: string, locale: Locale): Promise<Post | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ slug: { equals: slug } }, ...livePost().and] },
    depth: 2,
    limit: 1,
    ...opts(locale),
  })
  return docs[0] ?? null
})

export const getLivePosts = cache(async (locale: Locale, categoryId?: number): Promise<Post[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [...livePost().and, ...(categoryId ? [{ category: { equals: categoryId } }] : [])] },
    sort: '-publishedAt',
    depth: 1,
    limit: 200,
    ...opts(locale),
  })
  return docs
})

export const getCategoryBySlug = cache(async (slug: string, locale: Locale): Promise<Category | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    ...opts(locale),
  })
  return docs[0] ?? null
})

export const getCategories = cache(async (locale: Locale): Promise<Category[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'categories', sort: 'order', depth: 0, limit: 50, ...opts(locale) })
  return docs
})

/** Blog standard: category pages stay noindex,follow while thin (< 3 articles). */
export const CATEGORY_MIN_POSTS = 3
export const categoryIndexable = (c: Category, postCount: number) => !c.noindex && postCount >= CATEGORY_MIN_POSTS

/**
 * A published region page: the web design page of a region (/region/<slug>) or
 * one of its service pages (/region/<slug>/<service>). Unknown combinations,
 * drafts and service pages of an unpublished region are null (404).
 */
export const getRegionPage = cache(
  async (regionSlug: string, service: RegionService, locale: Locale): Promise<Location | null> => {
    const payload = await getPayloadClient()
    const where: Where =
      service === 'webdesign'
        ? { and: [{ slug: { equals: regionSlug } }, { serviceType: { equals: 'webdesign' } }, published] }
        : { and: [{ 'parent.slug': { equals: regionSlug } }, { serviceType: { equals: service } }, published] }
    const { docs } = await payload.find({ collection: 'locations', where, depth: 2, limit: 1, ...opts(locale) })
    const page = docs[0] ?? null
    if (page && service !== 'webdesign') {
      const region = typeof page.parent === 'object' ? page.parent : null
      if (region?._status !== 'published') return null
    }
    return page
  },
)

/** Locale-less paths of the published region pages marked "Nur auf Deutsch" (language switcher). */
export const getGermanOnlyRegionPaths = cache(async (): Promise<string[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'locations',
    where: { and: [published, { germanOnly: { equals: true } }] },
    select: { slug: true, serviceType: true, parent: true },
    depth: 1,
    limit: 500,
    pagination: false,
  })
  return docs.flatMap((d) => {
    const service = (d.serviceType ?? 'webdesign') as RegionService
    const regionSlug = service === 'webdesign' ? d.slug : typeof d.parent === 'object' ? d.parent?.slug : null
    return regionSlug ? [regionPath(regionSlug, service)] : []
  })
})

/** The published pages of one region (web design page + service pages): the service tabs. */
export const getRegionSiblings = cache(async (regionId: number): Promise<RegionService[]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'locations',
    where: { and: [published, { or: [{ id: { equals: regionId } }, { parent: { equals: regionId } }] }] },
    select: { serviceType: true },
    depth: 0,
    limit: 10,
    pagination: false,
  })
  const have = new Set(docs.map((d) => d.serviceType ?? 'webdesign'))
  return REGION_SERVICES.filter((s) => have.has(s))
})

/**
 * "Auch in der Nähe": the same service in the neighbouring regions of the
 * region's `nearby` list — only where that page is published.
 */
export const getNearbyRegionPages = cache(
  async (nearbyIds: number[], service: RegionService, locale: Locale): Promise<{ place: string; path: string }[]> => {
    if (nearbyIds.length === 0) return []
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'locations',
      where:
        service === 'webdesign'
          ? { and: [published, { id: { in: nearbyIds } }, { serviceType: { equals: 'webdesign' } }] }
          : { and: [published, { parent: { in: nearbyIds } }, { serviceType: { equals: service } }] },
      select: { slug: true, place: true, parent: true, serviceType: true, _status: true },
      depth: 1,
      limit: 50,
      pagination: false,
      ...opts(locale),
    })
    return nearbyIds.flatMap((id) => {
      const d = docs.find((x) => (service === 'webdesign' ? x.id : typeof x.parent === 'object' ? x.parent?.id : x.parent) === id)
      const region = service === 'webdesign' ? d : d && typeof d.parent === 'object' ? d.parent : null
      if (!d || !region?.slug || region._status !== 'published') return []
      return [{ place: d.place, path: regionPath(region.slug, service) }]
    })
  },
)
