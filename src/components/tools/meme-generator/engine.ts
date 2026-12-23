export type MemeFont = "classic" | "bold";
export interface MemeSettings {
  top: string;
  bottom: string;
  /** Letter height as a percentage of the picture's width. */
  size: number;
  color: string;
  /** Classic is tall capitals; bold keeps small letters. */
  font: MemeFont;
  outline: boolean;
}
export const DEFAULT_MEME: MemeSettings = {
  top: "",
  bottom: "",
  size: 10,
  color: "#ffffff",
  font: "classic",
  outline: true,
};
/** Family names the page registers from the bundled font files before drawing. */
export const MEME_FONTS: Record<MemeFont, { family: string; stack: string }> = {
  classic: {
    family: "Meme Classic",
    stack: '"Meme Classic", Impact, "Arial Narrow Bold", "Arial Black", sans-serif',
  },
  bold: { family: "Meme Bold", stack: '"Meme Bold", "Arial Black", Arial, sans-serif' },
};

/** Breaks a caption into lines no wider than maxWidth; a single long word gets a line of its own. */
export function wrapCaption(
  text: string,
  maxWidth: number,
  measure: (line: string) => number,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
  }
  return lines;
}

/**
 * Largest letter height, from the wanted one down, at which the caption fits
 * inside the width and takes no more than maxHeight.
 */
export function fitCaption(
  text: string,
  wanted: number,
  maxWidth: number,
  maxHeight: number,
  measureAt: (line: string, size: number) => number,
): { size: number; lines: string[] } {
  let size = Math.max(8, Math.round(wanted));
  for (;;) {
    const lines = wrapCaption(text, maxWidth, (line) => measureAt(line, size));
    const fits =
      lines.length * size * LINE_HEIGHT <= maxHeight &&
      lines.every((line) => measureAt(line, size) <= maxWidth);
    if (fits || size <= 8) return { size, lines };
    size = Math.max(8, Math.floor(size * 0.92));
  }
}
export const LINE_HEIGHT = 1.12;

/** Black for light lettering and white for dark, so the caption reads on any picture. */
export function outlineColor(hex: string): "#000000" | "#ffffff" {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex.trim())?.[1];
  if (!value) return "#000000";
  const r = parseInt(value.slice(0, 2), 16),
    g = parseInt(value.slice(2, 4), 16),
    b = parseInt(value.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b >= 110 ? "#000000" : "#ffffff";
}

export function drawMeme(source: HTMLCanvasElement, settings: MemeSettings): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the image.");
  ctx.drawImage(source, 0, 0);
  const { width, height } = canvas;
  const margin = Math.round(width * 0.04);
  const wanted = (width * Math.max(3, Math.min(25, settings.size))) / 100;
  const stack = MEME_FONTS[settings.font].stack;
  const measureAt = (line: string, size: number) => {
    ctx.font = `${size}px ${stack}`;
    return ctx.measureText(line).width;
  };
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  for (const place of ["top", "bottom"] as const) {
    const raw = settings[place].trim();
    if (!raw) continue;
    const text = settings.font === "classic" ? raw.toUpperCase() : raw;
    const { size, lines } = fitCaption(text, wanted, width - margin * 2, height * 0.42, measureAt);
    ctx.font = `${size}px ${stack}`;
    ctx.textBaseline = "top";
    ctx.fillStyle = settings.color;
    ctx.strokeStyle = outlineColor(settings.color);
    ctx.lineWidth = Math.max(2, size / 7);
    const step = size * LINE_HEIGHT;
    const start = place === "top" ? margin : height - margin - lines.length * step;
    lines.forEach((line, index) => {
      const y = start + index * step;
      if (settings.outline) ctx.strokeText(line, width / 2, y);
      ctx.fillText(line, width / 2, y);
    });
  }
  return canvas;
}
