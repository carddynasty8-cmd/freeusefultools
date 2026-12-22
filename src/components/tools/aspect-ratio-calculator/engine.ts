export function aspectRatio(width: number, height: number): string {
  if (![width, height].every((n) => Number.isInteger(n) && n > 0 && n <= 1_000_000))
    throw new Error("Use whole-number dimensions from 1 to 1,000,000.");
  let a = width,
    b = height;
  while (b) {
    const next = a % b;
    a = b;
    b = next;
  }
  return `${width / a}:${height / a}`;
}
export function ratioDimensions(
  width: number,
  height: number,
  target: number,
  axis: "width" | "height",
): { width: number; height: number } {
  aspectRatio(width, height);
  if (!Number.isInteger(target) || target < 1 || target > 1_000_000)
    throw new Error("Use a new dimension from 1 to 1,000,000.");
  const w = axis === "width" ? target : Math.round((target * width) / height),
    h = axis === "height" ? target : Math.round((target * height) / width);
  if (w < 1 || h < 1 || w > 1_000_000 || h > 1_000_000)
    throw new Error("The calculated dimension is outside the supported range.");
  return { width: w, height: h };
}
