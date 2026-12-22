import { validatePdfBytes } from "../pdf-compressor/engine";

export const MAX_MERGE_FILES = 20;
export const MAX_TOTAL_BYTES = 60 * 1024 * 1024;
export const MAX_TOTAL_PAGES = 500;
export const MAX_SPLIT_FILES = 200;
const UNREADABLE =
  "could not be opened. It may be password-protected or damaged. Try an unlocked PDF.";
async function load(bytes: Uint8Array, label = "This PDF") {
  validatePdfBytes(bytes);
  const { PDFDocument } = await import("pdf-lib");
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    throw new Error(`${label} ${UNREADABLE}`);
  }
}
export async function countPages(bytes: Uint8Array): Promise<number> {
  const pages = (await load(bytes)).getPageCount();
  if (pages < 1 || pages > MAX_TOTAL_PAGES)
    throw new Error(`Choose a PDF with 1–${MAX_TOTAL_PAGES} pages.`);
  return pages;
}
/** Total size and page limits for a merge, checked before any work starts. */
export function validateMerge(files: { size: number; pages: number }[]): void {
  if (files.length < 2) throw new Error("Add at least two PDFs to merge.");
  if (files.length > MAX_MERGE_FILES)
    throw new Error(`Merge up to ${MAX_MERGE_FILES} PDFs at a time.`);
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES)
    throw new Error("These PDFs are larger than 60 MB together. Remove one and try again.");
  if (files.reduce((sum, f) => sum + f.pages, 0) > MAX_TOTAL_PAGES)
    throw new Error(
      `These PDFs have more than ${MAX_TOTAL_PAGES} pages together. Remove one and try again.`,
    );
}
/** Pages are copied in list order; nothing is rasterized or recompressed. */
export async function mergePdfs(
  files: Uint8Array[],
): Promise<{ bytes: Uint8Array; pages: number }> {
  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();
  for (const [index, bytes] of files.entries()) {
    const source = await load(bytes, `PDF ${index + 1}`);
    for (const page of await merged.copyPages(source, source.getPageIndices()))
      merged.addPage(page);
  }
  return { bytes: await merged.save({ addDefaultPage: false }), pages: merged.getPageCount() };
}
/** "1-3, 5" becomes [[1,2,3],[5]]: one group per comma-separated part, 1-based. */
export function parseRanges(value: string, total: number): number[][] {
  if (!Number.isInteger(total) || total < 1) throw new Error("Add a PDF first.");
  if (!value.trim()) throw new Error("Enter page numbers or ranges, for example 1-3, 5.");
  return value.split(",").map((part) => {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
    if (!match) throw new Error("Use page numbers or ranges, for example 1-3, 5.");
    const start = Number(match[1]),
      end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > total)
      throw new Error(`Use page numbers from 1 to ${total}, with ranges written low to high.`);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
}
export type SplitMode = "extract" | "ranges" | "every";
/** Which pages go into which output file. */
export function splitGroups(mode: SplitMode, value: string, total: number): number[][] {
  const groups =
    mode === "every"
      ? Array.from({ length: total }, (_, i) => [i + 1])
      : mode === "ranges"
        ? parseRanges(value, total)
        : [[...new Set(parseRanges(value, total).flat())]];
  if (groups.length > MAX_SPLIT_FILES)
    throw new Error(`Create up to ${MAX_SPLIT_FILES} PDFs at a time. Use page ranges instead.`);
  return groups;
}
export function splitName(base: string, group: number[]): string {
  const first = group[0] ?? 1,
    last = group[group.length - 1] ?? first;
  const run = group.every((page, i) => page === first + i);
  return group.length === 1
    ? `${base}-page-${first}.pdf`
    : run
      ? `${base}-pages-${first}-${last}.pdf`
      : `${base}-selected-pages.pdf`;
}
export async function splitPdf(bytes: Uint8Array, groups: number[][]): Promise<Uint8Array[]> {
  const { PDFDocument } = await import("pdf-lib");
  const source = await load(bytes);
  const total = source.getPageCount();
  const out: Uint8Array[] = [];
  for (const group of groups) {
    if (!group.length || group.some((page) => !Number.isInteger(page) || page < 1 || page > total))
      throw new Error(`Use page numbers from 1 to ${total}.`);
    const part = await PDFDocument.create();
    for (const page of await part.copyPages(
      source,
      group.map((page) => page - 1),
    ))
      part.addPage(page);
    out.push(await part.save({ addDefaultPage: false }));
  }
  return out;
}
