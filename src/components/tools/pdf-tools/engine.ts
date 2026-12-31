import { FREE_MERGE_LIMITS } from "@/lib/premium-features";
import { validatePdfBytes } from "../pdf-compressor/engine";

export const MAX_MERGE_FILES = 20;
export const MAX_TOTAL_BYTES = 60 * 1024 * 1024;
export const MAX_TOTAL_PAGES = 500;
export const MAX_SPLIT_FILES = 200;
const UNREADABLE =
  "could not be opened. It may be password-protected or damaged. Try an unlocked PDF.";
export async function load(
  bytes: Uint8Array,
  label = "This PDF",
  maxBytes = FREE_MERGE_LIMITS.fileBytes,
) {
  validatePdfBytes(bytes, maxBytes);
  const { PDFDocument } = await import("pdf-lib");
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    throw new Error(`${label} ${UNREADABLE}`);
  }
}
export async function countPages(bytes: Uint8Array, limits = FREE_MERGE_LIMITS): Promise<number> {
  const pages = (await load(bytes, "This PDF", limits.fileBytes)).getPageCount();
  if (pages < 1 || pages > limits.maxPages)
    throw new Error(`Choose a PDF with 1–${limits.maxPages} pages.`);
  return pages;
}
/** Total size and page limits for a merge, checked before any work starts. */
export function validateMerge(
  files: { size: number; pages: number }[],
  limits = FREE_MERGE_LIMITS,
): void {
  if (files.length < 2) throw new Error("Add at least two PDFs to merge.");
  if (files.length > limits.maxFiles)
    throw new Error(`Merge up to ${limits.maxFiles} PDFs at a time.`);
  if (files.reduce((sum, f) => sum + f.size, 0) > limits.maxBytes)
    throw new Error(
      `These PDFs are larger than ${limits.maxBytes / 1024 / 1024} MB together. Remove one and try again.`,
    );
  if (files.reduce((sum, f) => sum + f.pages, 0) > limits.maxPages)
    throw new Error(
      `These PDFs have more than ${limits.maxPages} pages together. Remove one and try again.`,
    );
}
/** Pages are copied in list order; nothing is rasterized or recompressed. */
export async function mergePdfs(
  files: Uint8Array[],
  limits = FREE_MERGE_LIMITS,
): Promise<{ bytes: Uint8Array; pages: number }> {
  const { PDFDocument } = await import("pdf-lib");
  const merged = await PDFDocument.create();
  for (const [index, bytes] of files.entries()) {
    const source = await load(bytes, `PDF ${index + 1}`, limits.fileBytes);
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

// ───────────── Rotate, remove pages, page numbers ─────────────
export type Turn = 90 | 180 | 270;
/** Adds a turn to each chosen page's existing rotation; other pages are untouched. */
export async function rotatePdf(bytes: Uint8Array, pages: number[], turn: Turn): Promise<Uint8Array> {
  const { degrees } = await import("pdf-lib");
  const pdf = await load(bytes);
  const total = pdf.getPageCount();
  if (!pages.length) throw new Error("Choose at least one page to rotate.");
  for (const number of new Set(pages)) {
    if (!Number.isInteger(number) || number < 1 || number > total)
      throw new Error(`Use page numbers from 1 to ${total}.`);
    const page = pdf.getPage(number - 1);
    page.setRotation(degrees((((page.getRotation().angle + turn) % 360) + 360) % 360));
  }
  return pdf.save();
}
/** The pages that stay after removing some, in their original order. */
export function pagesToKeep(total: number, remove: number[]): number[] {
  const gone = new Set(remove);
  for (const page of gone)
    if (!Number.isInteger(page) || page < 1 || page > total)
      throw new Error(`Use page numbers from 1 to ${total}.`);
  if (!gone.size) throw new Error("Choose at least one page to remove.");
  const keep = Array.from({ length: total }, (_, i) => i + 1).filter((page) => !gone.has(page));
  if (!keep.length) throw new Error("Keep at least one page. A PDF cannot be empty.");
  return keep;
}
export async function removePdfPages(bytes: Uint8Array, remove: number[]): Promise<Uint8Array> {
  const total = (await load(bytes)).getPageCount();
  const [out] = await splitPdf(bytes, [pagesToKeep(total, remove)]);
  if (!out) throw new Error("Could not remove these pages.");
  return out;
}
/** [1,2,3,5] becomes "1-3, 5". */
export function toRanges(pages: number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i] ?? 0;
    let end = start;
    while (sorted[i + 1] === end + 1) end = sorted[++i] ?? end;
    parts.push(start === end ? `${start}` : `${start}-${end}`);
  }
  return parts.join(", ");
}
export type NumberFormat = "n" | "n-of-total" | "page-n" | "page-n-of-total";
export type NumberPosition =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right"
  | "top-left";
export interface NumberOptions {
  format: NumberFormat;
  position: NumberPosition;
  /** Number printed on the first numbered page. */
  start: number;
  /** Text size in points. */
  size: number;
  /** Distance from the page edge in points. */
  margin: number;
  /** Leave the first page (a cover) without a number. */
  skipFirst: boolean;
}
export const DEFAULT_NUMBERS: NumberOptions = {
  format: "n",
  position: "bottom-center",
  start: 1,
  size: 11,
  margin: 28,
  skipFirst: false,
};
export function pageLabel(format: NumberFormat, number: number, total: number): string {
  if (format === "n-of-total") return `${number} of ${total}`;
  if (format === "page-n") return `Page ${number}`;
  if (format === "page-n-of-total") return `Page ${number} of ${total}`;
  return `${number}`;
}
/**
 * Where the label starts on a page as it is displayed, measured from the
 * bottom-left corner of the upright page.
 */
export function labelPoint(
  position: NumberPosition,
  width: number,
  height: number,
  textWidth: number,
  size: number,
  margin: number,
): { x: number; y: number } {
  const x = position.endsWith("left")
    ? margin
    : position.endsWith("right")
      ? width - margin - textWidth
      : (width - textWidth) / 2;
  return { x, y: position.startsWith("top") ? height - margin - size : margin };
}
export async function numberPdf(bytes: Uint8Array, o: NumberOptions): Promise<Uint8Array> {
  if (!Number.isInteger(o.start) || o.start < 0 || o.start > 99999)
    throw new Error("Choose a starting number from 0 to 99999.");
  if (!(o.size >= 6 && o.size <= 48)) throw new Error("Choose a text size from 6 to 48.");
  if (!(o.margin >= 0 && o.margin <= 200)) throw new Error("Choose an edge distance from 0 to 200.");
  const { degrees, rgb, StandardFonts } = await import("pdf-lib");
  const pdf = await load(bytes);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();
  const first = o.skipFirst ? 1 : 0;
  const total = o.start + (pages.length - first) - 1;
  if (pages.length - first < 1) throw new Error("There is no page left to number.");
  pages.forEach((page, index) => {
    if (index < first) return;
    const text = pageLabel(o.format, o.start + index - first, total);
    const box = page.getCropBox();
    const turn = ((page.getRotation().angle % 360) + 360) % 360;
    const sideways = turn === 90 || turn === 270;
    const width = sideways ? box.height : box.width,
      height = sideways ? box.width : box.height;
    const point = labelPoint(o.position, width, height, font.widthOfTextAtSize(text, o.size), o.size, o.margin);
    // Map the upright position back onto a page that is stored turned.
    const spot =
      turn === 90
        ? { x: box.width - point.y, y: point.x }
        : turn === 180
          ? { x: box.width - point.x, y: box.height - point.y }
          : turn === 270
            ? { x: point.y, y: box.height - point.x }
            : point;
    page.drawText(text, {
      x: box.x + spot.x,
      y: box.y + spot.y,
      size: o.size,
      font,
      color: rgb(0, 0, 0),
      rotate: degrees(turn),
    });
  });
  return pdf.save();
}

// ───────────── Reorder pages ─────────────
/**
 * "3, 1, 5-4" becomes [3, 1, 5, 4]. Ranges may run high to low. Pages that are
 * left out follow afterwards in their original order, so no page is lost.
 */
export function parseOrder(value: string, total: number): number[] {
  if (!Number.isInteger(total) || total < 1) throw new Error("Add a PDF first.");
  if (!value.trim()) throw new Error("Enter the page numbers in the order you want, for example 3, 1, 2.");
  const order: number[] = [];
  const seen = new Set<number>();
  for (const part of value.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
    if (!match) throw new Error("Use page numbers or ranges separated by commas, for example 3, 1, 5-4.");
    const start = Number(match[1]),
      end = Number(match[2] ?? match[1]);
    if (start < 1 || end < 1 || start > total || end > total)
      throw new Error(`Use page numbers from 1 to ${total}.`);
    const step = end >= start ? 1 : -1;
    for (let page = start; page !== end + step; page += step) {
      if (seen.has(page)) throw new Error(`Page ${page} is listed twice. List each page once.`);
      seen.add(page);
      order.push(page);
    }
  }
  for (let page = 1; page <= total; page++) if (!seen.has(page)) order.push(page);
  return order;
}
/** Moves the page at `index` one place earlier (-1) or later (+1). */
export function movePage(order: number[], index: number, by: -1 | 1): number[] {
  const target = index + by;
  const a = order[index],
    b = order[target];
  if (a === undefined || b === undefined) return order;
  const next = [...order];
  next[index] = b;
  next[target] = a;
  return next;
}
export const isOriginalOrder = (order: number[]) => order.every((page, index) => page === index + 1);
/** Saves the pages in a new order. Every page must be listed exactly once. */
export async function reorderPdf(bytes: Uint8Array, order: number[]): Promise<Uint8Array> {
  const total = (await load(bytes)).getPageCount();
  if (order.length !== total || new Set(order).size !== total)
    throw new Error("List every page once to reorder this PDF.");
  const [out] = await splitPdf(bytes, [order]);
  if (!out) throw new Error("Could not reorder these pages.");
  return out;
}
