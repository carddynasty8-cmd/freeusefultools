/** Reads the hidden details (Exif) stored in JPG, PNG and WebP photos. Nothing is changed. */

export const MAX_EXIF_BYTES = 30 * 1024 * 1024;
export type PhotoFormat = "JPG" | "PNG" | "WebP";
const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

export function photoFormat(bytes: Uint8Array): PhotoFormat {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "JPG";
  if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === "PNG") return "PNG";
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "WebP";
  if (ascii(bytes, 4, 4) === "ftyp")
    throw new Error("This looks like an HEIC or video file. Save or share the photo as a JPG, then try again.");
  throw new Error("Choose a JPG, PNG or WebP photo.");
}
/** The Exif block (a small TIFF file) inside a photo, or null when it has none. */
export function findExif(bytes: Uint8Array): Uint8Array | null {
  const format = photoFormat(bytes);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const strip = (block: Uint8Array) => (ascii(block, 0, 6) === "Exif\0\0" ? block.subarray(6) : block);
  if (format === "JPG") {
    let at = 2;
    while (at + 4 <= bytes.length && bytes[at] === 0xff) {
      const marker = bytes[at + 1] ?? 0;
      if (marker === 0xda || marker === 0xd9) break;
      const length = view.getUint16(at + 2);
      if (length < 2) break;
      if (marker === 0xe1 && ascii(bytes, at + 4, 6) === "Exif\0\0")
        return bytes.subarray(at + 10, Math.min(bytes.length, at + 2 + length));
      at += 2 + length;
    }
    return null;
  }
  if (format === "PNG") {
    let at = 8;
    while (at + 12 <= bytes.length) {
      const length = view.getUint32(at),
        type = ascii(bytes, at + 4, 4);
      if (type === "eXIf") return strip(bytes.subarray(at + 8, Math.min(bytes.length, at + 8 + length)));
      if (type === "IEND") break;
      at += 12 + length;
    }
    return null;
  }
  let at = 12;
  while (at + 8 <= bytes.length) {
    const length = view.getUint32(at + 4, true);
    if (ascii(bytes, at, 4) === "EXIF") return strip(bytes.subarray(at + 8, Math.min(bytes.length, at + 8 + length)));
    at += 8 + length + (length % 2);
  }
  return null;
}

type ExifValue = string | number[];
const SIZES: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
function readIfd(tiff: Uint8Array, view: DataView, little: boolean, offset: number): Map<number, ExifValue> {
  const tags = new Map<number, ExifValue>();
  if (offset < 8 || offset + 2 > tiff.length) return tags;
  const count = Math.min(view.getUint16(offset, little), 300);
  for (let i = 0; i < count; i++) {
    const entry = offset + 2 + i * 12;
    if (entry + 12 > tiff.length) break;
    const tag = view.getUint16(entry, little),
      type = view.getUint16(entry + 2, little),
      amount = view.getUint32(entry + 4, little),
      size = SIZES[type];
    if (!size || amount < 1 || amount > 2000) continue;
    const at = size * amount <= 4 ? entry + 8 : view.getUint32(entry + 8, little);
    if (at + size * amount > tiff.length) continue;
    if (type === 2) {
      tags.set(tag, ascii(tiff, at, amount).split("\0")[0]?.trim() ?? "");
      continue;
    }
    const numbers: number[] = [];
    for (let n = 0; n < Math.min(amount, 16); n++) {
      const p = at + n * size;
      if (type === 1 || type === 7) numbers.push(view.getUint8(p));
      else if (type === 3) numbers.push(view.getUint16(p, little));
      else if (type === 4) numbers.push(view.getUint32(p, little));
      else if (type === 9) numbers.push(view.getInt32(p, little));
      else {
        const top = type === 5 ? view.getUint32(p, little) : view.getInt32(p, little),
          bottom = type === 5 ? view.getUint32(p + 4, little) : view.getInt32(p + 4, little);
        numbers.push(bottom === 0 ? 0 : top / bottom);
      }
    }
    tags.set(tag, numbers);
  }
  return tags;
}
export interface PhotoDetails {
  sections: { title: string; rows: { label: string; value: string }[] }[];
  /** Decimal degrees: positive is north and east. */
  location: { latitude: number; longitude: number } | null;
}
const ORIENTATIONS: Record<number, string> = {
  1: "Normal",
  2: "Mirrored",
  3: "Upside down",
  4: "Mirrored and upside down",
  5: "Mirrored and turned left",
  6: "Turned right (90°)",
  7: "Mirrored and turned right",
  8: "Turned left (90°)",
};
const trim = (value: number, places = 2) => String(Math.round(value * 10 ** places) / 10 ** places);
/** "2024:03:15 14:22:10" becomes "2024-03-15 14:22:10". */
const dateText = (value: string) => value.replace(/^(\d{4}):(\d{2}):(\d{2})/, "$1-$2-$3");
export function parseExif(tiff: Uint8Array): PhotoDetails {
  const empty: PhotoDetails = { sections: [], location: null };
  if (tiff.length < 14) return empty;
  const order = ascii(tiff, 0, 2);
  if (order !== "II" && order !== "MM") return empty;
  const little = order === "II";
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const main = readIfd(tiff, view, little, view.getUint32(4, little));
  const pointer = (tag: number) => {
    const value = main.get(tag);
    return typeof value === "object" ? readIfd(tiff, view, little, value[0] ?? 0) : new Map<number, ExifValue>();
  };
  const exif = pointer(0x8769),
    gps = pointer(0x8825);
  const text = (tags: Map<number, ExifValue>, tag: number) => {
    const value = tags.get(tag);
    return typeof value === "string" ? value : "";
  };
  const number = (tags: Map<number, ExifValue>, tag: number) => {
    const value = tags.get(tag);
    return typeof value === "object" ? value[0] : undefined;
  };
  const sections: PhotoDetails["sections"] = [];
  const add = (title: string, rows: [string, string | undefined][]) => {
    const kept = rows.flatMap(([label, value]) => (value ? [{ label, value }] : []));
    if (kept.length) sections.push({ title, rows: kept });
  };
  const exposure = number(exif, 0x829a),
    aperture = number(exif, 0x829d),
    focal = number(exif, 0x920a),
    focal35 = number(exif, 0xa405),
    flash = number(exif, 0x9209),
    bias = number(exif, 0x9204),
    wide = number(exif, 0xa002),
    tall = number(exif, 0xa003),
    turned = number(main, 0x0112);
  add("Camera", [
    ["Camera maker", text(main, 0x010f)],
    ["Camera model", text(main, 0x0110)],
    ["Lens", text(exif, 0xa434)],
    ["Software", text(main, 0x0131)],
  ]);
  add("Date and time", [
    ["Taken", dateText(text(exif, 0x9003)) + (text(exif, 0x9011) ? ` (UTC${text(exif, 0x9011)})` : "")],
    ["Last changed", dateText(text(main, 0x0132))],
  ]);
  add("Camera settings", [
    ["Shutter speed", exposure ? (exposure < 1 ? `1/${Math.round(1 / exposure)} s` : `${trim(exposure, 1)} s`) : undefined],
    ["Aperture", aperture ? `f/${trim(aperture, 1)}` : undefined],
    ["ISO", number(exif, 0x8827) ? String(number(exif, 0x8827)) : undefined],
    ["Focal length", focal ? `${trim(focal, 1)} mm${focal35 ? ` (${focal35} mm in 35 mm terms)` : ""}` : undefined],
    ["Exposure adjustment", bias ? `${bias > 0 ? "+" : ""}${trim(bias)} EV` : undefined],
    ["Flash", flash === undefined ? undefined : flash & 1 ? "Fired" : "Did not fire"],
  ]);
  add("Picture", [
    ["Size when taken", wide && tall ? `${wide} × ${tall} px` : undefined],
    ["Stored turned", turned && turned !== 1 ? ORIENTATIONS[turned] : undefined],
    ["Description", text(main, 0x010e)],
    ["Author", text(main, 0x013b)],
    ["Copyright", text(main, 0x8298)],
  ]);
  const degrees = (tag: number, ref: number) => {
    const parts = gps.get(tag);
    if (typeof parts !== "object" || parts.length < 3) return null;
    const value = (parts[0] ?? 0) + (parts[1] ?? 0) / 60 + (parts[2] ?? 0) / 3600;
    return /^[SW]/i.test(text(gps, ref)) ? -value : value;
  };
  const latitude = degrees(2, 1),
    longitude = degrees(4, 3);
  const located =
    latitude !== null && longitude !== null && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 && (latitude !== 0 || longitude !== 0);
  const location = located ? { latitude: Number(latitude.toFixed(6)), longitude: Number(longitude.toFixed(6)) } : null;
  const altitude = number(gps, 6);
  if (location)
    add("Location", [
      ["Latitude", `${Math.abs(location.latitude).toFixed(6)}° ${location.latitude < 0 ? "S" : "N"}`],
      ["Longitude", `${Math.abs(location.longitude).toFixed(6)}° ${location.longitude < 0 ? "W" : "E"}`],
      ["Height", altitude === undefined ? undefined : `${trim(number(gps, 5) === 1 ? -altitude : altitude, 1)} m`],
    ]);
  return { sections, location };
}
/** Every hidden detail found in a photo file. */
export function readPhotoDetails(bytes: Uint8Array): PhotoDetails & { format: PhotoFormat } {
  if (bytes.length > MAX_EXIF_BYTES) throw new Error("Choose a photo smaller than 30 MB.");
  const format = photoFormat(bytes);
  const block = findExif(bytes);
  return { format, ...(block ? parseExif(block) : { sections: [], location: null }) };
}
/** The details as plain text, for copying. */
export function detailsText(details: PhotoDetails): string {
  return details.sections
    .map((section) => `${section.title}\n${section.rows.map((row) => `${row.label}: ${row.value}`).join("\n")}`)
    .join("\n\n");
}
