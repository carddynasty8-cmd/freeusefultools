import { prepareSvg } from "../svg-to-png/engine";

const COLOR_ATTRIBUTES = ["fill", "stroke", "stop-color", "flood-color"];
const SVG_NS = "http://www.w3.org/2000/svg";
function normalize(value: string | null): string | null {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec((value ?? "").trim());
  if (!match?.[1]) return null;
  const hex =
    match[1].length === 3
      ? match[1]
          .split("")
          .map((c) => c + c)
          .join("")
      : match[1];
  return `#${hex.toLowerCase()}`;
}
/** Distinct hex colors used by fills, strokes and gradient stops, in document order. */
export function svgColors(text: string): string[] {
  const doc = new DOMParser().parseFromString(prepareSvg(text).text, "image/svg+xml");
  const found = new Set<string>();
  for (const element of [
    doc.documentElement,
    ...Array.from(doc.documentElement.querySelectorAll("*")),
  ])
    for (const name of COLOR_ATTRIBUTES) {
      const color = normalize(element.getAttribute(name));
      if (color) found.add(color);
    }
  return [...found].slice(0, 16);
}
export type Rotation = 0 | 90 | 180 | 270;
export interface SvgEdits {
  /** Original hex color (lowercase, six digits) to its replacement. */
  colors: Record<string, string>;
  rotate: Rotation;
  flipH: boolean;
  flipV: boolean;
  background: string | null;
  /** Output width in px; height follows the artwork's proportions. */
  width: number;
}
export const NO_EDITS: Omit<SvgEdits, "width"> = {
  colors: {},
  rotate: 0,
  flipH: false,
  flipV: false,
  background: null,
};
const n = (value: number) => String(Math.round(value * 1000) / 1000);
export function editSvg(
  text: string,
  edits: SvgEdits,
): { text: string; width: number; height: number } {
  if (!Number.isFinite(edits.width) || edits.width < 1 || edits.width > 8192)
    throw new Error("Choose a width from 1 to 8192 px.");
  const doc = new DOMParser().parseFromString(prepareSvg(text).text, "image/svg+xml");
  const root = doc.documentElement;
  for (const element of [root, ...Array.from(root.querySelectorAll("*"))])
    for (const name of COLOR_ATTRIBUTES) {
      const color = normalize(element.getAttribute(name));
      const next = color ? edits.colors[color] : undefined;
      if (next) {
        if (!/^#[\da-f]{6}$/i.test(next)) throw new Error("Choose valid replacement colors.");
        element.setAttribute(name, next.toLowerCase());
      }
    }
  const box = (root.getAttribute("viewBox") ?? "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [x = 0, y = 0, w = 0, h = 0] = box;
  if (box.length !== 4 || !box.every(Number.isFinite) || w <= 0 || h <= 0)
    throw new Error("This SVG needs a valid viewBox to be edited.");
  const turned = edits.rotate === 90 || edits.rotate === 270;
  const outW = turned ? h : w,
    outH = turned ? w : h;
  const parts: string[] = [];
  if (edits.rotate === 90)
    parts.push(`translate(${n(h)} 0) rotate(90) translate(${n(-x)} ${n(-y)})`);
  if (edits.rotate === 180)
    parts.push(`translate(${n(w)} ${n(h)}) rotate(180) translate(${n(-x)} ${n(-y)})`);
  if (edits.rotate === 270)
    parts.push(`translate(0 ${n(w)}) rotate(270) translate(${n(-x)} ${n(-y)})`);
  if (edits.flipH) parts.push(`translate(${n(2 * x + w)} 0) scale(-1 1)`);
  if (edits.flipV) parts.push(`translate(0 ${n(2 * y + h)}) scale(1 -1)`);
  if (parts.length) {
    const group = doc.createElementNS(SVG_NS, "g");
    group.setAttribute("transform", parts.join(" "));
    while (root.firstChild) group.appendChild(root.firstChild);
    root.appendChild(group);
  }
  const ox = edits.rotate ? 0 : x,
    oy = edits.rotate ? 0 : y;
  if (edits.rotate) root.setAttribute("viewBox", `0 0 ${n(outW)} ${n(outH)}`);
  if (edits.background) {
    if (!/^#[\da-f]{6}$/i.test(edits.background)) throw new Error("Choose a valid background.");
    const rect = doc.createElementNS(SVG_NS, "rect");
    rect.setAttribute("x", n(ox));
    rect.setAttribute("y", n(oy));
    rect.setAttribute("width", n(outW));
    rect.setAttribute("height", n(outH));
    rect.setAttribute("fill", edits.background);
    root.insertBefore(rect, root.firstChild);
  }
  const width = Math.round(edits.width),
    height = Math.max(1, Math.round((width * outH) / outW));
  if (height > 8192)
    throw new Error("This artwork is too tall at that width. Use a smaller width.");
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  return { text: new XMLSerializer().serializeToString(root), width, height };
}
