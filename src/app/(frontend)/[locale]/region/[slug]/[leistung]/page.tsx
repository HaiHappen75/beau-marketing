import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { RegionPage } from '@/components/region/RegionPage'
import type { Locale } from '@/lib/locale'
import { cmsMetadata } from '@/lib/pageMeta'
import { getRegionPage } from '@/lib/queries/content'
import { regionLocales } from '@/lib/regionPage'
import { findRedirect } from '@/lib/redirects'
import { isRegionSubpage, regionPath } from '@/lib/regionServices'

// Service page of a region: /region/<ort>/seo, /sea, /werbung (Regionsseiten,
// 03.12.2026). Any other segment, a region without that page, drafts and pages
// marked "Nur auf Deutsch" under /da or /en answer 404.

type Params = { locale: string; slug: string; leistung: string }

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug, leistung } = await props.params
  if (!isRegionSubpage(leistung)) return {}
  const page = await getRegionPage(slug, leistung, locale as Locale)
  if (!page || (page.germanOnly && locale !== 'de')) return {}
  return cmsMetadata({
    locale,
    path: regionPath(slug, leistung),
    meta: page.meta,
    fallbackTitle: page.title,
    fallbackDescription: page.lead,
    available: await regionLocales(page),
  })
}

export default async function RegionServicePage(props: { params: Promise<Params> }) {
  const { locale, slug, leistung } = await props.params
  if (!isRegionSubpage(leistung)) notFound()
  const page = await getRegionPage(slug, leistung, locale as Locale)
  if (!page) {
    const target = await findRedirect(`/${locale}/region/${slug}/${leistung}`)
    if (target) permanentRedirect(target)
    notFound()
  }
  if (page.germanOnly && locale !== 'de') notFound()
  return <RegionPage page={page} service={leistung} locale={locale} available={await regionLocales(page)} />
}
