export const ICON_SIZES = [16, 32, 48, 180, 192, 512] as const;
export function icoBytes(images: { size: number; bytes: Uint8Array }[]): Uint8Array {
  if (
    !images.length ||
    images.length > 3 ||
    images.some((i) => ![16, 32, 48].includes(i.size) || !i.bytes.length)
  )
    throw new Error("ICO needs 16, 32 or 48 px PNG images.");
  const header = 6 + images.length * 16,
    total = header + images.reduce((sum, i) => sum + i.bytes.length, 0),
    bytes = new Uint8Array(total),
    view = new DataView(bytes.buffer);
  view.setUint16(2, 1, true);
  view.setUint16(4, images.length, true);
  let offset = header;
  images.forEach((image, i) => {
    const at = 6 + i * 16;
    bytes[at] = image.size;
    bytes[at + 1] = image.size;
    view.setUint16(at + 4, 1, true);
    view.setUint16(at + 6, 32, true);
    view.setUint32(at + 8, image.bytes.length, true);
    view.setUint32(at + 12, offset, true);
    bytes.set(image.bytes, offset);
    offset += image.bytes.length;
  });
  return bytes;
}
export const ICON_HTML = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">\n<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180.png">`;
export function iconCanvas(
  source: HTMLCanvasElement,
  size: number,
  padding: number,
  background: string,
  transparent: boolean,
): HTMLCanvasElement {
  if (
    !ICON_SIZES.includes(size as (typeof ICON_SIZES)[number]) ||
    !Number.isFinite(padding) ||
    padding < 0 ||
    padding > 25 ||
    !/^#[\da-f]{6}$/i.test(background)
  )
    throw new Error("Use a standard icon size, valid color and 0–25% padding.");
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the icon.");
  if (!transparent) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);
  }
  const available = size * (1 - padding / 50),
    scale = Math.min(available / source.width, available / source.height),
    w = source.width * scale,
    h = source.height * scale;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, (size - w) / 2, (size - h) / 2, w, h);
  return canvas;
}
