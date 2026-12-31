import { FREE_PDF_LIMITS } from "@/lib/premium-features";

export function selectedPages(value: string, total: number, limits = FREE_PDF_LIMITS): number[] {
  if (!Number.isInteger(total) || total < 1 || total > limits.maxPages)
    throw new Error(`Choose a PDF with 1–${limits.maxPages} pages.`);
  if (!value.trim()) {
    if (total > limits.conversionPages)
      throw new Error(`Select up to ${limits.conversionPages} pages using page numbers or ranges.`);
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set<number>();
  for (const part of value.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
    if (!match) throw new Error("Use page numbers or ranges, for example 1, 3-5.");
    const start = Number(match[1]),
      end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > total)
      throw new Error(`Use page numbers from 1 to ${total}.`);
    for (let page = start; page <= end; page++) pages.add(page);
  }
  if (pages.size > limits.conversionPages)
    throw new Error(`Convert up to ${limits.conversionPages} pages at a time.`);
  return [...pages].sort((a, b) => a - b);
}
export function renderScale(width: number, height: number, dpi: number): number {
  if (width <= 0 || height <= 0 || ![72, 96, 144].includes(dpi))
    throw new Error("Choose 72, 96 or 144 DPI.");
  return Math.min(
    dpi / 72,
    Math.sqrt(2_000_000 / (width * height)),
    2048 / Math.max(width, height),
  );
}
export async function openPdf(bytes: Uint8Array) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const worker = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url");
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: true }).promise;
}
