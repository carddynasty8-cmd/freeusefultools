const SVG_NS = "http://www.w3.org/2000/svg";
const ELEMENTS = new Set([
  "svg",
  "g",
  "defs",
  "path",
  "rect",
  "circle",
  "ellipse",
  "line",
  "polyline",
  "polygon",
  "text",
  "tspan",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "mask",
  "pattern",
  "use",
  "symbol",
  "title",
  "desc",
  "filter",
  "feGaussianBlur",
  "feOffset",
  "feBlend",
  "feColorMatrix",
  "feComposite",
  "feFlood",
  "feMerge",
  "feMergeNode",
  "feDropShadow",
]);
const ATTRIBUTES = new Set([
  "xmlns",
  "xmlns:xlink",
  "version",
  "id",
  "x",
  "y",
  "x1",
  "y1",
  "x2",
  "y2",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "width",
  "height",
  "viewBox",
  "preserveAspectRatio",
  "d",
  "points",
  "transform",
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-dasharray",
  "stroke-dashoffset",
  "opacity",
  "font-size",
  "font-family",
  "font-weight",
  "font-style",
  "text-anchor",
  "dominant-baseline",
  "dx",
  "dy",
  "rotate",
  "textLength",
  "lengthAdjust",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientUnits",
  "gradientTransform",
  "spreadMethod",
  "fx",
  "fy",
  "fr",
  "clip-path",
  "clipPathUnits",
  "mask",
  "maskUnits",
  "maskContentUnits",
  "patternUnits",
  "patternContentUnits",
  "patternTransform",
  "href",
  "xlink:href",
  "filter",
  "filterUnits",
  "primitiveUnits",
  "in",
  "in2",
  "result",
  "stdDeviation",
  "mode",
  "type",
  "values",
  "operator",
  "k1",
  "k2",
  "k3",
  "k4",
  "flood-color",
  "flood-opacity",
  "color-interpolation-filters",
]);
export function svgOutputSize(width: number, height: number) {
  if (
    ![width, height].every(Number.isFinite) ||
    width < 1 ||
    height < 1 ||
    width > 8192 ||
    height > 8192 ||
    width * height > 4_000_000
  )
    throw new Error("Choose dimensions from 1 to 8192 px, up to 4 megapixels total.");
  return { width: Math.round(width), height: Math.round(height) };
}
/** Strict static SVG subset: no scripts, embedded HTML, CSS, images or external references. */
export function prepareSvg(text: string): { text: string; width: number; height: number } {
  if (text.length > 2_000_000) throw new Error("Choose SVG code smaller than 2 MB.");
  if (/<!DOCTYPE|<!ENTITY/i.test(text))
    throw new Error("SVG declarations with entities are not supported.");
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const root = doc.documentElement;
  if (doc.querySelector("parsererror") || root.localName !== "svg" || root.namespaceURI !== SVG_NS)
    throw new Error("Paste valid SVG code with an SVG namespace.");
  const all = [root, ...Array.from(root.querySelectorAll("*"))];
  if (all.length > 10000) throw new Error("This SVG has too many elements. Simplify it first.");
  for (const element of all) {
    if (element.namespaceURI !== SVG_NS || !ELEMENTS.has(element.localName))
      throw new Error(
        "Use a self-contained SVG without scripts, styles, embedded images, animation, or HTML.",
      );
    for (const attr of Array.from(element.attributes)) {
      if (/^on/i.test(attr.name) || attr.name === "style")
        throw new Error(
          "Remove event handlers and inline styles. Use SVG presentation attributes instead.",
        );
      if (!ATTRIBUTES.has(attr.name)) {
        element.removeAttribute(attr.name);
        continue;
      }
      if ((attr.name === "href" || attr.name === "xlink:href") && !/^#[\w.-]+$/.test(attr.value))
        throw new Error("External SVG references are not supported.");
      if (/url\s*\(/i.test(attr.value) && !/^url\(\s*#[\w.-]+\s*\)$/.test(attr.value))
        throw new Error("Only local SVG references are supported.");
    }
  }
  const box = (root.getAttribute("viewBox") ?? "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const length = (value: string | null): number => {
    if (!value) return 0;
    const match = /^(\d+(?:\.\d+)?)\s*(px|in|cm|mm|pt|pc)?$/.exec(value.trim());
    if (!match) return 0;
    return (
      Number(match[1]) *
      ({ px: 1, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, pt: 96 / 72, pc: 16 }[match[2] ?? "px"] ?? 1)
    );
  };
  const width = length(root.getAttribute("width")) || (box.length === 4 ? (box[2] ?? 0) : 0) || 300;
  const height =
    length(root.getAttribute("height")) || (box.length === 4 ? (box[3] ?? 0) : 0) || 150;
  if (![width, height].every(Number.isFinite) || width <= 0 || height <= 0)
    throw new Error("SVG dimensions must be positive.");
  if (!root.hasAttribute("viewBox")) root.setAttribute("viewBox", `0 0 ${width} ${height}`);
  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  return { text: new XMLSerializer().serializeToString(root), width, height };
}
export async function renderSvg(
  text: string,
  width: number,
  height: number,
  background: string | null,
): Promise<HTMLCanvasElement> {
  const size = svgOutputSize(width, height);
  const prepared = prepareSvg(text);
  const doc = new DOMParser().parseFromString(prepared.text, "image/svg+xml");
  doc.documentElement.setAttribute("width", String(size.width));
  doc.documentElement.setAttribute("height", String(size.height));
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(doc)], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Your browser could not render this SVG."));
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not prepare the PNG.");
    if (background) {
      if (!/^#[\da-f]{6}$/i.test(background)) throw new Error("Choose a valid background.");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}
