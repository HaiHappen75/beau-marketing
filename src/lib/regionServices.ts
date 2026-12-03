// The four pages of a region (Regionsoffensive, decision Stephan 03.12.2026, R1/R2):
// web design is the main page of the region (/region/<ort>), the others hang below
// it (/region/<ort>/<segment>). Fixed in code on purpose — a new region needs no
// code (it is a CMS entry), a new kind of service page would.
// Pure data — imported by the collection config and client components as well.

export const REGION_SERVICES = ['webdesign', 'seo', 'sea', 'werbung'] as const
export type RegionService = (typeof REGION_SERVICES)[number]

/** URL segments of the service pages; web design has none. */
export const REGION_SUBPAGES = ['seo', 'sea', 'werbung'] as const satisfies readonly RegionService[]
export type RegionSubpage = (typeof REGION_SUBPAGES)[number]

export const isRegionSubpage = (v: string | null | undefined): v is RegionSubpage =>
  Boolean(v && (REGION_SUBPAGES as readonly string[]).includes(v))

/** Admin labels and the labels of the service tabs ("Webdesign · SEO · Google Ads · Werbung in <Ort>"). */
export const REGION_SERVICE_LABELS: Record<RegionService, string> = {
  webdesign: 'Webdesign',
  seo: 'SEO',
  sea: 'Google Ads',
  werbung: 'Werbung',
}

/** serviceType of the Service node per page (Bauauftrag, Teil D). */
export const REGION_SCHEMA_SERVICE_TYPE: Record<RegionService, string> = {
  webdesign: 'Webdesign',
  seo: 'Suchmaschinenoptimierung',
  sea: 'Suchmaschinenwerbung (Google Ads)',
  werbung: 'Werbeagentur',
}

/**
 * Service pages (collection "services") that link the region pages of one kind.
 * Google Ads has no service page (Bauauftrag, Teil C).
 */
export const SERVICE_PAGE_REGION_LINKS: Record<string, { service: RegionService; label: string }> = {
  websites: { service: 'webdesign', label: 'Webdesign' },
  'lokale-sichtbarkeit': { service: 'seo', label: 'SEO' },
  'druck-werbemittel': { service: 'werbung', label: 'Werbeagentur' },
}

/** Locale-less path of a region page. */
export const regionPath = (regionSlug: string, service: RegionService = 'webdesign') =>
  service === 'webdesign' ? `/region/${regionSlug}` : `/region/${regionSlug}/${service}`
