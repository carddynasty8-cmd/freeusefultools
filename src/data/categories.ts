import { Braces, Calculator, FileOutput, FileText, Image, Palette, Sparkles, Wrench } from "lucide-react";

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
        text: "Trim to the subject with [[image-cropper]], or cut a round avatar with [[circle-crop]]. Then clear a plain backdrop with [[background-remover]] or soften a busy one with [[background-blur]].",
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
        text: "[[exif-viewer]] shows the hidden location and camera details a photo carries, and [[metadata-remover]] takes them out before you post or send it. [[image-redactor]] covers faces, addresses and other private details in the picture itself.",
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
    order: 3,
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
        text: "Find a heading and body typeface that work together with [[font-pairing]], then make the browser-tab icons with [[favicon-generator]]. Check that text is readable on its background with [[contrast-checker]], and shape card shadows with [[box-shadow-generator]].",
      },
    ],
  },
  {
    slug: "creator-tools",
    name: "Creator Tools",
    description: "Make sticker sheets, patterns, collages and print-ready layouts.",
    icon: Sparkles,
    order: 4,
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
        text: "Combine photos with [[photo-collage-maker]], fit them to post and story sizes with [[social-media-resizer]], show a design on a device with [[mockup-creator]] and add a frame with [[image-frame-generator]]. For something lighter, caption a picture with [[meme-generator]].",
      },
    ],
  },
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    description: "Merge, split, compress and organize PDFs, or convert between PDFs and images.",
    icon: FileText,
    order: 2,
    overview: [
      "Prepare a document to share, arrange its pages or turn pictures into a PDF. Choose the tool for the task instead of opening a full document editor.",
      "Your documents are processed in your browser and are not uploaded. No account or installation is needed.",
    ],
    tasks: [
      {
        title: "Combine, extract and reduce documents",
        text: "Join files with [[pdf-merger]], extract selected pages with [[pdf-splitter]] and try lossless size reduction with [[pdf-compressor]].",
      },
      {
        title: "Fix and organize pages",
        text: "Turn sideways pages with [[rotate-pdf]], put pages in a new order with [[reorder-pdf-pages]], remove unwanted pages with [[delete-pdf-pages]] and add numbering with [[pdf-page-numbers]].",
      },
      {
        title: "Sign, bill and reuse",
        text: "Add your signature to a form with [[sign-pdf]], make a PDF invoice for a customer with [[invoice-generator]], and copy the words out of a document with [[pdf-to-text]].",
      },
      {
        title: "Move between images and PDF",
        text: "Combine pictures into a document with [[image-to-pdf]], or save document pages as images with [[pdf-to-jpg]].",
      },
    ],
  },
  {
    slug: "text-tools",
    name: "Text & Data Tools",
    description: "Format data, encode text, compare writing and tidy lists in your browser.",
    icon: Braces,
    order: 5,
    overview: [
      "Small helpers for writers, developers and anyone working with text: check JSON, change capitalization, compare versions or clean up a list.",
      "Text and files are handled on your device without uploads or registration. Avoid sharing passwords or other secrets when copying results elsewhere.",
    ],
    tasks: [
      {
        title: "Check and convert data",
        text: "Format and validate data with [[json-formatter]], encode or decode with [[base64-encoder-decoder]] and [[url-encoder-decoder]], and calculate checksums with [[hash-generator]]. Move data between a spreadsheet and code with [[csv-json-converter]].",
      },
      {
        title: "Edit and compare writing",
        text: "Change capitalization with [[case-converter]], check length and reading time with [[word-counter]], and see differences between versions with [[text-compare]]. Preview formatted writing and turn it into HTML with [[markdown-converter]].",
      },
      {
        title: "Prepare lists and sample content",
        text: "Clean and sort lists with [[duplicate-line-remover]], and create placeholder copy for layouts with [[lorem-ipsum-generator]].",
      },
      {
        title: "Everyday developer checks",
        text: "Try a pattern against sample text with [[regex-tester]], read what a login token holds with [[jwt-decoder]], make unique IDs with [[uuid-generator]] and turn epoch numbers into dates with [[timestamp-converter]].",
      },
    ],
  },
  {
    slug: "calculators",
    name: "Everyday Calculators",
    description: "Work out prices, loans, pay, percentages, measurements, dates and time zones.",
    icon: Calculator,
    order: 6,
    overview: [
      "Quick calculators for everyday decisions, from a sale price or a loan payment to the hours you worked or the time between two dates.",
      "Enter your own values and see the result in your browser. No account is needed and your inputs are not uploaded.",
    ],
    tasks: [
      {
        title: "Check prices and percentages",
        text: "Work out a sale price and tax with [[discount-calculator]], or calculate shares and changes with [[percentage-calculator]]. At a restaurant, [[tip-calculator]] works out the tip and each person's share.",
      },
      {
        title: "Plan dates and meeting times",
        text: "Count days and calculate an age with [[date-calculator]], then compare city times with [[time-zone-converter]].",
      },
      {
        title: "Convert measurements and sizes",
        text: "Convert measurements with [[unit-converter]], match image proportions with [[aspect-ratio-calculator]] and work out storage or download sizes with [[file-size-calculator]].",
      },
      {
        title: "Plan borrowing, saving and tax",
        text: "See a monthly payment and the total interest with [[mortgage-calculator]], watch savings grow with [[compound-interest-calculator]], and add or remove tax from a price with [[sales-tax-calculator]].",
      },
      {
        title: "Work, pay and health",
        text: "Add up a week of shifts with [[hours-calculator]], compare hourly and yearly pay with [[salary-calculator]], and check a height and weight with [[bmi-calculator]].",
      },
    ],
  },
  {
    slug: "file-converters",
    name: "File Converters",
    description: "Convert between JPG, PNG and WEBP, or save SVG graphics as PNG.",
    icon: FileOutput,
    order: 7,
    overview: [
      "Go straight to the converter that matches the image you have and the format you need. PDF conversion has its own PDF Tools category.",
      "Files are converted in your browser and are not uploaded. Choose a format for the website, design or document you are preparing.",
    ],
    tasks: [
      {
        title: "Switch between JPG and PNG",
        text: "Use [[jpg-to-png]] when you need PNG output, or [[png-to-jpg]] when you need a JPG with a solid background.",
      },
      {
        title: "Prepare WEBP images",
        text: "Convert a PNG with [[png-to-webp]], or switch to and from WEBP with [[webp-converter]].",
      },
      {
        title: "Save a vector graphic as a picture",
        text: "Turn a static SVG into an image with [[svg-to-png]]. For document conversion, use [[image-to-pdf]] or [[pdf-to-jpg]].",
      },
    ],
  },
  {
    slug: "utilities",
    name: "Utilities",
    description: "Create and read QR codes, and make barcodes, passwords and random numbers on your device.",
    icon: Wrench,
    order: 8,
    overview: [
      "Useful generators for a link to scan, a product label to print, a random password or a fair draw, plus a reader for QR codes you are sent.",
      "Codes and passwords are generated in your browser with no account required. Keep generated passwords somewhere safe rather than sharing them.",
    ],
    tasks: [
      {
        title: "Create codes to scan",
        text: "Make codes for links, text and Wi-Fi with [[qr-code-generator]], or standard product and inventory labels with [[barcode-generator]]. See what a code says before opening it with [[qr-code-reader]].",
      },
      {
        title: "Create a random password or number",
        text: "Choose the length and character options in [[password-generator]] to generate a password on your own device, or draw fair numbers for a game or raffle with [[random-number-generator]].",
      },
    ],
  },
];
