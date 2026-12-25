import type { ComponentType } from "react";

import { RoundedCorners, ColorReplacement, ImageBorder } from "./image-finishing/ImageFinishing";
import { DpiCalculator } from "./dpi-calculator/DpiCalculator";
import { ColorPicker } from "./color-picker/ColorPicker";
import { SvgToPng } from "./svg-to-png/SvgToPng";
import { GradientGenerator } from "./gradient-generator/GradientGenerator";
import type { Tool } from "@/types/tool";
import { ImageCropper } from "./image-cropper/ImageCropper";
import { WatermarkCreator } from "./watermark-creator/WatermarkCreator";
import { BackgroundRemover } from "./background-remover/BackgroundRemover";
import { ImageCompressor } from "./image-compressor/ImageCompressor";
import { ImageResizer } from "./image-resizer/ImageResizer";
import { ColorPaletteGenerator } from "./color-palette-generator/ColorPaletteGenerator";
import { QrCodeGenerator } from "./qr-code-generator/QrCodeGenerator";
import {
  ImageConverter,
  PngToJpg,
  PngToWebp,
  WebpConverter,
} from "./image-converter/ImageConverter";
import { PatternGenerator } from "./pattern-generator/PatternGenerator";
import { StickerSheetMaker } from "./sticker-sheet-maker/StickerSheetMaker";
import { PhotoCollageMaker } from "./photo-collage-maker/PhotoCollageMaker";
import { ImageToPdf } from "./image-to-pdf/ImageToPdf";
import { JpgToPng } from "./jpg-to-png/JpgToPng";
import { PdfCompressor } from "./pdf-compressor/PdfCompressor";
import { PdfToJpg } from "./pdf-to-jpg/PdfToJpg";
import { FaviconGenerator } from "./favicon-generator/FaviconGenerator";
import { BarcodeGenerator } from "./barcode-generator/BarcodeGenerator";
import { PercentageCalculator } from "./percentage-calculator/PercentageCalculator";
import { UnitConverter } from "./unit-converter/UnitConverter";
import { SocialMediaResizer } from "./social-media-resizer/SocialMediaResizer";
import { PrintableSheetMaker } from "./printable-sheet-maker/PrintableSheetMaker";
import { WordCounter } from "./word-counter/WordCounter";
import { PasswordGenerator } from "./password-generator/PasswordGenerator";
import { BackgroundBlur } from "./background-blur/BackgroundBlur";
import { AspectRatioCalculator } from "./aspect-ratio-calculator/AspectRatioCalculator";
import { ColorConverter } from "./color-converter/ColorConverter";
import { FontPairing } from "./font-pairing/FontPairing";
import { TextToSvg } from "./text-to-svg/TextToSvg";
import { SvgEditor } from "./svg-editor/SvgEditor";
import { ImageTiling } from "./image-tiling/ImageTiling";
import { MockupCreator } from "./mockup-creator/MockupCreator";
import { ImageFrame } from "./image-frame/ImageFrame";
import { PdfMerger } from "./pdf-tools/PdfMerger";
import { PdfSplitter } from "./pdf-tools/PdfSplitter";
import { FileSizeCalculator } from "./file-size-calculator/FileSizeCalculator";
import {
  CaseConverter,
  DuplicateLineRemover,
  JsonFormatter,
  LoremIpsum,
  UrlEncoder,
} from "./text-tools/TextTools";
import { Base64Tool, HashGenerator, TextCompare } from "./text-tools/DataTools";
import { DeletePdfPages, PdfPageNumbers, RotatePdf } from "./pdf-tools/PdfPageTools";
import { BlackAndWhite, FlipImage, InvertImage } from "./image-adjust/ImageAdjust";
import { MetadataRemover } from "./metadata-remover/MetadataRemover";
import {
  DateCalculator,
  DiscountCalculator,
  TimeZoneConverter,
  TipCalculator,
} from "./everyday-calculators/Calculators";
import { CsvJsonConverter, MarkdownConverter } from "./text-tools/ConvertTools";
import { MemeGenerator } from "./meme-generator/MemeGenerator";
import { ImageRedactor } from "./image-redactor/ImageRedactor";
import {
  CompoundInterestCalculator,
  MortgageCalculator,
  SalaryCalculator,
  SalesTaxCalculator,
} from "./more-calculators/MoneyCalculators";
import { BmiCalculator, HoursCalculator } from "./more-calculators/LifeCalculators";
import { SignPdf } from "./sign-pdf/SignPdf";
import { ReorderPdf } from "./pdf-tools/ReorderPdf";
import { PdfToText } from "./pdf-to-text/PdfToText";
import { InvoiceGenerator } from "./invoice-generator/InvoiceGenerator";
import { CircleCrop } from "./circle-crop/CircleCrop";
import { ExifViewer } from "./exif-viewer/ExifViewer";
import { ContrastChecker } from "./contrast-checker/ContrastChecker";
import { BoxShadowGenerator } from "./box-shadow-generator/BoxShadowGenerator";
import { QrCodeReader } from "./qr-code-reader/QrCodeReader";
import { RandomNumberGenerator } from "./random-number-generator/RandomNumberGenerator";
import { JwtDecoder, RegexTester, TimestampConverter, UuidGenerator } from "./dev-tools/DevTools";

/**
 * Working tools, keyed by slug. To ship a tool, build it from the shared parts in
 * ./workspace, register it here, and set availability: "available" in
 * src/data/tools.ts.
 */
export const toolImplementations: Record<string, ComponentType<{ tool: Tool }>> = {
  "rounded-corners": RoundedCorners,
  "color-replacement": ColorReplacement,
  "image-border": ImageBorder,
  "dpi-calculator": DpiCalculator,
  "color-picker": ColorPicker,
  "svg-to-png": SvgToPng,
  "gradient-generator": GradientGenerator,
  "image-cropper": ImageCropper,
  "watermark-creator": WatermarkCreator,
  "background-remover": BackgroundRemover,
  "image-compressor": ImageCompressor,
  "image-resizer": ImageResizer,
  "image-converter": ImageConverter,
  "color-palette-generator": ColorPaletteGenerator,
  "qr-code-generator": QrCodeGenerator,
  "pattern-generator": PatternGenerator,
  "sticker-sheet-maker": StickerSheetMaker,
  "photo-collage-maker": PhotoCollageMaker,
  "image-to-pdf": ImageToPdf,
  "jpg-to-png": JpgToPng,
  "pdf-compressor": PdfCompressor,
  "pdf-to-jpg": PdfToJpg,
  "favicon-generator": FaviconGenerator,
  "barcode-generator": BarcodeGenerator,
  "percentage-calculator": PercentageCalculator,
  "unit-converter": UnitConverter,
  "social-media-resizer": SocialMediaResizer,
  "printable-sheet-maker": PrintableSheetMaker,
  "word-counter": WordCounter,
  "password-generator": PasswordGenerator,
  "background-blur": BackgroundBlur,
  "aspect-ratio-calculator": AspectRatioCalculator,
  "file-size-calculator": FileSizeCalculator,
  "png-to-jpg": PngToJpg,
  "png-to-webp": PngToWebp,
  "webp-converter": WebpConverter,
  "hex-rgb-hsl-converter": ColorConverter,
  "font-pairing": FontPairing,
  "text-to-svg": TextToSvg,
  "svg-editor": SvgEditor,
  "image-tiling-generator": ImageTiling,
  "mockup-creator": MockupCreator,
  "image-frame-generator": ImageFrame,
  "pdf-merger": PdfMerger,
  "pdf-splitter": PdfSplitter,
  "json-formatter": JsonFormatter,
  "base64-encoder-decoder": Base64Tool,
  "url-encoder-decoder": UrlEncoder,
  "hash-generator": HashGenerator,
  "case-converter": CaseConverter,
  "text-compare": TextCompare,
  "lorem-ipsum-generator": LoremIpsum,
  "duplicate-line-remover": DuplicateLineRemover,
  "rotate-pdf": RotatePdf,
  "delete-pdf-pages": DeletePdfPages,
  "pdf-page-numbers": PdfPageNumbers,
  "metadata-remover": MetadataRemover,
  "black-and-white-image": BlackAndWhite,
  "invert-image-colors": InvertImage,
  "flip-image": FlipImage,
  "discount-calculator": DiscountCalculator,
  "date-calculator": DateCalculator,
  "time-zone-converter": TimeZoneConverter,
  "tip-calculator": TipCalculator,
  "csv-json-converter": CsvJsonConverter,
  "markdown-converter": MarkdownConverter,
  "meme-generator": MemeGenerator,
  "image-redactor": ImageRedactor,
  "mortgage-calculator": MortgageCalculator,
  "compound-interest-calculator": CompoundInterestCalculator,
  "bmi-calculator": BmiCalculator,
  "sales-tax-calculator": SalesTaxCalculator,
  "salary-calculator": SalaryCalculator,
  "hours-calculator": HoursCalculator,
  "sign-pdf": SignPdf,
  "reorder-pdf-pages": ReorderPdf,
  "pdf-to-text": PdfToText,
  "invoice-generator": InvoiceGenerator,
  "circle-crop": CircleCrop,
  "exif-viewer": ExifViewer,
  "contrast-checker": ContrastChecker,
  "box-shadow-generator": BoxShadowGenerator,
  "qr-code-reader": QrCodeReader,
  "random-number-generator": RandomNumberGenerator,
  "uuid-generator": UuidGenerator,
  "timestamp-converter": TimestampConverter,
  "regex-tester": RegexTester,
  "jwt-decoder": JwtDecoder,
};

export function getToolImplementation(tool: Tool): ComponentType<{ tool: Tool }> | undefined {
  if (tool.availability !== "available") return undefined;
  return toolImplementations[tool.slug];
}
