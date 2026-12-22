import { describe, expect, it } from "vitest";
import {
  convertSize,
  sizeInBytes,
  rawImageBytes,
  transferSeconds,
  formatDuration,
} from "@/components/tools/file-size-calculator/engine";
describe("file size conversions", () => {
  it("uses decimal powers of 1000", () => {
    expect(sizeInBytes(1, "MB")).toBe(1_000_000);
    expect(convertSize(2, "GB", "MB")).toBe(2000);
  });
  it("uses binary powers of 1024", () => {
    expect(sizeInBytes(1, "MiB")).toBe(1_048_576);
    expect(convertSize(1, "GiB", "MiB")).toBe(1024);
  });
  it("converts fractional sizes across bases", () => {
    expect(convertSize(1, "KB", "KiB")).toBe(1000 / 1024);
    expect(sizeInBytes(0.5, "MB")).toBe(500000);
  });
  it("permits zero but rejects negative, nonfinite and overflowing values", () => {
    expect(sizeInBytes(0, "B")).toBe(0);
    for (const n of [-1, NaN, Infinity]) expect(() => sizeInBytes(n, "MB")).toThrow();
    expect(() => sizeInBytes(Number.MAX_VALUE, "TB")).toThrow();
  });
});
describe("raw image estimates", () => {
  it("calculates RGB and RGBA bytes", () => {
    expect(rawImageBytes(1920, 1080, 24)).toBe(6220800);
    expect(rawImageBytes(1920, 1080, 32)).toBe(8294400);
  });
  it("rounds partial bytes up", () => {
    expect(rawImageBytes(3, 3, 1)).toBe(2);
  });
  it("rejects zero, fractional and unsafe dimensions", () => {
    for (const width of [0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1])
      expect(() => rawImageBytes(width, 100, 24)).toThrow();
  });
});
describe("transfer time estimates", () => {
  it("distinguishes bits from bytes", () => {
    expect(transferSeconds(100_000_000, 100, "Mbps")).toBe(8);
    expect(transferSeconds(100_000_000, 100, "MB/s")).toBe(1);
  });
  it("supports kilobit and gigabit speeds", () => {
    expect(transferSeconds(125000, 1000, "Kbps")).toBe(1);
    expect(transferSeconds(125000000, 1, "Gbps")).toBe(1);
  });
  it("rejects zero or invalid speeds and handles empty files", () => {
    for (const speed of [0, -1, NaN, Infinity])
      expect(() => transferSeconds(100, speed, "Mbps")).toThrow();
    expect(transferSeconds(0, 10, "Mbps")).toBe(0);
  });
  it("formats durations including days", () => {
    expect(formatDuration(0)).toBe("0 seconds");
    expect(formatDuration(1.5)).toBe("1.5 seconds");
    expect(formatDuration(3661)).toBe("1 hour 1 minute 1 second");
    expect(formatDuration(86400)).toBe("1 day");
  });
});
