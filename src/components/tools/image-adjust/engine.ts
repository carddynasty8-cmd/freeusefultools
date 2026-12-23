/** Pixel helpers for simple whole-image adjustments. Pixels are RGBA, four bytes each. */

export type ToneStyle = "grayscale" | "sepia" | "black-white";
/**
 * Grayscale uses the usual brightness weights; sepia warms the grey; black-white
 * turns each pixel fully black or white around a threshold (0–255). `amount`
 * (0–100) blends the effect with the original. Transparency is unchanged.
 */
export function tonePixels(
  data: Uint8ClampedArray,
  style: ToneStyle,
  amount = 100,
  threshold = 128,
): void {
  const mix = Math.max(0, Math.min(100, amount)) / 100;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 0,
      g = data[i + 1] ?? 0,
      b = data[i + 2] ?? 0;
    const grey = 0.299 * r + 0.587 * g + 0.114 * b;
    let nr = grey,
      ng = grey,
      nb = grey;
    if (style === "sepia") {
      nr = Math.min(255, 0.393 * r + 0.769 * g + 0.189 * b);
      ng = Math.min(255, 0.349 * r + 0.686 * g + 0.168 * b);
      nb = Math.min(255, 0.272 * r + 0.534 * g + 0.131 * b);
    } else if (style === "black-white") {
      nr = ng = nb = grey >= threshold ? 255 : 0;
    }
    data[i] = r + (nr - r) * mix;
    data[i + 1] = g + (ng - g) * mix;
    data[i + 2] = b + (nb - b) * mix;
  }
}
/** Each color becomes its opposite; transparency is unchanged. */
export function invertPixels(data: Uint8ClampedArray): void {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 255 - (data[i] ?? 0);
    data[i + 1] = 255 - (data[i + 1] ?? 0);
    data[i + 2] = 255 - (data[i + 2] ?? 0);
  }
}
/** Mirrors pixels left to right, top to bottom, or both, into a new array. */
export function flipPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  horizontal: boolean,
  vertical: boolean,
): Uint8ClampedArray {
  if (data.length !== width * height * 4) throw new Error("The image size does not match its pixels.");
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    const sourceY = vertical ? height - 1 - y : y;
    for (let x = 0; x < width; x++) {
      const sourceX = horizontal ? width - 1 - x : x;
      const from = (sourceY * width + sourceX) * 4,
        to = (y * width + x) * 4;
      out[to] = data[from] ?? 0;
      out[to + 1] = data[from + 1] ?? 0;
      out[to + 2] = data[from + 2] ?? 0;
      out[to + 3] = data[from + 3] ?? 0;
    }
  }
  return out;
}
/** Copies a canvas and lets `change` edit or replace its pixels. */
export function mapCanvas(
  source: HTMLCanvasElement,
  change: (data: Uint8ClampedArray, width: number, height: number) => Uint8ClampedArray | void,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d"),
    from = source.getContext("2d");
  if (!ctx || !from) throw new Error("Your browser could not prepare the image.");
  const pixels = from.getImageData(0, 0, source.width, source.height);
  const replaced = change(pixels.data, source.width, source.height);
  if (replaced) pixels.data.set(replaced);
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}
