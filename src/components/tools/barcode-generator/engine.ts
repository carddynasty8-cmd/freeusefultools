import { validateColors } from "../qr-code-generator/engine";
export type BarcodeFormat = "CODE128" | "EAN13" | "EAN8" | "UPC";
export function checkDigit(digits: string): string {
  if (!/^\d+$/.test(digits)) throw new Error("Use digits only.");
  let sum = 0;
  for (let i = digits.length - 1, weight = 3; i >= 0; i--, weight = weight === 3 ? 1 : 3)
    sum += Number(digits[i]) * weight;
  return String((10 - (sum % 10)) % 10);
}
export function barcodeValue(value: string, format: BarcodeFormat): string {
  if (format === "CODE128") {
    if (!value.length || value.length > 80 || !/^[\x20-\x7E]+$/.test(value))
      throw new Error("Code 128 accepts 1–80 printable English letters, digits and symbols.");
    return value;
  }
  const length = format === "EAN13" ? 13 : format === "EAN8" ? 8 : 12;
  if (!/^\d+$/.test(value) || ![length - 1, length].includes(value.length))
    throw new Error(
      `${format === "UPC" ? "UPC-A" : format} needs ${length - 1} digits (check digit added) or ${length} digits.`,
    );
  const body = value.slice(0, length - 1),
    digit = checkDigit(body);
  if (value.length === length && value.at(-1) !== digit)
    throw new Error(`Invalid check digit. The last digit should be ${digit}.`);
  return body + digit;
}
export async function makeBarcode(
  value: string,
  format: BarcodeFormat,
  foreground: string,
  background: string,
  height: number,
  showText: boolean,
): Promise<{ svg: string; png: Blob; width: number; height: number }> {
  const content = barcodeValue(value, format);
  validateColors(foreground, background);
  if (!Number.isInteger(height) || height < 40 || height > 200)
    throw new Error("Use a bar height from 40 to 200 px.");
  const { default: JsBarcode } = await import("jsbarcode");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  JsBarcode(svg, content, {
    format,
    lineColor: foreground,
    background,
    width: 2,
    height,
    margin: 20,
    displayValue: showText,
    fontSize: 18,
  });
  const serialized = new XMLSerializer().serializeToString(svg),
    canvas = document.createElement("canvas");
  JsBarcode(canvas, content, {
    format,
    lineColor: foreground,
    background,
    width: 2,
    height,
    margin: 20,
    displayValue: showText,
    fontSize: 18,
  });
  const png = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Your browser could not export PNG."))),
      "image/png",
    ),
  );
  return { svg: serialized, png, width: canvas.width, height: canvas.height };
}
