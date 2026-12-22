import type { Box } from "../photo-collage-maker/engine";
import { fittedPhoto } from "../photo-collage-maker/engine";
export interface PdfOptions {
  paper: "a4" | "letter" | "image";
  orientation: "portrait" | "landscape";
  margin: number;
  fit: "contain" | "cover";
}
export const DEFAULT_PDF: PdfOptions = {
  paper: "a4",
  orientation: "portrait",
  margin: 10,
  fit: "contain",
};
export function pdfPageLayout(
  width: number,
  height: number,
  options: PdfOptions,
): { width: number; height: number; box: Box; fitted: Box } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
    throw new Error("The image has no dimensions.");
  if (!Number.isFinite(options.margin) || options.margin < 0 || options.margin > 30)
    throw new Error("Use a margin from 0 to 30 mm.");
  let w =
    options.paper === "image" ? width * 0.75 : options.paper === "a4" ? (210 / 25.4) * 72 : 612;
  let h =
    options.paper === "image" ? height * 0.75 : options.paper === "a4" ? (297 / 25.4) * 72 : 792;
  if (options.paper !== "image" && options.orientation === "landscape") [w, h] = [h, w];
  const margin = (options.margin / 25.4) * 72;
  if (w <= margin * 2 || h <= margin * 2)
    throw new Error("Reduce margins or choose a larger page size.");
  const box = { x: margin, y: margin, width: w - 2 * margin, height: h - 2 * margin };
  return { width: w, height: h, box, fitted: fittedPhoto(width, height, box, options.fit) };
}
export function drawPdfPage(image: HTMLCanvasElement, options: PdfOptions): HTMLCanvasElement {
  const layout = pdfPageLayout(image.width, image.height, options),
    canvas = document.createElement("canvas");
  const scale = Math.min(2, 1600 / Math.max(layout.width, layout.height));
  canvas.width = Math.max(1, Math.round(layout.width * scale));
  canvas.height = Math.max(1, Math.round(layout.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the PDF page.");
  ctx.scale(scale, scale);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, layout.width, layout.height);
  const b = layout.box,
    f = layout.fitted;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.width, b.height);
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, f.x, f.y, f.width, f.height);
  ctx.restore();
  return canvas;
}
export async function imagesPdf(images: HTMLCanvasElement[], options: PdfOptions): Promise<Blob> {
  if (images.length < 1 || images.length > 20) throw new Error("Add 1–20 images to make a PDF.");
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  for (const image of images) {
    const layout = pdfPageLayout(image.width, image.height, options),
      canvas = drawPdfPage(image, options);
    const embedded = await pdf.embedJpg(canvas.toDataURL("image/jpeg", 0.92));
    pdf
      .addPage([layout.width, layout.height])
      .drawImage(embedded, { x: 0, y: 0, width: layout.width, height: layout.height });
  }
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}
