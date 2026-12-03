import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'

import { LegacyRegionPage } from '@/components/region/LegacyRegionPage'
import { RegionPage } from '@/components/region/RegionPage'
import type { Locale } from '@/lib/locale'
import { cmsMetadata } from '@/lib/pageMeta'
import { getRegionPage } from '@/lib/queries/content'
import { regionLocales } from '@/lib/regionPage'
import { findRedirect } from '@/lib/redirects'
import { regionPath } from '@/lib/regionServices'

// Web design page of a region = the region's main page (/region/<ort>). Only
// published pages exist here — the publish lock in the collection guarantees real
// local content (doorway guard). A page marked "Nur auf Deutsch" answers 404 under
// /da and /en; the others serve the German text there with the canonical on /de.
// With sections it renders the block template (service tabs, sections, nearby
// box), without the older fixed template.

export async function generateMetadata(props: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await props.params
  const page = await getRegionPage(slug, 'webdesign', locale as Locale)
  if (!page || (page.germanOnly && locale !== 'de')) return {}
  return cmsMetadata({
    locale,
    path: regionPath(slug),
    meta: page.meta,
    fallbackTitle: page.title,
    fallbackDescription: page.lead,
    available: await regionLocales(page),
  })
}

export default async function LocationPage(props: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await props.params
  const page = await getRegionPage(slug, 'webdesign', locale as Locale)
  if (!page) {
    const target = await findRedirect(`/${locale}/region/${slug}`)
    if (target) permanentRedirect(target)
    notFound()
  }
  if (page.germanOnly && locale !== 'de') notFound()
  if ((page.layout ?? []).length === 0) return <LegacyRegionPage loc={page} slug={slug} locale={locale} />
  return <RegionPage page={page} service="webdesign" locale={locale} available={await regionLocales(page)} />
}
