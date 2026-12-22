/** The parts of an opentype.js font this tool relies on. */
export interface OutlineGlyph {
  index: number;
  advanceWidth?: number | undefined;
  getPath(x: number, y: number, fontSize: number): { toPathData(decimalPlaces: number): string };
}
export interface OutlineFont {
  unitsPerEm: number;
  ascender: number;
  descender: number;
  stringToGlyphs(text: string): OutlineGlyph[];
  getKerningValue(left: OutlineGlyph, right: OutlineGlyph): number;
}
export type TextAlign = "left" | "center" | "right";
export interface TextSvgOptions {
  text: string;
  size: number;
  spacing: number;
  align: TextAlign;
  fill: string;
  stroke: string;
  strokeWidth: number;
  padding: number;
  background: string | null;
}
export const DEFAULT_TEXT_SVG: TextSvgOptions = {
  text: "Hello world",
  size: 96,
  spacing: 0,
  align: "left",
  fill: "#111827",
  stroke: "#6366f1",
  strokeWidth: 0,
  padding: 16,
  background: null,
};
const HEX = /^#[\da-f]{6}$/i;
const LINE_HEIGHT = 1.2;
/** Real outlines: every letter becomes path data, so the SVG needs no installed font. */
export function textToSvg(
  font: OutlineFont,
  o: TextSvgOptions,
): { svg: string; width: number; height: number } {
  const lines = o.text.replace(/\r/g, "").split("\n");
  if (!o.text.trim()) throw new Error("Type some text to convert.");
  if (o.text.length > 300 || lines.length > 8)
    throw new Error("Use up to 300 characters on up to 8 lines.");
  if (
    ![o.size, o.spacing, o.strokeWidth, o.padding].every(Number.isFinite) ||
    o.size < 8 ||
    o.size > 400 ||
    o.spacing < -20 ||
    o.spacing > 200 ||
    o.strokeWidth < 0 ||
    o.strokeWidth > 40 ||
    o.padding < 0 ||
    o.padding > 400
  )
    throw new Error(
      "Use a size from 8 to 400, spacing from -20 to 200, outline up to 40 and padding up to 400.",
    );
  if (
    !HEX.test(o.fill) ||
    !HEX.test(o.stroke) ||
    (o.background !== null && !HEX.test(o.background))
  )
    throw new Error("Choose valid colors.");
  const scale = o.size / font.unitsPerEm;
  const laid = lines.map((line) => {
    const glyphs = font.stringToGlyphs(line);
    const chars = Array.from(line);
    let x = 0;
    const placed: { glyph: OutlineGlyph; x: number }[] = [];
    glyphs.forEach((glyph, i) => {
      const char = chars[i] ?? "";
      if (glyph.index === 0 && char.trim())
        throw new Error(
          `This font cannot draw "${char}". Use Latin letters, numbers and common punctuation, or try another font.`,
        );
      const previous = glyphs[i - 1];
      if (previous) x += font.getKerningValue(previous, glyph) * scale + o.spacing;
      placed.push({ glyph, x });
      x += (glyph.advanceWidth ?? 0) * scale;
    });
    return { placed, width: x };
  });
  const textWidth = Math.max(...laid.map((line) => line.width));
  const inset = o.padding + o.strokeWidth / 2;
  const ascent = font.ascender * scale,
    descent = -font.descender * scale;
  const width = Math.ceil(textWidth + inset * 2),
    height = Math.ceil(ascent + descent + (lines.length - 1) * o.size * LINE_HEIGHT + inset * 2);
  if (width > 8192 || height > 8192)
    throw new Error("This text is too large. Reduce the size or shorten the longest line.");
  const data = laid
    .flatMap((line, row) => {
      const shift =
        o.align === "left" ? 0 : (textWidth - line.width) * (o.align === "center" ? 0.5 : 1);
      const baseline = inset + ascent + row * o.size * LINE_HEIGHT;
      return line.placed.map(({ glyph, x }) =>
        glyph.getPath(inset + shift + x, baseline, o.size).toPathData(2),
      );
    })
    .filter(Boolean)
    .join("");
  if (!data) throw new Error("Type some visible text to convert.");
  const stroke =
    o.strokeWidth > 0
      ? ` stroke="${o.stroke}" stroke-width="${o.strokeWidth}" stroke-linejoin="round"`
      : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${
    o.background ? `<rect width="${width}" height="${height}" fill="${o.background}"/>` : ""
  }<path d="${data}" fill="${o.fill}"${stroke}/></svg>`;
  return { svg, width, height };
}
