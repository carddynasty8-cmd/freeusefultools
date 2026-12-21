import { describe, expect, it } from "vitest";
import {
  brush,
  detectColor,
  fitWithinLimit,
  removeBackground,
  sampleColor,
  sniffFormat,
  validateImage,
  type Pixels,
} from "@/components/tools/background-remover/engine";
function fixture(rows: string[]): Pixels {
  return {
    width: rows[0]?.length ?? 0,
    height: rows.length,
    data: new Uint8ClampedArray(
      rows.flatMap((row) =>
        [...row].flatMap((c) =>
          c === "w" ? [255, 255, 255, 255] : c === "t" ? [255, 255, 255, 0] : [200, 0, 0, 255],
        ),
      ),
    ),
  };
}
describe("browser background removal", () => {
  it("detects the majority corner color and clamps sampled coordinates", () => {
    const image = fixture(["rww", "www", "www"]);
    expect(detectColor(image)).toEqual([255, 255, 255]);
    expect(sampleColor(image, -10, -10)).toEqual([200, 0, 0]);
  });
  it("edge mode preserves enclosed matching regions", async () => {
    const image = fixture(["wwwww", "wrrrw", "wrwrw", "wrrrw", "wwwww"]);
    const output = await removeBackground(image, [255, 255, 255], 0, 0, true);
    expect(output[3]).toBe(0);
    expect(output[(2 * 5 + 2) * 4 + 3]).toBe(255);
    expect(output[6 * 4 + 3]).toBe(255);
  });
  it("global mode removes enclosed matching regions too", async () => {
    const image = fixture(["rrr", "rwr", "rrr"]);
    const output = await removeBackground(image, [255, 255, 255], 0, 0, false);
    expect(output[4 * 4 + 3]).toBe(0);
    expect(output[3]).toBe(255);
  });
  it("tolerance includes near-solid background colors", async () => {
    const image = { width: 1, height: 1, data: new Uint8ClampedArray([240, 240, 240, 255]) };
    expect((await removeBackground(image, [255, 255, 255], 0, 0, false))[3]).toBe(255);
    expect((await removeBackground(image, [255, 255, 255], 10, 0, false))[3]).toBe(0);
  });
  it("edge softness gives partial alpha without changing RGB", async () => {
    const image = { width: 1, height: 1, data: new Uint8ClampedArray([230, 230, 230, 255]) };
    const output = await removeBackground(image, [255, 255, 255], 0, 20, false);
    expect(output[3]).toBeGreaterThan(0);
    expect(output[3]).toBeLessThan(255);
    expect([...output.slice(0, 3)]).toEqual([230, 230, 230]);
  });
  it("keeps existing transparency and never changes the original", async () => {
    const image = fixture(["tw"]),
      before = new Uint8ClampedArray(image.data);
    const output = await removeBackground(image, [255, 255, 255], 0, 0, true);
    expect([...output.filter((_, i) => i % 4 === 3)]).toEqual([0, 0]);
    expect(image.data).toEqual(before);
  });
  it("erase and restore operate within the brush radius and restore original alpha", () => {
    const image = fixture(["tww"]),
      output = new Uint8ClampedArray(image.data);
    brush(image, output, 1, 0, 0.5, false);
    expect(output[7]).toBe(0);
    expect(output[11]).toBe(255);
    brush(image, output, 1, 0, 1, true);
    expect(output[7]).toBe(255);
    expect(output[3]).toBe(0);
  });
  it("reduces photos over 4 megapixels to fit, keeping proportions, and never enlarges", () => {
    expect(fitWithinLimit(2000, 2000)).toEqual({ width: 2000, height: 2000 });
    const fitted = fitWithinLimit(4000, 3000);
    expect(fitted.width * fitted.height).toBeLessThanOrEqual(4_000_000);
    expect(fitted.width / fitted.height).toBeCloseTo(4 / 3, 2);
    expect(fitted.width).toBeGreaterThan(2300);
    expect(() => validateImage(fitted.width, fitted.height)).not.toThrow();
  });
  it("recognises image formats from file contents, not names", () => {
    const bytes = (...values: (number | string)[]) =>
      new Uint8Array(
        values.flatMap((v) => (typeof v === "string" ? [...v].map((c) => c.charCodeAt(0)) : [v])),
      );
    expect(sniffFormat(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe("jpeg");
    expect(sniffFormat(bytes(0x89, "PNG", 0x0d, 0x0a))).toBe("png");
    expect(sniffFormat(bytes("RIFF", 0, 0, 0, 0, "WEBP"))).toBe("webp");
    expect(sniffFormat(bytes(0, 0, 0, 0x18, "ftypheic"))).toBe("heic");
    expect(sniffFormat(bytes("GIF89a"))).toBe("unknown");
    expect(sniffFormat(bytes())).toBe("unknown");
  });
});
