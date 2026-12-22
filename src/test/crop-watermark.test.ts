import { describe, expect, it } from "vitest";
import { centeredCrop, clampCrop, resizeCrop } from "@/components/tools/image-cropper/engine";
import {
  DEFAULT_WATERMARK,
  rotatedBounds,
  watermarkPositions,
} from "@/components/tools/watermark-creator/engine";

describe("Image Cropper", () => {
  it("keeps a freeform crop at full working dimensions", () => {
    expect(centeredCrop(1200, 800)).toEqual({ x: 0, y: 0, width: 1200, height: 800 });
  });
  it("centers a square without stretching or enlarging", () => {
    expect(centeredCrop(1200, 800, 1)).toEqual({ x: 200, y: 0, width: 800, height: 800 });
  });
  it("fits a portrait ratio inside a landscape image", () => {
    const crop = centeredCrop(1200, 800, 9 / 16);
    expect(crop).toEqual({ x: 375, y: 0, width: 450, height: 800 });
  });
  it("clamps selection and coordinates to real source pixels", () => {
    expect(clampCrop({ x: -10, y: 999, width: 3000, height: 200 }, 1200, 800)).toEqual({
      x: 0,
      y: 600,
      width: 1200,
      height: 200,
    });
    expect(clampCrop({ x: 10, y: 10, width: 0, height: -1 }, 100, 100)).toEqual({
      x: 10,
      y: 10,
      width: 1,
      height: 1,
    });
  });
  it("links exact width and height with a fixed ratio", () => {
    expect(
      resizeCrop({ x: 0, y: 0, width: 800, height: 800 }, "width", 640, 1200, 800, 16 / 9),
    ).toEqual({ x: 0, y: 0, width: 640, height: 360 });
  });
  it("fits oversized ratio requests rather than stretching", () => {
    expect(
      resizeCrop({ x: 0, y: 0, width: 800, height: 800 }, "height", 1600, 1200, 800, 1),
    ).toEqual({ x: 0, y: 0, width: 800, height: 800 });
  });
  it("rejects invalid dimensions and ratios", () => {
    expect(() => centeredCrop(1200, 800, 0)).toThrow();
    expect(() => clampCrop({ x: NaN, y: 0, width: 10, height: 10 }, 100, 100)).toThrow();
  });
});
describe("Watermark Creator", () => {
  it("positions a watermark inside the bottom-right margin", () => {
    expect(watermarkPositions(1000, 800, 200, 100, DEFAULT_WATERMARK)).toEqual([
      { x: 876, y: 726 },
    ]);
  });
  it("places a centered mark at the image center", () => {
    expect(
      watermarkPositions(1000, 800, 200, 100, { ...DEFAULT_WATERMARK, position: "center" }),
    ).toEqual([{ x: 500, y: 400 }]);
  });
  it("accounts for rotated extents in corner positioning", () => {
    const bounds = rotatedBounds(200, 100, 90);
    expect(bounds.width).toBeCloseTo(100);
    expect(bounds.height).toBeCloseTo(200);
    const point = watermarkPositions(1000, 800, 200, 100, {
      ...DEFAULT_WATERMARK,
      position: "top-left",
      rotation: 90,
    })[0];
    expect(point?.x).toBeCloseTo(74);
    expect(point?.y).toBeCloseTo(124);
  });
  it("repeats in a centered grid and lets spacing reduce density", () => {
    const dense = watermarkPositions(1000, 800, 100, 50, {
      ...DEFAULT_WATERMARK,
      repeat: true,
      spacing: 2,
    });
    const sparse = watermarkPositions(1000, 800, 100, 50, {
      ...DEFAULT_WATERMARK,
      repeat: true,
      spacing: 50,
    });
    expect(dense.length).toBeGreaterThan(1);
    expect(sparse.length).toBeLessThan(dense.length);
    expect(dense.every((p) => p.x > 0 && p.x < 1000 && p.y > 0 && p.y < 800)).toBe(true);
  });
  it("limits tiny repeated watermarks to 400 placements", () => {
    expect(
      watermarkPositions(4000, 1000, 1, 1, { ...DEFAULT_WATERMARK, repeat: true, spacing: 2 })
        .length,
    ).toBeLessThanOrEqual(400);
  });
  it("rejects nonfinite placement settings", () => {
    expect(() =>
      watermarkPositions(1000, 800, 100, 50, { ...DEFAULT_WATERMARK, rotation: NaN }),
    ).toThrow();
  });
});
