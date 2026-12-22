export const MAX_PDF_BYTES = 30 * 1024 * 1024;
export function validatePdfBytes(bytes: Uint8Array): void {
  if (!bytes.length || bytes.length > MAX_PDF_BYTES)
    throw new Error("Choose a PDF smaller than 30 MB.");
  const header = new TextDecoder().decode(bytes.slice(0, 1024));
  if (!header.includes("%PDF-")) throw new Error("Choose a valid PDF file.");
}
export function keepSmallerPdf(original: Blob, optimized: Blob): Blob {
  return optimized.size < original.size ? optimized : original;
}
export async function compressPdf(
  bytes: Uint8Array,
): Promise<{ blob: Blob; pages: number; saved: number; originalSize: number }> {
  validatePdfBytes(bytes);
  const { PDFDocument } = await import("pdf-lib");
  let pdf;
  try {
    pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  } catch {
    throw new Error(
      "This PDF could not be opened. It may be password-protected or damaged. Try an unlocked PDF.",
    );
  }
  const pages = pdf.getPageCount();
  if (pages < 1 || pages > 100) throw new Error("Choose a PDF with 1–100 pages.");
  const optimized = new Blob(
    [
      new Uint8Array(
        await pdf.save({
          useObjectStreams: true,
          addDefaultPage: false,
          updateFieldAppearances: false,
        }),
      ),
    ],
    { type: "application/pdf" },
  );
  const original = new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
    blob = keepSmallerPdf(original, optimized);
  return { blob, pages, saved: original.size - blob.size, originalSize: original.size };
}
