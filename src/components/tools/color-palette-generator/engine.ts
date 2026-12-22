export type Harmony = "analogous" | "complementary" | "triadic" | "monochromatic";
export type ColorFormat = "hex" | "rgb" | "hsl";
export const INITIAL_COLORS = ["#6366F1", "#A855F7", "#EC4899", "#F59E0B", "#14B8A6"];
export function normalizeHex(value: string): string | null {
  const hex = value.trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(hex)) return `#${hex.split("").map((c) => c + c).join("").toUpperCase()}`;
  return /^[\da-f]{6}$/i.test(hex) ? `#${hex.toUpperCase()}` : null;
}
export function rgb(hex: string): [number, number, number] {
  const valid = normalizeHex(hex);
  if (!valid) throw new Error("Enter a valid HEX color, such as #6366F1.");
  return [1, 3, 5].map((start) => parseInt(valid.slice(start, start + 2), 16)) as [number, number, number];
}
export function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}
export function hsl(hex: string): [number, number, number] {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((h * 60) + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100];
}
export function fromHsl(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const channels = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex((channels[0]! + m) * 255, (channels[1]! + m) * 255, (channels[2]! + m) * 255);
}
export function generatePalette(base: string, mode: Harmony): string[] {
  const [h, s, l] = hsl(base);
  const offsets = mode === "analogous" ? [0, -30, -15, 15, 30] : mode === "complementary" ? [0, 0, 180, 180, 180] : mode === "triadic" ? [0, 120, 240, 120, 240] : [0, 0, 0, 0, 0];
  return offsets.map((offset, i) => i === 0 ? normalizeHex(base)! : fromHsl(h + offset, s, mode === "monochromatic" ? 20 + i * 16 : Math.max(15, Math.min(85, l + [-0, -16, 8, 20, -8][i]!))));
}
export function mergeUnlocked(current: string[], incoming: string[], locked: boolean[]): string[] {
  return current.map((color, i) => locked[i] ? color : (incoming[i] ?? color));
}
export function formatColor(hex: string, format: ColorFormat): string {
  if (format === "rgb") return `rgb(${rgb(hex).join(", ")})`;
  if (format === "hsl") { const [h, s, l] = hsl(hex).map(Math.round); return `hsl(${h}, ${s}%, ${l}%)`; }
  return normalizeHex(hex)!;
}
/** Black or white with the higher WCAG contrast against the swatch. */
export function textColor(hex: string): string {
  const [r, g, b] = rgb(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? "#000000" : "#FFFFFF";
}
/** Quantized dominant colors, ignoring transparent pixels; bounded input sampling. */
export function extractColors(pixels: Uint8ClampedArray, count = 5): string[] {
  const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
  const step = Math.max(1, Math.ceil(pixels.length / 4 / 40000)) * 4;
  for (let i = 0; i < pixels.length; i += step) {
    if ((pixels[i + 3] ?? 0) < 128) continue;
    const r = pixels[i] ?? 0, g = pixels[i + 1] ?? 0, b = pixels[i + 2] ?? 0;
    const key = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
    const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    bin.n++; bin.r += r; bin.g += g; bin.b += b; bins.set(key, bin);
  }
  const candidates = [...bins.values()].sort((a, b) => b.n - a.n).map((v) => toHex(v.r / v.n, v.g / v.n, v.b / v.n));
  const colors: string[] = [];
  for (const color of candidates) {
    const channels = rgb(color);
    if (colors.every((other) => rgb(other).reduce((sum, v, i) => sum + (v - channels[i]!) ** 2, 0) > 1600)) colors.push(color);
    if (colors.length === count) break;
  }
  return colors;
}
export function cssPalette(colors: string[]): string { return `:root {\n${colors.map((color, i) => `  --palette-${i + 1}: ${color};`).join("\n")}\n}\n`; }
export function svgPalette(colors: string[]): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="300" viewBox="0 0 1000 300">${colors.map((color, i) => `<rect x="${i * 200}" width="200" height="300" fill="${normalizeHex(color)}"/><text x="${i * 200 + 100}" y="265" text-anchor="middle" font-family="sans-serif" font-size="22" fill="${textColor(color)}">${normalizeHex(color)}</text>`).join("")}</svg>`;
}
