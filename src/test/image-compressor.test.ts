import { describe, expect, it, vi } from "vitest";
import {
  encodeForTarget,
  smallerFile,
  savingsPercent,
  extension,
} from "@/components/tools/image-compressor/engine";
import { openLocalImage, readImageBytes } from "@/components/tools/workspace/image-file";

describe("image compression", () => {
  it("keeps the original if the same format and dimensions would enlarge it", () => {
    const original = new Blob([new Uint8Array(100)]);
    const larger = new Blob([new Uint8Array(200)]);
    expect(smallerFile(original, larger, true)).toBe(original);
    expect(smallerFile(original, larger, false)).toBe(larger);
    const smaller = new Blob([new Uint8Array(50)]);
    expect(smallerFile(original, smaller, true)).toBe(smaller);
  });
  it("reports actual savings, never a negative percentage", () => {
    expect(savingsPercent(1000, 250)).toBe(75);
    expect(savingsPercent(100, 200)).toBe(0);
    expect(savingsPercent(0, 0)).toBe(0);
  });
  it("finds a result within the target at the highest tested quality", async () => {
    const encode = vi.fn(async (q: number) => new Blob([new Uint8Array(Math.round(q * 1000))]));
    const result = await encodeForTarget(encode, 500);
    expect(result.size).toBeLessThanOrEqual(500);
    expect(result.size).toBeGreaterThan(490);
    expect(encode).toHaveBeenCalledTimes(9);
  });
  it("returns the smallest quality result when the target is unreachable", async () => {
    const encode = vi.fn(
      async (q: number) => new Blob([new Uint8Array(1000 + Math.round(q * 1000))]),
    );
    expect((await encodeForTarget(encode, 500)).size).toBe(1050);
    expect(encode).toHaveBeenCalledTimes(1);
  });
  it("keeps maximum quality when it already meets the target", async () => {
    expect(
      (await encodeForTarget(async (q) => new Blob([new Uint8Array(Math.round(q * 100))]), 500))
        .size,
    ).toBe(100);
  });
  it("uses the correct file extension for JPEG downloads", () => {
    expect(extension("jpeg")).toBe("jpg");
    expect(extension("png")).toBe("png");
    expect(extension("webp")).toBe("webp");
  });
});

describe("local image picking", () => {
  it("reads a phone file through FileReader when arrayBuffer refuses it", async () => {
    const file = new File(["photo bytes"], "photo.jpg");
    Object.defineProperty(file, "arrayBuffer", {
      value: vi.fn().mockRejectedValue(new DOMException("Refused", "NotReadableError")),
    });
    expect(new TextDecoder().decode(await readImageBytes(file))).toBe("photo bytes");
  });
  it("rejects unsupported contents instead of trusting the file extension", async () => {
    await expect(openLocalImage(new File(["not an image"], "photo.jpg"))).rejects.toThrow(
      "Choose a JPG, PNG, or WebP image.",
    );
  });
  it("explains HEIC conversion before attempting to decode it", async () => {
    const bytes = new Uint8Array(16);
    bytes.set(new TextEncoder().encode("ftypheic"), 4);
    await expect(openLocalImage(new File([bytes], "photo.heic"))).rejects.toThrow(
      "This is an HEIC photo. Save or share it as a JPG, then try again.",
    );
  });
  it("rejects files over 20 MB before attempting to read them", async () => {
    const file = new File(["small"], "photo.jpg");
    Object.defineProperty(file, "size", { value: 20 * 1024 * 1024 + 1 });
    await expect(openLocalImage(file)).rejects.toThrow("Choose an image smaller than 20 MB.");
  });
});
