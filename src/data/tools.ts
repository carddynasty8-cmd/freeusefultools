import {
  AppWindow,
  Binary,
  Braces,
  CalendarDays,
  CaseSensitive,
  Contrast,
  FileX,
  Fingerprint,
  FlipHorizontal,
  GitCompare,
  Globe,
  Link2,
  ListFilter,
  ListOrdered,
  Moon,
  Pilcrow,
  RotateCw,
  ShieldCheck,
  Tag,
  EyeOff,
  FileCode2,
  HandCoins,
  Laugh,
  Table2,
  ArrowUpDown,
  Camera,
  CircleUser,
  Clock,
  Dices,
  Eye,
  FileText,
  HeartPulse,
  IdCard,
  KeySquare,
  Landmark,
  Layers,
  Receipt,
  ReceiptText,
  Regex,
  ScanQrCode,
  Signature,
  Timer,
  TrendingUp,
  Wallet,

  ArrowRightLeft,
  Barcode,
  Blend,
  Combine,
  Crop,
  Droplets,
  Eraser,
  FileArchive,
  FileImage,
  FileInput,
  FileOutput,
  FileStack,
  Frame,
  Grid2x2,
  Grid3x3,
  HardDrive,
  Hash,
  ImageDown,
  KeyRound,
  LayoutDashboard,
  Minimize2,
  MonitorSmartphone,
  PaintBucket,
  Palette,
  PenTool,
  Percent,
  Pipette,
  Printer,
  QrCode,
  Ratio,
  RefreshCw,
  Repeat,
  Ruler,
  Scale,
  Scaling,
  Scissors,
  Share2,
  Square,
  SquareDashed,
  Stamp,
  Sticker,
  Type,
  TypeOutline,
  WholeWord,
  type LucideIcon,
} from "lucide-react";

import type { Tool } from "@/types/tool";

type ToolInput = Pick<Tool, "slug" | "name" | "description" | "category" | "capabilities"> & {
  icon: LucideIcon;
} & Partial<Omit<Tool, "slug" | "name" | "description" | "category" | "capabilities" | "icon">>;

/** Fills in the defaults so an entry only states what is specific to it. */
function defineTool(input: ToolInput): Tool {
  return {
    extraCategories: [],
    popularity: 10,
    availability: "coming-soon",
    access: "free",
    premiumFeatures: [],
    keywords: [],
    acceptsFiles: true,
    ...input,
  };
}

/**
 * The tool registry. Add one entry here and the tool appears in the directory,
 * its category pages, search, related tools, counts, admin and the sitemap.
 *
 * No AI: tools must not use AI models, AI APIs or AI-powered services.
 */
export const TOOLS: Tool[] = [
  // ───────────── Image Tools ─────────────
  defineTool({
    slug: "background-remover",
    batchExport: "premium",
    availability: "available",
    name: "Background Remover",
    description: "Remove plain or single-colour backgrounds and export a transparent PNG.",
    icon: Eraser,
    category: "image-tools",
    popularity: 100,
    access: "freemium",
    premiumFeatures: ["High-resolution export", "Batch processing"],
    keywords: ["transparent", "cutout", "remove bg", "png"],
    steps: [
      "Upload a JPG, PNG, or WebP image with a plain background (up to 20 MB). Photos larger than 4 megapixels are reduced to fit.",
      "The background is removed automatically. Adjust tolerance and edge softness and the result updates by itself.",
      "Download your transparent PNG.",
    ],
    faq: [
      { question: "How do I remove a background and save a transparent PNG?", answer: "Add a JPG, PNG, or WebP with a solid or near-solid background. Removal starts automatically. Adjust tolerance and edge softness, then download the transparent PNG. This tool uses color matching, not subject recognition." },
      {
        question: "Does it work on busy backgrounds?",
        answer:
          "This tool uses color matching, not AI or subject recognition. Solid or near-solid backgrounds work best. Raise or lower the tolerance if too little or too much is removed.",
      },
    ],
    capabilities: [
      "Remove solid and near-solid backgrounds by colour",
      "Adjust tolerance and edge softness",
      "Export as transparent PNG",
    ],
  }),
  defineTool({
    slug: "image-compressor",
    batchExport: "premium",
    availability: "available",
    name: "Image Compressor",
    description: "Compress JPG, PNG and WebP images with quality, dimensions, or target-size controls.",
    icon: Minimize2,
    category: "image-tools",
    popularity: 98,
    access: "freemium",
    premiumFeatures: ["Batch processing"],
    keywords: ["reduce size", "optimize", "smaller", "kb"],
    steps: [
      "Pick a JPG, PNG, or WebP image up to 20 MB. Compression starts automatically; large photos are reduced to 4 megapixels.",
      "Adjust quality, target file size, output format, or dimensions. Your result updates automatically.",
      "Compare the original and result, see your savings, and download the compressed image.",
    ],
    faq: [
      { question: "How do I compress an image to a target size in KB?", answer: "Add your image, choose JPG or WebP, select target-size mode, and enter the size in KB. The tool tries different quality levels. If the target cannot be reached, reduce the dimensions. PNG does not support target-size compression." },
      { question: "Are my photos uploaded?", answer: "No. Compression and downloads happen entirely in your browser. Your photos are not sent to a server." },
      { question: "Why is my PNG not smaller?", answer: "PNG does not use a quality slider. Reduce image dimensions or choose WebP. If re-encoding the same format and dimensions would enlarge your file, the original is kept." },
      { question: "Can I reach an exact target size?", answer: "For JPG and WebP, the tool tries different quality levels to fit your target. If it cannot reach the target, it tells you to reduce dimensions. PNG does not support target-size compression." },
      { question: "What happens to transparent backgrounds?", answer: "PNG and WebP preserve transparency. JPG replaces transparent areas with white. Animated images are exported as a single still image." },
    ],
    capabilities: [
      "Choose a quality level or a target file size",
      "Compare before and after side by side",
      "See exactly how much space you saved",
      "Keep the original format or switch to a lighter one",
    ],
  }),
  defineTool({
    slug: "image-resizer",
    batchExport: "premium",
    availability: "available",
    name: "Image Resizer",
    description: "Resize JPG, PNG and WebP images by pixels or percentage, with an optional aspect-ratio lock.",
    icon: Scaling,
    category: "image-tools",
    popularity: 96,
    access: "freemium",
    premiumFeatures: ["Batch processing"],
    keywords: ["scale", "dimensions", "width", "height", "pixels"],
    steps: [
      "Pick a JPG, PNG, or WebP image up to 20 MB. Large photos are reduced to a working size of 4 megapixels.",
      "Enter pixel dimensions, choose a percentage, or use a longest-side preset. Keep the aspect ratio locked to avoid stretching. The preview updates automatically.",
      "Choose JPG, PNG, or WebP and download your resized image.",
    ],
    faq: [
      { question: "How do I resize an image in pixels or by percentage?", answer: "Add your image, choose pixel dimensions or percentage, and set the new size. Keep the aspect ratio locked to avoid stretching, then download as JPG, PNG, or WebP. Images larger than 4 megapixels are reduced before resizing." },
      { question: "Does resizing an image reduce its file size?", answer: "Smaller pixel dimensions often produce a smaller file, but format and quality also matter. If you need to target a size in KB, use Image Compressor rather than dimensions alone." },
      { question: "Will resizing crop my image?", answer: "No. Resizing keeps the entire image. The aspect-ratio lock preserves proportions. Turning it off allows stretching to an exact width and height." },
      { question: "Can I make an image larger?", answer: "Yes, within the 4-megapixel output limit and 8192 pixels per side. Percentage mode supports up to 200%. Enlarging does not add detail and may make the image look softer. Quick presets never enlarge an image." },
      { question: "How are large phone photos handled?", answer: "Photos over 4 megapixels are reduced before resizing to keep your browser running smoothly. A notice shows the original and working dimensions. Percentage and original-working-size controls refer to that working image." },
      { question: "Will transparency be preserved?", answer: "PNG and WebP preserve transparency. JPG replaces transparent areas with white. Animated images are exported as a single still image." },
    ],
    capabilities: [
      "Resize by exact pixels or by percentage",
      "Lock the aspect ratio to avoid stretching",
      "Common size presets",
      "Choose the output format and quality",
    ],
  }),
  defineTool({
    slug: "image-cropper",
    availability: "available",
    name: "Image Cropper",
    description: "Crop images freely or to fixed aspect ratios.",
    icon: Crop,
    category: "image-tools",
    popularity: 70,
    keywords: ["trim", "cut", "aspect ratio"],
    steps: [
      "Pick a JPG, PNG, or WebP up to 20 MB. Photos over 4 megapixels are reduced to a working image.",
      "Drag the crop handles, choose an aspect ratio, or enter pixel dimensions. Rotate or flip as needed; the result updates automatically.",
      "Choose PNG, JPG, or WebP, then download your crop. Crop another image returns to the beginning of the tool.",
    ],
    faq: [
      { question: "Can I crop to exact dimensions?", answer: "Yes. Set the crop width, height, left, and top in pixels. A fixed ratio keeps width and height linked. Coordinates refer to the working image after rotation or flipping." },
      { question: "Does cropping reduce image quality?", answer: "Cropping does not enlarge or stretch pixels. PNG is lossless; JPG and WebP use the chosen quality. Photos over 4 megapixels are reduced before editing for browser performance." },
      { question: "Are my photos uploaded?", answer: "No. Cropping and downloads happen locally in your browser. If a phone cannot hand over a photo, try Pick from Files instead." },
    ],
    capabilities: [
      "Free-form or fixed-ratio cropping",
      "Presets such as 1:1, 4:3 and 16:9",
      "Rotate and flip before cropping",
      "Pixel-precise selection",
    ],
  }),
  defineTool({
    slug: "background-blur",
    batchExport: "premium",
    availability: "available",
    name: "Background Blur",
    description: "Blur the area around your subject to make it stand out.",
    icon: Droplets,
    category: "image-tools",
    popularity: 55,
    keywords: ["bokeh", "depth", "focus"],
    capabilities: [
      "Position an ellipse or rectangle focus area",
      "Adjust blur strength",
      "Soft ellipse edges or rectangular focus",
      "Export PNG or JPG within a 1600 px working limit",
    ],
    steps: [
      "Add a JPG, PNG or WebP photo.",
      "Position an ellipse or rectangle focus area and set blur strength.",
      "Preview and download PNG or JPG.",
    ],
    faq: [
      {
        question: "Does it detect subjects automatically?",
        answer: "No. Position and resize the focus area yourself. This tool uses no AI.",
      },
      {
        question: "Are original dimensions preserved?",
        answer:
          "Images are fitted within 1600 pixels for phone performance. Ellipse edges are soft; rectangular focus areas have straight edges.",
      },
    ],
  }),
  defineTool({
    slug: "image-converter",
    batchExport: "premium",
    name: "Image Converter",
    description: "Convert images between JPG, PNG, and WebP automatically on your device.",
    availability: "available",
    icon: RefreshCw,
    category: "image-tools",
    popularity: 94,
    keywords: ["format", "jpg", "png", "webp", "change type"],
    capabilities: [
      "Convert between JPG, PNG and WEBP",
      "Set output quality",
      "Keep or flatten transparency",
      "Download instantly",
    ],
    steps: [
      "Pick a JPG, PNG, or WebP image up to 20 MB. Conversion starts automatically.",
      "Choose the output format, quality, and whether to keep transparency. The preview updates automatically.",
      "Download your converted image, or choose Convert another image to start again.",
    ],
    faq: [
      { question: "Which image formats can I convert?", answer: "You can open JPG, PNG, and WebP images and export any of those three formats. HEIC and other formats are not supported." },
      { question: "Will my image keep its transparency?", answer: "PNG and WebP keep transparency when Keep transparency is on. Turning it off fills transparent areas with white. JPG always uses a white background." },
      { question: "Does conversion change the size or quality?", answer: "Dimensions stay at the working image size. Photos over 4 megapixels are reduced first to protect your device. JPG and WebP have adjustable quality; PNG is lossless. Conversion may increase file size." },
      { question: "Are my images uploaded anywhere?", answer: "No. Images are converted in your browser and are not uploaded or stored. If your phone cannot open a photo, try Pick from Files instead." },
    ],
  }),
  defineTool({
    slug: "watermark-creator",
    batchExport: "premium",
    availability: "available",
    name: "Watermark Creator",
    description: "Add text or logo watermarks to protect your images.",
    icon: Stamp,
    category: "image-tools",
    popularity: 50,
    keywords: ["logo", "copyright", "protect", "overlay"],
    steps: [
      "Pick a JPG, PNG, or WebP photo up to 20 MB. Large photos use a 4-megapixel working image.",
      "Enter your own watermark text or add a logo. Adjust size, color, opacity, rotation, and position, or repeat it across the photo.",
      "Choose an output format and download the watermarked image. Your settings and logo remain for the next photo while the tool is open.",
    ],
    faq: [
      { question: "Can I use a transparent logo?", answer: "Yes. A transparent PNG works best. JPG, PNG, and WebP logos are supported. Text watermarks offer sans serif, serif, and monospace fonts." },
      { question: "Are watermarks permanent protection?", answer: "No. A watermark can discourage unauthorized reuse, but it cannot prevent copying or guarantee that it cannot be removed." },
      { question: "Will my settings be saved?", answer: "Settings and the logo stay when you watermark another photo in the same open tool. They are not stored after leaving or reloading, and nothing is uploaded." },
    ],
    capabilities: [
      "Text or image watermarks",
      "Control position, size and opacity",
      "Repeat the watermark across the image",
      "Keep settings for the next image while the tool is open",
    ],
  }),
  defineTool({
    slug: "rounded-corners",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Pick a JPG, PNG, or WebP up to 20 MB. Large images use a 4-megapixel working size.",
      "Set one radius or adjust each corner separately. Choose transparent corners, a fill color, or a centered circle mask.",
      "Download PNG, JPG, or WebP. PNG and WebP preserve transparent corners.",
    ],
    faq: [
      {
        question: "Does a circle mask change the image size?",
        answer:
          "No. It creates a centered circle inside the existing canvas, clipping the longer side. A square image produces a circle that fills the canvas.",
      },
      {
        question: "How large can the radius be?",
        answer:
          "Each radius is limited to half the shorter side of the working image. Large images are reduced before editing.",
      },
    ],
    name: "Rounded Corners",
    description: "Round the corners of any image with an adjustable radius.",
    icon: SquareDashed,
    category: "image-tools",
    popularity: 40,
    keywords: ["radius", "circle", "round"],
    capabilities: [
      "Adjust the radius for all corners or each one",
      "Make a perfect circle from a square image",
      "Transparent or coloured corner fill",
      "Export as PNG",
    ],
  }),
  defineTool({
    slug: "image-border",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Pick a JPG, PNG, or WebP image up to 20 MB.",
      "Choose an outer frame or fit the image inside its existing canvas. Set border width, mat padding, colors, and outer corner radius.",
      "Download your bordered image. Outer borders are limited to 6 megapixels and 8192 px per side.",
    ],
    faq: [
      {
        question: "Do borders change image dimensions?",
        answer:
          "Outer borders add pixels without resizing the source. Inner borders keep the output dimensions and fit the image into the remaining area, which can slightly alter proportions.",
      },
      {
        question: "Can I add rounded corners?",
        answer:
          "Yes. The outer corner radius creates rounded transparent corners. PNG and WebP keep them; JPG fills them white.",
      },
    ],
    name: "Image Border",
    description: "Add clean, coloured borders around your images.",
    icon: Square,
    category: "image-tools",
    popularity: 35,
    keywords: ["outline", "padding", "frame"],
    capabilities: [
      "Set border width and colour",
      "Inner or outer borders",
      "Add padding for a matted look",
      "Combine with rounded corners",
    ],
  }),
  defineTool({
    slug: "color-replacement",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Pick a JPG, PNG, or WebP image up to 20 MB.",
      "Tap a visible pixel in the image or choose the source color. Set the replacement, tolerance, and shading option.",
      "The preview updates automatically. Download your recolored image.",
    ],
    faq: [
      {
        question: "What does tolerance do?",
        answer:
          "Zero changes only exact RGB matches. Higher tolerance includes colors farther from the selected color. Transparency is not changed.",
      },
      {
        question: "Does Preserve shading keep all details?",
        answer:
          "It keeps relative RGB channel differences for selected pixels. Clipping can occur near very bright or dark colors. This is color-distance replacement, not automatic object selection.",
      },
    ],
    name: "Color Replacement",
    description: "Swap one colour in an image for another.",
    icon: PaintBucket,
    category: "image-tools",
    popularity: 38,
    keywords: ["recolor", "swap colour", "change color"],
    capabilities: [
      "Pick the colour to replace straight from the image",
      "Adjust tolerance to include similar shades",
      "Live preview as you change settings",
      "Keep shading and highlights intact",
    ],
  }),
  defineTool({
    slug: "dpi-calculator",
    availability: "available",
    steps: [
      "Choose pixels to print size, print size to pixels, or effective PPI.",
      "Enter dimensions and choose inches, centimeters, or millimeters. Print size to pixels also offers A4 and US Letter presets.",
      "Read or copy the result. Calculations do not edit any image.",
    ],
    faq: [
      { question: "How do I calculate print size from pixels and PPI?", answer: "Divide the pixel width and height by the desired pixels per inch. For example, a 3000 \u00d7 2400 pixel image at 300 PPI has a print size of 10 \u00d7 8 inches. This calculator estimates dimensions; it does not change image detail or metadata." },
      {
        question: "Are DPI and PPI the same?",
        answer:
          "No. PPI describes image pixels per inch. Printer DPI describes ink dots per inch. The calculator uses effective pixel density for print sizing.",
      },
      {
        question: "Is 300 PPI always enough?",
        answer:
          "It is a common close-view print target, but source quality, printer, paper, and viewing distance matter. Enlarging a low-detail image does not create new detail.",
      },
    ],
    name: "DPI Calculator",
    description: "Work out print size, pixel dimensions and DPI for any image.",
    icon: Ruler,
    category: "image-tools",
    popularity: 30,
    acceptsFiles: false,
    keywords: ["ppi", "print size", "resolution", "inches"],
    capabilities: [
      "Convert between pixels, print size and DPI",
      "Inches, centimetres and millimetres",
      "Common paper size presets",
      "See if an image is sharp enough to print",
    ],
  }),

  // ───────────── Design Tools ─────────────
  defineTool({
    slug: "color-palette-generator",
    availability: "available",
    name: "Color Palette Generator",
    description: "Build harmonious colour palettes from a base colour or an image.",
    icon: Palette,
    category: "design-tools",
    popularity: 92,
    keywords: ["colour scheme", "swatches", "harmony"],
    capabilities: [
      "Generate complementary, analogous and triadic schemes",
      "Extract a palette from an image",
      "Lock colours you like and shuffle the rest",
      "Copy HEX, RGB or HSL values",
    ],
    steps: [
      "Enter a HEX color and choose analogous, complementary, triadic or monochromatic harmony.",
      "Lock colors you like, generate a new palette, or pick an image to extract dominant colors.",
      "Copy HEX, RGB or HSL values, or download your palette as CSS, SVG or JSON.",
    ],
    faq: [
      { question: "Is this tool free?", answer: "Yes. All palette generation and exports are free and require no registration." },
      { question: "Are my photos uploaded?", answer: "No. Image colors are extracted locally in your browser. JPG, PNG and WebP files up to 20 MB are supported." },
      { question: "What do locked colors do?", answer: "Locked swatches stay unchanged when you change the base color, change harmony, generate a palette or extract image colors." },
      { question: "Why did an image give fewer than five colors?", answer: "The tool finds distinct dominant colors and ignores transparent pixels. If fewer than five are found, the remaining swatches keep their previous colors." },
    ],
  }),
  defineTool({
    slug: "gradient-generator",
    availability: "available",
    steps: [
      "Choose a linear, radial, or conic gradient.",
      "Add up to eight color stops. Adjust each color and position with the number field or drag slider; set the angle for linear or conic gradients.",
      "Copy CSS or download a PNG up to 4 megapixels and 2048 px per side.",
    ],
    faq: [
      {
        question: "Can I reorder color stops?",
        answer:
          "Stops are sorted by their position when generating CSS and the PNG. Drag a position slider to move a stop across the gradient.",
      },
      {
        question: "What types can I export?",
        answer:
          "Linear, centered elliptical radial, and centered conic gradients all support CSS and PNG exports. PNG dimensions are independent of the CSS background size.",
      },
    ],
    name: "Gradient Generator",
    description: "Create linear and radial gradients and copy the CSS.",
    icon: Blend,
    category: "design-tools",
    popularity: 60,
    acceptsFiles: false,
    keywords: ["css gradient", "linear", "radial", "background"],
    capabilities: [
      "Linear, radial and conic gradients",
      "Add and drag colour stops",
      "Copy ready-to-use CSS",
      "Download as an image",
    ],
  }),
  defineTool({
    slug: "color-picker",
    availability: "available",
    steps: [
      "Choose a color or enter a 3- or 6-digit HEX value.",
      "Optionally open a JPG, PNG, or WebP up to 20 MB and tap a visible pixel to sample its color.",
      "Copy HEX, RGB, or HSL, or select a lighter or darker shade.",
    ],
    faq: [
      {
        question: "Can I sample transparent pixels?",
        answer:
          "Fully transparent pixels are ignored. Sampling returns the stored RGB of a visible pixel, without compositing it onto a background.",
      },
      {
        question: "Are photos uploaded?",
        answer:
          "No. Sampling happens locally. Photos over 4 megapixels are reduced, so samples refer to the working image.",
      },
    ],
    name: "Color Picker",
    description: "Pick any colour and get its HEX, RGB and HSL values.",
    icon: Pipette,
    category: "design-tools",
    popularity: 65,
    keywords: ["eyedropper", "hex", "colour"],
    capabilities: [
      "Pick from a colour wheel or from an image",
      "HEX, RGB and HSL values side by side",
      "One-click copy",
      "Lighter and darker shade suggestions",
    ],
  }),
  defineTool({
    slug: "hex-rgb-hsl-converter",
    availability: "available",
    steps: [
      "Type or paste a color into the HEX, RGB or HSL field, or use the color picker.",
      "The other formats update as you type. Use the opacity slider for a see-through color.",
      "Copy the value you need in CSS format.",
    ],
    faq: [
      {
        question: "Which formats can I type?",
        answer:
          "HEX with 3, 4, 6 or 8 digits, RGB or RGBA such as rgb(99, 102, 241), and HSL or HSLA such as hsl(239, 84%, 67%).",
      },
      {
        question: "Why do the numbers shift slightly when converting back?",
        answer:
          "HSL values are rounded to whole numbers, so a round trip through HSL can differ from the original by a tiny amount.",
      },
    ],
    name: "HEX/RGB/HSL Converter",
    description: "Convert colour values between HEX, RGB and HSL.",
    icon: Hash,
    category: "design-tools",
    popularity: 45,
    acceptsFiles: false,
    keywords: ["colour code", "convert color", "rgba"],
    capabilities: [
      "Type in any format and see the others update",
      "Supports opacity with 8-digit HEX, RGBA and HSLA",
      "Live color preview",
      "Copy values in CSS format",
    ],
  }),
  defineTool({
    slug: "font-pairing",
    availability: "available",
    steps: [
      "Browse the pairings, or narrow them by style.",
      "Type your own heading and body text to see each pair with real words.",
      "Select a pairing and copy its CSS and font link for your website.",
    ],
    faq: [
      {
        question: "Are these fonts free to use?",
        answer:
          "The fonts shown are open-source families published on Google Fonts under open licenses. Check each font's license page before commercial use.",
      },
      {
        question: "Is anything loaded from another service?",
        answer:
          "Yes. The font previews are loaded from Google Fonts so you can see the real typefaces. The text you type stays on your device.",
      },
      {
        question: "How were the pairings chosen?",
        answer:
          "They are a hand-picked list of well-known combinations. Nothing is generated automatically.",
      },
    ],
    name: "Font Pairing",
    description: "Browse curated heading and body font combinations.",
    icon: Type,
    category: "design-tools",
    popularity: 42,
    acceptsFiles: false,
    keywords: ["typography", "fonts", "typeface", "google fonts"],
    capabilities: [
      "Hand-picked heading and body pairings",
      "Preview with your own text",
      "Filter by style",
      "Copy font names, CSS and the font link",
    ],
  }),
  defineTool({
    slug: "favicon-generator",
    availability: "available",
    name: "Favicon Generator",
    description: "Turn an image into favicons in every size a website needs.",
    icon: AppWindow,
    category: "design-tools",
    popularity: 58,
    keywords: ["ico", "site icon", "app icon"],
    capabilities: [
      "Generate all standard favicon sizes",
      "ICO and PNG output",
      "Preview in a browser tab",
      "Download everything as one ZIP with the HTML tags",
    ],
    steps: [
      "Add a JPG, PNG or WebP logo image.",
      "Adjust padding, transparency and background color.",
      "Preview and download ICO, PNG icons or the complete ZIP.",
    ],
    faq: [
      {
        question: "Which sizes are included?",
        answer:
          "PNG sizes 16, 32, 48, 180, 192 and 512 pixels. ICO contains 16, 32 and 48 pixel images.",
      },
      {
        question: "How do I install the icons?",
        answer:
          "Place the files at your website root and add the included HTML tags to your page head. Replace My Website in the sample manifest with your own site name.",
      },
      {
        question: "Can I keep transparency?",
        answer:
          "Yes. Transparent PNG artwork keeps its transparent areas. This setting does not remove a background already in your source image.",
      },
      {
        question: "Are my images uploaded?",
        answer: "No. All icons are created for free in your browser.",
      },
    ],
  }),
  defineTool({
    slug: "svg-to-png",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Pick an SVG up to 2 MB or paste static SVG code.",
      "Choose dimensions up to 4 megapixels and 8192 px per side. Keep the ratio locked or set dimensions separately, and choose a transparent or colored background.",
      "Download the PNG. SVGs must be self-contained, without scripts, inline styles, embedded images, animation, or external references.",
    ],
    faq: [
      { question: "How do I convert SVG to PNG?", answer: "Pick a self-contained static SVG or paste its code. Set the output width and height, check the preview, and download the PNG. Files may be up to 2 MB; output is limited to 4 megapixels and 8192 pixels per side." },
      { question: "Can I convert SVG to PNG with a transparent background?", answer: "Yes. Choose a transparent background to preserve areas left empty in the SVG. A background shape already drawn in the SVG stays visible; choosing transparency does not remove that shape." },
      {
        question: "Which SVG files are supported?",
        answer:
          "Static shapes, paths, text, local gradients, masks, and basic filters. Export with presentation attributes rather than inline styles. External resources, scripts, and embedded HTML or images are rejected.",
      },
      {
        question: "Will text look identical?",
        answer:
          "Text uses fonts already available on your device. Convert text to paths in your design program for consistent results. Very complex filters may render differently between browsers.",
      },
    ],
    name: "SVG to PNG",
    description: "Convert SVG to PNG at your chosen size, with a transparent or colored background.",
    icon: ImageDown,
    category: "design-tools",
    extraCategories: ["file-converters"],
    popularity: 62,
    keywords: ["vector", "rasterize", "export"],
    capabilities: [
      "Choose the output width, height or scale",
      "Transparent or coloured background",
      "PNG output up to 4 megapixels",
      "Paste SVG code or pick a file",
    ],
  }),
  defineTool({
    slug: "text-to-svg",
    availability: "available",
    steps: [
      "Type your text and choose one of the bundled fonts.",
      "Set the size, letter spacing, alignment, fill and optional outline.",
      "Download the SVG or a PNG, or copy the SVG code.",
    ],
    faq: [
      {
        question: "Is the text really converted to outlines?",
        answer:
          "Yes. Every letter becomes vector path data, so the SVG looks the same on any device without the font installed. It can no longer be edited as text.",
      },
      {
        question: "Which characters are supported?",
        answer:
          "The bundled open-source fonts cover Latin letters, numbers and common punctuation. Emoji and other scripts are not supported.",
      },
      {
        question: "Can I use my own font?",
        answer:
          "Not yet. The tool uses five bundled open-source fonts.",
      },
    ],
    name: "Text to SVG",
    description: "Turn text into scalable SVG outlines.",
    icon: TypeOutline,
    category: "design-tools",
    popularity: 33,
    acceptsFiles: false,
    keywords: ["vector text", "outline", "lettering"],
    capabilities: [
      "Convert text to vector paths",
      "Choose font, size, spacing and alignment",
      "Set fill and outline",
      "Download SVG or PNG, or copy the code",
    ],
  }),
  defineTool({
    slug: "svg-editor",
    availability: "available",
    steps: [
      "Choose an SVG file or paste its code.",
      "Change its colors, width, rotation and flipping, or edit the code directly.",
      "Check the live preview, then download the edited SVG or a PNG.",
    ],
    faq: [
      {
        question: "What can I edit?",
        answer:
          "You can replace hex colors used by fills, strokes and gradient stops, set the output width, rotate in quarter turns, flip, add a background, and edit the SVG code itself with a live preview. There is no drag-and-drop shape editing.",
      },
      {
        question: "Why was my SVG rejected?",
        answer:
          "For safety the editor accepts self-contained static SVGs only: no scripts, inline styles, embedded images, animation or external references.",
      },
      {
        question: "Is my file uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "SVG Editor",
    description: "Recolor, resize, rotate and tidy SVG files right in your browser.",
    icon: PenTool,
    category: "design-tools",
    popularity: 48,
    keywords: ["vector", "edit svg", "recolor svg"],
    capabilities: [
      "Recolor fills, strokes and gradient stops",
      "Resize, rotate and flip",
      "Edit the SVG code with a live preview",
      "Export as SVG or PNG",
    ],
  }),

  // ───────────── Creator Tools ─────────────
  defineTool({
    slug: "sticker-sheet-maker",
    name: "Sticker Sheet Maker",
    availability: "available",
    description: "Arrange images into print-ready sticker sheets.",
    icon: Sticker,
    category: "creator-tools",
    popularity: 86,
    access: "freemium",
    premiumFeatures: ["Premium templates", "High-resolution export"],
    keywords: ["stickers", "print", "cut lines", "cricut"],
    capabilities: [
      "Auto-arrange images on a sheet",
      "Standard paper sizes with margins",
      "Add white borders and cut lines",
      "Export as PNG or PDF",
    ],
    steps: ["Add JPG, PNG or WebP images and choose the number of copies for each.", "Choose paper size, rows, columns, margins, spacing, white borders and optional cutting guides.", "Preview the sheet, download PNG or PDF, and print the PDF at Actual size / 100%."],
    faq: [
      { question: "How many stickers can I add?", answer: "Add up to 12 different images, each up to 20 MB, with 1–64 copies per image. A single sheet supports up to 8 rows and 8 columns. Reduce copies or increase the grid if the sheet is full." },
      { question: "Will my stickers print at the right size?", answer: "The PDF uses your selected A4, US Letter or 6-inch square paper dimensions. Print at Actual size / 100% with no scaling. PNG print size depends on your printing software." },
      { question: "Does it create contour cut files for a cutting machine?", answer: "No. It exports a printable sheet with optional rectangular or circular dashed cutting guides, not artwork contour paths or cutting-machine registration marks." },
      { question: "Are my images uploaded?", answer: "No. The sheet is created in your browser. Images are fitted within 800 pixels to keep memory use manageable on phones. Download resolution is 96 or 150 DPI; final print quality depends on your images and printer." },
    ],
  }),
  defineTool({
    slug: "pattern-generator",
    name: "Pattern Generator",
    availability: "available",
    description: "Create seamless repeating patterns from shapes or your own images.",
    icon: Grid3x3,
    category: "creator-tools",
    popularity: 88,
    keywords: ["seamless", "repeat", "tile", "background"],
    capabilities: [
      "Grid, brick and half-drop repeats",
      "Control spacing, scale and rotation",
      "Use built-in shapes or your own artwork",
      "Export a seamless tile",
    ],
    steps: ["Choose a built-in shape or add your own artwork.", "Adjust the repeat layout, scale, spacing, rotation and colors.", "Preview the repeating pattern and download a seamless PNG or SVG tile."],
    faq: [
      { question: "Are the tiles seamless?", answer: "Yes. Grid, brick and half-drop layouts repeat seamlessly horizontally and vertically, including shapes that cross tile edges." },
      { question: "Can I use my own image?", answer: "Yes. Add a JPG, PNG or WebP up to 20 MB. Artwork is fitted within 512 pixels and embedded in the tile; transparent PNG artwork works best." },
      { question: "Can I download a transparent pattern?", answer: "Yes. Turn on Transparent background to omit the background in both PNG and SVG downloads. Your artwork keeps any background already in the image." },
      { question: "Are my images uploaded?", answer: "No. Patterns and artwork are processed entirely in your browser, without accounts or uploads." },
    ],
  }),
  defineTool({
    slug: "photo-collage-maker",
    availability: "available",
    name: "Photo Collage Maker",
    description: "Combine several photos into one clean collage.",
    icon: LayoutDashboard,
    category: "creator-tools",
    popularity: 68,
    access: "freemium",
    premiumFeatures: ["Premium templates"],
    keywords: ["grid", "combine photos", "layout"],
    capabilities: [
      "Ready-made grid layouts",
      "Reorder photos and adjust crop positions",
      "Adjust spacing, borders and background",
      "Export at the size you need",
    ],
    steps: [
      "Add up to 12 photos and arrange them with Earlier and Later.",
      "Choose columns, canvas size, spacing, background and photo fit.",
      "Preview your collage and download PNG or JPG for free.",
    ],
    faq: [
      {
        question: "Are my photos uploaded?",
        answer: "No. Your collage is made entirely in your browser, without accounts or uploads.",
      },
      {
        question: "How many photos can I add?",
        answer:
          "Add up to 12 JPG, PNG or WebP images, up to 20 MB each. Images are fitted within 1600 pixels for phone performance.",
      },
      {
        question: "Will photos be cropped?",
        answer:
          "Fill cells crops edges to fill each cell. Adjust horizontal and vertical positioning, or choose Fit whole photos to show every photo completely.",
      },
      {
        question: "What sizes can I export?",
        answer:
          "Choose square, landscape, portrait or custom dimensions from 256 to 2048 pixels per side, up to 4 megapixels total. Download PNG or JPG.",
      },
    ],
  }),
  defineTool({
    slug: "image-tiling-generator",
    availability: "available",
    steps: [
      "Add an image.",
      "Choose a layout, then set the tile width, columns, rows and gap.",
      "Check the preview and download the tiled image.",
    ],
    faq: [
      {
        question: "What is the difference between the layouts?",
        answer:
          "Grid repeats the image as it is. Mirror flips alternate tiles so edges meet. Brick shifts alternate rows by half a tile, and half drop shifts alternate columns.",
      },
      {
        question: "How large can the result be?",
        answer:
          "Up to 6 megapixels. If your settings go over that, reduce the tile width, columns, rows or gap.",
      },
      {
        question: "Is my image uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "Image Tiling Generator",
    description: "Repeat an image across a canvas in rows and columns.",
    icon: Grid2x2,
    category: "creator-tools",
    popularity: 32,
    keywords: ["tile", "repeat", "wallpaper"],
    capabilities: [
      "Set rows, columns and gaps",
      "Mirror or offset alternate tiles",
      "Choose the tile size",
      "Export as one image",
    ],
  }),
  defineTool({
    slug: "mockup-creator",
    availability: "available",
    steps: [
      "Add a screenshot or design.",
      "Choose a phone, tablet, laptop, browser window or framed poster, and whether the design fills or fits the screen.",
      "Set the colors, margin and shadow, then download the mockup.",
    ],
    faq: [
      {
        question: "Are these real product photos?",
        answer:
          "No. The mockups are clean drawn frames, which keeps the tool fast and private. There are no apparel or photo-based templates.",
      },
      {
        question: "What size should my design be?",
        answer:
          "Screens are 720 × 1560 px for the phone, 1200 × 1600 px for the tablet and 1600 × 1000 px for the laptop and browser. Other sizes are scaled to fill or fit.",
      },
      {
        question: "Is my design uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "Mockup Creator",
    description: "Place your designs in device, browser and poster mockups.",
    icon: MonitorSmartphone,
    category: "creator-tools",
    popularity: 64,
    keywords: ["device", "screenshot", "phone frame", "preview"],
    capabilities: [
      "Phone, tablet, laptop, browser and poster mockups",
      "Fill the screen or fit the whole design",
      "Change device and background colors",
      "Export presentation-ready images",
    ],
  }),
  defineTool({
    slug: "social-media-resizer",
    batchExport: "premium",
    availability: "available",
    name: "Social Media Resizer",
    description: "Resize photos to common social media aspect ratios.",
    icon: Share2,
    category: "creator-tools",
    popularity: 72,
    access: "freemium",
    premiumFeatures: ["Batch processing"],
    keywords: ["instagram", "facebook", "youtube", "post size", "story"],
    capabilities: [
      "Square, portrait, story and landscape presets",
      "Choose the focus area for each crop",
      "Fill or fit with a background color",
      "Download PNG or JPG for the selected size",
    ],
    steps: [
      "Add one photo.",
      "Choose a square, portrait, story or landscape preset and adjust crop position.",
      "Preview and download PNG or JPG.",
    ],
    faq: [
      {
        question: "Are these official platform requirements?",
        answer:
          "No. They are common aspect-ratio presets. Check the requirements of your destination before posting.",
      },
      {
        question: "Can I avoid cropping?",
        answer:
          "Yes. Choose Fit whole photo and a background color. Sources are fitted within 1600 pixels.",
      },
    ],
  }),
  defineTool({
    slug: "printable-sheet-maker",
    availability: "available",
    name: "Printable Sheet Maker",
    description: "Lay out images on A4 or Letter pages ready for printing.",
    icon: Printer,
    category: "creator-tools",
    popularity: 44,
    keywords: ["print", "a4", "letter", "labels", "pdf"],
    capabilities: [
      "A4, US Letter and square paper",
      "Set copies, margins and spacing",
      "Optional rectangular cell guides",
      "Export a print-ready PDF",
    ],
    steps: [
      "Add images and choose how many copies of each.",
      "Choose paper, grid, margins and spacing.",
      "Download PNG or PDF; print PDF at Actual size / 100%.",
    ],
    faq: [
      {
        question: "Which paper sizes are supported?",
        answer: "A4, US Letter and 6-inch square paper at 96 or 150 DPI.",
      },
      {
        question: "What happens when there are too many images?",
        answer:
          "Export is blocked rather than dropping images. Increase rows or columns or reduce copies. Sources are fitted within 800 pixels.",
      },
    ],
  }),
  defineTool({
    slug: "image-frame-generator",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Add a photo.",
      "Choose a classic, modern or instant-photo style and adjust the frame, mat and colors.",
      "Add an optional caption and download the framed image.",
    ],
    faq: [
      {
        question: "Does framing change my photo?",
        answer:
          "No. The frame is added around the photo, which keeps its working size. Photos over 4 megapixels are reduced first to protect your device.",
      },
      {
        question: "How is this different from Image Border?",
        answer:
          "Image Border adds a plain colored border. This tool adds a bevelled frame with a mat, a gallery-style frame, or an instant-photo border with a caption.",
      },
      {
        question: "Is my photo uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "Image Frame Generator",
    description: "Add decorative frames and mats to your photos.",
    icon: Frame,
    category: "creator-tools",
    popularity: 36,
    keywords: ["photo frame", "mat", "polaroid"],
    capabilities: [
      "Classic, modern and instant-photo styles",
      "Adjust frame width and color",
      "Add a mat and caption",
      "Keeps your photo's working size",
    ],
  }),

  // ───────────── File Converters ─────────────
  defineTool({
    slug: "jpg-to-png",
    batchExport: "premium",
    availability: "available",
    name: "JPG to PNG",
    description: "Convert JPG images to PNG format.",
    icon: ArrowRightLeft,
    category: "file-converters",
    popularity: 76,
    keywords: ["jpeg", "convert"],
    capabilities: [
      "Convert one or several JPG files",
      "No quality loss in conversion",
      "Keeps dimensions up to a 4-megapixel working limit",
      "Download instantly",
    ],
    steps: [
      "Add up to 12 JPG or JPEG images.",
      "Preview the automatically converted PNG files.",
      "Download each PNG or convert more images.",
    ],
    faq: [
      { question: "How do I convert JPG to PNG online?", answer: "Add up to 12 JPG or JPEG images. PNG previews are created automatically and each result can be downloaded individually. Converting formats does not remove a background or restore lost JPG detail." },
      {
        question: "Does PNG improve JPG quality?",
        answer:
          "No. PNG encoding is lossless, but it cannot restore detail already lost in the JPG.",
      },
      {
        question: "Are dimensions preserved?",
        answer:
          "Yes, unless your photo exceeds the 4-megapixel working limit. Large photos are reduced to protect your device.",
      },
      {
        question: "Can I convert multiple JPG files?",
        answer:
          "Yes. Add up to 12 images, up to 20 MB each, and download their PNG versions individually.",
      },
      {
        question: "Are my files uploaded?",
        answer: "No. Conversion is free and runs entirely on your device.",
      },
    ],
  }),
  defineTool({
    slug: "png-to-jpg",
    batchExport: "premium",
    availability: "available",
    name: "PNG to JPG",
    description: "Convert PNG images to compact JPG files.",
    icon: Repeat,
    category: "file-converters",
    popularity: 78,
    keywords: ["jpeg", "convert"],
    capabilities: [
      "Choose JPG quality",
      "Pick a background colour for transparent areas",
      "Keeps dimensions up to the 4-megapixel working limit",
      "Download instantly",
    ],
    steps: [
      "Choose a PNG image to convert it automatically.",
      "Adjust JPG quality and choose a background color for transparent areas.",
      "Download your JPG, or start again with another PNG.",
    ],
    faq: [
      {
        question: "What happens to transparent areas?",
        answer: "JPG does not support transparency. Transparent areas are filled with your chosen background color, which starts as white.",
      },
      {
        question: "Will my JPG be smaller than the PNG?",
        answer: "Often, but not always. Size depends on image content and quality. Lower quality may reduce size but also lose detail.",
      },
      {
        question: "Are the original dimensions preserved?",
        answer: "Yes, up to a 4-megapixel working limit. Larger images are reduced to protect device performance. PNG files up to 20 MB are supported.",
      },
      {
        question: "Are images uploaded?",
        answer: "No. Conversion is free and happens entirely on your device, with no account required.",
      },
    ],
  }),
  defineTool({
    slug: "webp-converter",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Add a WEBP, JPG or PNG image.",
      "A WEBP converts to JPG or PNG; a JPG or PNG converts to WEBP. Adjust quality if you like.",
      "Compare the result and download it.",
    ],
    faq: [
      {
        question: "Why can't my browser create WEBP?",
        answer:
          "A few older browsers can open WEBP but cannot save it. If yours cannot, you will see a message instead of a file; converting WEBP to JPG or PNG still works.",
      },
      {
        question: "Is transparency kept?",
        answer:
          "WEBP and PNG keep transparent areas. JPG cannot, so transparent areas are filled with white.",
      },
      {
        question: "Is my image uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "WEBP Converter",
    description: "Convert WEBP images to JPG or PNG, and back again.",
    icon: FileImage,
    category: "file-converters",
    popularity: 66,
    keywords: ["webp to jpg", "webp to png"],
    capabilities: [
      "WEBP to JPG or PNG",
      "JPG or PNG to WEBP",
      "Adjust output quality",
      "Keeps transparency where supported",
    ],
  }),
  defineTool({
    slug: "png-to-webp",
    batchExport: "premium",
    availability: "available",
    steps: [
      "Add a PNG image.",
      "It converts to WEBP automatically. Adjust the quality or turn transparency off if you like.",
      "See how the size changed and download the WEBP.",
    ],
    faq: [
      { question: "How do I convert PNG to WebP without losing transparency?", answer: "Add a PNG, leave Keep transparency enabled, and download the WebP result. Adjust quality to balance appearance and file size. Transparency can be retained, but quality changes may alter image pixels." },
      {
        question: "Will the WEBP always be smaller?",
        answer:
          "Usually, but not always. The tool shows the size difference; if the file is not smaller, try a lower quality.",
      },
      {
        question: "Is transparency kept?",
        answer:
          "Yes, unless you turn Keep transparency off, which fills transparent areas with white.",
      },
      {
        question: "Is my image uploaded?",
        answer:
          "No. Everything happens in your browser, and your file is not sent to a server.",
      },
    ],
    name: "PNG to WEBP",
    description: "Convert PNG images to smaller WEBP files.",
    icon: FileOutput,
    category: "file-converters",
    popularity: 46,
    keywords: ["convert", "smaller"],
    capabilities: [
      "Adjustable quality",
      "Keeps transparency",
      "Shows how much smaller the file is",
      "Download instantly",
    ],
  }),
  defineTool({
    slug: "image-to-pdf",
    availability: "available",
    name: "Image to PDF",
    description: "Combine one or more images into a single PDF.",
    icon: FileStack,
    category: "pdf-tools",
    popularity: 74,
    keywords: ["jpg to pdf", "png to pdf", "photos to pdf"],
    capabilities: [
      "Add several images and reorder them",
      "Choose page size and orientation",
      "Set margins and fit",
      "Download one PDF",
    ],
    steps: [
      "Add up to 20 images and arrange their page order.",
      "Choose page size, orientation, margins and image fit.",
      "Preview a page and download your PDF for free.",
    ],
    faq: [
      {
        question: "How are images placed in the PDF?",
        answer:
          "Each image becomes one page in the order shown. Use Earlier and Later to change page order.",
      },
      {
        question: "Which page sizes are available?",
        answer:
          "Choose A4, US Letter or image-sized pages at 96 DPI. Fixed page sizes support portrait and landscape orientation.",
      },
      {
        question: "Will my images change?",
        answer:
          "Images are fitted within 1600 pixels and embedded as high-quality JPG. Transparent areas become white. Fit whole image avoids cropping; Fill page area crops edges.",
      },
      {
        question: "Are my images uploaded?",
        answer: "No. Your PDF is created entirely on your device without accounts or uploads.",
      },
    ],
  }),
  defineTool({
    slug: "pdf-to-jpg",
    lifetimeLimits: true,
    availability: "available",
    name: "PDF to JPG",
    description: "Convert PDF pages to JPG or JPEG images and download them individually or as a ZIP.",
    icon: FileInput,
    category: "pdf-tools",
    popularity: 67,
    keywords: ["pdf to image", "extract pages"],
    capabilities: [
      "Convert every page or pick the ones you need",
      "Choose image quality and resolution",
      "Preview pages before converting",
      "Download individually or as a ZIP",
    ],
    steps: [
      "Add an unlocked PDF up to 30 MB and 100 pages.",
      "Choose up to 20 pages, JPEG quality and resolution.",
      "Preview and download individual JPG images or all selected pages as a ZIP.",
    ],
    faq: [
      { question: "How do I convert PDF pages to JPEG images?", answer: "Add an unlocked PDF of up to 30 MB and 100 pages. Choose up to 20 pages per conversion, set quality and resolution, then download the JPGs individually or as a ZIP. JPG and JPEG refer to the same image format." },
      {
        question: "Can I convert selected pages?",
        answer:
          "Yes. Enter page numbers or ranges such as 1, 3-5. Convert up to 20 pages at once; PDFs may contain up to 100 pages.",
      },
      {
        question: "What resolution can I choose?",
        answer:
          "Choose 72, 96 or 144 DPI. Pages are capped at 2 megapixels and 2048 pixels per edge for reliable phone performance.",
      },
      {
        question: "Are password-protected PDFs supported?",
        answer: "No. Use an unlocked copy of the PDF.",
      },
      {
        question: "Are my PDFs uploaded?",
        answer: "No. Your PDF and JPEG images stay on your device. Downloads are free.",
      },
    ],
  }),
  defineTool({
    slug: "pdf-merger",
    lifetimeLimits: true,
    availability: "available",
    steps: [
      "Add two or more PDFs.",
      "Use Earlier and Later to set the order, or remove a file.",
      "Download the merged PDF.",
    ],
    faq: [
      {
        question: "How many PDFs can I merge?",
        answer:
          "Up to 20 files of 30 MB each, with 60 MB and 500 pages in total.",
      },
      {
        question: "Does merging lower quality?",
        answer:
          "No. Pages are copied as they are. Digital signatures become invalid, and fillable form fields or bookmarks may not carry over.",
      },
      {
        question: "Are my PDFs uploaded?",
        answer:
          "No. Merging happens in your browser, and your documents are not sent to a server.",
      },
    ],
    name: "PDF Merger",
    description: "Join several PDF files into one document.",
    icon: Combine,
    category: "pdf-tools",
    popularity: 73,
    keywords: ["combine pdf", "join pdf"],
    capabilities: [
      "Merge up to 20 PDFs",
      "Reorder with Earlier and Later",
      "See page counts and sizes",
      "Download the merged PDF",
    ],
  }),
  defineTool({
    slug: "pdf-splitter",
    availability: "available",
    steps: [
      "Add a PDF.",
      "Choose to extract pages into one PDF, make one PDF per range, or save every page separately. Enter pages such as 1-3, 5.",
      "Download the PDF, or a ZIP when there are several files.",
    ],
    faq: [
      {
        question: "How do I write page ranges?",
        answer:
          "Use page numbers or ranges separated by commas, for example 1-3, 5. With One PDF per range, each part becomes its own file.",
      },
      {
        question: "Does splitting lower quality?",
        answer:
          "No. Pages are copied as they are. Digital signatures become invalid, and fillable form fields or bookmarks may not carry over.",
      },
      {
        question: "Is my PDF uploaded?",
        answer:
          "No. Splitting happens in your browser, and your document is not sent to a server.",
      },
    ],
    name: "PDF Splitter",
    description: "Split a PDF into separate pages or page ranges.",
    icon: Scissors,
    category: "pdf-tools",
    popularity: 56,
    keywords: ["extract pages", "separate pdf"],
    capabilities: [
      "Extract the pages you need into one PDF",
      "Split by page ranges or every page",
      "Download separate PDFs in one ZIP",
      "Pages keep their original quality",
    ],
  }),
  defineTool({
    slug: "pdf-compressor",
    lifetimeLimits: true,
    availability: "available",
    name: "PDF Compressor",
    description: "Optimize PDF file size without lowering image quality.",
    icon: FileArchive,
    category: "pdf-tools",
    popularity: 69,
    keywords: ["reduce pdf size", "shrink pdf"],
    capabilities: [
      "Lossless document-structure optimization",
      "See the size before and after",
      "Keeps text sharp and selectable",
      "Keeps the original if optimization is not smaller",
    ],
    steps: [
      "Add an unlocked PDF up to 30 MB and 100 pages.",
      "Compare original size and optimized size.",
      "Download the smaller version, or your unchanged original if no savings were found.",
    ],
    faq: [
      {
        question: "Will every PDF become smaller?",
        answer:
          "No. This lossless mode optimizes document structure. Already optimized or image-heavy PDFs may not shrink. The download is never larger than the original.",
      },
      {
        question: "Does this reduce image quality?",
        answer:
          "No. It does not recompress photos or rasterize pages, so text remains selectable where it was selectable originally.",
      },
      {
        question: "Can I compress protected or signed PDFs?",
        answer:
          "Password-protected PDFs are not supported. Optimizing digitally signed PDFs can invalidate signatures; use an unsigned copy and review important downloads.",
      },
      {
        question: "Are my PDFs uploaded?",
        answer: "No. Optimization is free and takes place entirely in your browser.",
      },
    ],
  }),

  // ───────────── Utilities ─────────────
  defineTool({
    slug: "qr-code-generator",
    availability: "available",
    name: "QR Code Generator",
    description: "Create QR codes for links, text, Wi-Fi and more.",
    icon: QrCode,
    category: "utilities",
    popularity: 90,
    acceptsFiles: false,
    keywords: ["qr", "scan", "link"],
    capabilities: [
      "Links, text, email, phone and Wi-Fi codes",
      "Custom colours and size",
      "Add a logo in the centre",
      "Download as PNG or SVG",
    ],
    steps: [
      "Choose a website link, text, email, phone number or Wi-Fi and enter its details.",
      "Customize size and colors, and optionally add a small center logo. The preview updates automatically.",
      "Download PNG or SVG and scan-test the final code before printing or sharing it.",
    ],
    faq: [
      { question: "Do these QR codes expire?", answer: "No. These are static QR codes with no tracking or redirect service. A linked website can still change or become unavailable." },
      { question: "Can I change a code after printing it?", answer: "No. Its contents are fixed. To encode something different, generate and print a new code." },
      { question: "Who can see my Wi-Fi password?", answer: "Anyone who can scan the QR code can read its contents. Share Wi-Fi codes only with people you want to give access to." },
      { question: "Will a custom logo affect scanning?", answer: "A logo covers part of the code. The tool keeps it small and uses high error correction, but you should test the downloaded code with your own device before use." },
    ],
  }),
  defineTool({
    slug: "barcode-generator",
    availability: "available",
    name: "Barcode Generator",
    description: "Generate standard barcodes for products and inventory.",
    icon: Barcode,
    category: "utilities",
    popularity: 52,
    acceptsFiles: false,
    keywords: ["ean", "upc", "code 128"],
    capabilities: [
      "EAN-13, EAN-8, UPC-A and Code 128",
      "Adjust size and label text",
      "Checks that your number is valid",
      "Download as PNG or SVG",
    ],
    steps: [
      "Choose Code 128, EAN-13, EAN-8 or UPC-A and enter a value.",
      "Adjust bar height, colors and visible text.",
      "Download PNG or SVG and scan-test before printing.",
    ],
    faq: [
      {
        question: "Are check digits added?",
        answer:
          "Yes. For EAN and UPC, enter the digits without the check digit to add it automatically, or include a check digit to validate it.",
      },
      {
        question: "Does this register a retail barcode?",
        answer:
          "No. Generating an image does not assign or register a product identifier. Use identifiers you are authorized to use.",
      },
      {
        question: "Can I customize colors?",
        answer:
          "Yes, with sufficient contrast between dark bars and a light background. Quiet space is included. Scan-test the final download.",
      },
      {
        question: "Does this use a paid service?",
        answer: "No. Barcode generation is free and runs on your device.",
      },
    ],
  }),
  defineTool({
    slug: "password-generator",
    availability: "available",
    name: "Password Generator",
    description: "Create strong, random passwords on your own device.",
    icon: KeyRound,
    category: "utilities",
    popularity: 75,
    acceptsFiles: false,
    keywords: ["secure", "random", "passphrase"],
    capabilities: [
      "Choose length and character types",
      "Exclude similar characters",
      "Generate up to 10 passwords at once",
      "Generated locally and never sent anywhere",
    ],
    steps: [
      "Choose length, character types and number of passwords.",
      "Generate passwords automatically or use Generate new passwords.",
      "Copy a unique password and store it safely.",
    ],
    faq: [
      {
        question: "How are passwords generated?",
        answer:
          "Your device\u2019s cryptographic random generator selects characters without modulo bias. Each password includes every selected character type.",
      },
      {
        question: "Are passwords stored?",
        answer:
          "No. This tool does not save or send passwords. Use a password manager, a unique password for each account and multi-factor authentication when available.",
      },
    ],
  }),
  defineTool({
    slug: "aspect-ratio-calculator",
    availability: "available",
    name: "Aspect Ratio Calculator",
    description: "Calculate dimensions that keep the same aspect ratio.",
    icon: Ratio,
    category: "calculators",
    popularity: 41,
    acceptsFiles: false,
    keywords: ["16:9", "4:3", "proportions"],
    capabilities: [
      "Enter a width or height and get the other",
      "Common ratio presets",
      "Find the ratio of any dimensions",
      "Visual preview of the shape",
    ],
    steps: [
      "Enter original dimensions or select a ratio preset.",
      "Enter a new width or height.",
      "Read the simplified ratio and linked dimension.",
    ],
    faq: [
      { question: "What is a 16:9 aspect ratio in pixels?", answer: "16:9 describes proportions, not one fixed resolution. Both 1920 \u00d7 1080 and 1280 \u00d7 720 have this ratio. Select 16:9 and enter a width or height to calculate the matching dimension." },
      { question: "How do I calculate an image aspect ratio?", answer: "Enter the width and height in pixels. The calculator divides whole-number dimensions by their greatest common divisor, so 1200 \u00d7 800 becomes 3:2. It calculates dimensions without editing or cropping an image." },
      {
        question: "How is the ratio simplified?",
        answer: "Whole-number dimensions are divided by their greatest common divisor.",
      },
      {
        question: "Are new dimensions exact?",
        answer:
          "The calculated dimension is rounded to the nearest whole number, which may cause a small ratio difference.",
      },
    ],
  }),
  defineTool({
    slug: "file-size-calculator",
    availability: "available",
    name: "File Size Calculator",
    description: "Convert between bytes, KB, MB and GB, and estimate file sizes.",
    icon: HardDrive,
    category: "calculators",
    popularity: 28,
    acceptsFiles: false,
    keywords: ["bytes", "megabytes", "storage"],
    capabilities: [
      "Convert between all common size units",
      "Decimal and binary units",
      "Estimate image file sizes from dimensions",
      "Estimate transfer times",
    ],
    steps: [
      "Choose a file-size conversion, raw image estimate or transfer-time estimate.",
      "Enter your size and units, image dimensions or transfer speed.",
      "Read the automatically updated result, or copy it for later.",
    ],
    faq: [
      {
        question: "What is the difference between MB and MiB?",
        answer: "MB is decimal: 1 MB is 1,000,000 bytes. MiB is binary: 1 MiB is 1,048,576 bytes. The calculator labels both explicitly.",
      },
      {
        question: "Will the image estimate predict my JPG or PNG file size?",
        answer: "No. It estimates uncompressed pixel data from dimensions and color depth. Compression, metadata and format overhead change the actual file size.",
      },
      {
        question: "Why might a transfer take longer than estimated?",
        answer: "The estimate assumes a constant speed with no overhead. Network conditions, other traffic and device performance can make real transfers slower. Mbps measures bits per second; MB/s measures bytes per second.",
      },
      {
        question: "Do I need to upload a file?",
        answer: "No. Enter numbers only. Every calculation runs free in your browser, with no upload or account required.",
      },
    ],
  }),
  defineTool({
    slug: "unit-converter",
    availability: "available",
    name: "Unit Converter",
    description: "Convert length, weight, temperature and other everyday units.",
    icon: Scale,
    category: "calculators",
    popularity: 54,
    acceptsFiles: false,
    keywords: ["metric", "imperial", "cm to inches", "kg to lbs"],
    capabilities: [
      "Length, weight, temperature, area, volume and speed",
      "Metric and imperial",
      "Results update as you type",
      "Swap units in one click",
    ],
    steps: [
      "Choose a unit category and enter a value.",
      "Choose the source and destination units, or swap them.",
      "Read or copy the automatically updated result.",
    ],
    faq: [
      {
        question: "Which categories are supported?",
        answer: "Length, weight or mass, temperature, area, volume and speed.",
      },
      {
        question: "Which gallon definition is used?",
        answer:
          "Volume units use US customary gallons, quarts, cups and fluid ounces, not Imperial gallons.",
      },
      {
        question: "How precise are results?",
        answer:
          "Conversions use standard factors and show up to 12 significant digits. Displayed values are rounded.",
      },
      {
        question: "Is it free?",
        answer: "Yes. All calculations happen on your device, without accounts or paid services.",
      },
    ],
  }),
  defineTool({
    slug: "percentage-calculator",
    availability: "available",
    name: "Percentage Calculator",
    description: "Work out percentages, increases and decreases in seconds.",
    icon: Percent,
    category: "calculators",
    popularity: 47,
    acceptsFiles: false,
    keywords: ["percent", "discount", "increase"],
    capabilities: [
      "What is X% of Y",
      "Percentage change between two numbers",
      "Add or subtract a percentage",
      "Clear step-by-step working",
    ],
    steps: [
      "Choose a percentage calculation type.",
      "Enter both numbers to calculate automatically.",
      "Read the formula and copy the result.",
    ],
    faq: [
      {
        question: "Which calculations are available?",
        answer:
          "Percentage of a number, what percentage one number is of another, percentage change, increase and decrease by a percentage.",
      },
      {
        question: "How is percentage change calculated?",
        answer:
          "New value minus original value, divided by the absolute original value, times 100. Percentage change from zero is undefined.",
      },
      {
        question: "How are results rounded?",
        answer:
          "Results display up to six decimal places. Calculations use the entered numbers before display rounding.",
      },
      {
        question: "Is this calculator free?",
        answer: "Yes. Calculations run on your device, without accounts or uploads.",
      },
    ],
  }),
  defineTool({
    slug: "word-counter",
    availability: "available",
    name: "Word Counter",
    description: "Count words, characters, sentences and reading time.",
    icon: WholeWord,
    category: "text-tools",
    popularity: 57,
    acceptsFiles: false,
    keywords: ["character count", "letters", "reading time"],
    capabilities: [
      "Words, characters, sentences and paragraphs",
      "Reading and speaking time",
      "Updates as you type",
      "Optional word and character limits",
    ],
    steps: [
      "Type or paste text.",
      "Read live counts and estimated reading and speaking time.",
      "Set optional word or character limits and copy your text.",
    ],
    faq: [
      {
        question: "How are characters and words counted?",
        answer:
          "Unicode-aware word and grapheme segmentation is used. Emoji count as visible characters. Paragraphs are separated by blank lines; sentence counts are punctuation-based estimates.",
      },
      {
        question: "How is reading time estimated?",
        answer: "Reading assumes 200 words per minute and speaking assumes 130. Actual times vary.",
      },
    ],
  }),
  // ───────────── Image Tools: privacy and quick edits ─────────────
  defineTool({
    slug: "metadata-remover",
    batchExport: "premium",
    availability: "available",
    name: "Photo Metadata Remover",
    description: "Remove EXIF, GPS location and camera details from photos without losing quality.",
    icon: ShieldCheck,
    category: "image-tools",
    popularity: 66,
    keywords: ["exif remover", "remove gps", "strip metadata", "location", "privacy", "exif"],
    capabilities: [
      "Remove EXIF, GPS location, camera and date details",
      "Remove XMP, IPTC, comments and text notes",
      "Keeps the picture at full size and quality",
      "Shows what was found and removed",
    ],
    steps: [
      "Add a JPG, PNG or WebP photo up to 30 MB.",
      "See which hidden details were found, including whether the photo held a GPS location.",
      "Download the clean photo. Its quality and dimensions are unchanged.",
    ],
    faq: [
      {
        question: "How do I remove the location from a photo before sharing it?",
        answer:
          "Add the photo and download the clean copy. GPS coordinates are stored in the photo's EXIF details, and the tool removes that whole block along with the camera model and the date and time the photo was taken.",
      },
      {
        question: "Does removing metadata reduce photo quality?",
        answer:
          "No. The hidden details are cut out of the file and the picture is not re-saved, so every pixel stays the same and the dimensions do not change.",
      },
      {
        question: "What is kept in the photo?",
        answer:
          "The picture, its color profile so colors look the same, and for JPG photos the single setting that says which way up the picture is, so it does not turn sideways. Anything visible in the picture itself, such as a printed date stamp, stays.",
      },
    ],
  }),
  defineTool({
    slug: "black-and-white-image",
    batchExport: "premium",
    availability: "available",
    name: "Black and White Image Converter",
    description: "Turn a color photo into grayscale, sepia or pure black and white.",
    icon: Contrast,
    category: "image-tools",
    popularity: 62,
    keywords: ["grayscale", "greyscale", "monochrome", "sepia", "desaturate", "b&w"],
    capabilities: [
      "Grayscale, sepia and pure black and white",
      "Adjust the strength of the effect",
      "Set the balance for scans and line drawings",
      "Download as PNG, JPG or WebP",
    ],
    steps: [
      "Add a JPG, PNG or WebP image up to 20 MB. Photos larger than 4 megapixels are reduced to fit.",
      "Choose grayscale, sepia or pure black and white and adjust the strength.",
      "Download the result as PNG, JPG or WebP.",
    ],
    faq: [
      {
        question: "What is the difference between grayscale and pure black and white?",
        answer:
          "Grayscale keeps every shade of grey, which suits photos. Pure black and white makes each pixel either black or white, which suits scans, signatures and line drawings. Move the balance slider to decide how dark a pixel must be to turn black.",
      },
      {
        question: "Can I keep a little of the original color?",
        answer: "Yes. Lower the strength and the effect is blended with the original colors.",
      },
    ],
  }),
  defineTool({
    slug: "invert-image-colors",
    batchExport: "premium",
    availability: "available",
    name: "Invert Image Colors",
    description: "Swap every color for its opposite to make a negative or turn a dark logo light.",
    icon: Moon,
    category: "image-tools",
    popularity: 58,
    keywords: ["negative", "invert", "reverse colors", "white logo", "dark mode"],
    capabilities: [
      "Invert every color in one step",
      "Keeps transparent backgrounds",
      "Turn a dark logo into a light one",
      "Download as PNG, JPG or WebP",
    ],
    steps: [
      "Add a JPG, PNG or WebP image up to 20 MB. Photos larger than 4 megapixels are reduced to fit.",
      "The colors are inverted automatically.",
      "Download the result. Choose PNG to keep a transparent background.",
    ],
    faq: [
      {
        question: "How do I turn a black logo white?",
        answer:
          "Add the logo as a PNG with a transparent background. Black becomes white and the transparent areas stay transparent. Download it as PNG to keep the transparency.",
      },
      {
        question: "Does inverting twice give me the original back?",
        answer: "Yes. Inverting an inverted picture returns the original colors.",
      },
    ],
  }),
  defineTool({
    slug: "flip-image",
    batchExport: "premium",
    availability: "available",
    name: "Flip Image",
    description: "Mirror an image left to right or flip it upside down.",
    icon: FlipHorizontal,
    category: "image-tools",
    popularity: 60,
    keywords: ["mirror", "horizontal flip", "vertical flip", "reverse image", "selfie"],
    capabilities: [
      "Mirror left to right",
      "Flip top to bottom",
      "Do both to turn the picture 180°",
      "Download as PNG, JPG or WebP",
    ],
    steps: [
      "Add a JPG, PNG or WebP image up to 20 MB. Photos larger than 4 megapixels are reduced to fit.",
      "Choose to mirror left to right, flip top to bottom, or both.",
      "Download the flipped image.",
    ],
    faq: [
      {
        question: "How do I un-mirror a selfie?",
        answer:
          "Add the selfie and keep “Mirror left to right” turned on. Writing in the picture reads the right way round again.",
      },
      {
        question: "Is flipping the same as rotating?",
        answer:
          "No. Flipping creates a mirror image. Turning on both options is the same as rotating the picture by 180°.",
      },
    ],
  }),

  // ───────────── File Converters: PDF pages ─────────────
  defineTool({
    slug: "rotate-pdf",
    availability: "available",
    name: "Rotate PDF",
    description: "Turn sideways or upside-down PDF pages the right way up.",
    icon: RotateCw,
    category: "pdf-tools",
    popularity: 70,
    keywords: ["rotate pdf pages", "turn pdf", "sideways scan", "upside down"],
    capabilities: [
      "Rotate right, left or upside down",
      "Rotate every page or only the pages you list",
      "No quality loss: pages are turned, not re-scanned",
    ],
    steps: [
      "Add a PDF up to 30 MB and 500 pages.",
      "Choose the direction and whether to turn every page or only some.",
      "Download the rotated PDF.",
    ],
    faq: [
      {
        question: "How do I rotate only one page of a PDF?",
        answer:
          "Choose “Only the pages I list” and type the page number, for example 3. You can also list several pages and ranges, such as 1-3, 5.",
      },
      {
        question: "Does rotating a PDF lower its quality?",
        answer:
          "No. Each page is given a new direction and its text and images are left exactly as they are. Text stays selectable.",
      },
      {
        question: "Can I rotate a password-protected PDF?",
        answer: "No. Remove the password first, then add the unlocked PDF.",
      },
    ],
  }),
  defineTool({
    slug: "delete-pdf-pages",
    availability: "available",
    name: "Delete PDF Pages",
    description: "Remove unwanted pages from a PDF and save a new file without them.",
    icon: FileX,
    category: "pdf-tools",
    popularity: 68,
    keywords: ["remove pdf pages", "delete page", "extract pages", "blank page"],
    capabilities: [
      "See small previews of the pages",
      "Tap pages or type page numbers to remove them",
      "Remaining pages are copied without quality loss",
    ],
    steps: [
      "Add a PDF up to 30 MB and 500 pages.",
      "Tap the pages you want to remove, or type their numbers.",
      "Download the new PDF without those pages.",
    ],
    faq: [
      {
        question: "How do I delete a blank page from a PDF?",
        answer:
          "Add the PDF, tap the blank page in the preview grid so it is marked for removal, and download the new PDF.",
      },
      {
        question: "Is my original PDF changed?",
        answer: "No. A new PDF is created for you to download. The file on your device is untouched.",
      },
      {
        question: "Why do some pages show a number instead of a preview?",
        answer:
          "Previews are drawn for the first 60 pages to keep things quick. Every page can still be selected by tapping it or typing its number.",
      },
    ],
  }),
  defineTool({
    slug: "pdf-page-numbers",
    availability: "available",
    name: "Add Page Numbers to PDF",
    description: "Stamp page numbers on a PDF in the corner and wording you choose.",
    icon: ListOrdered,
    category: "pdf-tools",
    popularity: 64,
    keywords: ["number pdf pages", "page x of y", "footer", "header", "pagination"],
    capabilities: [
      "Four wordings, from “1” to “Page 1 of 10”",
      "Top or bottom, left, center or right",
      "Choose the starting number and skip a cover page",
      "Set the text size and distance from the edge",
    ],
    steps: [
      "Add a PDF up to 30 MB and 500 pages.",
      "Choose the wording, position, starting number and text size.",
      "Download the numbered PDF.",
    ],
    faq: [
      {
        question: "How do I add “Page 1 of 10” to a PDF?",
        answer:
          "Add the PDF and choose the “Page 1 of 10” wording. The total is filled in from the number of pages being numbered.",
      },
      {
        question: "Can I leave the cover page without a number?",
        answer:
          "Yes. Turn on “Leave the first page without a number”. Counting then begins on the second page with the starting number you chose.",
      },
      {
        question: "Does adding page numbers change the rest of the page?",
        answer:
          "No. The number is added on top of each page and everything else is left as it is. Numbers are printed in black.",
      },
    ],
  }),

  // ───────────── Utilities: text and data ─────────────
  defineTool({
    slug: "json-formatter",
    availability: "available",
    name: "JSON Formatter",
    description: "Format, validate and minify JSON, with the line and column of any mistake.",
    icon: Braces,
    category: "text-tools",
    popularity: 72,
    acceptsFiles: false,
    keywords: ["json validator", "beautify json", "pretty print", "minify json", "json lint"],
    capabilities: [
      "Tidy JSON with 2 spaces, 4 spaces or tabs",
      "Minify JSON onto one line",
      "Points to the line and column of a mistake",
      "Sort keys A to Z",
    ],
    steps: [
      "Paste your JSON.",
      "Choose the layout: 2 spaces, 4 spaces, tabs or minified.",
      "Copy the result or download it as a .json file.",
    ],
    faq: [
      {
        question: "How do I check whether my JSON is valid?",
        answer:
          "Paste it in. Valid JSON is formatted straight away. If there is a mistake, the tool tells you the line and column to look at.",
      },
      {
        question: "What is the difference between formatting and minifying JSON?",
        answer:
          "Formatting adds line breaks and indentation so people can read it. Minifying removes all extra spaces to make the text as small as possible. The data is the same either way.",
      },
      {
        question: "Why does my JSON fail with single quotes or a trailing comma?",
        answer:
          "Standard JSON needs double quotes around text and keys, and does not allow a comma after the last item or comments.",
      },
    ],
  }),
  defineTool({
    slug: "base64-encoder-decoder",
    availability: "available",
    name: "Base64 Encoder and Decoder",
    description: "Convert text, images and small files to Base64 and back.",
    icon: Binary,
    category: "text-tools",
    popularity: 67,
    acceptsFiles: true,
    keywords: ["base64 encode", "base64 decode", "data url", "image to base64", "data uri"],
    capabilities: [
      "Encode text to Base64, including emoji and accents",
      "Decode Base64 back to text",
      "Turn an image or file into a data URL",
      "Save a file found inside Base64",
    ],
    steps: [
      "Choose what to do: text to Base64, Base64 to text or file, or file to Base64.",
      "Type or paste your text, or add a file up to 5 MB.",
      "Copy the result, or download the decoded file.",
    ],
    faq: [
      {
        question: "How do I convert an image to Base64?",
        answer:
          "Choose “File or image to Base64” and add the image. Keep the data: prefix turned on to get a data URL you can paste into HTML or CSS.",
      },
      {
        question: "Is Base64 a way to protect information?",
        answer:
          "No. Base64 only changes how data is written so it can travel as plain text. Anyone can decode it, so do not use it to hide passwords.",
      },
      {
        question: "What is URL-safe Base64?",
        answer:
          "It replaces + and / with - and _ and leaves out the = padding, so the result can be used in web addresses. The decoder accepts both kinds.",
      },
    ],
  }),
  defineTool({
    slug: "url-encoder-decoder",
    availability: "available",
    name: "URL Encoder and Decoder",
    description: "Encode text for web addresses and decode %20-style codes back to readable text.",
    icon: Link2,
    category: "text-tools",
    popularity: 65,
    acceptsFiles: false,
    keywords: ["percent encoding", "urlencode", "urldecode", "query string", "%20"],
    capabilities: [
      "Encode one value or a whole link",
      "Decode percent codes back to text",
      "Optionally treat + as a space",
    ],
    steps: [
      "Choose Encode or Decode.",
      "Paste your text or link.",
      "Copy the result.",
    ],
    faq: [
      {
        question: "What does %20 mean in a web address?",
        answer:
          "It is the code for a space. Web addresses cannot contain spaces and some other characters, so they are written as a percent sign followed by two characters.",
      },
      {
        question: "Should I encode one value or the whole link?",
        answer:
          "Encode one value when the text goes inside a link, such as a search term: characters like / ? & and = are encoded too. Encode a whole link when you want to keep its structure and only fix spaces and special characters.",
      },
    ],
  }),
  defineTool({
    slug: "hash-generator",
    availability: "available",
    name: "Hash Generator",
    description: "Work out MD5, SHA-1, SHA-256 and SHA-512 checksums for text or a file.",
    icon: Fingerprint,
    category: "text-tools",
    popularity: 63,
    acceptsFiles: true,
    keywords: ["md5", "sha256", "sha1", "sha512", "checksum", "file hash", "verify download"],
    capabilities: [
      "MD5, SHA-1, SHA-256 and SHA-512 at once",
      "Hash text or a file up to 100 MB",
      "Compare with a hash you were given",
    ],
    steps: [
      "Type text or add a file.",
      "Read the MD5, SHA-1, SHA-256 and SHA-512 hashes.",
      "Copy a hash, or paste the expected one to check that it matches.",
    ],
    faq: [
      {
        question: "How do I check that a downloaded file is genuine?",
        answer:
          "Add the file, then paste the checksum published by the website into the compare box. The tool tells you whether it matches one of the hashes.",
      },
      {
        question: "Which hash should I use?",
        answer:
          "Use SHA-256 unless you were given a different kind. MD5 and SHA-1 are fine for spotting a damaged download but are not safe for protecting passwords.",
      },
      {
        question: "Can a hash be turned back into the original text?",
        answer: "No. A hash is a one-way fingerprint. The same input always gives the same hash, but the hash cannot be reversed.",
      },
    ],
  }),
  defineTool({
    slug: "case-converter",
    availability: "available",
    name: "Case Converter",
    description: "Change text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase and more.",
    icon: CaseSensitive,
    category: "text-tools",
    popularity: 69,
    acceptsFiles: false,
    keywords: ["uppercase", "lowercase", "title case", "sentence case", "camelcase", "snake case", "capitalize"],
    capabilities: [
      "UPPERCASE, lowercase, Title Case and Sentence case",
      "camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE",
      "Updates as you type",
    ],
    steps: [
      "Type or paste your text.",
      "Pick the case you need.",
      "Copy the converted text.",
    ],
    faq: [
      {
        question: "How do I change text typed in capitals to normal sentences?",
        answer:
          "Paste the text and choose Sentence case. Everything becomes lowercase, and the first letter of each sentence is capitalized. Names need capitalizing by hand afterwards.",
      },
      {
        question: "What is the difference between Title Case and Sentence case?",
        answer:
          "Title Case capitalizes the first letter of every word. Sentence case capitalizes only the first letter of each sentence.",
      },
    ],
  }),
  defineTool({
    slug: "text-compare",
    availability: "available",
    name: "Text Compare",
    description: "Compare two texts and see which lines were added, removed or left unchanged.",
    icon: GitCompare,
    category: "text-tools",
    popularity: 61,
    acceptsFiles: false,
    keywords: ["diff", "text diff", "compare text", "difference checker", "find changes"],
    capabilities: [
      "Line-by-line comparison",
      "Added and removed lines clearly marked",
      "Ignore capital letters or extra spaces",
      "Show only the changed lines",
    ],
    steps: [
      "Paste the original text and the changed text.",
      "Read the lines marked + (added) and − (removed).",
      "Turn on the options to ignore case or spacing, or to show only changes.",
    ],
    faq: [
      {
        question: "How do I find the differences between two versions of a document?",
        answer:
          "Paste the older version as the original text and the newer one as the changed text. Lines only in the newer version are marked +, and lines only in the older version are marked −.",
      },
      {
        question: "How much text can I compare?",
        answer: "Up to 1,500 lines in each text. A line that was edited shows as one removed line and one added line.",
      },
    ],
  }),
  defineTool({
    slug: "lorem-ipsum-generator",
    availability: "available",
    name: "Lorem Ipsum Generator",
    description: "Make placeholder paragraphs, sentences or words for designs and mockups.",
    icon: Pilcrow,
    category: "text-tools",
    popularity: 59,
    acceptsFiles: false,
    keywords: ["placeholder text", "dummy text", "filler text", "lipsum"],
    capabilities: [
      "Paragraphs, sentences or an exact number of words",
      "Start with the classic “Lorem ipsum dolor sit amet”",
      "Make different text with one tap",
      "Copy or download as a text file",
    ],
    steps: [
      "Choose paragraphs, sentences or words and how many you need.",
      "Tap “Make different text” if you want another version.",
      "Copy the text or download it as a text file.",
    ],
    faq: [
      {
        question: "What is Lorem Ipsum?",
        answer:
          "It is placeholder text based on scrambled Latin. Designers use it to show how a layout looks with text before the real words are written.",
      },
      {
        question: "How much text can I make at once?",
        answer: "Up to 50 paragraphs, 200 sentences or 2,000 words.",
      },
    ],
  }),
  defineTool({
    slug: "duplicate-line-remover",
    availability: "available",
    name: "Duplicate Line Remover",
    description: "Remove repeated lines from a list and sort it A to Z.",
    icon: ListFilter,
    category: "text-tools",
    popularity: 57,
    acceptsFiles: false,
    keywords: ["remove duplicates", "dedupe", "sort lines", "alphabetize", "unique lines", "clean list"],
    capabilities: [
      "Remove duplicate lines, keeping the first of each",
      "Sort A to Z, Z to A or by length",
      "Trim spaces and remove empty lines",
      "Counts how many duplicates were removed",
    ],
    steps: [
      "Paste your list, one item per line.",
      "Choose what to clean up and how to sort it.",
      "Copy the cleaned list or download it as a text file.",
    ],
    faq: [
      {
        question: "How do I remove duplicates from a list of emails or names?",
        answer:
          "Paste the list with one item per line. Turn on “Treat upper and lower case as the same” so Anna@example.com and anna@example.com count as one.",
      },
      {
        question: "Which copy of a repeated line is kept?",
        answer: "The first one. Later copies are removed, so the original order is kept unless you choose a sort order.",
      },
      {
        question: "How are numbers sorted?",
        answer: "By value, so item 2 comes before item 10 when sorting A to Z.",
      },
    ],
  }),

  // ───────────── Utilities: everyday calculators ─────────────
  defineTool({
    slug: "discount-calculator",
    availability: "available",
    name: "Discount Calculator",
    description: "Work out a sale price, how much you save, and the total with sales tax.",
    icon: Tag,
    category: "calculators",
    popularity: 71,
    acceptsFiles: false,
    keywords: ["percent off", "sale price", "sales tax", "coupon", "price after discount"],
    capabilities: [
      "Price after a percent-off discount",
      "A second discount on top, such as a coupon",
      "Sales tax and quantity",
      "Shows the amount saved",
    ],
    steps: [
      "Enter the original price and the discount percent.",
      "Add an extra discount, sales tax or a quantity if you need them.",
      "Read the final price and how much you save.",
    ],
    faq: [
      {
        question: "How do I work out 30% off a price?",
        answer:
          "Enter the price and 30 as the discount. For example, 30% off 85.00 saves 25.50, so you pay 59.50 before tax.",
      },
      {
        question: "Is sales tax added before or after the discount?",
        answer: "After. The tax percent is applied to the discounted price, which is how it normally works at a till.",
      },
      {
        question: "Are two discounts of 20% and 10% the same as 30% off?",
        answer:
          "No. The second discount is taken from the already reduced price, so 20% and then 10% is 28% off in total. The calculator shows the combined discount.",
      },
    ],
  }),
  defineTool({
    slug: "date-calculator",
    availability: "available",
    name: "Date Difference and Age Calculator",
    description: "Count the days, weeks and weekdays between two dates, or work out an exact age.",
    icon: CalendarDays,
    category: "calculators",
    popularity: 68,
    acceptsFiles: false,
    keywords: ["days between dates", "age calculator", "how many days", "business days", "date duration", "birthday"],
    capabilities: [
      "Years, months and days between two dates",
      "Total days, weeks, weekdays and weekend days",
      "Exact age and days until the next birthday",
      "Leap years are handled",
    ],
    steps: [
      "Choose whether to compare two dates or work out an age.",
      "Pick the dates.",
      "Read the result in years, months and days, with total days and weekdays.",
    ],
    faq: [
      {
        question: "How do I count the days between two dates?",
        answer:
          "Pick a start date and an end date. Turn on “Count the end date as a full day” if both the first and last day should be counted, for example for a holiday booking.",
      },
      {
        question: "Does the weekday count leave out public holidays?",
        answer: "No. It counts Monday to Friday. Public holidays are different in each country and region, so they are not removed.",
      },
      {
        question: "How is age worked out for someone born on 29 February?",
        answer: "In years that are not leap years, the birthday is counted on 28 February.",
      },
    ],
  }),
  defineTool({
    slug: "time-zone-converter",
    availability: "available",
    name: "Time Zone Converter",
    description: "See what a time in one city is in other cities, and whether it falls in working hours.",
    icon: Globe,
    category: "calculators",
    popularity: 66,
    acceptsFiles: false,
    keywords: ["world clock", "meeting planner", "time difference", "convert time", "utc", "est to gmt"],
    capabilities: [
      "Compare a time across 50 major cities",
      "Daylight saving time is taken into account",
      "Shows next-day and previous-day results",
      "Marks working hours for planning meetings",
    ],
    steps: [
      "Pick a date and time and the city it is in.",
      "Add or remove the cities you want to compare.",
      "Read the matching time in each city and whether it is inside working hours.",
    ],
    faq: [
      {
        question: "How do I find a meeting time that works in several countries?",
        answer:
          "Add each person's city, then change the starting time until every city shows “Inside working hours”, or as many as possible.",
      },
      {
        question: "Does it handle daylight saving time?",
        answer:
          "Yes. The result uses the clock rules your device knows for each city on the date you choose, so summer and winter time are included.",
      },
      {
        question: "My city is not in the list. What should I do?",
        answer: "Choose the nearest large city in the same time zone. Your own time zone is selected automatically when the page opens.",
      },
    ],
  }),

  // ───────────── High-demand additions ─────────────
  defineTool({
    slug: "tip-calculator",
    availability: "available",
    name: "Tip and Bill Split Calculator",
    description: "Work out the tip, the total and what each person pays when you split a bill.",
    icon: HandCoins,
    category: "calculators",
    popularity: 73,
    acceptsFiles: false,
    keywords: ["tip calculator", "split the bill", "gratuity", "restaurant", "how much to tip", "bill splitter"],
    capabilities: [
      "Tip amount and total for any percentage",
      "Split the bill evenly between up to 100 people",
      "Round the total or each share up to a whole amount",
      "One-tap buttons for common tips",
    ],
    steps: [
      "Enter the bill amount.",
      "Choose a tip percentage and how many people are paying.",
      "Read the tip, the total and what each person pays.",
    ],
    faq: [
      {
        question: "How do I work out a 20% tip?",
        answer:
          "Enter the bill and tap 20%. For example, a 20% tip on 60.00 is 12.00, which makes the total 72.00.",
      },
      {
        question: "How do I split a bill evenly with a tip?",
        answer:
          "Enter the bill, the tip percentage and the number of people. Each share is the total with tip divided by the number of people, rounded up to the next cent so the shares always cover the bill.",
      },
      {
        question: "What does rounding up do?",
        answer:
          "It raises the total, or each person's share, to the next whole amount so it is easier to pay. The extra goes to the tip, and the calculator shows the tip percentage you end up giving.",
      },
    ],
  }),
  defineTool({
    slug: "csv-json-converter",
    availability: "available",
    name: "CSV to JSON Converter",
    description: "Convert CSV to JSON and JSON to CSV, with the column names kept as property names.",
    icon: Table2,
    category: "text-tools",
    popularity: 71,
    acceptsFiles: true,
    keywords: ["csv to json", "json to csv", "spreadsheet to json", "excel to json", "convert csv", "tsv"],
    capabilities: [
      "CSV to JSON and JSON to CSV",
      "Commas, semicolons, tabs or pipes, detected automatically",
      "Handles quoted values with commas and line breaks",
      "Numbers and true/false become real JSON values",
    ],
    steps: [
      "Choose CSV to JSON or JSON to CSV.",
      "Paste your data, or open a CSV or JSON file up to 2 MB.",
      "Copy the result or download it as a file.",
    ],
    faq: [
      {
        question: "How do I convert a spreadsheet to JSON?",
        answer:
          "Save or export the sheet as CSV from Excel or Google Sheets, then paste it in or open the file. Each row becomes one object, using the first row as the property names.",
      },
      {
        question: "What JSON can be turned into CSV?",
        answer:
          "A list of objects works best: each object becomes a row and each property a column. A list of lists also works. Values that are themselves objects or lists are written into one cell as JSON text.",
      },
      {
        question: "Why are long numbers kept as text?",
        answer:
          "Numbers with more than 15 digits, such as card or phone numbers, would lose digits if they were stored as JSON numbers, so they stay as text. Turn off the number option to keep every value as text.",
      },
    ],
  }),
  defineTool({
    slug: "markdown-converter",
    availability: "available",
    name: "Markdown to HTML Converter",
    description: "Preview Markdown as you type and convert it to clean HTML, or turn HTML into Markdown.",
    icon: FileCode2,
    category: "text-tools",
    popularity: 69,
    acceptsFiles: false,
    keywords: ["markdown preview", "md to html", "html to markdown", "markdown editor", "readme preview"],
    capabilities: [
      "Live preview while you type",
      "Markdown to HTML and HTML to Markdown",
      "Tables, task lists, code blocks and strikethrough",
      "Scripts and unsafe links are removed from the HTML",
    ],
    steps: [
      "Choose Markdown to HTML or HTML to Markdown.",
      "Type or paste your text.",
      "Check the preview, then copy the result or download it as a file.",
    ],
    faq: [
      {
        question: "How do I preview a Markdown file?",
        answer:
          "Paste its contents in with Markdown to HTML selected. The formatted preview appears under the HTML code and updates as you type.",
      },
      {
        question: "Which Markdown is supported?",
        answer:
          "Headings, bold and italic, links, images, lists, quotes, code blocks and the common GitHub additions: tables, task lists and strikethrough.",
      },
      {
        question: "Is the HTML safe to paste into my website?",
        answer:
          "Scripts, event handlers and javascript: links are removed from the result. The HTML has no styling of its own, so it takes on the look of the page you paste it into.",
      },
    ],
  }),
  defineTool({
    slug: "meme-generator",
    availability: "available",
    name: "Meme Generator",
    description: "Add top and bottom captions to your own picture in classic meme lettering.",
    icon: Laugh,
    category: "creator-tools",
    popularity: 74,
    acceptsFiles: true,
    keywords: ["meme maker", "caption image", "add text to photo", "impact font", "funny picture", "meme creator"],
    capabilities: [
      "Top and bottom captions on your own picture",
      "Classic outlined capitals or bold lettering",
      "Captions wrap and shrink to fit",
      "No watermark on the finished meme",
    ],
    steps: [
      "Add a picture from your device.",
      "Type the top and bottom captions and adjust the size and color.",
      "Download the meme as a PNG, JPG or WebP image.",
    ],
    faq: [
      {
        question: "How do I make a meme from my own photo?",
        answer:
          "Add the photo, type a caption for the top, the bottom or both, and download the result. The preview updates as you type.",
      },
      {
        question: "Does the meme have a watermark?",
        answer: "No. Nothing is added to your picture except the captions you type.",
      },
      {
        question: "Are meme templates included?",
        answer:
          "No. Well-known meme pictures belong to their owners, so the tool works with a picture you add yourself. Save any picture to your device first, then add it.",
      },
    ],
  }),
  defineTool({
    slug: "image-redactor",
    availability: "available",
    name: "Image Redactor",
    description: "Pixelate, blur or black out faces, addresses and other private details in a picture.",
    icon: EyeOff,
    category: "image-tools",
    popularity: 72,
    acceptsFiles: true,
    keywords: ["pixelate image", "censor photo", "blur face", "black out", "hide text", "redact screenshot", "blur license plate"],
    capabilities: [
      "Pixelate, blur or cover areas with a solid black bar",
      "Hide up to 20 areas in one picture",
      "Adjust how strong the effect is",
      "The hidden details are removed from the saved file",
    ],
    steps: [
      "Add a picture or screenshot from your device.",
      "Drag the box over what you want to hide, and add more boxes if needed.",
      "Choose pixelate, blur or a black bar, then download the picture.",
    ],
    faq: [
      {
        question: "How do I blur a face or a number plate in a photo?",
        answer:
          "Add the photo, drag the box over the face or plate and choose Blur or Pixelate. Use Add another area for each extra face.",
      },
      {
        question: "Which style is safest for card numbers and addresses?",
        answer:
          "The solid black bar. It replaces the pixels completely. Pixelated or blurred short text can sometimes be guessed, so keep those styles for faces and backgrounds.",
      },
      {
        question: "Can someone undo the redaction in the downloaded picture?",
        answer:
          "The download is a new, flat image: the covered pixels are replaced, not hidden under a layer, so there is nothing underneath to reveal. Your original file is not changed.",
      },
    ],
  }),

  // ───────────── Money, health and time calculators ─────────────
  defineTool({
    slug: "mortgage-calculator",
    availability: "available",
    name: "Mortgage and Loan Calculator",
    description: "Work out the monthly payment, total interest and payoff time for a mortgage or loan.",
    icon: Landmark,
    category: "calculators",
    popularity: 78,
    acceptsFiles: false,
    keywords: ["mortgage payment", "loan payment", "car loan", "amortization", "monthly payment", "home loan", "interest"],
    capabilities: [
      "Monthly payment for a mortgage, car loan or personal loan",
      "Total interest and total repaid",
      "See how paying extra each month shortens the loan",
      "Balance left at the end of every year",
    ],
    steps: [
      "Choose a mortgage or another kind of loan.",
      "Enter the amount, the interest rate and the number of years.",
      "Read the monthly payment, the total interest and the yearly balance.",
    ],
    faq: [
      {
        question: "How is a monthly loan payment worked out?",
        answer:
          "From the amount borrowed, the yearly interest rate divided by twelve, and the number of monthly payments. For example, 200,000 over 30 years at 6% is 1,199.10 a month.",
      },
      {
        question: "How much do I save by paying extra each month?",
        answer:
          "Enter the extra amount and the calculator shows the interest saved and how much sooner the loan ends. Extra payments go straight to the balance, so less interest builds up afterwards.",
      },
      {
        question: "Does the mortgage payment include tax and insurance?",
        answer:
          "Only if you add them. Enter the yearly property tax and home insurance to see them spread across the monthly payment. Lender fees and mortgage insurance are not included.",
      },
    ],
  }),
  defineTool({
    slug: "compound-interest-calculator",
    availability: "available",
    name: "Compound Interest Calculator",
    description: "See how savings grow over time with compound interest and regular monthly deposits.",
    icon: TrendingUp,
    category: "calculators",
    popularity: 70,
    acceptsFiles: false,
    keywords: ["savings calculator", "investment growth", "interest on interest", "future value", "monthly deposit", "apy"],
    capabilities: [
      "Final balance from a starting amount and a yearly rate",
      "Add a regular monthly deposit",
      "Interest added yearly, quarterly, monthly or daily",
      "Balance and interest earned for every year",
    ],
    steps: [
      "Enter the amount you start with and what you add each month.",
      "Enter the yearly interest rate and the number of years.",
      "Read the final balance, what you put in and the interest earned.",
    ],
    faq: [
      {
        question: "What is compound interest?",
        answer:
          "Interest that is added to your balance and then earns interest itself. For example, 1,000 at 5% a year grows to 1,628.89 after 10 years, instead of 1,500 with simple interest.",
      },
      {
        question: "Does it matter how often interest is added?",
        answer:
          "A little. The more often it is added, the faster the balance grows: 1,000 at 5% for 10 years becomes 1,628.89 when added yearly and 1,647.01 when added monthly.",
      },
      {
        question: "Are taxes, fees and inflation included?",
        answer:
          "No. The result assumes the same rate every year with nothing taken out. Real savings and investments can earn more or less than this.",
      },
    ],
  }),
  defineTool({
    slug: "bmi-calculator",
    availability: "available",
    name: "BMI Calculator",
    description: "Work out your body mass index from your height and weight, in metric or imperial units.",
    icon: HeartPulse,
    category: "calculators",
    popularity: 76,
    acceptsFiles: false,
    keywords: ["body mass index", "healthy weight", "bmi chart", "weight for height", "kg cm", "feet pounds"],
    capabilities: [
      "Centimetres and kilograms, or feet, inches and pounds",
      "Shows which standard adult range the result falls in",
      "Healthy weight range for your height",
      "Nothing you enter is stored or sent anywhere",
    ],
    steps: [
      "Choose metric or imperial units.",
      "Enter your height and weight.",
      "Read your BMI, its range and the healthy weight range for your height.",
    ],
    faq: [
      {
        question: "How is BMI calculated?",
        answer:
          "Weight in kilograms divided by height in metres squared. For example, 70 kg at 175 cm is 70 ÷ (1.75 × 1.75), which gives a BMI of 22.9.",
      },
      {
        question: "What is a healthy BMI?",
        answer:
          "For adults, 18.5 to 24.9 is the healthy weight range. Below 18.5 is underweight, 25 to 29.9 is overweight and 30 or above is obesity.",
      },
      {
        question: "Is BMI accurate for everyone?",
        answer:
          "No. It cannot tell muscle from fat, so it is less reliable for athletes, older adults, children and teenagers, and during pregnancy. It is a general guide, not a diagnosis.",
      },
    ],
  }),
  defineTool({
    slug: "sales-tax-calculator",
    availability: "available",
    name: "Sales Tax and VAT Calculator",
    description: "Add sales tax or VAT to a price, or work out the price before tax from a total.",
    icon: Receipt,
    category: "calculators",
    popularity: 68,
    acceptsFiles: false,
    keywords: ["vat calculator", "gst", "tax included", "reverse sales tax", "price before tax", "add tax", "remove vat"],
    capabilities: [
      "Add tax to a price",
      "Take tax out of a price that already includes it",
      "Works for sales tax, VAT and GST at any rate",
      "Shows the price before tax, the tax and the total",
    ],
    steps: [
      "Choose whether to add tax or take it out.",
      "Enter the price and the tax rate.",
      "Read the price before tax, the tax amount and the total.",
    ],
    faq: [
      {
        question: "How do I work out the price before tax?",
        answer:
          "Choose the option to take tax out and enter the total. The total is divided by 1 plus the rate: 120.00 including 20% VAT is 120 ÷ 1.20, so 100.00 before tax and 20.00 of tax.",
      },
      {
        question: "How do I add sales tax to a price?",
        answer:
          "Enter the price and the rate. The tax is the price multiplied by the rate: 8.25% on 100.00 is 8.25, which makes 108.25.",
      },
      {
        question: "Which tax rate should I use?",
        answer:
          "The rate where the sale happens. Rates differ between countries, states and cities, and sometimes between products, so check your local rate.",
      },
    ],
  }),
  defineTool({
    slug: "salary-calculator",
    availability: "available",
    name: "Hourly to Salary Calculator",
    description: "Convert an hourly wage to a yearly salary, or a salary to hourly, weekly and monthly pay.",
    icon: Wallet,
    category: "calculators",
    popularity: 69,
    acceptsFiles: false,
    keywords: ["salary to hourly", "hourly wage", "annual salary", "paycheck", "yearly pay", "wage converter", "monthly pay"],
    capabilities: [
      "Hourly, daily, weekly, two-weekly, monthly and yearly pay",
      "Start from any of them",
      "Set your own hours per week and weeks per year",
      "Useful for comparing job offers",
    ],
    steps: [
      "Enter your pay and how often you are paid it.",
      "Adjust the hours and weeks you work if they differ from 40 and 52.",
      "Read the same pay for every other period.",
    ],
    faq: [
      {
        question: "How do I turn an hourly wage into a yearly salary?",
        answer:
          "Multiply the hourly wage by the hours you work in a week and the weeks you work in a year. At 40 hours and 52 weeks, 25.00 an hour is 52,000.00 a year.",
      },
      {
        question: "How do I turn a salary into an hourly rate?",
        answer:
          "Divide the salary by the hours worked in a year. A salary of 60,000.00 at 40 hours a week for 52 weeks is 2,080 hours, or 28.85 an hour.",
      },
      {
        question: "Is this before or after tax?",
        answer:
          "Before tax. The amounts are gross pay, with no tax or other deductions taken off, because those depend on where you live and your circumstances.",
      },
    ],
  }),
  defineTool({
    slug: "hours-calculator",
    availability: "available",
    name: "Hours and Timesheet Calculator",
    description: "Add up hours worked between start and end times, with breaks, for a day or a week.",
    icon: Clock,
    category: "calculators",
    popularity: 67,
    acceptsFiles: false,
    keywords: ["time card", "work hours", "hours between times", "timesheet", "overtime", "time clock", "hours worked"],
    capabilities: [
      "Time between a start and an end time",
      "Takes unpaid breaks off",
      "Adds up to 14 days into one total",
      "Total in hours and minutes and in decimal hours, with pay",
    ],
    steps: [
      "Enter a start time, an end time and any break for each day.",
      "Add more days if you need a weekly total.",
      "Read the total time, and enter an hourly rate to see the pay.",
    ],
    faq: [
      {
        question: "How do I work out hours worked with a lunch break?",
        answer:
          "Enter the start and end times and the break in minutes. From 09:00 to 17:30 with a 30 minute break is 8 hours.",
      },
      {
        question: "Does it work for night shifts?",
        answer:
          "Yes. If the end time is earlier than the start time, it is counted as the next day. A shift from 22:00 to 06:00 is 8 hours.",
      },
      {
        question: "What are decimal hours?",
        answer:
          "Hours written as one number, which payroll and invoices usually need. 7 hours 30 minutes is 7.50 hours and 7 hours 45 minutes is 7.75 hours.",
      },
    ],
  }),

  // ───────────── More PDF tools ─────────────
  defineTool({
    slug: "sign-pdf",
    availability: "available",
    name: "Sign PDF",
    description: "Draw or type your signature and place it on a PDF, without printing or scanning.",
    icon: Signature,
    category: "pdf-tools",
    popularity: 79,
    acceptsFiles: true,
    keywords: ["esign", "e-signature", "add signature to pdf", "sign document online", "fill and sign", "electronic signature"],
    capabilities: [
      "Draw your signature with a finger, stylus or mouse",
      "Or type your name in a handwriting style",
      "Or use a picture of your signature",
      "Drag it into place and resize it on any page",
    ],
    steps: [
      "Add the PDF you need to sign.",
      "Draw or type your signature, then drag it to where it belongs on the page.",
      "Download the signed PDF.",
    ],
    faq: [
      {
        question: "How do I sign a PDF without printing it?",
        answer:
          "Add the PDF, draw your signature in the box or type your name, drag it onto the signature line and download the result. The signature becomes part of the page.",
      },
      {
        question: "Is my document uploaded anywhere?",
        answer:
          "No. The PDF is opened and signed in your browser, on your device. Neither the document nor your signature is sent to a server or stored.",
      },
      {
        question: "Is this a legally binding digital signature?",
        answer:
          "It adds a picture of your signature, which many everyday forms and letters accept. It is not a certificate-based digital signature, so check what the recipient requires for contracts and official documents.",
      },
    ],
  }),
  defineTool({
    slug: "reorder-pdf-pages",
    availability: "available",
    name: "Reorder PDF Pages",
    description: "Move the pages of a PDF into a new order and download the rearranged file.",
    icon: ArrowUpDown,
    category: "pdf-tools",
    popularity: 66,
    acceptsFiles: true,
    keywords: ["rearrange pdf", "organize pdf", "move pdf pages", "sort pages", "reverse pdf", "change page order"],
    capabilities: [
      "Move pages earlier or later one step at a time",
      "Or type the whole new order",
      "Reverse every page in one tap",
      "Pages are copied as they are, with no loss of quality",
    ],
    steps: [
      "Add the PDF you want to rearrange.",
      "Move pages with the arrows, or type the new order.",
      "Download the reordered PDF.",
    ],
    faq: [
      {
        question: "How do I change the order of pages in a PDF?",
        answer:
          "Add the PDF, then use the arrows beside each page to move it earlier or later. You can also type the order you want, such as 3, 1, 2.",
      },
      {
        question: "How do I reverse a PDF that was scanned back to front?",
        answer: "Add the PDF and choose Reverse the order. The last page becomes the first.",
      },
      {
        question: "Does reordering reduce the quality?",
        answer:
          "No. Pages are copied exactly as they are, so text stays sharp and selectable. Bookmarks and links between pages may not carry over.",
      },
    ],
  }),
  defineTool({
    slug: "pdf-to-text",
    availability: "available",
    name: "Extract Text from PDF",
    description: "Pull the text out of a PDF so you can copy it, edit it or save it as a text file.",
    icon: FileText,
    category: "pdf-tools",
    popularity: 70,
    acceptsFiles: true,
    keywords: ["pdf to text", "copy text from pdf", "pdf to txt", "convert pdf to text", "get words from pdf"],
    capabilities: [
      "Text from every page, in page order",
      "Copy it or download a .txt file",
      "Optional marker where each page starts",
      "Word count for the whole document",
    ],
    steps: [
      "Add the PDF you want the text from.",
      "Wait a moment while each page is read.",
      "Copy the text or download it as a text file.",
    ],
    faq: [
      {
        question: "How do I copy text from a PDF?",
        answer:
          "Add the PDF and its text appears in a box, ready to copy or download. This also works when a PDF viewer makes selecting text awkward.",
      },
      {
        question: "Why does my scanned PDF give no text?",
        answer:
          "A scan is a picture of a page, so it holds no letters to copy. This tool reads the text stored in a PDF; it does not recognise words in pictures.",
      },
      {
        question: "Is the layout kept?",
        answer:
          "Line breaks are kept where the PDF marks them. Columns, tables and footnotes come out as plain lines and may need tidying.",
      },
    ],
  }),
  defineTool({
    slug: "invoice-generator",
    availability: "available",
    name: "Invoice Generator",
    description: "Fill in your details and items to make a clean PDF invoice, with tax and totals worked out.",
    icon: ReceiptText,
    category: "pdf-tools",
    popularity: 77,
    acceptsFiles: false,
    keywords: ["invoice maker", "invoice template", "create invoice", "billing", "receipt maker", "freelance invoice", "pdf invoice"],
    capabilities: [
      "Your details, your customer and up to 40 items",
      "Subtotal, discount, tax and total worked out for you",
      "Preview of the finished page",
      "Downloads as a PDF with no watermark",
    ],
    steps: [
      "Enter your business details and who the invoice is for.",
      "Add each item with its quantity and price, and any tax or discount.",
      "Check the preview and download the PDF.",
    ],
    faq: [
      {
        question: "How do I make an invoice?",
        answer:
          "Enter your name or business, your customer, an invoice number and date, then list what you are charging for. The totals are worked out and the invoice downloads as a PDF.",
      },
      {
        question: "Are my invoices saved?",
        answer:
          "No. The invoice is made in your browser and nothing is stored or sent anywhere, so keep the PDF you download. Closing the page clears the form.",
      },
      {
        question: "What should an invoice include?",
        answer:
          "Usually your name and contact details, the customer's name, a unique invoice number, the date, what was supplied, the amounts and how to pay. Some countries also require a tax number, so check your local rules.",
      },
    ],
  }),

  // ───────────── More image and design tools ─────────────
  defineTool({
    slug: "circle-crop",
    batchExport: "premium",
    availability: "available",
    name: "Circle Crop Image",
    description: "Crop a photo into a circle for a profile picture, avatar or logo, with transparent corners.",
    icon: CircleUser,
    category: "image-tools",
    popularity: 71,
    acceptsFiles: true,
    keywords: ["round profile picture", "circle image", "avatar maker", "crop to circle", "round photo", "profile photo"],
    capabilities: [
      "Drag and resize the circle over the part to keep",
      "Transparent corners in PNG or WebP",
      "Or fill the corners with any color",
      "Save at common avatar sizes",
    ],
    steps: [
      "Add a photo from your device.",
      "Drag the circle over your face or subject and resize it.",
      "Download the round picture as a PNG, JPG or WebP image.",
    ],
    faq: [
      {
        question: "How do I make a round profile picture?",
        answer:
          "Add your photo, drag the circle over your face and download it as a PNG. The corners are transparent, so the picture looks round wherever you use it.",
      },
      {
        question: "Why does my circle have white corners?",
        answer:
          "JPG files cannot be transparent, so their corners are filled with white. Download as PNG or WebP to keep the corners see-through.",
      },
      {
        question: "What size should a profile picture be?",
        answer:
          "400 × 400 px or larger suits most sites. Choose a saved size such as 400 or 512 px, or keep the circle's own size for the best quality.",
      },
    ],
  }),
  defineTool({
    slug: "exif-viewer",
    availability: "available",
    name: "Photo Metadata Viewer",
    description: "See the hidden EXIF details inside a photo: camera, settings, date and GPS location.",
    icon: Camera,
    category: "image-tools",
    popularity: 62,
    acceptsFiles: true,
    keywords: ["exif viewer", "exif data", "photo location", "image metadata", "when was photo taken", "camera settings", "gps"],
    capabilities: [
      "Camera, lens and editing software",
      "Date and time the photo was taken",
      "Shutter speed, aperture, ISO and focal length",
      "Warns when a photo stores its GPS location",
    ],
    steps: [
      "Add the original photo file.",
      "Read the camera, date, settings and location it carries.",
      "Copy the details if you need them.",
    ],
    faq: [
      {
        question: "How can I see where and when a photo was taken?",
        answer:
          "Add the original photo. If the camera or phone saved them, the date, time and GPS coordinates are shown, with a link to see the place on a map.",
      },
      {
        question: "Why does my photo show no details?",
        answer:
          "Messaging apps and social networks usually remove these details, and screenshots never have them. Use the original file from the camera or phone.",
      },
      {
        question: "Is my photo uploaded to read its details?",
        answer:
          "No. The file is read in your browser and stays on your device. Only the map link, if you choose to open it, sends the coordinates to the map site.",
      },
    ],
  }),
  defineTool({
    slug: "contrast-checker",
    availability: "available",
    name: "Color Contrast Checker",
    description: "Check whether text and background colors are readable, against WCAG AA and AAA.",
    icon: Eye,
    category: "design-tools",
    popularity: 63,
    acceptsFiles: false,
    keywords: ["wcag contrast", "accessibility checker", "contrast ratio", "readable colors", "aa aaa", "a11y", "text contrast"],
    capabilities: [
      "Contrast ratio between two colors",
      "Pass or fail for WCAG AA and AAA",
      "Separate results for normal text, large text and icons",
      "Live preview of the text on the background",
    ],
    steps: [
      "Choose the text color and the background color.",
      "Read the contrast ratio and which checks pass.",
      "Adjust a color until the checks you need pass.",
    ],
    faq: [
      {
        question: "What contrast ratio do I need for readable text?",
        answer:
          "WCAG level AA asks for at least 4.5:1 for normal text and 3:1 for large text. Level AAA asks for 7:1 and 4.5:1.",
      },
      {
        question: "What counts as large text?",
        answer: "Text of about 24 px or more, or about 19 px or more when it is bold.",
      },
      {
        question: "How is the contrast ratio worked out?",
        answer:
          "From how light each color is, on a scale where black on white is 21:1 and two identical colors are 1:1. The formula comes from the Web Content Accessibility Guidelines.",
      },
    ],
  }),
  defineTool({
    slug: "box-shadow-generator",
    availability: "available",
    name: "CSS Box Shadow Generator",
    description: "Design a box shadow with sliders, preview it live and copy the CSS code.",
    icon: Layers,
    category: "design-tools",
    popularity: 61,
    acceptsFiles: false,
    keywords: ["css shadow", "drop shadow", "box-shadow", "shadow css code", "inset shadow", "card shadow", "neumorphism"],
    capabilities: [
      "Sliders for position, blur, spread and opacity",
      "Up to four layered shadows",
      "Outer and inner (inset) shadows",
      "Ready-made starting points and copy-ready CSS",
    ],
    steps: [
      "Start from a ready-made shadow or the default.",
      "Move the sliders and watch the preview.",
      "Copy the CSS into your stylesheet.",
    ],
    faq: [
      {
        question: "What do the box-shadow values mean?",
        answer:
          "In order: how far right, how far down, how blurred and how far the shadow spreads, followed by its color. Negative numbers move it left or up, or shrink it.",
      },
      {
        question: "How do I make a soft, natural shadow?",
        answer:
          "Use a low opacity, a large blur and a small negative spread, and layer two or three shadows rather than one dark one. The Soft and Subtle starting points show this.",
      },
      {
        question: "What is an inset shadow?",
        answer: "A shadow drawn inside the box instead of outside it, which makes the box look pressed in.",
      },
    ],
  }),

  // ───────────── More utilities ─────────────
  defineTool({
    slug: "qr-code-reader",
    availability: "available",
    name: "QR Code Reader",
    description: "Read a QR code from a photo or screenshot and see what it says before you open it.",
    icon: ScanQrCode,
    category: "utilities",
    popularity: 72,
    acceptsFiles: true,
    keywords: ["qr scanner", "scan qr code from image", "decode qr", "qr code scanner online", "read qr from screenshot"],
    capabilities: [
      "Reads QR codes from photos and screenshots",
      "Shows links, Wi-Fi details, contacts and plain text",
      "See the full web address before opening it",
      "Copy the contents in one tap",
    ],
    steps: [
      "Add a photo or screenshot that shows the QR code.",
      "Read what the code contains.",
      "Copy the contents, or open the link if you trust it.",
    ],
    faq: [
      {
        question: "How do I scan a QR code that is on my own screen?",
        answer:
          "Take a screenshot of it, then add the screenshot here. The code is read from the picture, so you do not need a second device.",
      },
      {
        question: "Is it safe to open the link in a QR code?",
        answer:
          "The reader shows the full address first so you can check it. Only open links from codes you trust, and be careful with addresses that look unusual.",
      },
      {
        question: "Why can't my QR code be read?",
        answer:
          "The picture may be blurred, cut off or taken at a steep angle. Use a sharp picture with the whole code and a little empty space around it.",
      },
    ],
  }),
  defineTool({
    slug: "random-number-generator",
    availability: "available",
    name: "Random Number Generator",
    description: "Pick one random number or a list from any range, with or without repeats.",
    icon: Dices,
    category: "utilities",
    popularity: 70,
    acceptsFiles: false,
    keywords: ["random number", "number picker", "dice roller", "raffle draw", "lottery numbers", "pick a number", "rng"],
    capabilities: [
      "Any range of whole numbers, including negatives",
      "Up to 1000 numbers at once",
      "With or without repeats",
      "Uses your device's secure random source",
    ],
    steps: [
      "Enter the lowest and highest numbers.",
      "Choose how many numbers you want and whether repeats are allowed.",
      "Press Generate numbers, then copy the result.",
    ],
    faq: [
      {
        question: "How do I pick a random number between 1 and 100?",
        answer: "Leave the range at 1 to 100 and press Generate numbers. Press it again for a new number.",
      },
      {
        question: "How do I draw raffle winners with no repeats?",
        answer:
          "Set the range to your ticket numbers, choose how many winners you need and turn on No repeats. Each number can then appear only once.",
      },
      {
        question: "Are the numbers truly random?",
        answer:
          "They come from the secure random source built into your device, the same one used for security keys, and every number in the range is equally likely.",
      },
    ],
  }),

  // ───────────── More text and data tools ─────────────
  defineTool({
    slug: "uuid-generator",
    availability: "available",
    name: "UUID Generator",
    description: "Generate one random UUID or hundreds at once, in version 4 or version 7.",
    icon: IdCard,
    category: "text-tools",
    popularity: 64,
    acceptsFiles: false,
    keywords: ["guid generator", "uuid v4", "uuid v7", "unique id", "random id", "bulk uuid", "guid"],
    capabilities: [
      "Version 4 (random) and version 7 (time-ordered)",
      "Up to 500 at once",
      "Capital letters, no hyphens or braces",
      "Copy the list or download it as a text file",
    ],
    steps: [
      "Choose how many UUIDs you need and which version.",
      "Adjust the format if your system needs capitals or braces.",
      "Copy the list or download it.",
    ],
    faq: [
      {
        question: "What is a UUID?",
        answer:
          "A 128-bit identifier written as 32 hexadecimal digits in five groups. It can be created anywhere without a central list and still be unique. A GUID is the same thing under another name.",
      },
      {
        question: "What is the difference between version 4 and version 7?",
        answer:
          "Version 4 is entirely random. Version 7 starts with the time it was made, so newer IDs sort after older ones, which suits database keys.",
      },
      {
        question: "Could two UUIDs ever be the same?",
        answer:
          "In practice, no. A version 4 UUID has 122 random bits, so the chance of a repeat is negligible even across billions of IDs.",
      },
    ],
  }),
  defineTool({
    slug: "timestamp-converter",
    availability: "available",
    name: "Unix Timestamp Converter",
    description: "Convert a Unix timestamp to a readable date and time, or a date to a timestamp.",
    icon: Timer,
    category: "text-tools",
    popularity: 62,
    acceptsFiles: false,
    keywords: ["epoch converter", "unix time", "epoch time", "timestamp to date", "date to timestamp", "posix time"],
    capabilities: [
      "Timestamp to date and date to timestamp",
      "Seconds, milliseconds, microseconds and nanoseconds",
      "Local time, UTC and ISO 8601",
      "One tap for the current time",
    ],
    steps: [
      "Enter a timestamp, or choose a date and time.",
      "Read the result in local time, UTC and ISO 8601.",
      "Copy the value you need.",
    ],
    faq: [
      {
        question: "What is a Unix timestamp?",
        answer:
          "The number of seconds since midnight UTC on 1 January 1970. For example, 1700000000 is 14 November 2023 at 22:13:20 UTC.",
      },
      {
        question: "How do I tell seconds from milliseconds?",
        answer:
          "By length: current timestamps in seconds have 10 digits and in milliseconds have 13. The converter recognises the unit for you and says which it used.",
      },
      {
        question: "Which time zone is used?",
        answer:
          "A timestamp is the same moment everywhere. The result is shown both in UTC and in the time zone your device is set to.",
      },
    ],
  }),
  defineTool({
    slug: "regex-tester",
    availability: "available",
    name: "Regex Tester",
    description: "Test a regular expression against your text, with matches highlighted as you type.",
    icon: Regex,
    category: "text-tools",
    popularity: 65,
    acceptsFiles: false,
    keywords: ["regular expression", "regex checker", "regexp", "pattern matching", "regex replace", "test regex online"],
    capabilities: [
      "Matches highlighted in your text as you type",
      "Each match listed with its groups",
      "Optional find and replace preview",
      "Ready-made examples for emails, dates and links",
    ],
    steps: [
      "Enter your pattern and choose its flags.",
      "Type or paste the text to test.",
      "Read the highlighted matches and their groups.",
    ],
    faq: [
      {
        question: "Which kind of regular expressions does it use?",
        answer:
          "JavaScript's, the same ones used in web browsers and many editors. Most patterns work unchanged elsewhere, but details such as lookbehind and named groups differ between languages.",
      },
      {
        question: "What do the flags do?",
        answer:
          "g finds every match instead of only the first, i ignores upper and lower case, m makes ^ and $ match at each line, s lets a dot match line breaks, and u turns on full Unicode support.",
      },
      {
        question: "Why was my pattern stopped?",
        answer:
          "Some patterns, such as nested repeats like (a+)+, take an extremely long time on certain text. The tester stops them after a few seconds so the page keeps working.",
      },
    ],
  }),
  defineTool({
    slug: "jwt-decoder",
    availability: "available",
    name: "JWT Decoder",
    description: "Decode a JSON Web Token to read its header, payload and expiry date.",
    icon: KeySquare,
    category: "text-tools",
    popularity: 60,
    acceptsFiles: false,
    keywords: ["json web token", "decode jwt", "jwt parser", "token decoder", "bearer token", "jwt expiry", "jwt payload"],
    capabilities: [
      "Header and payload as readable JSON",
      "Expiry, issued and not-before dates in plain words",
      "Says whether the token has expired",
      "The token is decoded on your device and never sent anywhere",
    ],
    steps: [
      "Paste your token.",
      "Read the header, the payload and the dates.",
      "Copy the part you need.",
    ],
    faq: [
      {
        question: "Is it safe to paste a token here?",
        answer:
          "The token is decoded in your browser and is not sent anywhere. Even so, treat a working token like a password and avoid pasting live tokens on a shared computer.",
      },
      {
        question: "Does it verify the signature?",
        answer:
          "No. Verifying needs the secret or public key held by the server that issued the token. The decoder shows what the token says, not whether it is genuine.",
      },
      {
        question: "Can anyone read what is inside a JWT?",
        answer:
          "Yes. The header and payload are only encoded, not encrypted, so never put passwords or other secrets in them.",
      },
    ],
  }),
];
