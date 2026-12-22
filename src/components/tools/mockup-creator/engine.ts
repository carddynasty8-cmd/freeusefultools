export type Device = "phone" | "tablet" | "browser" | "laptop" | "poster";
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}
export interface MockupOptions {
  device: Device;
  deviceColor: string;
  background: string | null;
  margin: number;
  cover: boolean;
  shadow: boolean;
}
export const DEFAULT_MOCKUP: MockupOptions = {
  device: "phone",
  deviceColor: "#1f2937",
  background: "#e5e7eb",
  margin: 120,
  cover: true,
  shadow: true,
};
const BROWSER_BAR = 76,
  LAPTOP_BASE = 52;
/** Canvas size, the device body and the screen opening for a design of the given size. */
export function mockupLayout(
  device: Device,
  margin: number,
  designWidth: number,
  designHeight: number,
): { width: number; height: number; body: Rect; screen: Rect } {
  if (!Number.isFinite(margin) || margin < 0 || margin > 400)
    throw new Error("Use a margin from 0 to 400 px.");
  if (designWidth <= 0 || designHeight <= 0) throw new Error("Add a design first.");
  const m = Math.round(margin);
  let body: Rect,
    screen: Rect,
    extraX = 0,
    extraBottom = 0;
  if (device === "phone") {
    body = { x: m, y: m, width: 776, height: 1616, radius: 110 };
    screen = { x: m + 28, y: m + 28, width: 720, height: 1560, radius: 84 };
  } else if (device === "tablet") {
    body = { x: m, y: m, width: 1312, height: 1712, radius: 72 };
    screen = { x: m + 56, y: m + 56, width: 1200, height: 1600, radius: 20 };
  } else if (device === "browser") {
    body = { x: m, y: m, width: 1600, height: 1000 + BROWSER_BAR, radius: 22 };
    screen = { x: m, y: m + BROWSER_BAR, width: 1600, height: 1000, radius: 0 };
  } else if (device === "laptop") {
    extraX = 134;
    extraBottom = LAPTOP_BASE;
    body = { x: m + extraX, y: m, width: 1672, height: 1072, radius: 30 };
    screen = { x: body.x + 36, y: m + 36, width: 1600, height: 1000, radius: 6 };
  } else {
    const ratio = Math.max(0.4, Math.min(2.5, designWidth / designHeight));
    const width = ratio >= 1 ? 1400 : Math.round(1400 * ratio),
      height = ratio >= 1 ? Math.round(1400 / ratio) : 1400;
    body = { x: m, y: m, width: width + 212, height: height + 212, radius: 0 };
    screen = { x: m + 106, y: m + 106, width, height, radius: 0 };
  }
  return {
    width: body.width + 2 * (m + extraX),
    height: body.height + extraBottom + 2 * m,
    body,
    screen,
  };
}
/** Source crop and destination box that fill (cover) or fit (contain) the screen. */
export function fitDesign(
  designWidth: number,
  designHeight: number,
  screen: { x: number; y: number; width: number; height: number },
  cover: boolean,
) {
  const scale = cover
    ? Math.max(screen.width / designWidth, screen.height / designHeight)
    : Math.min(screen.width / designWidth, screen.height / designHeight);
  const sw = Math.min(designWidth, screen.width / scale),
    sh = Math.min(designHeight, screen.height / scale);
  const dw = sw * scale,
    dh = sh * scale;
  return {
    sx: (designWidth - sw) / 2,
    sy: (designHeight - sh) / 2,
    sw,
    sh,
    dx: screen.x + (screen.width - dw) / 2,
    dy: screen.y + (screen.height - dh) / 2,
    dw,
    dh,
  };
}
function path(ctx: CanvasRenderingContext2D, r: Rect) {
  const radius = Math.min(r.radius, r.width / 2, r.height / 2);
  ctx.beginPath();
  ctx.moveTo(r.x + radius, r.y);
  ctx.arcTo(r.x + r.width, r.y, r.x + r.width, r.y + r.height, radius);
  ctx.arcTo(r.x + r.width, r.y + r.height, r.x, r.y + r.height, radius);
  ctx.arcTo(r.x, r.y + r.height, r.x, r.y, radius);
  ctx.arcTo(r.x, r.y, r.x + r.width, r.y, radius);
  ctx.closePath();
}
export function drawMockup(design: HTMLCanvasElement, o: MockupOptions): HTMLCanvasElement {
  if (
    !/^#[\da-f]{6}$/i.test(o.deviceColor) ||
    (o.background && !/^#[\da-f]{6}$/i.test(o.background))
  )
    throw new Error("Choose valid colors.");
  const layout = mockupLayout(o.device, o.margin, design.width, design.height);
  const { body, screen } = layout;
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the mockup.");
  if (o.background) {
    ctx.fillStyle = o.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.save();
  if (o.shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 28;
  }
  ctx.fillStyle = o.deviceColor;
  path(ctx, body);
  ctx.fill();
  if (o.device === "laptop") {
    const base: Rect = {
      x: body.x - 134,
      y: body.y + body.height - 6,
      width: body.width + 268,
      height: LAPTOP_BASE + 6,
      radius: 26,
    };
    path(ctx, base);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.fillRect(base.x, base.y + 6, base.width, 6);
    path(ctx, {
      x: base.x + base.width / 2 - 130,
      y: base.y + 6,
      width: 260,
      height: 18,
      radius: 12,
    });
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  path(ctx, o.device === "browser" ? body : screen);
  ctx.clip();
  ctx.fillStyle = o.device === "poster" || o.device === "browser" ? "#ffffff" : "#000000";
  ctx.fillRect(screen.x, screen.y, screen.width, screen.height);
  const fit = fitDesign(design.width, design.height, screen, o.cover);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(design, fit.sx, fit.sy, fit.sw, fit.sh, fit.dx, fit.dy, fit.dw, fit.dh);
  ctx.restore();
  if (o.device === "phone") {
    ctx.fillStyle = "#000000";
    path(ctx, {
      x: screen.x + screen.width / 2 - 100,
      y: screen.y + 22,
      width: 200,
      height: 46,
      radius: 23,
    });
    ctx.fill();
  }
  if (o.device === "browser") {
    ["#ff5f57", "#febc2e", "#28c840"].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(body.x + 44 + i * 40, body.y + BROWSER_BAR / 2, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    path(ctx, { x: body.x + 190, y: body.y + 18, width: body.width - 380, height: 40, radius: 20 });
    ctx.fill();
  }
  if (o.device === "poster") {
    ctx.fillStyle = "#ffffff";
    const mat = 70;
    ctx.beginPath();
    ctx.rect(screen.x - mat, screen.y - mat, screen.width + 2 * mat, screen.height + 2 * mat);
    ctx.rect(screen.x, screen.y, screen.width, screen.height);
    ctx.fill("evenodd");
    ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(screen.x - mat, screen.y - mat, screen.width + 2 * mat, screen.height + 2 * mat);
  }
  return canvas;
}
