import { ValidationError } from 'payload'
import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { editorialAccess } from '../access'
import { regionBlocks } from '../blocks'
import { regionSlugRedirectHook } from '../hooks/slugRedirect'
import { faqField } from '../fields/faq'
import { slugField } from '../fields/slug'
import { LOCAL_INTRO_MIN_CHARS, LOCAL_PAGE_MIN_CHARS, localContentErrors } from '../lib/localContent'
import { REGION_SERVICES, REGION_SERVICE_LABELS, REGION_SUBPAGES, type RegionService } from '../lib/regionServices'

/**
 * Local landing pages (service × place). Publishing requires real local content —
 * the technical guard against doorway pages. Drafts may stay incomplete.
 *
 * Since 03.12.2026 (Regionsseiten Welle 1) a region has up to four pages: the
 * web design page (`/region/<ort>`) and one page per further service
 * (`/region/<ort>/seo|sea|werbung`) that points at it via `parent`. Pages with
 * sections (`layout`) render the block template; pages without keep the older
 * fixed template (fields in "Älterer Aufbau").
 */
// Backstop: field validation is skipped for drafts and could be bypassed by
// other write paths — this hook blocks every publish without local content.
const blockThinPublish: CollectionBeforeChangeHook = ({ data, req }) => {
  if (data?._status !== 'published') return data
  const errors = localContentErrors(data)
  if (errors.length > 0) throw new ValidationError({ collection: 'locations', errors, req })
  return data
}

const idOf = (v: unknown): number | string | null =>
  v && typeof v === 'object' && 'id' in v ? ((v as { id: number | string }).id ?? null) : ((v as number | string | null) ?? null)

/**
 * Service pages get their slug from the region: `<region>-<service>` (e.g.
 * flensburg-seo). The unique slug index thereby also rules out a second page for
 * the same region and service. The URL is built from parent and service, not
 * from this slug. Runs after the field hook of `slug`.
 */
const serviceSlug: CollectionBeforeValidateHook = async ({ data, req, originalDoc }) => {
  if (!data) return data
  const serviceType = (data.serviceType ?? originalDoc?.serviceType ?? 'webdesign') as RegionService
  if (serviceType === 'webdesign') return data
  const parentId = idOf(data.parent ?? originalDoc?.parent)
  if (!parentId) return data
  const parent = await req.payload.findByID({ collection: 'locations', id: parentId, depth: 0, draft: true, req })
  if (parent?.slug) data.slug = `${parent.slug}-${serviceType}`
  return data
}

export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: { singular: 'Landingpage', plural: 'Landingpages' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'place', 'serviceType', '_status'],
    group: 'Agentur',
    description: `Je Region bis zu vier Seiten: Webdesign (/region/<ort>) und je eine Seite für SEO, Google Ads und Werbung mit der Webdesign-Seite als „Region“. Veröffentlichen nur mit echtem lokalem Inhalt: Einstieg und Abschnitte zusammen ab ${LOCAL_PAGE_MIN_CHARS} Zeichen.`,
  },
  access: editorialAccess,
  versions: { drafts: true, maxPerDoc: 25 },
  hooks: {
    beforeValidate: [serviceSlug],
    beforeChange: [blockThinPublish],
    afterChange: [regionSlugRedirectHook(REGION_SUBPAGES)],
  },
  fields: [
    { name: 'title', label: 'Titel', type: 'text', localized: true, required: true },
    slugField('place'),
    {
      type: 'row',
      fields: [
        {
          name: 'serviceType',
          label: 'Leistung der Seite',
          type: 'select',
          required: true,
          defaultValue: 'webdesign',
          options: REGION_SERVICES.map((value) => ({ label: REGION_SERVICE_LABELS[value], value })),
          admin: {
            width: '50%',
            description: 'Webdesign = Hauptseite der Region (/region/<ort>), die anderen hängen darunter (/region/<ort>/seo usw.).',
          },
        },
        {
          name: 'parent',
          label: 'Region (Webdesign-Seite)',
          type: 'relationship',
          relationTo: 'locations',
          filterOptions: { serviceType: { equals: 'webdesign' } },
          admin: { width: '50%', condition: (_, s) => Boolean(s?.serviceType && s.serviceType !== 'webdesign') },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            siblingData?.serviceType && siblingData.serviceType !== 'webdesign' && !value
              ? 'Leistungsseiten brauchen ihre Region (die Webdesign-Seite des Orts).'
              : true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'place', label: 'Ort', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'region',
          label: 'Kreis / Region',
          type: 'text',
          admin: { width: '50%', description: 'Bei einer Gegend der Kreis, z. B. „Kreis Schleswig-Flensburg“.' },
        },
      ],
    },
    {
      name: 'germanOnly',
      label: 'Nur auf Deutsch',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'An: /da und /en antworten 404, kein hreflang. Aus: die anderen Sprachen zeigen den deutschen Text mit Canonical auf /de (so läuft Flensburg seit dem Start).',
      },
    },
    {
      name: 'areaType',
      label: 'Art des Gebiets (für Google)',
      type: 'select',
      defaultValue: 'city',
      options: [
        { label: 'Stadt', value: 'city' },
        { label: 'Gegend (liegt im Kreis aus „Kreis / Region“)', value: 'place' },
      ],
      admin: { position: 'sidebar', condition: (_, s) => !s?.serviceType || s.serviceType === 'webdesign' },
    },
    {
      name: 'nearby',
      label: 'Auch in der Nähe',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: true,
      filterOptions: { serviceType: { equals: 'webdesign' } },
      admin: {
        position: 'sidebar',
        condition: (_, s) => !s?.serviceType || s.serviceType === 'webdesign',
        description: 'Nachbarregionen. Jede Seite der Region verlinkt dort dieselbe Leistung (Kasten am Seitenende).',
      },
    },
    { name: 'service', label: 'Leistung', type: 'relationship', relationTo: 'services', admin: { position: 'sidebar' } },
    {
      name: 'headline',
      label: 'Überschrift (H1)',
      type: 'text',
      localized: true,
      admin: { description: '*Betonung* in Sternchen wird kursiv. Leer = Titel.' },
    },
    {
      name: 'lead',
      label: 'Einstieg unter der H1',
      type: 'textarea',
      localized: true,
      admin: { description: 'Einleitungstext unter der Überschrift, ohne eigene Zwischenüberschrift.' },
    },
    {
      name: 'layout',
      label: 'Abschnitte',
      type: 'blocks',
      blocks: regionBlocks,
      admin: {
        description:
          'Mit Abschnitten gilt der neue Aufbau (Leistungs-Reiter, Abschnitte, Kasten „Auch in der Nähe“). Interne Links im Text: [SEO Flensburg](/region/flensburg/seo).',
      },
    },
    {
      type: 'collapsible',
      label: 'Älterer Aufbau (gilt nur, solange die Seite keine Abschnitte hat)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'introHeading', label: 'Überschrift der lokalen Einleitung', type: 'text', localized: true },
        {
          name: 'intro',
          label: 'Lokaler Einleitungstext',
          type: 'textarea',
          localized: true,
          admin: { description: `Ohne Abschnitte Pflicht zum Veröffentlichen, mindestens ${LOCAL_INTRO_MIN_CHARS} Zeichen, echter Ortsbezug.` },
        },
        {
          name: 'localReference',
          label: 'Lokaler Bezug',
          type: 'group',
          admin: { description: 'Ohne Abschnitte Pflicht zum Veröffentlichen: Referenz vor Ort oder regionale Besonderheit.' },
          fields: [
            {
              name: 'type',
              label: 'Art',
              type: 'radio',
              options: [
                { label: 'Referenz vor Ort', value: 'case' },
                { label: 'Regionale Besonderheit', value: 'regional' },
              ],
            },
            {
              name: 'case',
              label: 'Referenz',
              type: 'relationship',
              relationTo: 'cases',
              admin: { condition: (_, sibling) => sibling?.type === 'case' },
            },
            {
              name: 'regionalNote',
              label: 'Regionale Besonderheit',
              type: 'textarea',
              localized: true,
              admin: { condition: (_, sibling) => sibling?.type === 'regional' },
            },
          ],
        },
        {
          name: 'highlights',
          label: 'Punkte zur Einleitung',
          type: 'array',
          labels: { singular: 'Punkt', plural: 'Punkte' },
          fields: [{ name: 'item', label: 'Punkt', type: 'text', localized: true, required: true }],
        },
        {
          name: 'cases',
          label: 'Referenzen aus der Region',
          type: 'relationship',
          relationTo: 'cases',
          hasMany: true,
          admin: { description: 'Nur echte Referenzen aus der Gegend; leer = Abschnitt entfällt.' },
        },
        { name: 'visitInfo', label: 'Termin vor Ort / Anfahrt', type: 'textarea', localized: true },
        {
          name: 'distance',
          label: 'Entfernung ab Satrup',
          type: 'text',
          localized: true,
          admin: { description: 'z. B. „gut 20 km“. Leer = keine Entfernungsangabe.' },
        },
        faqField(),
      ],
    },
  ],
}
