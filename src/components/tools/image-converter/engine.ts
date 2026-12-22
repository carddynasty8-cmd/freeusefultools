import { encodeCanvas, type OutputFormat } from "../image-compressor/engine";

export function shouldFlatten(format: OutputFormat, keepTransparency: boolean): boolean {
  return format === "jpeg" || !keepTransparency;
}

/** Convert pixels, not just the filename. JPG always receives a white background. */
export async function convertImage(
  source: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
  keepTransparency: boolean,
  background = "#ffffff",
): Promise<Blob> {
  if (!/^#[0-9a-f]{6}$/i.test(background)) throw new Error("Choose a valid background color.");
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare the converted image.");
  if (shouldFlatten(format, keepTransparency)) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(source, 0, 0);
  return encodeCanvas(canvas, format, quality / 100);
}
