/**
 * Removes hidden details (camera, date, location, editing software, comments)
 * from JPG, PNG and WebP files by cutting those blocks out of the file. The
 * picture itself is not re-saved, so quality and dimensions are unchanged.
 */

export const MAX_METADATA_BYTES = 30 * 1024 * 1024;
export interface CleanResult {
  bytes: Uint8Array;
  format: "jpeg" | "png" | "webp";
  /** What was taken out, in plain words, with its size in bytes. */
  removed: { label: string; size: number }[];
  /** True when the file held GPS coordinates. */
  hadLocation: boolean;
}
const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));
function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

/** Reads the turn-the-picture setting and whether GPS details exist in an Exif block. */
export function readExif(tiff: Uint8Array): { orientation: number; hasLocation: boolean } {
  const none = { orientation: 1, hasLocation: false };
  if (tiff.length < 14) return none;
  const order = ascii(tiff, 0, 2);
  if (order !== "II" && order !== "MM") return none;
  const little = order === "II";
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const start = view.getUint32(4, little);
  if (start + 2 > tiff.length) return none;
  const count = view.getUint16(start, little);
  let orientation = 1,
    hasLocation = false;
  for (let i = 0; i < count; i++) {
    const entry = start + 2 + i * 12;
    if (entry + 12 > tiff.length) break;
    const tag = view.getUint16(entry, little);
    if (tag === 0x0112) orientation = view.getUint16(entry + 8, little);
    if (tag === 0x8825) hasLocation = true;
  }
  return { orientation: orientation >= 1 && orientation <= 8 ? orientation : 1, hasLocation };
}
/** The smallest Exif block that only says which way up the picture is. */
function orientationSegment(orientation: number): Uint8Array {
  return new Uint8Array([
    0xff, 0xe1, 0x00, 0x22,
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF header
    0x00, 0x01, // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, orientation, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, // no further blocks
  ]);
}
function cleanJpeg(bytes: Uint8Array): CleanResult {
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  const removed: CleanResult["removed"] = [];
  let hadLocation = false;
  let offset = 2;
  const drop = (label: string, size: number) => {
    const existing = removed.find((item) => item.label === label);
    if (existing) existing.size += size;
    else removed.push({ label, size });
  };
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) throw new Error("This JPG is damaged and could not be read.");
    const marker = bytes[offset + 1] ?? 0;
    // Start of the picture data: everything after it is kept exactly as it is.
    if (marker === 0xda) break;
    const length = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (length < 2 || offset + 2 + length > bytes.length)
      throw new Error("This JPG is damaged and could not be read.");
    const segment = bytes.subarray(offset, offset + 2 + length);
    const name = ascii(segment, 4, Math.min(12, length - 2));
    if (marker === 0xe1 && name.startsWith("Exif\0\0")) {
      const info = readExif(segment.subarray(10));
      hadLocation ||= info.hasLocation;
      drop("Camera, date and location details (EXIF)", segment.length);
      // Keep only which way up the picture is, so it does not turn sideways.
      if (info.orientation !== 1) parts.push(orientationSegment(info.orientation));
    } else if (marker === 0xe1) drop("Editing details (XMP)", segment.length);
    else if (marker === 0xed) drop("Caption and author details (IPTC)", segment.length);
    else if (marker === 0xfe) drop("Comments", segment.length);
    else if (marker === 0xe2 && name.startsWith("ICC_PROFILE")) parts.push(segment);
    else if (marker >= 0xe2 && marker <= 0xef && marker !== 0xee) drop("Other app details", segment.length);
    else parts.push(segment);
    offset += 2 + length;
  }
  parts.push(bytes.subarray(offset));
  return { bytes: join(parts), format: "jpeg", removed, hadLocation };
}
const PNG_TEXT = new Set(["tEXt", "zTXt", "iTXt"]);
function cleanPng(bytes: Uint8Array): CleanResult {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  const removed: CleanResult["removed"] = [];
  let hadLocation = false;
  let offset = 8;
  const drop = (label: string, size: number) => {
    const existing = removed.find((item) => item.label === label);
    if (existing) existing.size += size;
    else removed.push({ label, size });
  };
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset);
    const end = offset + 12 + length;
    if (end > bytes.length) throw new Error("This PNG is damaged and could not be read.");
    const type = ascii(bytes, offset + 4, 4);
    const chunk = bytes.subarray(offset, end);
    if (PNG_TEXT.has(type)) drop("Text notes and editing details", chunk.length);
    else if (type === "eXIf") {
      hadLocation ||= readExif(chunk.subarray(8, 8 + length)).hasLocation;
      drop("Camera, date and location details (EXIF)", chunk.length);
    } else if (type === "tIME") drop("Last-changed date", chunk.length);
    else parts.push(chunk);
    offset = end;
    if (type === "IEND") break;
  }
  return { bytes: join(parts), format: "png", removed, hadLocation };
}
function cleanWebp(bytes: Uint8Array): CleanResult {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [];
  const removed: CleanResult["removed"] = [];
  let hadLocation = false;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = ascii(bytes, offset, 4);
    const length = view.getUint32(offset + 4, true);
    const end = Math.min(bytes.length, offset + 8 + length + (length % 2));
    if (offset + 8 + length > bytes.length) throw new Error("This WebP is damaged and could not be read.");
    const chunk = bytes.subarray(offset, end);
    if (type === "EXIF") {
      const data = chunk.subarray(8, 8 + length);
      const tiff = ascii(data, 0, 6) === "Exif\0\0" ? data.subarray(6) : data;
      hadLocation ||= readExif(tiff).hasLocation;
      removed.push({ label: "Camera, date and location details (EXIF)", size: chunk.length });
    } else if (type === "XMP ") removed.push({ label: "Editing details (XMP)", size: chunk.length });
    else if (type === "VP8X") {
      // Clear the "has EXIF" and "has XMP" marks in the file's summary block.
      const copy = chunk.slice();
      copy[8] = (copy[8] ?? 0) & ~0x0c;
      parts.push(copy);
    } else parts.push(chunk);
    offset = end;
  }
  const body = join(parts);
  const header = new Uint8Array(12);
  header.set(bytes.subarray(0, 12));
  new DataView(header.buffer).setUint32(4, body.length + 4, true);
  return { bytes: join([header, body]), format: "webp", removed, hadLocation };
}
export function removeMetadata(bytes: Uint8Array): CleanResult {
  if (!bytes.length) throw new Error("This file is empty.");
  if (bytes.length > MAX_METADATA_BYTES) throw new Error("Choose a photo smaller than 30 MB.");
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return cleanJpeg(bytes);
  if (ascii(bytes, 1, 3) === "PNG" && bytes[0] === 0x89) return cleanPng(bytes);
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return cleanWebp(bytes);
  if (ascii(bytes, 4, 4) === "ftyp")
    throw new Error("HEIC photos are not supported. Choose a JPG, PNG or WebP.");
  throw new Error("Choose a JPG, PNG or WebP photo.");
}
