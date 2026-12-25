/** A circle inside a picture, in pixels: the top-left corner of its square and its width. */
export interface Circle {
  x: number;
  y: number;
  size: number;
}
/** The largest centered circle, slightly inset so its handles are easy to grab. */
export function centeredCircle(width: number, height: number, fill = 0.9): Circle {
  const size = Math.max(1, Math.round(Math.min(width, height) * fill));
  return { x: Math.round((width - size) / 2), y: Math.round((height - size) / 2), size };
}
/** Keeps the circle whole and inside the picture. */
export function clampCircle(circle: Circle, width: number, height: number): Circle {
  const size = Math.max(1, Math.min(Math.round(circle.size), width, height));
  return {
    size,
    x: Math.min(Math.max(0, Math.round(circle.x)), width - size),
    y: Math.min(Math.max(0, Math.round(circle.y)), height - size),
  };
}
export const CIRCLE_SIZES = [0, 128, 256, 400, 512, 800, 1024];
/** The saved width: the circle's own size, or a fixed size when one is chosen. */
export function outputSize(circle: Circle, chosen: number): number {
  return chosen > 0 ? chosen : circle.size;
}
/** Draws the circle on a square canvas; everything outside it is transparent or the fill color. */
export function drawCircle(source: HTMLCanvasElement, circle: Circle, size: number, fill?: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the image.");
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(source, circle.x, circle.y, circle.size, circle.size, 0, 0, size, size);
  return canvas;
}
