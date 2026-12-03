// Doorway guard of the local landing pages (collection "locations"): what a page
// needs before it may be published. Pure — used by the collection hook and tested
// in e2e/regionsseiten-regeln.spec.ts.

export const LOCAL_INTRO_MIN_CHARS = 600
/** Pages with sections: intro under the H1 plus all section texts incl. FAQ (decision Stephan 03.12.2026). */
export const LOCAL_PAGE_MIN_CHARS = 1500

type LocalReference = { type?: 'case' | 'regional' | null; case?: unknown; regionalNote?: string | null }

/** Keys of block rows that hold settings, not text. */
const NON_TEXT_KEYS = new Set([
  'id',
  'blockType',
  'blockName',
  'style',
  'tone',
  'deOnly',
  'href',
  'unit',
  'display',
  'icon',
  'badge',
  'portrait',
  'schemaSkip',
  'priceIsFrom',
  'price',
])

/** Visible text of a section list: every string field of every block, links reduced to their text. */
export function layoutText(layout: unknown): string {
  const out: string[] = []
  const walk = (node: unknown, key?: string) => {
    if (key && NON_TEXT_KEYS.has(key)) return
    if (typeof node === 'string') out.push(node.replace(/\[([^\]]+)\]\([^)\s]*\)/g, '$1').replace(/\*/g, ''))
    else if (Array.isArray(node)) node.forEach((n) => walk(n))
    else if (node && typeof node === 'object') Object.entries(node).forEach(([k, v]) => walk(v, k))
  }
  walk(layout)
  return out.join(' ').replace(/\s+/g, ' ').trim()
}

/** Returns the missing-content errors of a document that is about to be published. */
export function localContentErrors(data: {
  intro?: unknown
  lead?: unknown
  layout?: unknown
  localReference?: LocalReference | null
}): { path: string; message: string }[] {
  // Pages with sections: the whole page counts, a local reference is not required —
  // the sections carry the local content.
  if (Array.isArray(data.layout) && data.layout.length > 0) {
    const lead = typeof data.lead === 'string' ? data.lead.trim() : ''
    const length = `${lead} ${layoutText(data.layout)}`.trim().length
    return length < LOCAL_PAGE_MIN_CHARS
      ? [
          {
            path: 'layout',
            message: `Einstieg und Abschnitte brauchen zusammen mindestens ${LOCAL_PAGE_MIN_CHARS} Zeichen echten lokalen Inhalt (aktuell ${length}).`,
          },
        ]
      : []
  }
  const errors: { path: string; message: string }[] = []
  const intro = typeof data.intro === 'string' ? data.intro.trim() : ''
  if (intro.length < LOCAL_INTRO_MIN_CHARS) {
    errors.push({
      path: 'intro',
      message: `Der lokale Einleitungstext braucht mindestens ${LOCAL_INTRO_MIN_CHARS} Zeichen (aktuell ${intro.length}).`,
    })
  }
  const ref = data.localReference
  const hasCase = ref?.type === 'case' && Boolean(ref.case)
  const hasRegional = ref?.type === 'regional' && typeof ref.regionalNote === 'string' && ref.regionalNote.trim().length > 0
  if (!hasCase && !hasRegional) {
    errors.push({
      path: 'localReference',
      message: 'Lokaler Bezug fehlt: eine Referenz vor Ort oder eine regionale Besonderheit.',
    })
  }
  return errors
}
