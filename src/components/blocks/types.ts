import type { Crumb } from '@/components/site/Breadcrumb'
import type { Page, Service, SiteSetting, Trust } from '@/payload-types'
import type { Locale } from '@/lib/locale'

export type LayoutBlock = NonNullable<Page['layout']>[number]
export type BlockOf<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

/** Data every page render loads once and hands to its blocks. */
export type BlockContext = {
  locale: Locale
  services: Service[]
  settings: SiteSetting
  trust: Trust
  /** ?leistung=<slug>: preselection on the contact page, filter on the references page. */
  preselectService?: string | null
  /** ?anliegen=<key>: fixed contact topic (src/lib/contact/topics.ts), contact page only. */
  preselectTopic?: string | null
  /** Breadcrumb trail of the page; the hero block renders it above the heading. */
  breadcrumb?: Crumb[]
  /**
   * Language of internal links when it differs from the URL: a German fallback
   * page under /da or /en (Flensburg) links the German pages, which exist.
   */
  linkLocale?: Locale
}
