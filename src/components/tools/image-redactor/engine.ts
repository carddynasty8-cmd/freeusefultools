import { blurPixels } from "../background-blur/engine";

/** A rectangle as fractions of the picture, 0 to 1, so it survives any display size. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type RedactStyle = "pixelate" | "blur" | "solid";
export const MAX_AREAS = 20;
export const NEW_AREA: Area = { x: 0.3, y: 0.4, width: 0.4, height: 0.2 };
/** Where each extra box first appears, so a new one does not cover the boxes already placed. */
const SLOTS: [number, number][] = [
  [0.05, 0.08],
  [0.65, 0.08],
  [0.05, 0.77],
  [0.65, 0.77],
  [0.35, 0.08],
  [0.35, 0.77],
  [0.05, 0.42],
  [0.65, 0.42],
];
export function nextArea(existing: number): Area {
  const [x, y] = SLOTS[Math.max(0, existing - 1) % SLOTS.length] ?? [0.05, 0.08];
  return { x, y, width: 0.3, height: 0.15 };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Keeps an area inside the picture and at least 1% in each direction. */
export function clampArea(area: Area): Area {
  const width = clamp(area.width, 0.01, 1),
    height = clamp(area.height, 0.01, 1);
  return { x: clamp(area.x, 0, 1 - width), y: clamp(area.y, 0, 1 - height), width, height };
}

/** Whole-pixel rectangle that fully covers the area: edges grow outward, never inward. */
export function areaRect(area: Area, width: number, height: number) {
  const a = clampArea(area);
  // The small allowance stops rounding noise (0.2 + 0.4 = 0.6000000000000001) adding a pixel.
  const left = clamp(Math.floor(a.x * width + 1e-6), 0, width - 1),
    top = clamp(Math.floor(a.y * height + 1e-6), 0, height - 1);
  const right = clamp(Math.ceil((a.x + a.width) * width - 1e-6), left + 1, width),
    bottom = clamp(Math.ceil((a.y + a.height) * height - 1e-6), top + 1, height);
  return { left, top, width: right - left, height: bottom - top };
}
type Rect = ReturnType<typeof areaRect>;

/** Size of the squares, or the blur reach, for a strength of 1 to 100 on this picture. */
export function redactScale(width: number, height: number, strength: number): number {
  const level = clamp(Math.round(strength), 1, 100);
  return Math.max(4, Math.round((Math.min(width, height) * level) / 1000));
}

export function fillRect(data: Uint8ClampedArray, width: number, rect: Rect, rgb: [number, number, number]) {
  for (let y = rect.top; y < rect.top + rect.height; y++)
    for (let x = rect.left; x < rect.left + rect.width; x++) {
      const i = (y * width + x) * 4;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255;
    }
}

/** Replaces each block of pixels with its average color. */
export function pixelateRect(data: Uint8ClampedArray, width: number, rect: Rect, block: number) {
  const size = Math.max(2, Math.round(block));
  for (let by = rect.top; by < rect.top + rect.height; by += size)
    for (let bx = rect.left; bx < rect.left + rect.width; bx += size) {
      const endY = Math.min(by + size, rect.top + rect.height),
        endX = Math.min(bx + size, rect.left + rect.width);
      let r = 0,
        g = 0,
        b = 0,
        count = 0;
      for (let y = by; y < endY; y++)
        for (let x = bx; x < endX; x++) {
          const i = (y * width + x) * 4;
          r += data[i]!;
          g += data[i + 1]!;
          b += data[i + 2]!;
          count++;
        }
      r = Math.round(r / count);
      g = Math.round(g / count);
      b = Math.round(b / count);
      for (let y = by; y < endY; y++)
        for (let x = bx; x < endX; x++) {
          const i = (y * width + x) * 4;
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
          data[i + 3] = 255;
        }
    }
}

/** Blurs only the rectangle, using only the pixels inside it. */
export function blurRect(data: Uint8ClampedArray, width: number, rect: Rect, radius: number) {
  const reach = clamp(Math.round(radius), 1, 40);
  let region: Uint8ClampedArray = new Uint8ClampedArray(rect.width * rect.height * 4);
  for (let y = 0; y < rect.height; y++) {
    const from = ((rect.top + y) * width + rect.left) * 4;
    region.set(data.subarray(from, from + rect.width * 4), y * rect.width * 4);
  }
  // Three passes of a box blur give a smooth, hard-to-read result.
  for (let pass = 0; pass < 3; pass++) region = blurPixels(region, rect.width, rect.height, reach);
  for (let i = 3; i < region.length; i += 4) region[i] = 255;
  for (let y = 0; y < rect.height; y++)
    data.set(
      region.subarray(y * rect.width * 4, (y + 1) * rect.width * 4),
      ((rect.top + y) * width + rect.left) * 4,
    );
}

/** Hides every area in place. The original pixels under an area are not kept. */
export function redactPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  areas: Area[],
  style: RedactStyle,
  strength: number,
  color: [number, number, number] = [0, 0, 0],
): void {
  const scale = redactScale(width, height, strength);
  for (const area of areas.slice(0, MAX_AREAS)) {
    const rect = areaRect(area, width, height);
    if (style === "solid") fillRect(data, width, rect, color);
    else if (style === "pixelate") pixelateRect(data, width, rect, scale);
    else blurRect(data, width, rect, scale);
  }
}
