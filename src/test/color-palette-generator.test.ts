import { describe, expect, it } from "vitest";
import { cssPalette, extractColors, formatColor, fromHsl, generatePalette, hsl, mergeUnlocked, normalizeHex, svgPalette, textColor } from "@/components/tools/color-palette-generator/engine";
describe("color palette generator", () => {
  it("normalizes HEX and rejects invalid colors", () => {
    expect(normalizeHex("abc")).toBe("#AABBCC");
    expect(normalizeHex("#12abEF")).toBe("#12ABEF");
    expect(normalizeHex("#oops")).toBeNull();
  });
  it("creates five colors and preserves the base", () => {
    for (const mode of ["analogous", "complementary", "triadic", "monochromatic"] as const) {
      const colors = generatePalette("#FF0000", mode);
      expect(colors).toHaveLength(5);
      expect(colors[0]).toBe("#FF0000");
      expect(colors.every((color) => normalizeHex(color) === color)).toBe(true);
    }
  });
  it("uses neighboring analogous hues", () => {
    expect(generatePalette("#FF0000", "analogous").map((color) => Math.round(hsl(color)[0]))).toEqual([0, 330, 345, 15, 30]);
  });
  it("uses opposite complementary hues", () => {
    expect(generatePalette("#FF0000", "complementary").map((color) => Math.round(hsl(color)[0]))).toEqual([0, 0, 180, 180, 180]);
  });
  it("spaces triadic hues 120 degrees apart", () => {
    expect(generatePalette("#FF0000", "triadic").map((color) => Math.round(hsl(color)[0]))).toEqual([0, 120, 240, 120, 240]);
  });
  it("keeps monochromatic hue while varying lightness", () => {
    const colors = generatePalette("#FF0000", "monochromatic");
    expect(colors.map((color) => hsl(color)[0])).toEqual([0, 0, 0, 0, 0]);
    expect(new Set(colors).size).toBe(5);
  });
  it("keeps locked and unfilled swatches unchanged", () => {
    expect(mergeUnlocked(["#111111", "#222222", "#333333"], ["#AAAAAA", "#BBBBBB"], [true, false, false])).toEqual(["#111111", "#BBBBBB", "#333333"]);
  });
  it("formats RGB and HSL values", () => {
    expect(formatColor("#FF0000", "rgb")).toBe("rgb(255, 0, 0)");
    expect(formatColor("#FF0000", "hsl")).toBe("hsl(0, 100%, 50%)");
    expect(fromHsl(360, 100, 50)).toBe("#FF0000");
  });
  it("extracts dominant colors in frequency order and ignores transparency", () => {
    const pixels = new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255, 0, 255, 0, 0]);
    expect(extractColors(pixels)).toEqual(["#FF0000", "#0000FF"]);
    expect(extractColors(new Uint8ClampedArray([255, 0, 0, 0]))).toEqual([]);
  });
  it("exports the exact palette values", () => {
    expect(cssPalette(["#FF0000"])).toContain("--palette-1: #FF0000;");
    expect(svgPalette(["#FF0000"])).toContain('fill="#FF0000"');
  });
  it("chooses readable text on bright and dark swatches", () => {
    expect(textColor("#FFFFFF")).toBe("#000000");
    expect(textColor("#000000")).toBe("#FFFFFF");
  });
});
