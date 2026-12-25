import { parseHex } from "../color-converter/engine";

/** WCAG relative luminance of an sRGB color, 0 (black) to 1 (white). */
export function luminance(r: number, g: number, b: number): number {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
/** Contrast ratio between two HEX colors, from 1 (identical) to 21 (black on white). */
export function contrastRatio(first: string, second: string): number {
  const a = parseHex(first),
    b = parseHex(second);
  if (!a || !b) throw new Error("Enter both colors as HEX codes, for example #1A73E8.");
  const one = luminance(a.r, a.g, a.b),
    two = luminance(b.r, b.g, b.b);
  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}
/** Ratios are cut, not rounded up, so 4.499 never shows as a pass at 4.5. */
export const ratioLabel = (ratio: number) => `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
export interface ContrastCheck {
  label: string;
  needs: number;
  passes: boolean;
}
export function contrastChecks(ratio: number): ContrastCheck[] {
  const check = (label: string, needs: number) => ({ label, needs, passes: ratio >= needs });
  return [
    check("AA · normal text", 4.5),
    check("AA · large text", 3),
    check("AAA · normal text", 7),
    check("AAA · large text", 4.5),
    check("Icons, borders and buttons", 3),
  ];
}
/** Six-digit uppercase HEX, or null when the text is not a color. */
export function cleanHex(value: string): string | null {
  const color = parseHex(value);
  if (!color) return null;
  return `#${[color.r, color.g, color.b].map((n) => n.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}
