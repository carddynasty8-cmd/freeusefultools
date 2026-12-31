import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  batchName,
  collectionLimit,
  imageLimits,
  pdfLimits,
  mergeLimits,
  validateBatch,
} from "@/lib/premium-features";
import { fitWithinLimit } from "@/components/tools/background-remover/engine";
import { validateDimensions, percentageDimensions } from "@/components/tools/image-resizer/engine";
import { compressPdf, validatePdfBytes } from "@/components/tools/pdf-compressor/engine";
import { selectedPages } from "@/components/tools/pdf-to-jpg/engine";
import { validateMerge, countPages, mergePdfs } from "@/components/tools/pdf-tools/engine";

describe("Premium extras preserve all free allowances", () => {
  it("keeps free image size and adds 40 MB / 12 MP only for active Premium", () => {
    expect(imageLimits(false)).toEqual({ maxBytes: 20 * 1024 * 1024, maxPixels: 4_000_000 });
    expect(imageLimits(true)).toEqual({ maxBytes: 40 * 1024 * 1024, maxPixels: 12_000_000 });
    expect(fitWithinLimit(4000, 3000).width).toBeLessThan(4000);
    expect(fitWithinLimit(4000, 3000, 12_000_000)).toEqual({ width: 4000, height: 3000 });
    expect(() => validateDimensions(4000, 3000)).toThrow("4 megapixels");
    expect(validateDimensions(4000, 3000, 12_000_000)).toEqual({ width: 4000, height: 3000 });
    expect(() => percentageDimensions({ width: 4000, height: 3000 }, 100)).toThrow();
    expect(percentageDimensions({ width: 4000, height: 3000 }, 100, 12_000_000)).toEqual({
      width: 4000,
      height: 3000,
    });
    expect(() => validateDimensions(4001, 3000, 12_000_000)).toThrow();
  });
  it("doubles an eligible collection without reducing free or single-photo allowances", () => {
    expect(collectionLimit(12, false)).toBe(12);
    expect(collectionLimit(12, true)).toBe(24);
    expect(collectionLimit(1, true)).toBe(1);
  });
  it("requires activation for new batch ZIP export and enforces count and combined size", () => {
    expect(() => validateBatch([{ size: 1 }], false)).toThrow("Activate Premium");
    expect(() =>
      validateBatch(
        Array.from({ length: 20 }, () => ({ size: 5 * 1024 * 1024 })),
        true,
      ),
    ).not.toThrow();
    expect(() =>
      validateBatch(
        Array.from({ length: 21 }, () => ({ size: 1 })),
        true,
      ),
    ).toThrow("1–20");
    expect(() => validateBatch([], true)).toThrow();
    expect(() => validateBatch([{ size: 100 * 1024 * 1024 + 1 }], true)).toThrow("100 MB");
  });
  it("numbers ZIP entries so duplicate or path-like input names do not overwrite files", () => {
    expect(batchName(0, "photo.png")).toBe("1-photo.png");
    expect(batchName(1, "photo.png")).toBe("2-photo.png");
    expect(batchName(0, "../photo.png")).toBe("1-.._photo.png");
  });
  it("preserves 30 MB PDFs and accepts 60 MB only with Premium limits", () => {
    const bytes = new Uint8Array(30 * 1024 * 1024 + 1);
    bytes.set(new TextEncoder().encode("%PDF-1.7"));
    expect(() => validatePdfBytes(bytes)).toThrow("30 MB");
    expect(() => validatePdfBytes(bytes, pdfLimits(true).maxBytes)).not.toThrow();
    expect(() =>
      validatePdfBytes(new Uint8Array(60 * 1024 * 1024 + 1), pdfLimits(true).maxBytes),
    ).toThrow("60 MB");
  });
  it("retains free PDF page and ZIP conversion limits; Premium converts up to 60 of 300 pages", () => {
    expect(selectedPages("1-20", 100)).toHaveLength(20);
    expect(() => selectedPages("1-21", 100)).toThrow("20 pages");
    expect(() => selectedPages("1", 101)).toThrow("100 pages");
    expect(selectedPages("1-60", 300, pdfLimits(true))).toHaveLength(60);
    expect(() => selectedPages("1-61", 300, pdfLimits(true))).toThrow("60 pages");
    expect(() => selectedPages("1", 301, pdfLimits(true))).toThrow("300 pages");
  });
  it("enforces raised PDF Compressor page limits in actual local processing", async () => {
    const pdf = await PDFDocument.create();
    for (let i = 0; i < 101; i++) pdf.addPage([100, 100]);
    const bytes = await pdf.save();
    await expect(compressPdf(bytes)).rejects.toThrow("100 pages");
    expect((await compressPdf(bytes, pdfLimits(true))).pages).toBe(101);
    for (let i = 101; i < 301; i++) pdf.addPage([100, 100]);
    await expect(compressPdf(await pdf.save(), pdfLimits(true))).rejects.toThrow("300 pages");
  });
  it("preserves free merging and raises file, total size and page limits only for Premium", () => {
    const items = Array.from({ length: 40 }, () => ({ size: 3 * 1024 * 1024, pages: 25 }));
    expect(() => validateMerge(items)).toThrow("20 PDFs");
    expect(() => validateMerge(items, mergeLimits(true))).not.toThrow();
    expect(() => validateMerge([...items, { size: 1, pages: 1 }], mergeLimits(true))).toThrow(
      "40 PDFs",
    );
    expect(() =>
      validateMerge(
        [
          { size: 120 * 1024 * 1024, pages: 1 },
          { size: 1, pages: 1 },
        ],
        mergeLimits(true),
      ),
    ).toThrow("120 MB");
    expect(() =>
      validateMerge(
        [
          { size: 1, pages: 1000 },
          { size: 1, pages: 1 },
        ],
        mergeLimits(true),
      ),
    ).toThrow("1000 pages");
    expect(() => validateMerge([{ size: 1, pages: 1 }], mergeLimits(true))).toThrow("at least two");
  });
  it("opens and merges a PDF above the old page limit without a second hidden cap", async () => {
    const pdf = await PDFDocument.create();
    for (let i = 0; i < 501; i++) pdf.addPage([10, 10]);
    const bytes = await pdf.save();
    await expect(countPages(bytes)).rejects.toThrow("500 pages");
    expect(await countPages(bytes, mergeLimits(true))).toBe(501);
    const small = await PDFDocument.create();
    small.addPage([20, 20]);
    const result = await mergePdfs([bytes, await small.save()], mergeLimits(true));
    expect(result.pages).toBe(502);
  });
});
