export interface CollageOptions {
  width: number;
  height: number;
  columns: number;
  gap: number;
  margin: number;
  background: string;
  fit: "cover" | "contain";
}
export const DEFAULT_COLLAGE: CollageOptions = {
  width: 1200,
  height: 1200,
  columns: 2,
  gap: 12,
  margin: 12,
  background: "#FFFFFF",
  fit: "cover",
};
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export function collageLayout(o: CollageOptions, count: number): Box[] {
  if (!Number.isInteger(count) || count < 1 || count > 12)
    throw new Error("Add 1–12 photos to make a collage.");
  if (
    ![o.width, o.height].every((n) => Number.isInteger(n) && n >= 256 && n <= 2048) ||
    o.width * o.height > 4_000_000
  )
    throw new Error("Use dimensions from 256 to 2048 px, up to 4 megapixels total.");
  if (!Number.isInteger(o.columns) || o.columns < 1 || o.columns > 4)
    throw new Error("Choose 1–4 columns.");
  if (![o.gap, o.margin].every((n) => Number.isFinite(n) && n >= 0 && n <= 100))
    throw new Error("Use spacing and margins from 0 to 100 px.");
  if (!/^#[\da-f]{6}$/i.test(o.background))
    throw new Error("Use a six-digit HEX background color.");
  const columns = Math.min(o.columns, count),
    rows = Math.ceil(count / columns);
  const width = (o.width - 2 * o.margin - (columns - 1) * o.gap) / columns,
    height = (o.height - 2 * o.margin - (rows - 1) * o.gap) / rows;
  if (width < 10 || height < 10)
    throw new Error("Reduce spacing or margins to leave room for the photos.");
  return Array.from({ length: count }, (_, i) => ({
    x: o.margin + (i % columns) * (width + o.gap),
    y: o.margin + Math.floor(i / columns) * (height + o.gap),
    width,
    height,
  }));
}
export function fittedPhoto(
  width: number,
  height: number,
  box: Box,
  fit: "cover" | "contain",
  x = 50,
  y = 50,
): Box {
  if (width <= 0 || height <= 0) throw new Error("This photo has no dimensions.");
  const scale =
    fit === "cover"
      ? Math.max(box.width / width, box.height / height)
      : Math.min(box.width / width, box.height / height);
  const w = width * scale,
    h = height * scale;
  return {
    x: box.x + ((box.width - w) * Math.max(0, Math.min(100, x))) / 100,
    y: box.y + ((box.height - h) * Math.max(0, Math.min(100, y))) / 100,
    width: w,
    height: h,
  };
}
export function drawCollage(
  photos: { image: HTMLCanvasElement; x: number; y: number }[],
  o: CollageOptions,
): HTMLCanvasElement {
  const boxes = collageLayout(o, photos.length),
    canvas = document.createElement("canvas");
  canvas.width = o.width;
  canvas.height = o.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the collage.");
  ctx.fillStyle = o.background;
  ctx.fillRect(0, 0, o.width, o.height);
  ctx.imageSmoothingQuality = "high";
  photos.forEach((photo, i) => {
    const box = boxes[i]!,
      fitted = fittedPhoto(photo.image.width, photo.image.height, box, o.fit, photo.x, photo.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.width, box.height);
    ctx.clip();
    ctx.drawImage(photo.image, fitted.x, fitted.y, fitted.width, fitted.height);
    ctx.restore();
  });
  return canvas;
}
