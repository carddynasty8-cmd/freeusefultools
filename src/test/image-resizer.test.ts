import { describe, expect, it } from "vitest";
import {
  linkedDimensions,
  percentageDimensions,
  presetDimensions,
  validateDimensions,
} from "@/components/tools/image-resizer/engine";

describe("image sizing", () => {
  it("keeps exact independent pixel dimensions", () => {
    expect(validateDimensions(321, 123)).toEqual({ width: 321, height: 123 });
  });
  it("links height to width using original proportions", () => {
    expect(linkedDimensions({ width: 800, height: 600 }, "width", 400)).toEqual({
      width: 400,
      height: 300,
    });
  });
  it("links width to height using original proportions", () => {
    expect(linkedDimensions({ width: 600, height: 800 }, "height", 400)).toEqual({
      width: 300,
      height: 400,
    });
  });
  it("rounds fractional linked dimensions to whole pixels", () => {
    expect(linkedDimensions({ width: 3, height: 2 }, "width", 100)).toEqual({
      width: 100,
      height: 67,
    });
  });
  it("resizes both dimensions by percentage including enlargement", () => {
    expect(percentageDimensions({ width: 800, height: 600 }, 50)).toEqual({
      width: 400,
      height: 300,
    });
    expect(percentageDimensions({ width: 800, height: 600 }, 200)).toEqual({
      width: 1600,
      height: 1200,
    });
  });
  it("rejects invalid pixel and percentage values", () => {
    for (const value of [0, -1, 2.5, NaN, Infinity])
      expect(() => validateDimensions(value, 10)).toThrow();
    for (const percent of [0, -1, 201, NaN])
      expect(() => percentageDimensions({ width: 800, height: 600 }, percent)).toThrow();
  });
  it("enforces pixel area and side limits before canvas allocation", () => {
    expect(validateDimensions(2000, 2000)).toEqual({ width: 2000, height: 2000 });
    expect(() => validateDimensions(2001, 2000)).toThrow("4 megapixels");
    expect(() => validateDimensions(8193, 1)).toThrow("8192");
    expect(() => percentageDimensions({ width: 2000, height: 2000 }, 200)).toThrow("4 megapixels");
  });
  it("fits landscape and portrait presets without cropping", () => {
    expect(presetDimensions({ width: 1600, height: 1200 }, 640)).toEqual({
      width: 640,
      height: 480,
    });
    expect(presetDimensions({ width: 1200, height: 1600 }, 640)).toEqual({
      width: 480,
      height: 640,
    });
  });
  it("never enlarges an image with a preset", () => {
    expect(presetDimensions({ width: 200, height: 100 }, 1280)).toEqual({
      width: 200,
      height: 100,
    });
  });
});
