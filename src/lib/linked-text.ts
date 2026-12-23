/**
 * Copy in the data files can point at another tool with a [[tool-slug]] token.
 * The token is replaced by a link showing that tool's current name, so the
 * copy never repeats a name or a URL.
 */
export type LinkedPart = { text: string } | { slug: string };

const TOKEN = /\[\[([a-z0-9-]+)\]\]/g;

export function parseLinkedText(text: string): LinkedPart[] {
  const parts: LinkedPart[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const slug = match[1];
    if (!slug) continue;
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ slug });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

/** The tool slugs a piece of copy links to, in order. */
export function linkedSlugs(text: string): string[] {
  return parseLinkedText(text).flatMap((part) => ("slug" in part ? [part.slug] : []));
}
