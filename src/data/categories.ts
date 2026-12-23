import { FileOutput, Image, Palette, Sparkles, Wrench } from "lucide-react";

import type { Category } from "@/types/tool";

/**
 * Add a category here and it appears in menus, the directory and the sitemap.
 * In `tasks`, write [[tool-slug]] to link a tool by its current name.
 */
export const CATEGORIES: Category[] = [
  {
    slug: "image-tools",
    name: "Image Tools",
    description: "Compress, resize, crop and touch up images in a few clicks.",
    icon: Image,
    order: 1,
    overview: [
      "These tools cover the jobs that come up before you share, upload or print a picture: making it smaller, changing its shape, tidying its background and adding finishing touches.",
      "Your pictures are opened and edited in your browser rather than sent to a server, so they stay on your device. There is nothing to install and no account to create.",
    ],
    tasks: [
      {
        title: "Get a photo ready for a website",
        text: "Set the pixel size with [[image-resizer]], then bring the file size down with [[image-compressor]]. If the site asks for a particular format, finish with [[image-converter]].",
      },
      {
        title: "Tidy up a product or profile picture",
        text: "Trim to the subject with [[image-cropper]], then clear a plain backdrop with [[background-remover]] or soften a busy one with [[background-blur]].",
      },
      {
        title: "Add finishing touches",
        text: "Soften the edges with [[rounded-corners]], add an edge with [[image-border]], swap a color with [[color-replacement]] and mark the picture as yours with [[watermark-creator]].",
      },
      {
        title: "Check a picture before printing",
        text: "[[dpi-calculator]] shows how large an image will print and how many pixels a print size needs.",
      },
      {
        title: "Share a photo safely",
        text: "[[metadata-remover]] takes hidden location and camera details out of a photo before you post or send it.",
      },
      {
        title: "Make a quick change",
        text: "Mirror a picture with [[flip-image]], remove its color with [[black-and-white-image]] or swap light and dark with [[invert-image-colors]].",
      },
    ],
  },
  {
    slug: "design-tools",
    name: "Design Tools",
    description: "Colours, gradients, fonts and vector helpers for everyday design work.",
    icon: Palette,
    order: 2,
    overview: [
      "Small helpers for color, type and vector graphics, for the moments when opening a full design program is more than the job needs.",
      "What you enter and the files you open stay in your browser. Font Pairing is the one exception worth knowing about: it loads its preview typefaces from Google Fonts.",
    ],
    tasks: [
      {
        title: "Choose and share colors",
        text: "Start from one color with [[color-picker]], build a scheme around it with [[color-palette-generator]], and switch notation with [[hex-rgb-hsl-converter]]. [[gradient-generator]] blends colors and gives you the CSS.",
      },
      {
        title: "Work with vector files",
        text: "Recolor, resize or rotate a file with [[svg-editor]], save a picture version with [[svg-to-png]], and turn words into outlines with [[text-to-svg]].",
      },
      {
        title: "Set up the look of a website",
        text: "Find a heading and body typeface that work together with [[font-pairing]], then make the browser-tab icons with [[favicon-generator]].",
      },
    ],
  },
  {
    slug: "creator-tools",
    name: "Creator Tools",
    description: "Make sticker sheets, patterns, collages and print-ready layouts.",
    icon: Sparkles,
    order: 3,
    overview: [
      "Layout tools for people who make things to print, sell or post: sticker sheets, photo pages, repeating patterns, collages and simple mockups.",
      "Your images are arranged in your browser and stay on your device. Downloads are ordinary PNG, JPG or PDF files you can print or upload anywhere.",
    ],
    tasks: [
      {
        title: "Print stickers and photo pages",
        text: "[[sticker-sheet-maker]] arranges artwork in rows with borders and cut guides, and [[printable-sheet-maker]] lays images out on A4 or Letter pages. Check print sharpness first with [[dpi-calculator]].",
      },
      {
        title: "Make repeating designs",
        text: "Build a pattern from shapes or your own image with [[pattern-generator]], or repeat a whole picture in rows and columns with [[image-tiling-generator]].",
      },
      {
        title: "Present and share your work",
        text: "Combine photos with [[photo-collage-maker]], fit them to post and story sizes with [[social-media-resizer]], show a design on a device with [[mockup-creator]] and add a frame with [[image-frame-generator]].",
      },
    ],
  },
  {
    slug: "file-converters",
    name: "File Converters",
    description: "Convert between image formats and work with PDF files.",
    icon: FileOutput,
    order: 4,
    overview: [
      "Each converter does one job, so you can go straight to the one that matches the file you have and the file you need.",
      "Files are converted in your browser and are not uploaded, which also suits documents you would rather not send to a website.",
    ],
    tasks: [
      {
        title: "Change an image's format",
        text: "Use [[jpg-to-png]] or [[png-to-jpg]] for the two most common formats, [[png-to-webp]] and [[webp-converter]] for WEBP, and [[svg-to-png]] for vector files.",
      },
      {
        title: "Move between images and PDF",
        text: "[[image-to-pdf]] combines pictures into one document, and [[pdf-to-jpg]] saves PDF pages as JPG images.",
      },
      {
        title: "Organise PDF files",
        text: "Join documents with [[pdf-merger]], pull out pages with [[pdf-splitter]] and reduce file size with [[pdf-compressor]].",
      },
      {
        title: "Fix the pages of a PDF",
        text: "Turn sideways pages with [[rotate-pdf]], drop the ones you don't need with [[delete-pdf-pages]] and number the rest with [[pdf-page-numbers]].",
      },
    ],
  },
  {
    slug: "utilities",
    name: "Utilities",
    description: "Quick generators, calculators and text tools for everyday tasks.",
    icon: Wrench,
    order: 5,
    overview: [
      "Quick generators, calculators and text tools for the small jobs that interrupt a task: a code to print, a number to work out, a list to tidy, a password to create.",
      "Everything is worked out in your browser as you type. Nothing you enter is sent anywhere, and there is no account to create.",
    ],
    tasks: [
      {
        title: "Create codes to scan",
        text: "[[qr-code-generator]] makes codes for links, text and Wi-Fi, and [[barcode-generator]] makes standard barcodes for products and inventory.",
      },
      {
        title: "Work out a number",
        text: "Use [[percentage-calculator]] for shares and changes, [[unit-converter]] for measurements, [[aspect-ratio-calculator]] for matching widths and heights, and [[file-size-calculator]] for bytes, KB, MB and GB.",
      },
      {
        title: "Write and stay secure",
        text: "[[word-counter]] counts words, characters and reading time, and [[password-generator]] creates random passwords on your own device.",
      },
      {
        title: "Tidy and change text",
        text: "[[case-converter]] changes capital letters, [[duplicate-line-remover]] cleans and sorts lists, [[text-compare]] shows what changed between two versions and [[lorem-ipsum-generator]] makes placeholder text.",
      },
      {
        title: "Work with data and code",
        text: "Format and check data with [[json-formatter]], convert it with [[base64-encoder-decoder]] and [[url-encoder-decoder]], and verify a download with [[hash-generator]].",
      },
      {
        title: "Plan prices, dates and times",
        text: "[[discount-calculator]] works out sale prices with tax, [[date-calculator]] counts days and ages, and [[time-zone-converter]] compares times between cities.",
      },
    ],
  },
];
