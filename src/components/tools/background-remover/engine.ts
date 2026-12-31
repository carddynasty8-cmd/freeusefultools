export type RGB = readonly [number, number, number];
export interface Pixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
export const MAX_PIXELS = 4_000_000;
export const MAX_BYTES = 20 * 1024 * 1024;

export function validateImage(width: number, height: number): void {
  if (width < 1 || height < 1 || width * height > MAX_PIXELS) {
    throw new Error("This image is too large to process.");
  }
}

/** Largest size with the same proportions that fits the pixel limit; never enlarges. */
export function fitWithinLimit(
  width: number,
  height: number,
  maxPixels = MAX_PIXELS,
): { width: number; height: number } {
  if (width * height <= maxPixels) return { width, height };
  const scale = Math.sqrt(maxPixels / (width * height));
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  };
}

export type ImageFormat = "jpeg" | "png" | "webp" | "heic" | "unknown";

/** Reads the real format from a file's first bytes; names and reported types can be wrong. */
export function sniffFormat(bytes: Uint8Array): ImageFormat {
  const text = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes[0] === 0x89 && text(1, 4) === "PNG") return "png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (text(4, 8) === "ftyp" && /^(hei[cxms]|hev[cmx]|mif1|msf1)$/.test(text(8, 12))) return "heic";
  return "unknown";
}

export function sampleColor(image: Pixels, x: number, y: number): RGB {
  const i =
    (Math.min(image.height - 1, Math.max(0, Math.floor(y))) * image.width +
      Math.min(image.width - 1, Math.max(0, Math.floor(x)))) *
    4;
  return [image.data[i] ?? 0, image.data[i + 1] ?? 0, image.data[i + 2] ?? 0];
}

/** Most common corner colour, avoiding a subject occupying just one corner. */
export function detectColor(image: Pixels): RGB {
  const corners = [
    sampleColor(image, 0, 0),
    sampleColor(image, image.width - 1, 0),
    sampleColor(image, 0, image.height - 1),
    sampleColor(image, image.width - 1, image.height - 1),
  ];
  return (
    [...corners].sort(
      (a, b) =>
        corners.filter((c) => distance(c, b) < 20).length -
        corners.filter((c) => distance(c, a) < 20).length,
    )[0] ?? [255, 255, 255]
  );
}
function distance(a: RGB, b: RGB) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}
const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/** Colour matching only; no subject recognition. Feathering softens colour-distance transitions. */
export async function removeBackground(
  image: Pixels,
  color: RGB,
  tolerance: number,
  softness: number,
  contiguous: boolean,
): Promise<Uint8ClampedArray> {
  validateImage(image.width, image.height);
  const count = image.width * image.height;
  const output = new Uint8ClampedArray(image.data);
  const threshold = (Math.max(0, Math.min(100, tolerance)) * 441.673) / 100;
  const feather = (Math.max(0, Math.min(100, softness)) * 441.673) / 100;
  const matching = new Uint8Array(count);
  for (let p = 0; p < count; p++) {
    const i = p * 4;
    const d = distance([image.data[i] ?? 0, image.data[i + 1] ?? 0, image.data[i + 2] ?? 0], color);
    if (d <= threshold + feather || (image.data[i + 3] ?? 0) === 0) {
      matching[p] = 1;
      const fraction = d <= threshold ? 0 : feather > 0 ? (d - threshold) / feather : 1;
      output[i + 3] = Math.round((image.data[i + 3] ?? 0) * fraction);
    }
    if (p % 65536 === 0) await yieldToBrowser();
  }
  if (!contiguous) return output;
  const visited = new Uint8Array(count);
  const queue = new Int32Array(count);
  let head = 0,
    tail = 0;
  const add = (p: number) => {
    if (matching[p] && !visited[p]) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };
  for (let x = 0; x < image.width; x++) {
    add(x);
    add((image.height - 1) * image.width + x);
  }
  for (let y = 0; y < image.height; y++) {
    add(y * image.width);
    add(y * image.width + image.width - 1);
  }
  while (head < tail) {
    const p = queue[head++] ?? 0;
    const x = p % image.width;
    if (x > 0) add(p - 1);
    if (x + 1 < image.width) add(p + 1);
    if (p >= image.width) add(p - image.width);
    if (p + image.width < count) add(p + image.width);
    if (head % 65536 === 0) await yieldToBrowser();
  }
  for (let p = 0; p < count; p++) if (!visited[p]) output[p * 4 + 3] = image.data[p * 4 + 3] ?? 0;
  return output;
}

/** Modify alpha only; restoration recovers the original alpha, including transparency. */
export function brush(
  original: Pixels,
  output: Uint8ClampedArray,
  x: number,
  y: number,
  radius: number,
  restore: boolean,
): void {
  for (
    let py = Math.max(0, Math.floor(y - radius));
    py <= Math.min(original.height - 1, Math.ceil(y + radius));
    py++
  ) {
    for (
      let px = Math.max(0, Math.floor(x - radius));
      px <= Math.min(original.width - 1, Math.ceil(x + radius));
      px++
    ) {
      if (Math.hypot(px - x, py - y) <= radius) {
        const i = (py * original.width + px) * 4 + 3;
        output[i] = restore ? (original.data[i] ?? 0) : 0;
      }
    }
  }
}
