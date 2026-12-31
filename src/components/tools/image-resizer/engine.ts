export interface Dimensions {
  width: number;
  height: number;
}
export const MAX_OUTPUT_PIXELS = 4_000_000;
export const MAX_OUTPUT_EDGE = 8192;
export function validateDimensions(
  width: number,
  height: number,
  maxPixels = MAX_OUTPUT_PIXELS,
): Dimensions {
  if (![width, height].every((n) => Number.isFinite(n) && Number.isInteger(n) && n >= 1)) {
    throw new Error("Enter a whole-number width and height of at least 1 pixel.");
  }
  if (width > MAX_OUTPUT_EDGE || height > MAX_OUTPUT_EDGE || width * height > maxPixels) {
    throw new Error(
      `Choose dimensions up to ${maxPixels / 1_000_000} megapixels, with neither side above 8192 pixels.`,
    );
  }
  return { width, height };
}
export function linkedDimensions(
  original: Dimensions,
  side: "width" | "height",
  value: number,
): Dimensions {
  return side === "width"
    ? { width: value, height: Math.max(1, Math.round((value * original.height) / original.width)) }
    : { width: Math.max(1, Math.round((value * original.width) / original.height)), height: value };
}
export function percentageDimensions(
  original: Dimensions,
  percent: number,
  maxPixels = MAX_OUTPUT_PIXELS,
): Dimensions {
  if (!Number.isFinite(percent) || percent <= 0 || percent > 200)
    throw new Error("Enter a percentage greater than 0 and up to 200.");
  return validateDimensions(
    Math.max(1, Math.round((original.width * percent) / 100)),
    Math.max(1, Math.round((original.height * percent) / 100)),
    maxPixels,
  );
}
/** Fit within a longest-side preset without cropping, stretching, or upscaling. */
export function presetDimensions(original: Dimensions, longestSide: number): Dimensions {
  const scale = Math.min(1, longestSide / Math.max(original.width, original.height));
  return {
    width: Math.max(1, Math.round(original.width * scale)),
    height: Math.max(1, Math.round(original.height * scale)),
  };
}
