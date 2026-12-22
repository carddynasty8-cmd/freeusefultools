export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export function clampCrop(crop: CropRect, width: number, height: number): CropRect {
  if (
    ![width, height, crop.x, crop.y, crop.width, crop.height].every(Number.isFinite) ||
    width < 1 ||
    height < 1
  )
    throw new Error("Enter valid crop dimensions.");
  const w = Math.max(1, Math.min(width, Math.round(crop.width)));
  const h = Math.max(1, Math.min(height, Math.round(crop.height)));
  return {
    x: Math.max(0, Math.min(width - w, Math.round(crop.x))),
    y: Math.max(0, Math.min(height - h, Math.round(crop.y))),
    width: w,
    height: h,
  };
}
export function centeredCrop(width: number, height: number, ratio?: number): CropRect {
  if (ratio !== undefined && (!Number.isFinite(ratio) || ratio <= 0))
    throw new Error("Choose a valid ratio.");
  let w = width,
    h = height;
  if (ratio) {
    if (w / h > ratio) w = h * ratio;
    else h = w / ratio;
  }
  return clampCrop({ x: (width - w) / 2, y: (height - h) / 2, width: w, height: h }, width, height);
}
export function resizeCrop(
  crop: CropRect,
  edge: "width" | "height",
  value: number,
  width: number,
  height: number,
  ratio?: number,
): CropRect {
  let w = edge === "width" ? value : crop.width,
    h = edge === "height" ? value : crop.height;
  if (ratio) {
    if (edge === "width") h = w / ratio;
    else w = h * ratio;
    const scale = Math.min(1, width / w, height / h);
    w *= scale;
    h *= scale;
  }
  return clampCrop({ ...crop, width: w, height: h }, width, height);
}
export function transformImage(
  source: HTMLCanvasElement,
  rotation: number,
  flipX: boolean,
  flipY: boolean,
): HTMLCanvasElement {
  const turned = ((rotation % 360) + 360) % 360;
  const canvas = document.createElement("canvas");
  const swap = turned === 90 || turned === 270;
  canvas.width = swap ? source.height : source.width;
  canvas.height = swap ? source.width : source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the crop.");
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.rotate((turned * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}
export function drawCrop(source: HTMLCanvasElement, crop: CropRect): HTMLCanvasElement {
  const rect = clampCrop(crop, source.width, source.height);
  const canvas = document.createElement("canvas");
  canvas.width = rect.width;
  canvas.height = rect.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the crop.");
  ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, rect.width, rect.height);
  return canvas;
}
