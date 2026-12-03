// Minimal Lexical helpers for seed data and legacy comparison.

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }
export type RichTextValue = { root: LexicalNode & { children: LexicalNode[] } }

export const isRichText = (v: unknown): v is RichTextValue =>
  Boolean(v && typeof v === 'object' && 'root' in (v as object))

const textNode = (text: string) => ({ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 })

/** Links to another website as [Text](https://…) — they open in a new tab (03.12.2026). */
const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g

/** Children of one paragraph: text, with [Text](https://…) as a Lexical link node. */
function inline(text: string) {
  const parts = text.split(LINK)
  const out: unknown[] = []
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(textNode(parts[i]))
    if (i + 2 < parts.length) {
      out.push({
        type: 'link',
        version: 3,
        format: '',
        indent: 0,
        direction: 'ltr',
        fields: { linkType: 'custom', url: parts[i + 2], newTab: true },
        children: [textNode(parts[i + 1])],
      })
    }
  }
  return out
}

/** Build a Lexical state from plain paragraphs (links to other websites as [Text](https://…)). */
export function rt(paragraphs: string[]): RichTextValue {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: inline(text),
      })),
    },
  } as RichTextValue
}

export const nodeText = (node: LexicalNode): string =>
  node.text ?? (node.children ?? []).map(nodeText).join('')

/** Plain text of each top-level block (paragraph, heading, …). */
export const paragraphsOf = (value: RichTextValue): string[] =>
  value.root.children.map(nodeText).map((t) => t.trim())
