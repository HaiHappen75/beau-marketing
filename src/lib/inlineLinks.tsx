import { Fragment, type ReactNode } from 'react'

import { Link } from '@/i18n/navigation'

// Running CMS text with links written as [Text](/pfad), e.g.
// "Wir sitzen in Satrup bei [Flensburg](/region/flensburg)". Paths starting with
// "/" go through the locale-aware Link, so /region/flensburg becomes
// /de/region/flensburg. Since 03.12.2026 also another website:
// [huepfburg-owl.de](https://huepfburg-owl.de) opens in a new tab. Anything else
// stays plain text.
const LINK = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]*)\)/g

/**
 * `locale` pins internal links to one language — the German fallback of a page
 * under /da or /en links the German pages, which exist (a /da path would 404).
 */
export function withInlineLinks(text: string | null | undefined, locale?: string): ReactNode {
  if (!text) return null
  // split() with two capture groups: [text, label, href, text, label, href, …, text]
  const parts = text.split(LINK)
  const out: ReactNode[] = []
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(<Fragment key={i}>{parts[i]}</Fragment>)
    if (i + 2 < parts.length) {
      const href = parts[i + 2]
      out.push(
        href.startsWith('/') ? (
          <Link key={i + 1} href={href} {...(locale ? { locale } : {})}>
            {parts[i + 1]}
          </Link>
        ) : (
          <a key={i + 1} href={href} target="_blank" rel="noopener">
            {parts[i + 1]}
          </a>
        ),
      )
    }
  }
  return out
}

/** The same text without link markup — for JSON-LD, meta tags and length counts. */
export const stripInlineLinks = (text: string | null | undefined): string => (text ?? '').replace(LINK, '$1')
