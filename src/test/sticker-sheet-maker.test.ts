import { describe, expect, it } from "vitest";
import { containBox, DEFAULT_SHEET, expandCopies, sheetLayout, sheetPdf } from "@/components/tools/sticker-sheet-maker/engine";
import { PDFDocument } from "pdf-lib";

describe("sticker sheet maker", () => {
  it("lays out A4 in image order with margins and gaps", () => {
    const layout = sheetLayout(DEFAULT_SHEET, 4);
    expect(layout.capacity).toBe(12);
    expect(layout.pixelWidth).toBe(1240);
    expect(layout.pixelHeight).toBe(1754);
    expect(layout.boxes[0]).toEqual({ x: 10, y: 10, width: (210 - 20 - 8) / 3, height: (297 - 20 - 12) / 4 });
    expect(layout.boxes[1]!.x).toBeCloseTo(10 + 182 / 3 + 4);
    expect(layout.boxes[3]!.x).toBe(10);
    expect(layout.boxes[3]!.y).toBeCloseTo(10 + 265 / 4 + 4);
  });
  it("keeps every sticker inside paper margins", () => {
    for (const paper of ["a4", "letter", "square"] as const) {
      const layout = sheetLayout({ ...DEFAULT_SHEET, paper }, 12);
      for (const box of layout.boxes) {
        expect(box.x).toBeGreaterThanOrEqual(10);
        expect(box.y).toBeGreaterThanOrEqual(10);
        expect(box.x + box.width).toBeLessThanOrEqual(layout.paper.width - 10 + 1e-8);
        expect(box.y + box.height).toBeLessThanOrEqual(layout.paper.height - 10 + 1e-8);
      }
    }
  });
  it("centers circular stickers within each grid cell", () => {
    const rectangle = sheetLayout(DEFAULT_SHEET, 1).boxes[0]!;
    const circle = sheetLayout({ ...DEFAULT_SHEET, shape: "circle" }, 1).boxes[0]!;
    expect(circle.width).toBe(circle.height);
    expect(circle.x + circle.width / 2).toBeCloseTo(rectangle.x + rectangle.width / 2);
    expect(circle.y + circle.height / 2).toBeCloseTo(rectangle.y + rectangle.height / 2);
  });
  it("preserves artwork proportions without stretching", () => {
    expect(containBox(200, 100, { x: 10, y: 20, width: 50, height: 50 })).toEqual({ x: 10, y: 32.5, width: 50, height: 25 });
  });
  it("places requested copies in source image order", () => {
    expect(expandCopies([{ image: "a", copies: 2 }, { image: "b", copies: 3 }])).toEqual(["a", "a", "b", "b", "b"]);
    for (const copies of [0, 65, 1.5, NaN]) expect(() => expandCopies([{ image: "a", copies }])).toThrow();
  });
  it("blocks export instead of silently dropping excess stickers", () => {
    expect(() => sheetLayout(DEFAULT_SHEET, 13)).toThrow("13 stickers need more space");
    expect(() => sheetLayout(DEFAULT_SHEET, 0)).toThrow("Add at least one");
  });
  it("rejects invalid grids and cells too small for their borders", () => {
    for (const patch of [{ rows: 0 }, { columns: 9 }, { gap: -1 }, { margin: NaN }, { dpi: 300 }, { rows: 8, columns: 8, gap: 20 }]) expect(() => sheetLayout({ ...DEFAULT_SHEET, ...patch }, 1)).toThrow();
  });
  it("creates an actual PDF at the selected physical paper dimensions", async () => {
    const png = new Blob([Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0))], { type: "image/png" });
    // jsdom Blob lacks arrayBuffer; expose the bytes for this browser-independent PDF test.
    const bytes = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
    Object.defineProperty(png, "arrayBuffer", { value: async () => bytes.buffer });
    const output = await sheetPdf(png, "letter");
    const data = await new Promise<ArrayBuffer>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.readAsArrayBuffer(output); });
    const pdf = await PDFDocument.load(data);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getPage(0).getWidth()).toBeCloseTo(612);
    expect(pdf.getPage(0).getHeight()).toBeCloseTo(792);
  });
});