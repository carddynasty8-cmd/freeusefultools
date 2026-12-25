import { openPdf } from "../pdf-to-jpg/engine";

export interface PagePicture {
  blob: Blob;
  width: number;
  height: number;
}
/** A picture of one page as it appears on screen, for previews. The PDF is not changed. */
export async function renderPdfPage(bytes: Uint8Array, pageNumber: number, longestSide = 1200): Promise<PagePicture> {
  let pdf: Awaited<ReturnType<typeof openPdf>> | undefined;
  try {
    pdf = await openPdf(bytes);
    const page = await pdf.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(2, longestSide / Math.max(base.width, base.height)) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    await page.render({ canvas, viewport, background: "#FFFFFF" }).promise;
    page.cleanup();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("This page could not be shown.");
    return { blob, width: canvas.width, height: canvas.height };
  } finally {
    await pdf?.loadingTask.destroy().catch(() => {});
  }
}
