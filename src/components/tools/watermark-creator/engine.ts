export type WatermarkPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
export interface WatermarkSettings {
  type: "text" | "logo";
  text: string;
  font: "sans-serif" | "serif" | "monospace";
  color: string;
  size: number;
  opacity: number;
  rotation: number;
  position: WatermarkPosition;
  repeat: boolean;
  spacing: number;
}
export const DEFAULT_WATERMARK: WatermarkSettings = {
  type: "text",
  text: "Your watermark",
  font: "sans-serif",
  color: "#ffffff",
  size: 8,
  opacity: 45,
  rotation: 0,
  position: "bottom-right",
  repeat: false,
  spacing: 10,
};
export function rotatedBounds(width: number, height: number, rotation: number) {
  const radians = (rotation * Math.PI) / 180;
  return {
    width: Math.abs(width * Math.cos(radians)) + Math.abs(height * Math.sin(radians)),
    height: Math.abs(width * Math.sin(radians)) + Math.abs(height * Math.cos(radians)),
  };
}
export function watermarkPositions(
  width: number,
  height: number,
  markWidth: number,
  markHeight: number,
  settings: Pick<WatermarkSettings, "position" | "repeat" | "spacing" | "rotation">,
): { x: number; y: number }[] {
  if (
    ![width, height, markWidth, markHeight, settings.spacing, settings.rotation].every(
      Number.isFinite,
    ) ||
    Math.min(width, height, markWidth, markHeight) <= 0
  )
    throw new Error("Choose valid watermark dimensions.");
  const bounds = rotatedBounds(markWidth, markHeight, settings.rotation);
  const margin = Math.min(width, height) * 0.03;
  if (!settings.repeat) {
    const left = Math.min(width / 2, margin + bounds.width / 2),
      right = Math.max(width / 2, width - margin - bounds.width / 2);
    const top = Math.min(height / 2, margin + bounds.height / 2),
      bottom = Math.max(height / 2, height - margin - bounds.height / 2);
    return [
      {
        x: settings.position.endsWith("left")
          ? left
          : settings.position.endsWith("right")
            ? right
            : width / 2,
        y: settings.position.startsWith("top")
          ? top
          : settings.position.startsWith("bottom")
            ? bottom
            : height / 2,
      },
    ];
  }
  const gap = Math.max(2, (width * Math.max(2, Math.min(50, settings.spacing))) / 100);
  const stepX = Math.max(width / 20, bounds.width + gap),
    stepY = Math.max(height / 20, bounds.height + gap);
  const columns = Math.max(1, Math.floor(width / stepX)),
    rows = Math.max(1, Math.floor(height / stepY));
  const points: { x: number; y: number }[] = [];
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < columns; col++)
      points.push({
        x: width / 2 + (col - (columns - 1) / 2) * stepX,
        y: height / 2 + (row - (rows - 1) / 2) * stepY,
      });
  return points;
}
export function drawWatermark(
  source: HTMLCanvasElement,
  settings: WatermarkSettings,
  logo?: HTMLCanvasElement,
): HTMLCanvasElement {
  if (!/^#[0-9a-f]{6}$/i.test(settings.color)) throw new Error("Choose a valid text color.");
  if (
    ![settings.size, settings.opacity, settings.rotation, settings.spacing].every(Number.isFinite)
  )
    throw new Error("Choose valid watermark settings.");
  if (settings.type === "text" && !settings.text.trim()) throw new Error("Enter watermark text.");
  if (settings.type === "logo" && !logo) throw new Error("Add a logo image first.");
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the watermark.");
  ctx.drawImage(source, 0, 0);
  let fontSize = Math.max(1, (source.width * Math.max(1, Math.min(50, settings.size))) / 100);
  ctx.font = `600 ${fontSize}px ${settings.font}`;
  const text = settings.text.trim().slice(0, 120);
  let markWidth = settings.type === "logo" ? fontSize : Math.max(1, ctx.measureText(text).width);
  let markHeight =
    settings.type === "logo" && logo ? (markWidth * logo.height) / logo.width : fontSize * 1.25;
  const bounds = rotatedBounds(markWidth, markHeight, settings.rotation);
  const fit = Math.min(
    1,
    (source.width * 0.94) / bounds.width,
    (source.height * 0.94) / bounds.height,
  );
  markWidth *= fit;
  markHeight *= fit;
  fontSize *= fit;
  ctx.font = `600 ${fontSize}px ${settings.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = settings.color;
  ctx.globalAlpha = Math.max(0, Math.min(100, settings.opacity)) / 100;
  const points = watermarkPositions(source.width, source.height, markWidth, markHeight, settings);
  for (const point of points) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate((settings.rotation * Math.PI) / 180);
    if (settings.type === "logo" && logo)
      ctx.drawImage(logo, -markWidth / 2, -markHeight / 2, markWidth, markHeight);
    else ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  return canvas;
}
