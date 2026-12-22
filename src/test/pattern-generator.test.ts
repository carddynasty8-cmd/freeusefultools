import { describe, expect, it } from "vitest";
import { DEFAULT_PATTERN, patternSvg, tileGeometry } from "@/components/tools/pattern-generator/engine";
describe("pattern generator", () => {
  it("creates a two-by-two seamless tile at the selected resolution", () => {
    expect(tileGeometry(DEFAULT_PATTERN).side).toBe(240);
    expect(patternSvg(DEFAULT_PATTERN)).toContain('width="512" height="512" viewBox="0 0 240 240"');
    expect(patternSvg({ ...DEFAULT_PATTERN, size: 2048 })).toContain('width="2048"');
  });
  it("staggered repeats return to the same phase after two cells", () => {
    for (const repeat of ['grid', 'brick', 'half-drop'] as const) {
      const { side, centers } = tileGeometry({ ...DEFAULT_PATTERN, repeat });
      const center = centers.find((c) => c.x === 60 && c.y === 60)!;
      expect(centers).toContainEqual({ x: center.x + side, y: center.y });
      expect(centers).toContainEqual({ x: center.x, y: center.y + side });
    }
    expect(tileGeometry({ ...DEFAULT_PATTERN, repeat: 'brick' }).centers).toContainEqual({ x: 120, y: 180 });
    expect(tileGeometry({ ...DEFAULT_PATTERN, repeat: 'half-drop' }).centers).toContainEqual({ x: 180, y: 120 });
  });
  it("adds neighbors to preserve rotated motifs crossing tile boundaries", () => {
    const { centers, side } = tileGeometry(DEFAULT_PATTERN);
    expect(centers.some((c) => c.x < 0)).toBe(true);
    expect(centers.some((c) => c.x > side)).toBe(true);
    expect(patternSvg({ ...DEFAULT_PATTERN, rotation: 45, scale: 100 })).toContain('rotate(45) scale(1)');
  });
  it("spacing increases the repeat cell while scale changes only the motif", () => {
    expect(tileGeometry({ ...DEFAULT_PATTERN, spacing: 100 }).side).toBe(400);
    expect(tileGeometry({ ...DEFAULT_PATTERN, scale: 100 }).side).toBe(240);
    expect(patternSvg({ ...DEFAULT_PATTERN, scale: 20 })).toContain('scale(0.2)');
  });
  it("omits the background only for transparent exports", () => {
    expect(patternSvg(DEFAULT_PATTERN)).toContain('fill="#FFFFFF"');
    expect(patternSvg({ ...DEFAULT_PATTERN, transparent: true })).not.toContain('fill="#FFFFFF"');
  });
  it("supports all built-in shapes and safely embeds PNG artwork", () => {
    for (const motif of ['circle', 'square', 'diamond', 'triangle', 'star'] as const) expect(patternSvg({ ...DEFAULT_PATTERN, motif })).toContain('<g transform=');
    expect(patternSvg({ ...DEFAULT_PATTERN, motif: 'image', artwork: 'data:image/png;base64,AAAA' })).toContain('preserveAspectRatio="xMidYMid meet"');
    for (const artwork of ['', 'https://example.com/a.png', '" onload="alert(1)']) expect(() => patternSvg({ ...DEFAULT_PATTERN, motif: 'image', artwork })).toThrow();
  });
  it("rejects unsafe colors, unsupported resolutions and invalid numeric options", () => {
    for (const patch of [{ foreground: '"/>' }, { size: 8192 }, { scale: NaN }, { spacing: -1 }, { rotation: 361 }]) expect(() => patternSvg({ ...DEFAULT_PATTERN, ...patch })).toThrow();
  });
});
