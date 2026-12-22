import { afterEach, describe, expect, it, vi } from "vitest";
import { convertImage, shouldFlatten } from "@/components/tools/image-converter/engine";

afterEach(() => vi.restoreAllMocks());

describe("image converter", () => {
  it("uses the chosen background for JPG before drawing pixels", async () => {
    const context = { drawImage: vi.fn(), fillRect: vi.fn(), fillStyle: "" };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    const encode = vi
      .spyOn(HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation((callback) => callback(new Blob(["jpg"], { type: "image/jpeg" })));
    const source = document.createElement("canvas");
    source.width = 64;
    source.height = 32;
    await convertImage(source, "jpeg", 75, false, "#123456");
    expect(context.fillStyle).toBe("#123456");
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 64, 32);
    expect(context.fillRect.mock.invocationCallOrder[0]).toBeLessThan(
      context.drawImage.mock.invocationCallOrder[0] ?? 0,
    );
    expect(encode).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.75);
  });
  it("rejects invalid background colors", async () => {
    await expect(
      convertImage(document.createElement("canvas"), "jpeg", 90, false, "invalid"),
    ).rejects.toThrow("valid background color");
  });
  it("always flattens JPG transparency to white", () => {
    expect(shouldFlatten("jpeg", true)).toBe(true);
    expect(shouldFlatten("jpeg", false)).toBe(true);
  });
  it("keeps PNG and WebP transparency only when requested", () => {
    for (const format of ["png", "webp"] as const) {
      expect(shouldFlatten(format, true)).toBe(false);
      expect(shouldFlatten(format, false)).toBe(true);
    }
  });
  it("encodes the chosen format and quality without changing dimensions", async () => {
    const context = { drawImage: vi.fn(), fillRect: vi.fn(), fillStyle: "" };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    const encode = vi
      .spyOn(HTMLCanvasElement.prototype, "toBlob")
      .mockImplementation(function (callback, type) {
        callback(new Blob(["converted pixels"], { type: type ?? "image/png" }));
      });
    const source = document.createElement("canvas");
    source.width = 321;
    source.height = 123;
    const blob = await convertImage(source, "webp", 75, true);
    expect(blob.type).toBe("image/webp");
    expect(encode).toHaveBeenCalledWith(expect.any(Function), "image/webp", 0.75);
    const output = encode.mock.instances[0] as HTMLCanvasElement | undefined;
    expect(output?.width).toBe(321);
    expect(output?.height).toBe(123);
    expect(context.drawImage).toHaveBeenCalledWith(source, 0, 0);
    expect(context.fillRect).not.toHaveBeenCalled();
  });
  it("fills transparent pixels with white before drawing JPG", async () => {
    const context = { drawImage: vi.fn(), fillRect: vi.fn(), fillStyle: "" };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) =>
      callback(new Blob(["jpg"], { type: "image/jpeg" })),
    );
    const source = document.createElement("canvas");
    source.width = 200;
    source.height = 100;
    await convertImage(source, "jpeg", 90, true);
    expect(context.fillStyle).toBe("#ffffff");
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 200, 100);
    expect(context.fillRect.mock.invocationCallOrder[0]).toBeLessThan(
      context.drawImage.mock.invocationCallOrder[0] ?? 0,
    );
  });
  it("rejects a browser fallback instead of downloading the wrong format", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) =>
      callback(new Blob(["png"], { type: "image/png" })),
    );
    await expect(convertImage(document.createElement("canvas"), "webp", 90, true)).rejects.toThrow(
      "does not support this output format",
    );
  });
});
