export interface Rgba {
  r: number;
  g: number;
  b: number;
  /** 0–1 */
  a: number;
}
const NUM = "(-?\\d*\\.?\\d+)";
const ALPHA = "(?:\\s*[,/]\\s*(\\d*\\.?\\d+%?))?";
function alpha(value: string | undefined): number | null {
  if (value === undefined) return 1;
  const n = value.endsWith("%") ? Number(value.slice(0, -1)) / 100 : Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1 ? Math.round(n * 100) / 100 : null;
}
export function parseHex(input: string): Rgba | null {
  const match = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(input.trim());
  if (!match?.[1]) return null;
  let hex = match[1];
  if (hex.length <= 4)
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return {
    r: n(0),
    g: n(2),
    b: n(4),
    a: hex.length === 8 ? Math.round((n(6) / 255) * 100) / 100 : 1,
  };
}
export function parseRgb(input: string): Rgba | null {
  const match = new RegExp(
    `^(?:rgba?\\s*\\()?\\s*${NUM}\\s*[,\\s]\\s*${NUM}\\s*[,\\s]\\s*${NUM}${ALPHA}\\s*\\)?$`,
    "i",
  ).exec(input.trim());
  if (!match) return null;
  const [r, g, b] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const a = alpha(match[4]);
  if (a === null || [r, g, b].some((v) => !Number.isFinite(v) || v < 0 || v > 255)) return null;
  return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
}
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = (((h % 360) + 360) % 360) / 60,
    sat = s / 100,
    light = l / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat,
    x = c * (1 - Math.abs((hue % 2) - 1)),
    m = light - c / 2;
  const [r, g, b] =
    hue < 1
      ? [c, x, 0]
      : hue < 2
        ? [x, c, 0]
        : hue < 3
          ? [0, c, x]
          : hue < 4
            ? [0, x, c]
            : hue < 5
              ? [x, 0, c]
              : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const R = r / 255,
    G = g / 255,
    B = b / 255;
  const max = Math.max(R, G, B),
    min = Math.min(R, G, B),
    d = max - min,
    l = (max + min) / 2;
  let h = 0;
  if (d) {
    h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [h % 360, Math.round(s * 100), Math.round(l * 100)];
}
export function parseHsl(input: string): Rgba | null {
  const match = new RegExp(
    `^(?:hsla?\\s*\\()?\\s*${NUM}(?:deg|°)?\\s*[,\\s]\\s*${NUM}%?\\s*[,\\s]\\s*${NUM}%?${ALPHA}\\s*\\)?$`,
    "i",
  ).exec(input.trim());
  if (!match) return null;
  const [h, s, l] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const a = alpha(match[4]);
  if (
    a === null ||
    !Number.isFinite(h) ||
    [s, l].some((v) => !Number.isFinite(v) || v < 0 || v > 100)
  )
    return null;
  const [r, g, b] = hslToRgb(h, s, l);
  return { r, g, b, a };
}
const two = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
export function formatHex(c: Rgba): string {
  return `#${two(c.r)}${two(c.g)}${two(c.b)}${c.a < 1 ? two(Math.round(c.a * 255)) : ""}`;
}
export function formatRgb(c: Rgba): string {
  return c.a < 1 ? `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})` : `rgb(${c.r}, ${c.g}, ${c.b})`;
}
export function formatHsl(c: Rgba): string {
  const [h, s, l] = rgbToHsl(c.r, c.g, c.b);
  return c.a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${c.a})` : `hsl(${h}, ${s}%, ${l}%)`;
}
