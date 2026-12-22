export type TilingMode = "grid" | "mirror" | "brick" | "half-drop";
export interface TilingOptions {
  columns: number;
  rows: number;
  gap: number;
  tileWidth: number;
  mode: TilingMode;
}
export const DEFAULT_TILING: TilingOptions = {
  columns: 3,
  rows: 3,
  gap: 0,
  tileWidth: 300,
  mode: "grid",
};
export interface Tile {
  x: number;
  y: number;
  flipX: boolean;
  flipY: boolean;
}
/** Gaps are split around every tile so the finished image repeats seamlessly. */
export function tilingLayout(sourceWidth: number, sourceHeight: number, o: TilingOptions) {
  if (
    ![o.columns, o.rows].every((v) => Number.isInteger(v) && v >= 1 && v <= 12) ||
    !Number.isFinite(o.gap) ||
    o.gap < 0 ||
    o.gap > 200 ||
    !Number.isFinite(o.tileWidth) ||
    o.tileWidth < 16 ||
    o.tileWidth > 2000 ||
    sourceWidth <= 0 ||
    sourceHeight <= 0
  )
    throw new Error("Use 1–12 columns and rows, a tile width of 16–2000 px and a gap of 0–200 px.");
  const tileWidth = Math.round(o.tileWidth),
    tileHeight = Math.max(1, Math.round((tileWidth * sourceHeight) / sourceWidth)),
    gap = Math.round(o.gap);
  const cellW = tileWidth + gap,
    cellH = tileHeight + gap;
  const width = o.columns * cellW,
    height = o.rows * cellH;
  if (width > 8192 || height > 8192 || width * height > 6_000_000)
    throw new Error(
      "That is larger than 6 megapixels. Reduce the tile width, columns, rows or gap.",
    );
  const tiles: Tile[] = [];
  for (let r = o.mode === "half-drop" ? -1 : 0; r < o.rows; r++)
    for (let c = o.mode === "brick" ? -1 : 0; c < o.columns; c++) {
      const shiftX = o.mode === "brick" && Math.abs(r) % 2 === 1 ? cellW / 2 : 0,
        shiftY = o.mode === "half-drop" && Math.abs(c) % 2 === 1 ? cellH / 2 : 0;
      if ((c < 0 && !shiftX) || (r < 0 && !shiftY)) continue;
      tiles.push({
        x: Math.round(gap / 2 + c * cellW + shiftX),
        y: Math.round(gap / 2 + r * cellH + shiftY),
        flipX: o.mode === "mirror" && c % 2 === 1,
        flipY: o.mode === "mirror" && r % 2 === 1,
      });
    }
  return { width, height, tileWidth, tileHeight, tiles };
}
export function drawTiling(
  source: HTMLCanvasElement,
  o: TilingOptions,
  background: string | null,
): HTMLCanvasElement {
  const layout = tilingLayout(source.width, source.height, o);
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the tiled image.");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = "high";
  for (const tile of layout.tiles) {
    ctx.save();
    ctx.translate(
      tile.x + (tile.flipX ? layout.tileWidth : 0),
      tile.y + (tile.flipY ? layout.tileHeight : 0),
    );
    ctx.scale(tile.flipX ? -1 : 1, tile.flipY ? -1 : 1);
    ctx.drawImage(source, 0, 0, layout.tileWidth, layout.tileHeight);
    ctx.restore();
  }
  return canvas;
}
