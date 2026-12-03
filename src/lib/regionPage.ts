import { translatedLocales } from '@/lib/translations'
import type { Location } from '@/payload-types'

/**
 * Languages a region page exists in: German only (checkbox "Nur auf Deutsch"),
 * or what is translated — the fallback concept, under which Flensburg serves the
 * German text under /da and /en with its canonical on /de.
 */
export const regionLocales = async (page: Location): Promise<string[]> =>
  page.germanOnly ? ['de'] : translatedLocales('locations', page.id)
