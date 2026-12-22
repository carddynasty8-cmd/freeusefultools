import type { ComponentType } from "react";

import type { Tool } from "@/types/tool";
import { BackgroundRemover } from "./background-remover/BackgroundRemover";
import { ImageCompressor } from "./image-compressor/ImageCompressor";
import { ImageResizer } from "./image-resizer/ImageResizer";
import { ColorPaletteGenerator } from "./color-palette-generator/ColorPaletteGenerator";
import { QrCodeGenerator } from "./qr-code-generator/QrCodeGenerator";
import { ImageConverter } from "./image-converter/ImageConverter";
import { PatternGenerator } from "./pattern-generator/PatternGenerator";
import { StickerSheetMaker } from "./sticker-sheet-maker/StickerSheetMaker";

/**
 * Working tools, keyed by slug. To ship a tool, build it from the shared parts in
 * ./workspace, register it here, and set availability: "available" in
 * src/data/tools.ts.
 */
export const toolImplementations: Record<string, ComponentType<{ tool: Tool }>> = {
  "background-remover": BackgroundRemover,
  "image-compressor": ImageCompressor,
  "image-resizer": ImageResizer,
  "image-converter": ImageConverter,
  "color-palette-generator": ColorPaletteGenerator,
  "qr-code-generator": QrCodeGenerator,
  "pattern-generator": PatternGenerator,
  "sticker-sheet-maker": StickerSheetMaker,
};

export function getToolImplementation(tool: Tool): ComponentType<{ tool: Tool }> | undefined {
  if (tool.availability !== "available") return undefined;
  return toolImplementations[tool.slug];
}
