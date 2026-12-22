import { normalizeHex } from "../color-palette-generator/engine";
export interface GradientStop {
  color: string;
  position: number;
}
export type GradientType = "linear" | "radial" | "conic";
export const DEFAULT_STOPS: GradientStop[] = [
  { color: "#6366f1", position: 0 },
  { color: "#ec4899", position: 100 },
];
export function sortedStops(stops: GradientStop[]): GradientStop[] {
  if (stops.length < 2 || stops.length > 8) throw new Error("Use between 2 and 8 color stops.");
  return stops
    .map((stop) => {
      const color = normalizeHex(stop.color);
      if (!color || !Number.isFinite(stop.position) || stop.position < 0 || stop.position > 100)
        throw new Error("Choose valid colors and positions from 0 to 100%.");
      return { color, position: stop.position };
    })
    .sort((a, b) => a.position - b.position);
}
export function gradientCss(type: GradientType, angle: number, stops: GradientStop[]): string {
  if (!Number.isFinite(angle)) throw new Error("Choose a valid angle.");
  const colors = sortedStops(stops)
    .map((s) => `${s.color} ${s.position}%`)
    .join(", ");
  return type === "linear"
    ? `linear-gradient(${angle}deg, ${colors})`
    : type === "radial"
      ? `radial-gradient(ellipse at center, ${colors})`
      : `conic-gradient(from ${angle}deg at center, ${colors})`;
}
export function gradientSize(width: number, height: number) {
  if (
    ![width, height].every(Number.isFinite) ||
    width < 1 ||
    height < 1 ||
    width > 2048 ||
    height > 2048 ||
    width * height > 4_000_000
  )
    throw new Error("Choose dimensions from 1 to 2048 px, up to 4 megapixels total.");
  return { width: Math.round(width), height: Math.round(height) };
}
export function gradientGeometry(width: number, height: number, angle: number) {
  const r = (angle * Math.PI) / 180,
    dx = Math.sin(r),
    dy = -Math.cos(r),
    length = Math.abs(width * dx) + Math.abs(height * dy);
  return {
    x0: width / 2 - (dx * length) / 2,
    y0: height / 2 - (dy * length) / 2,
    x1: width / 2 + (dx * length) / 2,
    y1: height / 2 + (dy * length) / 2,
  };
}
export function drawGradient(
  type: GradientType,
  angle: number,
  stops: GradientStop[],
  width: number,
  height: number,
): HTMLCanvasElement {
  const size = gradientSize(width, height);
  const sorted = sortedStops(stops);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create the gradient.");
  let gradient: CanvasGradient;
  if (type === "linear") {
    const g = gradientGeometry(size.width, size.height, angle);
    gradient = ctx.createLinearGradient(g.x0, g.y0, g.x1, g.y1);
  } else if (type === "conic")
    gradient = ctx.createConicGradient(
      ((angle - 90) * Math.PI) / 180,
      size.width / 2,
      size.height / 2,
    );
  else {
    ctx.translate(size.width / 2, size.height / 2);
    ctx.scale(size.width / 2, size.height / 2);
    gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2);
  }
  for (const stop of sorted) gradient.addColorStop(stop.position / 100, stop.color);
  ctx.fillStyle = gradient;
  if (type === "radial") ctx.fillRect(-1, -1, 2, 2);
  else ctx.fillRect(0, 0, size.width, size.height);
  return canvas;
}
