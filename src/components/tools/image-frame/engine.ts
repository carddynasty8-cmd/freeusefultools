import { textColor } from "../color-palette-generator/engine";

export type FrameStyle = "classic" | "modern" | "instant";
export interface FrameOptions {
  style: FrameStyle;
  frame: number;
  mat: number;
  frameColor: string;
  matColor: string;
  caption: string;
}
export const FRAME_PRESETS: Record<FrameStyle, FrameOptions> = {
  classic: {
    style: "classic",
    frame: 40,
    mat: 60,
    frameColor: "#5b3a1e",
    matColor: "#f8f5ee",
    caption: "",
  },
  modern: {
    style: "modern",
    frame: 16,
    mat: 90,
    frameColor: "#111111",
    matColor: "#ffffff",
    caption: "",
  },
  instant: {
    style: "instant",
    frame: 0,
    mat: 40,
    frameColor: "#111111",
    matColor: "#ffffff",
    caption: "",
  },
};
/** Outer size and where the untouched photo sits. Instant photos get a deep bottom border. */
export function frameLayout(
  width: number,
  height: number,
  style: FrameStyle,
  frame: number,
  mat: number,
  hasCaption: boolean,
) {
  if (
    ![frame, mat].every((v) => Number.isFinite(v) && v >= 0 && v <= 400) ||
    width <= 0 ||
    height <= 0
  )
    throw new Error("Use frame and mat widths from 0 to 400 px.");
  const f = style === "instant" ? 0 : Math.round(frame),
    m = Math.round(mat);
  const captionSize = Math.max(16, Math.round(Math.min(width, height) * 0.06));
  const bottom =
    style === "instant"
      ? Math.max(m * 4, hasCaption ? captionSize * 2.4 : 0)
      : m + (hasCaption ? captionSize * 2 : 0);
  const out = {
    width: width + 2 * (f + m),
    height: Math.round(height + 2 * f + m + bottom),
    x: f + m,
    y: f + m,
    frame: f,
    captionSize,
    captionY: Math.round(f + m + height + bottom / 2),
  };
  if (out.width > 8192 || out.height > 8192 || out.width * out.height > 6_000_000)
    throw new Error("That frame is larger than 6 megapixels. Use a thinner frame or mat.");
  return out;
}
export function drawFrame(source: HTMLCanvasElement, o: FrameOptions): HTMLCanvasElement {
  if (!/^#[\da-f]{6}$/i.test(o.frameColor) || !/^#[\da-f]{6}$/i.test(o.matColor))
    throw new Error("Choose valid colors.");
  const caption = o.caption.trim().slice(0, 80);
  const layout = frameLayout(source.width, source.height, o.style, o.frame, o.mat, !!caption);
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the frame.");
  const W = canvas.width,
    H = canvas.height,
    f = layout.frame;
  ctx.fillStyle = f ? o.frameColor : o.matColor;
  ctx.fillRect(0, 0, W, H);
  if (f && o.style === "classic") {
    // Bevel: each side is a trapezoid shaded as if lit from the top left.
    const sides: [string, [number, number][]][] = [
      [
        "rgba(255,255,255,0.28)",
        [
          [0, 0],
          [W, 0],
          [W - f, f],
          [f, f],
        ],
      ],
      [
        "rgba(255,255,255,0.12)",
        [
          [0, 0],
          [f, f],
          [f, H - f],
          [0, H],
        ],
      ],
      [
        "rgba(0,0,0,0.18)",
        [
          [W, 0],
          [W, H],
          [W - f, H - f],
          [W - f, f],
        ],
      ],
      [
        "rgba(0,0,0,0.32)",
        [
          [0, H],
          [f, H - f],
          [W - f, H - f],
          [W, H],
        ],
      ],
    ];
    for (const [shade, points] of sides) {
      ctx.fillStyle = shade;
      ctx.beginPath();
      points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.fill();
    }
  }
  if (f) {
    ctx.fillStyle = o.matColor;
    ctx.fillRect(f, f, W - 2 * f, H - 2 * f);
    if (o.style === "classic") {
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = Math.max(2, Math.round(f * 0.08));
      ctx.strokeRect(f, f, W - 2 * f, H - 2 * f);
    }
  }
  ctx.drawImage(source, layout.x, layout.y);
  ctx.strokeStyle = "rgba(0,0,0,0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(layout.x - 1, layout.y - 1, source.width + 2, source.height + 2);
  if (caption) {
    ctx.fillStyle = textColor(o.matColor);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font =
      o.style === "instant"
        ? `${layout.captionSize}px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive`
        : `italic ${layout.captionSize}px Georgia, "Times New Roman", serif`;
    ctx.fillText(caption, W / 2, layout.captionY, source.width);
  }
  return canvas;
}
