import { rgb } from "../color-palette-generator/engine";
export type Corners = [number, number, number, number];
export function cornerRadii(values: Corners, width: number, height: number): Corners {
  if (![...values, width, height].every(Number.isFinite) || width <= 0 || height <= 0)
    throw new Error("Choose valid corner dimensions.");
  return values.map((v) => Math.max(0, Math.min(Math.min(width, height) / 2, v))) as Corners;
}
function canvasWithContext(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the image.");
  return { canvas, ctx };
}
export function drawRounded(
  source: HTMLCanvasElement,
  radii: Corners,
  fill: string | null,
  circle = false,
) {
  const { canvas, ctx } = canvasWithContext(source.width, source.height);
  if (fill) {
    rgb(fill);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.beginPath();
  if (circle)
    ctx.ellipse(
      canvas.width / 2,
      canvas.height / 2,
      Math.min(canvas.width, canvas.height) / 2,
      Math.min(canvas.width, canvas.height) / 2,
      0,
      0,
      Math.PI * 2,
    );
  else
    ctx.roundRect(
      0,
      0,
      canvas.width,
      canvas.height,
      cornerRadii(radii, canvas.width, canvas.height),
    );
  ctx.clip();
  ctx.drawImage(source, 0, 0);
  return canvas;
}
export function borderLayout(
  width: number,
  height: number,
  border: number,
  padding: number,
  outer: boolean,
) {
  if (
    ![width, height, border, padding].every(Number.isFinite) ||
    width < 1 ||
    height < 1 ||
    border < 0 ||
    padding < 0 ||
    border > 200 ||
    padding > 200
  )
    throw new Error("Border and padding must be between 0 and 200 px.");
  const inset = Math.round(border) + Math.round(padding);
  const output = {
    width: width + (outer ? inset * 2 : 0),
    height: height + (outer ? inset * 2 : 0),
    inset,
  };
  if (output.width * output.height > 6_000_000 || Math.max(output.width, output.height) > 8192)
    throw new Error("Reduce border or padding to stay within 6 megapixels and 8192 px per side.");
  if (!outer && Math.min(width, height) <= inset * 2)
    throw new Error("Reduce border or padding to leave space for the image.");
  return output;
}
export function drawBorder(
  source: HTMLCanvasElement,
  border: number,
  padding: number,
  outer: boolean,
  color: string,
  matte: string,
  radius: number,
) {
  rgb(color);
  rgb(matte);
  const layout = borderLayout(source.width, source.height, border, padding, outer);
  const { canvas, ctx } = canvasWithContext(layout.width, layout.height);
  const r = cornerRadii([radius, radius, radius, radius], canvas.width, canvas.height)[0];
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, canvas.height, r);
  ctx.clip();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const b = Math.round(border);
  ctx.fillStyle = matte;
  ctx.fillRect(b, b, canvas.width - 2 * b, canvas.height - 2 * b);
  if (outer) ctx.drawImage(source, layout.inset, layout.inset);
  else
    ctx.drawImage(
      source,
      0,
      0,
      source.width,
      source.height,
      layout.inset,
      layout.inset,
      source.width - layout.inset * 2,
      source.height - layout.inset * 2,
    );
  return canvas;
}
/** Color-distance selection; preserve alpha and optionally relative channel shading. */
export function replacePixels(
  pixels: Uint8ClampedArray,
  from: string,
  to: string,
  tolerance: number,
  shading: boolean,
): Uint8ClampedArray {
  const source = rgb(from),
    target = rgb(to);
  if (!Number.isFinite(tolerance) || tolerance < 0 || tolerance > 100)
    throw new Error("Tolerance must be between 0 and 100.");
  const result = new Uint8ClampedArray(pixels);
  const threshold = (tolerance / 100) * Math.sqrt(3 * 255 ** 2);
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const distance = Math.hypot(
      (pixels[i] ?? 0) - source[0],
      (pixels[i + 1] ?? 0) - source[1],
      (pixels[i + 2] ?? 0) - source[2],
    );
    if (distance <= threshold)
      for (let c = 0; c < 3; c++)
        result[i + c] = (target[c] ?? 0) + (shading ? (pixels[i + c] ?? 0) - (source[c] ?? 0) : 0);
  }
  return result;
}
export function drawReplacement(
  source: HTMLCanvasElement,
  from: string,
  to: string,
  tolerance: number,
  shading: boolean,
) {
  const { canvas, ctx } = canvasWithContext(source.width, source.height);
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  image.data.set(replacePixels(image.data, from, to, tolerance, shading));
  ctx.putImageData(image, 0, 0);
  return canvas;
}
