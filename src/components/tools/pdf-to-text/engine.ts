import { openPdf } from "../pdf-to-jpg/engine";

export const MAX_TEXT_PAGES = 500;
export interface TextItem {
  str: string;
  hasEOL?: boolean;
}
/** Joins the pieces of text on one page into lines, without trailing spaces or runs of blank lines. */
export function pageText(items: TextItem[]): string {
  let out = "";
  for (const item of items) out += item.str + (item.hasEOL ? "\n" : "");
  return out
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
/** All pages as one text. With labels, every page is marked, including empty ones. */
export function joinPages(pages: string[], labels: boolean): string {
  if (labels) return pages.map((text, index) => `--- Page ${index + 1} ---\n${text}`).join("\n\n");
  return pages.filter((text) => text).join("\n\n");
}
export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
/** The text of every page, in page order. Pages that are pictures come back empty. */
export async function extractPdfText(
  bytes: Uint8Array,
  onPage?: (page: number, total: number) => void,
): Promise<string[]> {
  let pdf: Awaited<ReturnType<typeof openPdf>> | undefined;
  try {
    try {
      pdf = await openPdf(bytes);
    } catch {
      throw new Error("This PDF could not be opened. It may be password-protected or damaged. Try an unlocked PDF.");
    }
    if (pdf.numPages > MAX_TEXT_PAGES) throw new Error(`Choose a PDF with up to ${MAX_TEXT_PAGES} pages.`);
    const pages: string[] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      onPage?.(number, pdf.numPages);
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      pages.push(pageText(content.items.flatMap((item) => ("str" in item ? [{ str: item.str, hasEOL: item.hasEOL }] : []))));
      page.cleanup();
    }
    return pages;
  } finally {
    await pdf?.loadingTask.destroy().catch(() => {});
  }
}
