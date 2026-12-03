import { getTranslations, setRequestLocale } from 'next-intl/server'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import type { LayoutBlock } from '@/components/blocks/types'
import { JsonLd } from '@/components/seo/JsonLd'
import { Breadcrumb, type Crumb } from '@/components/site/Breadcrumb'
import { Section, Wrap } from '@/components/site/primitives'
import { Link } from '@/i18n/navigation'
import { stripEmphasis, withEmphasis } from '@/lib/emphasis'
import { withInlineLinks } from '@/lib/inlineLinks'
import {
  breadcrumbNode,
  faqPageNode,
  professionalServiceNode,
  regionAreaNode,
  regionServiceNode,
  webPageNode,
} from '@/lib/json-ld'
import type { Locale } from '@/lib/locale'
import { faqItemsOf, pricedItemsOf } from '@/lib/offerPage'
import { getBlockContext } from '@/lib/queries/blockContext'
import { getNearbyRegionPages, getRegionSiblings } from '@/lib/queries/content'
import { REGION_SCHEMA_SERVICE_TYPE, REGION_SERVICE_LABELS, regionPath, type RegionService } from '@/lib/regionServices'
import { SITE_URL, canonicalUrl, localeAlternates } from '@/lib/seo'
import type { Location } from '@/payload-types'

const idOf = (v: unknown): number | null =>
  typeof v === 'number' ? v : v && typeof v === 'object' && 'id' in v ? (v as { id: number }).id : null

/**
 * A region page with sections (Regionsseiten, 03.12.2026): breadcrumb, H1, the
 * service tabs of the region, the intro, the sections from the CMS and the box
 * "Auch in der Nähe" before the dark closing band. One template for the web
 * design page (/region/<ort>) and the service pages (/region/<ort>/seo …).
 *
 * `available` are the languages the page exists in. A German page served under
 * another prefix (Flensburg under /da, /en — the fallback concept) marks itself
 * lang="de" and links the German pages, which exist.
 */
export async function RegionPage({
  page,
  service,
  locale,
  available,
}: {
  page: Location
  service: RegionService
  locale: string
  available: string[]
}) {
  setRequestLocale(locale)
  const region = service === 'webdesign' ? page : (page.parent as Location)
  const regionSlug = region.slug as string
  const place = region.place
  const path = regionPath(regionSlug, service)
  const { servedLang } = localeAlternates(path, available, locale)
  const fallback = servedLang !== locale
  const lang = servedLang as Locale
  const canonical = canonicalUrl(servedLang, path)
  const nearbyIds = (region.nearby ?? []).map(idOf).filter((id): id is number => id !== null)

  const [baseCtx, t, ts, siblings, nearby] = await Promise.all([
    getBlockContext(locale as Locale),
    getTranslations({ locale: servedLang, namespace: 'Region' }),
    getTranslations({ locale: servedLang, namespace: 'Site' }),
    getRegionSiblings(region.id),
    getNearbyRegionPages(nearbyIds, service, lang),
  ])
  const ctx = fallback ? { ...baseCtx, linkLocale: lang } : baseCtx
  const linkLocale = fallback ? { locale: servedLang } : {}

  const blocks = (page.layout ?? []) as unknown as LayoutBlock[]
  // The dark closing band stays the end of the page; the neighbour box goes above it.
  const closing = blocks.at(-1)?.blockType === 'cta' ? blocks.at(-1) : undefined
  const body = closing ? blocks.slice(0, -1) : blocks

  const serviceLabel = REGION_SERVICE_LABELS[service]
  const trail: Crumb[] = [
    { label: ts('home'), href: '/' },
    { label: t('breadcrumb') },
    ...(service === 'webdesign' ? [{ label: place }] : [{ label: place, href: regionPath(regionSlug) }, { label: serviceLabel }]),
  ]
  const lead = (page.lead ?? '').split(/\n\s*\n/).filter((p) => p.trim())

  return (
    <>
      <JsonLd
        graph={[
          webPageNode({
            canonical,
            name: stripEmphasis(page.meta?.title || page.title),
            description: page.meta?.description || undefined,
            lang,
          }),
          regionServiceNode({
            canonical,
            name: stripEmphasis(page.title),
            serviceType: REGION_SCHEMA_SERVICE_TYPE[service],
            description: page.meta?.description,
            area: regionAreaNode(region),
            offers: pricedItemsOf(blocks),
          }),
          professionalServiceNode(ctx.settings),
          ...[faqPageNode(canonical, faqItemsOf(blocks))].filter((n): n is NonNullable<typeof n> => n !== null),
          // "Region" has no page (yet) — a list item without URL is not valid for
          // Google, so the trail in the graph skips it: Start › Ort › Leistung.
          breadcrumbNode(canonical, [
            { name: ts('home'), url: `${SITE_URL}/${servedLang}` },
            { name: place, url: canonicalUrl(servedLang, regionPath(regionSlug)) },
            ...(service === 'webdesign' ? [] : [{ name: serviceLabel, url: canonical }]),
          ]),
        ]}
      />
      <div lang={fallback ? servedLang : undefined}>
        <section className="bg-white pt-7 pb-[clamp(40px,6vw,72px)]">
          <Wrap>
            <Breadcrumb label={ts('breadcrumb')} items={trail} locale={fallback ? servedLang : undefined} />
            <h1 className="mt-[clamp(32px,5vw,56px)] max-w-[22em] text-[clamp(36px,5vw,62px)] leading-[1.04] font-extrabold tracking-[-0.025em] text-balance">
              {withEmphasis(page.headline || page.title)}
            </h1>
            {siblings.length > 1 && (
              <nav aria-label={t('servicesNav', { place })} className="mt-8 border-b border-line">
                <div className="-mb-px flex items-end gap-x-1 overflow-x-auto [scrollbar-width:thin]">
                  <ul className="flex flex-none items-end">
                    {siblings.map((s) => {
                      const active = s === service
                      return (
                        <li key={s} className="flex-none">
                          {active ? (
                            <span
                              aria-current="page"
                              className="inline-flex min-h-11 items-center border-b-4 border-accent px-3.5 pt-2 pb-2.5 text-[17px] font-extrabold whitespace-nowrap text-ink"
                            >
                              {REGION_SERVICE_LABELS[s]}
                            </span>
                          ) : (
                            <Link
                              href={regionPath(regionSlug, s)}
                              {...linkLocale}
                              className="inline-flex min-h-11 items-center border-b-4 border-transparent px-3.5 pt-2 pb-2.5 text-[17px] font-bold whitespace-nowrap text-muted no-underline hover:border-line hover:text-ink"
                            >
                              {REGION_SERVICE_LABELS[s]}
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  <span className="flex-none pb-3.5 pl-2 text-[17px] whitespace-nowrap text-muted">{t('inPlace', { place })}</span>
                </div>
              </nav>
            )}
            {lead.length > 0 && (
              <div className="mt-8 max-w-[44em]">
                {lead.map((p, i) => (
                  <p key={i} className={`text-[clamp(18px,1.5vw,20px)] ${i > 0 ? 'mt-4' : ''}`}>
                    {withInlineLinks(p, ctx.linkLocale)}
                  </p>
                ))}
              </div>
            )}
          </Wrap>
        </section>

        <RenderBlocks blocks={body} ctx={ctx} />

        {nearby.length > 0 && (
          <Section tone="offwhite" label={t('nearbyHeading')}>
            <h2 className="text-[clamp(22px,2.2vw,28px)] leading-tight font-extrabold">{t('nearbyHeading')}</h2>
            <ul className="mt-5 flex flex-wrap gap-3">
              {nearby.map((n) => (
                <li key={n.path}>
                  <Link
                    href={n.path}
                    {...linkLocale}
                    className="inline-flex min-h-11 items-center rounded-[3px] border-2 border-ink bg-white px-[18px] py-2.5 text-[17px] font-extrabold text-ink no-underline hover:bg-ink hover:text-white"
                  >
                    {t('nearbyLink', { service: serviceLabel, place: n.place })}
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {closing && <RenderBlocks blocks={[closing]} ctx={ctx} />}
      </div>
    </>
  )
}
