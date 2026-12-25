import { load } from "../pdf-tools/engine";

/** A rectangle as fractions (0–1) of the page as it appears on screen. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
/** The smallest rectangle that holds every visible pixel, or null for an empty picture. */
export function inkBounds(data: Uint8ClampedArray, width: number, height: number): { x: number; y: number; width: number; height: number } | null {
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if ((data[(y * width + x) * 4 + 3] ?? 0) > 8) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
  return right < 0 ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}
/**
 * A box with the signature's shape (width ÷ height) on a page of the given
 * shape. It keeps the current position and width when one is given, and
 * otherwise starts near the bottom right, where signatures usually go.
 */
export function fitBox(aspect: number, pageAspect: number, current?: Box): Box {
  let width = Math.min(current?.width ?? 0.3, 0.9);
  let height = (width * pageAspect) / aspect;
  if (height > 0.5) {
    height = 0.5;
    width = (height * aspect) / pageAspect;
  }
  const x = Math.min(Math.max(0, current?.x ?? 0.92 - width), 1 - width),
    y = Math.min(Math.max(0, current?.y ?? 0.9 - height), 1 - height);
  return { x, y, width, height };
}
export interface PageShape {
  /** Width and height of the page as stored, before any rotation, in points. */
  width: number;
  height: number;
  /** How the page is turned when shown: 0, 90, 180 or 270 degrees clockwise. */
  rotation: number;
  /** Where the visible area starts inside the stored page. */
  x?: number;
  y?: number;
}
/**
 * Turns a box drawn on the page as shown into the place, size and turn that
 * put a picture there in the PDF's own coordinates (origin bottom left).
 */
export function placeOnPage(box: Box, page: PageShape) {
  const rotation = ((page.rotation % 360) + 360) % 360;
  const sideways = rotation === 90 || rotation === 270;
  const viewWidth = sideways ? page.height : page.width,
    viewHeight = sideways ? page.width : page.height;
  // The picture's bottom-left corner, measured from the top left of the page as shown.
  const u = box.x * viewWidth,
    v = (box.y + box.height) * viewHeight;
  const spot =
    rotation === 90
      ? { x: v, y: u }
      : rotation === 180
        ? { x: page.width - u, y: v }
        : rotation === 270
          ? { x: page.width - v, y: page.height - u }
          : { x: u, y: page.height - v };
  return {
    x: (page.x ?? 0) + spot.x,
    y: (page.y ?? 0) + spot.y,
    width: box.width * viewWidth,
    height: box.height * viewHeight,
    rotate: rotation,
  };
}
/** Stamps a PNG signature onto one page. The rest of the PDF is left as it is. */
export async function signPdf(bytes: Uint8Array, pageNumber: number, png: Uint8Array, box: Box): Promise<Uint8Array> {
  const { degrees } = await import("pdf-lib");
  const pdf = await load(bytes);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > pdf.getPageCount())
    throw new Error(`Choose a page from 1 to ${pdf.getPageCount()}.`);
  if (!(box.width > 0 && box.height > 0)) throw new Error("Place the signature on the page first.");
  const page = pdf.getPage(pageNumber - 1);
  const crop = page.getCropBox();
  const image = await pdf.embedPng(png);
  const spot = placeOnPage(box, {
    width: crop.width,
    height: crop.height,
    rotation: page.getRotation().angle,
    x: crop.x,
    y: crop.y,
  });
  page.drawImage(image, { x: spot.x, y: spot.y, width: spot.width, height: spot.height, rotate: degrees(spot.rotate) });
  return pdf.save();
}
