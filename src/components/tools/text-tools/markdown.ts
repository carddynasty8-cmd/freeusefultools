import DOMPurify from "dompurify";
import { marked } from "marked";

export const MAX_MARKDOWN_CHARS = 500_000;

/**
 * Markdown to HTML with anything that could run code removed (scripts, event
 * handlers, javascript: links), so the result is safe to preview and to paste.
 * Needs a browser: on the server it returns nothing rather than unchecked HTML.
 */
export function markdownToHtml(markdown: string, lineBreaks = false): string {
  if (typeof window === "undefined" || !markdown.trim()) return "";
  if (markdown.length > MAX_MARKDOWN_CHARS)
    throw new Error("That is too much text. Use up to 500,000 characters.");
  const html = marked.parse(markdown, { async: false, gfm: true, breaks: lineBreaks });
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }).trim();
}

/** HTML to Markdown. The converter is loaded on demand because it needs the browser's HTML reader. */
export async function htmlToMarkdown(html: string): Promise<string> {
  if (!html.trim()) return "";
  if (html.length > MAX_MARKDOWN_CHARS)
    throw new Error("That is too much text. Use up to 500,000 characters.");
  const { default: TurndownService } = await import("turndown");
  const service = new TurndownService({
    headingStyle: "atx",
    codeBlockStyle: "fenced",
    bulletListMarker: "-",
    emDelimiter: "*",
  });
  service.addRule("strikethrough", {
    filter: ["del", "s"],
    replacement: (content) => `~~${content}~~`,
  });
  const clean = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
  return service.turndown(clean).trim();
}
