import { FileOutput, Image, Palette, Sparkles, Wrench } from "lucide-react";

import type { Category } from "@/types/tool";

/** Add a category here and it appears in menus, the directory and the sitemap. */
export const CATEGORIES: Category[] = [
  {
    slug: "image-tools",
    name: "Image Tools",
    description: "Compress, resize, crop and touch up images in a few clicks.",
    icon: Image,
    order: 1,
  },
  {
    slug: "design-tools",
    name: "Design Tools",
    description: "Colours, gradients, fonts and vector helpers for everyday design work.",
    icon: Palette,
    order: 2,
  },
  {
    slug: "creator-tools",
    name: "Creator Tools",
    description: "Make sticker sheets, patterns, collages and print-ready layouts.",
    icon: Sparkles,
    order: 3,
  },
  {
    slug: "file-converters",
    name: "File Converters",
    description: "Convert between image formats and work with PDF files.",
    icon: FileOutput,
    order: 4,
  },
  {
    slug: "utilities",
    name: "Utilities",
    description: "Quick generators and calculators for everyday tasks.",
    icon: Wrench,
    order: 5,
  },
];
