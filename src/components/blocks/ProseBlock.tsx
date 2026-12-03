import Image from 'next/image'

import { asMedia } from '@/components/site/MediaImage'
import { H2, Kicker, Section } from '@/components/site/primitives'
import { withInlineLinks } from '@/lib/inlineLinks'
import type { Media } from '@/payload-types'

import { rendition } from './TrustBlock'
import type { BlockContext, BlockOf } from './types'

/** The SH partner badge of the trust global (the one linking partner-sh.de). */
function shBadge(ctx: BlockContext) {
  const badge = (ctx.trust.badges ?? []).find((b) => b.href?.includes('partner-sh.de') && asMedia(b.image))
  return badge ? { href: badge.href as string, name: badge.name, media: asMedia(badge.image) as Media } : null
}

/**
 * Running text under a heading: heading left, paragraphs right (the layout of the
 * region band and the timeline), stacked on narrow screens. Internal links in the
 * text as [Text](/pfad). With `badge` the SH partner badge follows the text —
 * unchanged and linked to partner-sh.de (partner rules), like in the trust bar.
 */
export function ProseBlock({ block, ctx }: { block: BlockOf<'prose'>; ctx: BlockContext }) {
  const paragraphs = (block.text ?? '').split(/\n\s*\n/).filter((p) => p.trim())
  if (!block.heading && paragraphs.length === 0) return null
  const tone = block.tone === 'offwhite' ? 'offwhite' : 'white'
  const badge = block.badge ? shBadge(ctx) : null
  return (
    <Section tone={tone}>
      <div className="flex flex-wrap gap-x-16 gap-y-6">
        {/* 2 : 3 — a long heading (the SEO text of the start page) needs the room. */}
        <div className="flex-[2_1_340px]">
          <Kicker tone={tone}>{block.kicker}</Kicker>
          <H2 className="text-[clamp(28px,3vw,38px)] leading-[1.12]">{block.heading}</H2>
        </div>
        {(paragraphs.length > 0 || badge) && (
          <div className="max-w-[68ch] flex-[3_1_460px]">
            {paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? 'text-lg' : 'mt-4 text-lg'}>
                {withInlineLinks(p, ctx.linkLocale)}
              </p>
            ))}
            {badge && (
              <a
                href={badge.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${badge.name} – ${badge.href.replace(/^https?:\/\//, '')}`}
                className="mt-7 inline-block border border-line bg-white px-5 py-4 leading-none"
              >
                <Image {...rendition(badge.media)} alt={badge.media.alt ?? badge.name} unoptimized className="h-[72px] w-auto" />
              </a>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}
