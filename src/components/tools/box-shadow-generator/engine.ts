import { parseHex } from "../color-converter/engine";

export const MAX_SHADOW_LAYERS = 4;
export interface ShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  /** HEX color. */
  color: string;
  /** 0–100 percent. */
  opacity: number;
  inset: boolean;
}
export const DEFAULT_SHADOW: ShadowLayer = {
  x: 0,
  y: 10,
  blur: 25,
  spread: -5,
  color: "#000000",
  opacity: 25,
  inset: false,
};
export const SHADOW_PRESETS: { name: string; layers: ShadowLayer[] }[] = [
  { name: "Soft", layers: [DEFAULT_SHADOW] },
  {
    name: "Subtle",
    layers: [
      { x: 0, y: 1, blur: 3, spread: 0, color: "#000000", opacity: 12, inset: false },
      { x: 0, y: 1, blur: 2, spread: -1, color: "#000000", opacity: 10, inset: false },
    ],
  },
  { name: "Floating", layers: [{ x: 0, y: 25, blur: 50, spread: -12, color: "#000000", opacity: 30, inset: false }] },
  { name: "Hard", layers: [{ x: 6, y: 6, blur: 0, spread: 0, color: "#000000", opacity: 100, inset: false }] },
  { name: "Inner", layers: [{ x: 0, y: 2, blur: 6, spread: 0, color: "#000000", opacity: 20, inset: true }] },
  { name: "Glow", layers: [{ x: 0, y: 0, blur: 24, spread: 4, color: "#3B82F6", opacity: 55, inset: false }] },
];
/** One layer as CSS: "0px 10px 25px -5px rgba(0, 0, 0, 0.25)". */
export function layerCss(layer: ShadowLayer): string {
  const color = parseHex(layer.color) ?? { r: 0, g: 0, b: 0 };
  const alpha = Math.round(Math.min(100, Math.max(0, layer.opacity))) / 100;
  const blur = Math.max(0, layer.blur);
  return `${layer.inset ? "inset " : ""}${layer.x}px ${layer.y}px ${blur}px ${layer.spread}px rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
}
/** Every layer joined in order; the first layer is drawn on top. */
export function shadowValue(layers: ShadowLayer[]): string {
  return layers.length ? layers.map(layerCss).join(", ") : "none";
}
export function shadowCss(layers: ShadowLayer[], radius = 0): string {
  const lines = [`box-shadow: ${shadowValue(layers)};`];
  if (radius > 0) lines.push(`border-radius: ${radius}px;`);
  return lines.join("\n");
}
