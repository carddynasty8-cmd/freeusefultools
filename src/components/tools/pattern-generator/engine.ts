export type Motif = "circle" | "square" | "diamond" | "triangle" | "star" | "image";
export type Repeat = "grid" | "brick" | "half-drop";
export interface PatternOptions { motif: Motif; repeat: Repeat; scale: number; spacing: number; rotation: number; foreground: string; background: string; transparent: boolean; size: number; artwork: string }
export const DEFAULT_PATTERN: PatternOptions = { motif: "circle", repeat: "grid", scale: 40, spacing: 20, rotation: 0, foreground: "#6366F1", background: "#FFFFFF", transparent: false, size: 512, artwork: "" };
export function validatePattern(o: PatternOptions): void {
  if (!["circle", "square", "diamond", "triangle", "star", "image"].includes(o.motif) || !["grid", "brick", "half-drop"].includes(o.repeat)) throw new Error("Choose a supported shape and repeat.");
  if (![o.foreground, o.background].every((c) => /^#[\da-f]{6}$/i.test(c))) throw new Error("Choose valid six-digit HEX colors.");
  if (!Number.isFinite(o.scale) || o.scale < 10 || o.scale > 100 || !Number.isFinite(o.spacing) || o.spacing < 0 || o.spacing > 100 || !Number.isFinite(o.rotation) || o.rotation < 0 || o.rotation > 360) throw new Error("Keep scale, spacing and rotation within their supported ranges.");
  if (![256, 512, 1024, 2048].includes(o.size)) throw new Error("Choose a supported tile size.");
  if (o.motif === "image" && !/^data:image\/png;base64,[A-Za-z\d+/=]+$/.test(o.artwork)) throw new Error("Add a JPG, PNG or WebP image to use your own artwork.");
}
/** A two-by-two repeat includes both phases of staggered rows/columns. */
export function tileGeometry(o: PatternOptions) {
  const cell = 100 + o.spacing, side = cell * 2;
  const centers: { x: number; y: number }[] = [];
  // Neighbor copies preserve shapes crossing any edge, including rotated artwork.
  for (let row = -2; row <= 3; row++) for (let column = -2; column <= 3; column++) centers.push({
    x: (column + .5) * cell + (o.repeat === "brick" && Math.abs(row % 2) === 1 ? cell / 2 : 0),
    y: (row + .5) * cell + (o.repeat === "half-drop" && Math.abs(column % 2) === 1 ? cell / 2 : 0),
  });
  return { cell, side, centers };
}
function motifMarkup(o: PatternOptions): string {
  switch (o.motif) {
    case "circle": return '<circle r="50"/>';
    case "square": return '<rect x="-50" y="-50" width="100" height="100"/>';
    case "diamond": return '<path d="M0 -50L50 0L0 50L-50 0Z"/>';
    case "triangle": return '<path d="M0 -50L50 50L-50 50Z"/>';
    case "star": { const points = Array.from({ length: 10 }, (_, i) => { const angle = (i * 36 - 90) * Math.PI / 180, r = i % 2 ? 22 : 50; return `${(Math.cos(angle) * r).toFixed(3)},${(Math.sin(angle) * r).toFixed(3)}`; }); return `<polygon points="${points.join(" ")}"/>`; }
    case "image": return `<image href="${o.artwork}" x="-50" y="-50" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`;
  }
}
export function patternSvg(o: PatternOptions): string {
  validatePattern(o);
  const { side, centers } = tileGeometry(o);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}" viewBox="0 0 ${side} ${side}">${o.transparent ? "" : `<rect width="${side}" height="${side}" fill="${o.background}"/>`}<g fill="${o.foreground}">${centers.map(({ x, y }) => `<g transform="translate(${x} ${y}) rotate(${o.rotation}) scale(${o.scale / 100})">${motifMarkup(o)}</g>`).join("")}</g></svg>`;
}
export const patternUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
export async function patternPng(svg: string, size: number): Promise<string> {
  const image = new Image();
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("Your browser could not prepare PNG. Download SVG instead.")); image.src = patternUrl(svg); });
  const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
  const context = canvas.getContext("2d"); if (!context) throw new Error("Your browser could not prepare PNG. Download SVG instead.");
  context.drawImage(image, 0, 0); return canvas.toDataURL("image/png");
}
