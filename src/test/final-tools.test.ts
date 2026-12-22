import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "opentype.js";
import { PDFDocument } from "pdf-lib";
import {
  formatHex,
  formatHsl,
  formatRgb,
  parseHex,
  parseHsl,
  parseRgb,
} from "@/components/tools/color-converter/engine";
import { PAIRINGS, fontsUrl, pairingCss } from "@/components/tools/font-pairing/engine";
import {
  DEFAULT_TEXT_SVG,
  textToSvg,
  type OutlineFont,
} from "@/components/tools/text-to-svg/engine";
import { editSvg, svgColors, NO_EDITS } from "@/components/tools/svg-editor/engine";
import { DEFAULT_TILING, tilingLayout } from "@/components/tools/image-tiling/engine";
import { fitDesign, mockupLayout } from "@/components/tools/mockup-creator/engine";
import { frameLayout } from "@/components/tools/image-frame/engine";
import {
  mergePdfs,
  parseRanges,
  splitGroups,
  splitName,
  splitPdf,
  validateMerge,
} from "@/components/tools/pdf-tools/engine";
import { TOOLS } from "@/data/tools";

describe("HEX/RGB/HSL Converter", () => {
  it("converts between the three formats", () => {
    const color = parseHex("#6366F1")!;
    expect(formatRgb(color)).toBe("rgb(99, 102, 241)");
    expect(formatHsl(color)).toBe("hsl(239, 84%, 67%)");
    expect(formatHex(parseRgb("rgb(255, 0, 0)")!)).toBe("#FF0000");
    expect(formatHex(parseHsl("hsl(120, 100%, 50%)")!)).toBe("#00FF00");
  });
  it("accepts short hex and bare numbers", () => {
    expect(formatHex(parseHex("0f8")!)).toBe("#00FF88");
    expect(formatHex(parseRgb("0 128 255")!)).toBe("#0080FF");
  });
  it("carries opacity through every format", () => {
    const color = parseRgb("rgba(255, 0, 0, 0.5)")!;
    expect(formatHex(color)).toBe("#FF000080");
    expect(formatHsl(color)).toBe("hsla(0, 100%, 50%, 0.5)");
    expect(parseHex("#FF000080")!.a).toBe(0.5);
    expect(parseHsl("hsl(0 100% 50% / 25%)")!.a).toBe(0.25);
  });
  it("rejects values that are not colors", () => {
    expect(parseHex("#12")).toBeNull();
    expect(parseRgb("rgb(256, 0, 0)")).toBeNull();
    expect(parseHsl("hsl(10, 120%, 50%)")).toBeNull();
    expect(parseRgb("rgba(0, 0, 0, 2)")).toBeNull();
  });
});
describe("Font Pairing", () => {
  it("lists each family once with its weights in ascending order", () => {
    const url = fontsUrl(PAIRINGS);
    expect(url).toContain("family=Montserrat:wght@400;700");
    expect(url.match(/family=Inter:/g)).toHaveLength(1);
    expect(url).toContain("family=Bebas+Neue:wght@400");
    expect(url.endsWith("&display=swap")).toBe(true);
  });
  it("writes CSS with the heading weight and fallbacks", () => {
    const css = pairingCss(PAIRINGS[0]!);
    expect(css).toContain('font-family: "Playfair Display", serif;');
    expect(css).toContain("font-weight: 700;");
    expect(css).toContain('font-family: "Source Sans 3", sans-serif;');
  });
});
describe("Text to SVG", () => {
  const file = readFileSync("node_modules/@fontsource/inter/files/inter-latin-700-normal.woff");
  const font = parse(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
  ) as unknown as OutlineFont;
  it("turns letters into path data with no text element", () => {
    const made = textToSvg(font, DEFAULT_TEXT_SVG);
    expect(made.svg).toMatch(/<path d="M[^"]+Z?"/);
    expect(made.svg).not.toContain("<text");
    expect(made.svg).toContain(`viewBox="0 0 ${made.width} ${made.height}"`);
    expect(made.height).toBeGreaterThan(96);
  });
  it("grows with letter spacing, padding and extra lines", () => {
    const base = textToSvg(font, DEFAULT_TEXT_SVG);
    expect(textToSvg(font, { ...DEFAULT_TEXT_SVG, spacing: 10 }).width).toBe(base.width + 100);
    expect(textToSvg(font, { ...DEFAULT_TEXT_SVG, padding: 36 }).width).toBe(base.width + 40);
    expect(
      textToSvg(font, { ...DEFAULT_TEXT_SVG, text: "Hello world\nagain" }).height,
    ).toBeGreaterThan(base.height + 100);
  });
  it("adds an outline and background only when asked", () => {
    expect(textToSvg(font, DEFAULT_TEXT_SVG).svg).not.toContain("stroke");
    const styled = textToSvg(font, { ...DEFAULT_TEXT_SVG, strokeWidth: 4, background: "#ffffff" });
    expect(styled.svg).toContain('stroke="#6366f1" stroke-width="4"');
    expect(styled.svg).toContain('<rect width=');
  });
  it("refuses empty text and characters the font cannot draw", () => {
    expect(() => textToSvg(font, { ...DEFAULT_TEXT_SVG, text: "  " })).toThrow();
    expect(() => textToSvg(font, { ...DEFAULT_TEXT_SVG, text: "漢字" })).toThrow(/cannot draw/);
    expect(() => textToSvg(font, { ...DEFAULT_TEXT_SVG, size: 2 })).toThrow();
  });
});
describe("SVG Editor", () => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><rect width="200" height="100" fill="#F00"/><circle cx="50" cy="50" r="20" fill="#00ff00" stroke="#f00"/></svg>';
  it("finds each hex color once", () => expect(svgColors(svg)).toEqual(["#ff0000", "#00ff00"]));
  it("replaces a color everywhere it is used", () => {
    const out = editSvg(svg, { ...NO_EDITS, colors: { "#ff0000": "#0000FF" }, width: 200 }).text;
    expect(out.match(/#0000ff/g)).toHaveLength(2);
    expect(out).not.toMatch(/#F00|#f00"/);
    expect(out).toContain("#00ff00");
  });
  it("keeps proportions when resizing", () =>
    expect(editSvg(svg, { ...NO_EDITS, width: 400 })).toMatchObject({ width: 400, height: 200 }));
  it("swaps the sides for a quarter turn", () => {
    const out = editSvg(svg, { ...NO_EDITS, rotate: 90, width: 100 });
    expect(out).toMatchObject({ width: 100, height: 200 });
    expect(out.text).toContain('viewBox="0 0 100 200"');
    expect(out.text).toContain("translate(100 0) rotate(90)");
  });
  it("flips inside the original box and can add a background", () => {
    const out = editSvg(svg, { ...NO_EDITS, flipH: true, background: "#ffffff", width: 200 }).text;
    expect(out).toContain("translate(200 0) scale(-1 1)");
    expect(out).toMatch(/<rect x="0" y="0" width="200" height="100" fill="#ffffff"/);
  });
  it("rejects scripts and impossible widths", () => {
    expect(() => editSvg('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>', { ...NO_EDITS, width: 10 })).toThrow();
    expect(() => editSvg(svg, { ...NO_EDITS, width: 0 })).toThrow();
  });
});
describe("Image Tiling Generator", () => {
  it("sizes the canvas from tiles and gaps", () => {
    const layout = tilingLayout(600, 300, { ...DEFAULT_TILING, columns: 4, rows: 2, gap: 10 });
    expect(layout).toMatchObject({ width: 1240, height: 320, tileWidth: 300, tileHeight: 150 });
    expect(layout.tiles).toHaveLength(8);
    expect(layout.tiles[0]).toEqual({ x: 5, y: 5, flipX: false, flipY: false });
  });
  it("flips alternate tiles when mirroring", () => {
    const tiles = tilingLayout(100, 100, { ...DEFAULT_TILING, mode: "mirror", columns: 2, rows: 2 }).tiles;
    expect(tiles.map((t) => [t.flipX, t.flipY])).toEqual([
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ]);
  });
  it("offsets alternate rows by half a tile and wraps the edge", () => {
    const tiles = tilingLayout(100, 100, { ...DEFAULT_TILING, mode: "brick", columns: 2, rows: 2, tileWidth: 100 }).tiles;
    expect(tiles.filter((t) => t.y === 100).map((t) => t.x)).toEqual([-50, 50, 150]);
    expect(tiles.filter((t) => t.y === 0).map((t) => t.x)).toEqual([0, 100]);
  });
  it("refuses results over 6 megapixels and bad counts", () => {
    expect(() => tilingLayout(100, 100, { ...DEFAULT_TILING, columns: 12, rows: 12, tileWidth: 400 })).toThrow(/6 megapixels/);
    expect(() => tilingLayout(100, 100, { ...DEFAULT_TILING, columns: 0 })).toThrow();
  });
});
describe("Mockup Creator", () => {
  it("places the phone screen inside its body and margin", () => {
    const layout = mockupLayout("phone", 120, 1000, 2000);
    expect(layout).toMatchObject({ width: 1016, height: 1856 });
    expect(layout.screen).toMatchObject({ x: 148, y: 148, width: 720, height: 1560 });
  });
  it("leaves room for the laptop base", () => {
    const layout = mockupLayout("laptop", 0, 1600, 1000);
    expect(layout).toMatchObject({ width: 1940, height: 1124 });
    expect(layout.screen).toMatchObject({ x: 170, y: 36, width: 1600, height: 1000 });
  });
  it("gives the poster the design's proportions", () =>
    expect(mockupLayout("poster", 0, 1000, 2000).screen).toMatchObject({ width: 700, height: 1400 }));
  it("fills by cropping and fits by letterboxing", () => {
    const screen = { x: 0, y: 0, width: 100, height: 200 };
    expect(fitDesign(400, 400, screen, true)).toMatchObject({ sx: 100, sw: 200, sh: 400, dw: 100, dh: 200 });
    expect(fitDesign(400, 400, screen, false)).toMatchObject({ sx: 0, sw: 400, dy: 50, dw: 100, dh: 100 });
  });
  it("rejects margins out of range", () => expect(() => mockupLayout("phone", 500, 10, 10)).toThrow());
});
describe("Image Frame Generator", () => {
  it("adds frame and mat on every side", () =>
    expect(frameLayout(1000, 800, "classic", 40, 60, false)).toMatchObject({ width: 1200, height: 1000, x: 100, y: 100 }));
  it("gives instant photos a deep bottom border and no frame", () =>
    expect(frameLayout(1000, 1000, "instant", 40, 40, false)).toMatchObject({ width: 1080, height: 1200, x: 40, y: 40, frame: 0 }));
  it("makes room for a caption", () =>
    expect(frameLayout(1000, 800, "modern", 16, 90, true).height).toBeGreaterThan(frameLayout(1000, 800, "modern", 16, 90, false).height));
  it("refuses frames over 6 megapixels", () => expect(() => frameLayout(2400, 1600, "classic", 400, 400, false)).toThrow());
});
describe("PDF Merger and PDF Splitter", () => {
  async function pdf(widths: number[]) {
    const doc = await PDFDocument.create();
    widths.forEach((w) => doc.addPage([w, 100]));
    return doc.save();
  }
  const widths = async (bytes: Uint8Array) =>
    (await PDFDocument.load(bytes)).getPages().map((page) => page.getWidth());
  it("joins pages in list order", async () => {
    const merged = await mergePdfs([await pdf([101, 102]), await pdf([103]), await pdf([104, 105])]);
    expect(merged.pages).toBe(5);
    expect(await widths(merged.bytes)).toEqual([101, 102, 103, 104, 105]);
  });
  it("names the PDF that cannot be opened", async () => {
    await expect(mergePdfs([await pdf([100]), new TextEncoder().encode("%PDF-1.4 broken")])).rejects.toThrow(/PDF 2/);
  });
  it("enforces merge limits", () => {
    expect(() => validateMerge([{ size: 1, pages: 1 }])).toThrow();
    expect(() => validateMerge(Array.from({ length: 21 }, () => ({ size: 1, pages: 1 })))).toThrow();
    expect(() => validateMerge([{ size: 40 * 1024 * 1024, pages: 1 }, { size: 21 * 1024 * 1024, pages: 1 }])).toThrow(/60 MB/);
    expect(() => validateMerge([{ size: 1, pages: 300 }, { size: 1, pages: 201 }])).toThrow(/500 pages/);
    expect(() => validateMerge([{ size: 1, pages: 1 }, { size: 1, pages: 1 }])).not.toThrow();
  });
  it("reads page ranges", () => {
    expect(parseRanges("1-3, 5", 6)).toEqual([[1, 2, 3], [5]]);
    expect(() => parseRanges("3-1", 6)).toThrow();
    expect(() => parseRanges("7", 6)).toThrow();
    expect(() => parseRanges("", 6)).toThrow();
    expect(() => parseRanges("a", 6)).toThrow();
  });
  it("groups pages for each way of splitting", () => {
    expect(splitGroups("extract", "4, 1-2, 2", 5)).toEqual([[4, 1, 2]]);
    expect(splitGroups("ranges", "1-2, 4", 5)).toEqual([[1, 2], [4]]);
    expect(splitGroups("every", "", 3)).toEqual([[1], [2], [3]]);
    expect(() => splitGroups("every", "", 201)).toThrow();
  });
  it("copies the chosen pages into separate files", async () => {
    const parts = await splitPdf(await pdf([101, 102, 103, 104]), [[1, 2], [4]]);
    expect(await widths(parts[0]!)).toEqual([101, 102]);
    expect(await widths(parts[1]!)).toEqual([104]);
  });
  it("names files after their pages", () => {
    expect(splitName("report", [3])).toBe("report-page-3.pdf");
    expect(splitName("report", [2, 3, 4])).toBe("report-pages-2-4.pdf");
    expect(splitName("report", [4, 1])).toBe("report-selected-pages.pdf");
  });
});
describe("Catalog", () => {
  it("has every tool available", () =>
    expect(TOOLS.filter((tool) => tool.availability !== "available")).toEqual([]));
});
