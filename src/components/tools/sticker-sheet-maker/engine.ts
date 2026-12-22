export type Paper = "a4" | "letter" | "square";
export interface SheetOptions { paper: Paper; columns: number; rows: number; margin: number; gap: number; border: number; shape: "rectangle" | "circle"; guides: boolean; transparent: boolean; dpi: number }
export const DEFAULT_SHEET: SheetOptions = { paper: "a4", columns: 3, rows: 4, margin: 10, gap: 4, border: 2, shape: "rectangle", guides: false, transparent: false, dpi: 150 };
export const PAPERS: Record<Paper, { width: number; height: number; label: string }> = { a4: { width: 210, height: 297, label: "A4 (210 × 297 mm)" }, letter: { width: 215.9, height: 279.4, label: "US Letter (8.5 × 11 in)" }, square: { width: 152.4, height: 152.4, label: "Square (6 × 6 in)" } };
export interface Box { x: number; y: number; width: number; height: number }
export function sheetLayout(o: SheetOptions, count: number) {
  const paper = PAPERS[o.paper];
  if (!paper || ![96, 150].includes(o.dpi) || !["rectangle", "circle"].includes(o.shape)) throw new Error("Choose a supported paper size, shape and resolution.");
  if (![o.columns, o.rows].every((n) => Number.isInteger(n) && n >= 1 && n <= 8)) throw new Error("Use 1–8 rows and columns.");
  if (![o.margin, o.gap, o.border].every(Number.isFinite) || o.margin < 0 || o.margin > 30 || o.gap < 0 || o.gap > 20 || o.border < 0 || o.border > 8) throw new Error("Keep margins, spacing and borders within their supported ranges.");
  const capacity = o.columns * o.rows;
  if (!Number.isInteger(count) || count < 1) throw new Error("Add at least one sticker image.");
  if (count > capacity) throw new Error(`${count} stickers need more space. Increase rows or columns, or reduce copies to fit ${capacity} slots.`);
  const width = (paper.width - o.margin * 2 - o.gap * (o.columns - 1)) / o.columns;
  const height = (paper.height - o.margin * 2 - o.gap * (o.rows - 1)) / o.rows;
  if (Math.min(width, height) - o.border * 2 < 5) throw new Error("The stickers are too small. Reduce margins, spacing or borders, or use fewer rows and columns.");
  const boxes: Box[] = Array.from({ length: count }, (_, i) => {
    const x = o.margin + (i % o.columns) * (width + o.gap), y = o.margin + Math.floor(i / o.columns) * (height + o.gap);
    const side = Math.min(width, height);
    return o.shape === "circle" ? { x: x + (width - side) / 2, y: y + (height - side) / 2, width: side, height: side } : { x, y, width, height };
  });
  return { paper, capacity, boxes, pixelWidth: Math.round(paper.width / 25.4 * o.dpi), pixelHeight: Math.round(paper.height / 25.4 * o.dpi) };
}
export function containBox(width: number, height: number, box: Box): Box {
  if (width <= 0 || height <= 0) throw new Error("This sticker image has no dimensions.");
  const scale = Math.min(box.width / width, box.height / height);
  return { x: box.x + (box.width - width * scale) / 2, y: box.y + (box.height - height * scale) / 2, width: width * scale, height: height * scale };
}
export function expandCopies<T>(items: { image: T; copies: number }[]): T[] {
  return items.flatMap(({ image, copies }) => {
    if (!Number.isInteger(copies) || copies < 1 || copies > 64) throw new Error("Use 1–64 copies per image.");
    return Array.from({ length: copies }, () => image);
  });
}
export function drawSheet(images: HTMLCanvasElement[], o: SheetOptions): HTMLCanvasElement {
  const layout = sheetLayout(o, images.length), canvas = document.createElement("canvas");
  canvas.width = layout.pixelWidth; canvas.height = layout.pixelHeight;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Your browser could not prepare the sheet.");
  ctx.scale(o.dpi / 25.4, o.dpi / 25.4); ctx.imageSmoothingQuality = "high";
  if (!o.transparent) { ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, layout.paper.width, layout.paper.height); }
  layout.boxes.forEach((box, index) => {
    const image = images[index]!;
    const path = () => { ctx.beginPath(); if (o.shape === "circle") ctx.arc(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, 0, Math.PI * 2); else ctx.rect(box.x, box.y, box.width, box.height); };
    ctx.save(); path(); ctx.clip();
    if (o.border > 0) { ctx.fillStyle = "#FFFFFF"; ctx.fill(); }
    const inner = { x: box.x + o.border, y: box.y + o.border, width: box.width - o.border * 2, height: box.height - o.border * 2 };
    const fitted = containBox(image.width, image.height, inner);
    if (o.shape === "circle") { ctx.beginPath(); ctx.arc(box.x + box.width / 2, box.y + box.height / 2, box.width / 2 - o.border, 0, Math.PI * 2); ctx.clip(); }
    ctx.drawImage(image, fitted.x, fitted.y, fitted.width, fitted.height); ctx.restore();
    if (o.guides) { ctx.save(); path(); ctx.strokeStyle = "#777777"; ctx.lineWidth = .2; ctx.setLineDash([1.5, 1]); ctx.stroke(); ctx.restore(); }
  });
  return canvas;
}
export async function sheetPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Your browser could not export PNG.")), "image/png"));
}
export async function sheetPdf(png: Blob, paper: Paper): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const document = await PDFDocument.create(), dimensions = PAPERS[paper];
  const size: [number, number] = [dimensions.width / 25.4 * 72, dimensions.height / 25.4 * 72];
  const page = document.addPage(size), image = await document.embedPng(await png.arrayBuffer());
  page.drawImage(image, { x: 0, y: 0, width: size[0], height: size[1] });
  return new Blob([new Uint8Array(await document.save())], { type: "application/pdf" });
}
