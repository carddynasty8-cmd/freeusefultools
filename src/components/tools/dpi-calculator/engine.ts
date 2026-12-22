export type PrintUnit = "in" | "cm" | "mm";
export function inches(value: number, unit: PrintUnit) {
  return value / (unit === "cm" ? 2.54 : unit === "mm" ? 25.4 : 1);
}
export function calculateDpi(
  mode: "size" | "pixels" | "dpi",
  a: number,
  b: number,
  dpi: number,
  unit: PrintUnit,
) {
  if (![a, b, dpi].every(Number.isFinite) || Math.min(a, b, dpi) <= 0)
    throw new Error("Enter positive numbers for every field.");
  const factor = unit === "cm" ? 2.54 : unit === "mm" ? 25.4 : 1;
  if (mode === "size") return { width: (a / dpi) * factor, height: (b / dpi) * factor, dpi };
  if (mode === "pixels")
    return {
      width: Math.ceil(inches(a, unit) * dpi),
      height: Math.ceil(inches(b, unit) * dpi),
      dpi,
    };
  // a is pixels and b is physical length on one axis.
  return { width: a, height: b, dpi: a / inches(b, unit) };
}
