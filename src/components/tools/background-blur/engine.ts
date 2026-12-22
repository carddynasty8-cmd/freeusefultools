export interface BlurOptions {
  radius: number;
  x: number;
  y: number;
  width: number;
  height: number;
  shape: "ellipse" | "rectangle";
}
export const DEFAULT_BLUR: BlurOptions = {
  radius: 16,
  x: 50,
  y: 50,
  width: 50,
  height: 65,
  shape: "ellipse",
};
export function blurPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number,
): Uint8ClampedArray {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    data.length !== width * height * 4 ||
    !Number.isInteger(radius) ||
    radius < 0 ||
    radius > 40
  )
    throw new Error("Invalid blur dimensions or radius.");
  if (!radius) return data.slice();
  const temp = new Uint8ClampedArray(data.length),
    out = new Uint8ClampedArray(data.length),
    div = radius * 2 + 1;
  for (let y = 0; y < height; y++)
    for (let c = 0; c < 4; c++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++)
        sum += data[(y * width + Math.max(0, Math.min(width - 1, k))) * 4 + c]!;
      for (let x = 0; x < width; x++) {
        temp[(y * width + x) * 4 + c] = sum / div;
        sum +=
          data[(y * width + Math.min(width - 1, x + radius + 1)) * 4 + c]! -
          data[(y * width + Math.max(0, x - radius)) * 4 + c]!;
      }
    }
  for (let x = 0; x < width; x++)
    for (let c = 0; c < 4; c++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++)
        sum += temp[(Math.max(0, Math.min(height - 1, k)) * width + x) * 4 + c]!;
      for (let y = 0; y < height; y++) {
        out[(y * width + x) * 4 + c] = sum / div;
        sum +=
          temp[(Math.min(height - 1, y + radius + 1) * width + x) * 4 + c]! -
          temp[(Math.max(0, y - radius) * width + x) * 4 + c]!;
      }
    }
  return out;
}
export function focusBox(width: number, height: number, o: BlurOptions) {
  if (
    !Number.isInteger(o.radius) ||
    o.radius < 0 ||
    o.radius > 40 ||
    ![o.x, o.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 100) ||
    ![o.width, o.height].every((n) => Number.isFinite(n) && n >= 10 && n <= 100)
  )
    throw new Error("Use a valid blur strength and focus area.");
  return {
    x: (width * o.x) / 100,
    y: (height * o.y) / 100,
    width: (width * o.width) / 100,
    height: (height * o.height) / 100,
  };
}
export function drawBlur(image: HTMLCanvasElement, o: BlurOptions): HTMLCanvasElement {
  const box = focusBox(image.width, image.height, o),
    canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the blur.");
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, image.width, image.height);
  pixels.data.set(blurPixels(pixels.data, image.width, image.height, o.radius));
  ctx.putImageData(pixels, 0, 0);
  const focus = document.createElement("canvas");
  focus.width = image.width;
  focus.height = image.height;
  const f = focus.getContext("2d");
  if (!f) throw new Error("Your browser could not prepare the focus area.");
  f.drawImage(image, 0, 0);
  const mask = document.createElement("canvas");
  mask.width = image.width;
  mask.height = image.height;
  const m = mask.getContext("2d")!;
  if (o.shape === "ellipse") {
    m.translate(box.x, box.y);
    m.scale(box.width / 2, box.height / 2);
    const g = m.createRadialGradient(0, 0, 0.75, 0, 0, 1);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    m.fillStyle = g;
    m.fillRect(-1, -1, 2, 2);
  } else {
    m.fillStyle = "#000000";
    m.fillRect(box.x - box.width / 2, box.y - box.height / 2, box.width, box.height);
  }
  f.globalCompositeOperation = "destination-in";
  f.drawImage(mask, 0, 0);
  ctx.drawImage(focus, 0, 0);
  return canvas;
}
