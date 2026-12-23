/** Pure text helpers shared by the text and data tools. Nothing here touches the network. */

export const MAX_TEXT = 2_000_000;
function checkLength(value: string) {
  if (value.length > MAX_TEXT) throw new Error("This text is too long. Use up to 2 million characters.");
}

// ───────────── JSON ─────────────
export type JsonIndent = "2" | "4" | "tab" | "min";
function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) out[key] = sortValue(source[key]);
    return out;
  }
  return value;
}
/** Line and column of a character position, both starting at 1. */
export function lineAndColumn(text: string, position: number): { line: number; column: number } {
  const before = text.slice(0, Math.max(0, position));
  const line = before.split("\n").length;
  return { line, column: before.length - before.lastIndexOf("\n") };
}
export function formatJson(input: string, indent: JsonIndent = "2", sortKeys = false): string {
  checkLength(input);
  if (!input.trim()) throw new Error("Paste some JSON to format.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    const match = /position (\d+)/.exec(message);
    if (match) {
      const { line, column } = lineAndColumn(input, Number(match[1]));
      throw new Error(`This is not valid JSON. Check line ${line}, column ${column}.`);
    }
    throw new Error("This is not valid JSON. Check for missing quotes, commas or brackets.");
  }
  const value = sortKeys ? sortValue(parsed) : parsed;
  return JSON.stringify(value, null, indent === "min" ? 0 : indent === "tab" ? "\t" : Number(indent));
}

// ───────────── Base64 ─────────────
export function bytesToBase64(bytes: Uint8Array, urlSafe = false): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const out = btoa(binary);
  return urlSafe ? out.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : out;
}
export function encodeBase64(text: string, urlSafe = false): string {
  checkLength(text);
  return bytesToBase64(new TextEncoder().encode(text), urlSafe);
}
/** Accepts standard or URL-safe Base64, with or without padding, and data URLs. */
export function base64ToBytes(value: string): { bytes: Uint8Array; mime: string } {
  checkLength(value);
  let body = value.trim();
  let mime = "";
  const dataUrl = /^data:([^;,]*)(?:;[^,]*)?;base64,/i.exec(body);
  if (dataUrl) {
    mime = dataUrl[1] ?? "";
    body = body.slice(dataUrl[0].length);
  }
  body = body.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  if (!body) throw new Error("Paste some Base64 to decode.");
  if (!/^[A-Za-z0-9+/]+$/.test(body) || body.length % 4 === 1)
    throw new Error("This is not valid Base64. It may be incomplete or contain other characters.");
  const binary = atob(body + "=".repeat((4 - (body.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return { bytes, mime };
}
export function decodeBase64(value: string): string {
  const { bytes } = base64ToBytes(value);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("This Base64 holds a file, not text.");
  }
}
/** Recognises common files inside decoded Base64 so they can be saved with the right ending. */
export function sniffFile(bytes: Uint8Array): { mime: string; extension: string } | null {
  const starts = (...sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts(0x89, 0x50, 0x4e, 0x47)) return { mime: "image/png", extension: "png" };
  if (starts(0xff, 0xd8, 0xff)) return { mime: "image/jpeg", extension: "jpg" };
  if (starts(0x47, 0x49, 0x46, 0x38)) return { mime: "image/gif", extension: "gif" };
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45)
    return { mime: "image/webp", extension: "webp" };
  if (starts(0x25, 0x50, 0x44, 0x46)) return { mime: "application/pdf", extension: "pdf" };
  return null;
}

// ───────────── URL ─────────────
export type UrlScope = "component" | "full";
export function encodeUrl(text: string, scope: UrlScope = "component"): string {
  checkLength(text);
  try {
    return scope === "full" ? encodeURI(text) : encodeURIComponent(text);
  } catch {
    throw new Error("This text contains a broken character and cannot be encoded.");
  }
}
export function decodeUrl(text: string, plusAsSpace = false): string {
  checkLength(text);
  try {
    return decodeURIComponent(plusAsSpace ? text.replace(/\+/g, " ") : text);
  } catch {
    throw new Error("This text has an incomplete % code. Check that every % is followed by two characters.");
  }
}

// ───────────── Case ─────────────
export type TextCase =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant";
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
function words(line: string): string[] {
  return line
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}
export function convertCase(text: string, mode: TextCase): string {
  checkLength(text);
  switch (mode) {
    case "upper":
      return text.toUpperCase();
    case "lower":
      return text.toLowerCase();
    case "title":
      return text.toLowerCase().replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
    case "sentence":
      return text.toLowerCase().replace(/(^\s*|[.!?]\s+|\n\s*)(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
    default:
      return text
        .split("\n")
        .map((line) => {
          const parts = words(line);
          if (mode === "camel")
            return parts.map((w, i) => (i ? capital(w) : w.toLowerCase())).join("");
          if (mode === "pascal") return parts.map(capital).join("");
          if (mode === "snake") return parts.map((w) => w.toLowerCase()).join("_");
          if (mode === "kebab") return parts.map((w) => w.toLowerCase()).join("-");
          return parts.map((w) => w.toUpperCase()).join("_");
        })
        .join("\n");
  }
}

// ───────────── Compare ─────────────
export const MAX_DIFF_LINES = 1500;
export interface DiffRow {
  type: "same" | "added" | "removed";
  text: string;
  /** Line number in the first text (same, removed) and the second (same, added). */
  left?: number;
  right?: number;
}
export function diffLines(
  first: string,
  second: string,
  options: { ignoreCase?: boolean; ignoreSpacing?: boolean } = {},
): { rows: DiffRow[]; added: number; removed: number; same: number } {
  const a = first.split(/\r?\n/),
    b = second.split(/\r?\n/);
  if (a.length > MAX_DIFF_LINES || b.length > MAX_DIFF_LINES)
    throw new Error(`Compare up to ${MAX_DIFF_LINES} lines in each text.`);
  const key = (line: string) => {
    let out = options.ignoreSpacing ? line.trim().replace(/\s+/g, " ") : line;
    if (options.ignoreCase) out = out.toLowerCase();
    return out;
  };
  const ka = a.map(key),
    kb = b.map(key);
  const n = a.length,
    m = b.length,
    width = m + 1;
  // Longest common run of lines, filled from the end so it can be read forwards.
  const table = new Uint16Array((n + 1) * width);
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i * width + j] =
        ka[i] === kb[j]
          ? (table[(i + 1) * width + j + 1] ?? 0) + 1
          : Math.max(table[(i + 1) * width + j] ?? 0, table[i * width + j + 1] ?? 0);
  const rows: DiffRow[] = [];
  let i = 0,
    j = 0,
    added = 0,
    removed = 0,
    same = 0;
  while (i < n || j < m) {
    if (i < n && j < m && ka[i] === kb[j]) {
      rows.push({ type: "same", text: b[j] ?? "", left: i + 1, right: j + 1 });
      same++;
      i++;
      j++;
    } else if (j < m && (i >= n || (table[i * width + j + 1] ?? 0) > (table[(i + 1) * width + j] ?? 0))) {
      rows.push({ type: "added", text: b[j] ?? "", right: j + 1 });
      added++;
      j++;
    } else {
      rows.push({ type: "removed", text: a[i] ?? "", left: i + 1 });
      removed++;
      i++;
    }
  }
  return { rows, added, removed, same };
}

// ───────────── Placeholder text ─────────────
const LOREM =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(
    " ",
  );
const OPENING = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";
export type LoremUnit = "paragraphs" | "sentences" | "words";
export const LOREM_LIMITS: Record<LoremUnit, number> = { paragraphs: 50, sentences: 200, words: 2000 };
/** Small repeatable generator so the same seed always gives the same text. */
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function loremIpsum(unit: LoremUnit, count: number, startWithLorem = true, seed = 1): string {
  if (!Number.isInteger(count) || count < 1 || count > LOREM_LIMITS[unit])
    throw new Error(`Choose 1 to ${LOREM_LIMITS[unit]} ${unit}.`);
  const next = random(seed);
  const word = () => LOREM[Math.floor(next() * LOREM.length)] ?? "lorem";
  const sentence = (first: boolean) => {
    if (first && startWithLorem) return `${OPENING}.`;
    const length = 6 + Math.floor(next() * 9);
    const parts = Array.from({ length }, word);
    const comma = length > 9 ? 3 + Math.floor(next() * 4) : -1;
    const text = parts.map((w, i) => (i === comma ? `${w},` : w)).join(" ");
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
  };
  if (unit === "words") {
    const opening = startWithLorem ? OPENING.toLowerCase().replace(/,/g, "").split(" ") : [];
    const list = [...opening.slice(0, count)];
    while (list.length < count) list.push(word());
    const text = list.join(" ");
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
  }
  if (unit === "sentences")
    return Array.from({ length: count }, (_, i) => sentence(i === 0)).join(" ");
  return Array.from({ length: count }, (_, p) =>
    Array.from({ length: 4 + Math.floor(next() * 4) }, (_, s) => sentence(p === 0 && s === 0)).join(" "),
  ).join("\n\n");
}

// ───────────── Lines ─────────────
export type LineSort = "none" | "az" | "za" | "short" | "long";
export interface LineOptions {
  removeDuplicates: boolean;
  ignoreCase: boolean;
  trim: boolean;
  removeEmpty: boolean;
  sort: LineSort;
}
export const DEFAULT_LINES: LineOptions = {
  removeDuplicates: true,
  ignoreCase: false,
  trim: true,
  removeEmpty: true,
  sort: "none",
};
export function cleanLines(
  text: string,
  o: LineOptions,
): { output: string; total: number; kept: number; duplicates: number } {
  checkLength(text);
  const all = text ? text.split(/\r?\n/) : [];
  let lines = o.trim ? all.map((line) => line.trim()) : [...all];
  if (o.removeEmpty) lines = lines.filter((line) => line.trim() !== "");
  let duplicates = 0;
  if (o.removeDuplicates) {
    const seen = new Set<string>();
    lines = lines.filter((line) => {
      const key = o.ignoreCase ? line.toLowerCase() : line;
      if (seen.has(key)) {
        duplicates++;
        return false;
      }
      seen.add(key);
      return true;
    });
  }
  const compare = (a: string, b: string) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }) || a.localeCompare(b);
  if (o.sort === "az") lines.sort(compare);
  if (o.sort === "za") lines.sort((a, b) => compare(b, a));
  if (o.sort === "short") lines.sort((a, b) => a.length - b.length);
  if (o.sort === "long") lines.sort((a, b) => b.length - a.length);
  return { output: lines.join("\n"), total: all.length, kept: lines.length, duplicates };
}

// ───────────── Hashes ─────────────
export type HashName = "MD5" | "SHA-1" | "SHA-256" | "SHA-512";
export const HASHES: HashName[] = ["MD5", "SHA-1", "SHA-256", "SHA-512"];
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const MD5_SHIFT = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
/** MD5 is not offered by browsers, so it is worked out here. Checksums only, never for security. */
export function md5(input: Uint8Array): string {
  const length = input.length;
  const padded = new Uint8Array((((length + 8) >>> 6) + 1) * 64);
  padded.set(input);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, (length * 8) >>> 0, true);
  view.setUint32(padded.length - 4, Math.floor(length / 0x20000000), true);
  let a0 = 0x67452301,
    b0 = 0xefcdab89,
    c0 = 0x98badcfe,
    d0 = 0x10325476;
  for (let offset = 0; offset < padded.length; offset += 64) {
    let a = a0,
      b = b0,
      c = c0,
      d = d0;
    for (let i = 0; i < 64; i++) {
      let f: number, g: number;
      if (i < 16) {
        f = (b & c) | (~b & d);
        g = i;
      } else if (i < 32) {
        f = (d & b) | (~d & c);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        f = b ^ c ^ d;
        g = (3 * i + 5) % 16;
      } else {
        f = c ^ (b | ~d);
        g = (7 * i) % 16;
      }
      const sum = (a + f + (MD5_K[i] ?? 0) + view.getUint32(offset + g * 4, true)) >>> 0;
      const shift = MD5_SHIFT[(i >> 4) * 4 + (i % 4)] ?? 0;
      a = d;
      d = c;
      c = b;
      b = (b + ((sum << shift) | (sum >>> (32 - shift)))) >>> 0;
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }
  const out = new Uint8Array(16);
  const result = new DataView(out.buffer);
  [a0, b0, c0, d0].forEach((value, i) => result.setUint32(i * 4, value, true));
  return hex(out);
}
export async function hashBytes(bytes: Uint8Array, name: HashName): Promise<string> {
  if (name === "MD5") return md5(bytes);
  if (!globalThis.crypto?.subtle)
    throw new Error("Your browser cannot work out this hash here. Open the page over a secure connection.");
  return hex(new Uint8Array(await globalThis.crypto.subtle.digest(name, new Uint8Array(bytes))));
}
export async function hashAll(bytes: Uint8Array): Promise<Record<HashName, string>> {
  const values = await Promise.all(HASHES.map((name) => hashBytes(bytes, name)));
  return Object.fromEntries(HASHES.map((name, i) => [name, values[i] ?? ""])) as Record<HashName, string>;
}
/** Compares two hashes ignoring case and spacing. */
export function sameHash(a: string, b: string): boolean {
  const clean = (value: string) => value.replace(/\s+/g, "").toLowerCase();
  return clean(a) !== "" && clean(a) === clean(b);
}

// ───────────── CSV and JSON ─────────────
export type CsvDelimiter = "," | ";" | "\t" | "|";
export const MAX_TABLE_CHARS = 2_000_000;

/** Picks the separator that appears most often in the first line, outside quotes. */
export function detectDelimiter(text: string): CsvDelimiter {
  const counts: Record<CsvDelimiter, number> = { ",": 0, ";": 0, "\t": 0, "|": 0 };
  let quoted = false;
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    else if (!quoted && (char === "\n" || char === "\r")) break;
    else if (!quoted && (char === "," || char === ";" || char === "\t" || char === "|")) counts[char]++;
  }
  let best: CsvDelimiter = ",";
  for (const key of [";", "\t", "|"] as const) if (counts[key] > counts[best]) best = key;
  return best;
}

/** Reads CSV with quoted values, doubled quotes and line breaks inside quotes. */
export function parseCsv(text: string, delimiter: CsvDelimiter = ","): string[][] {
  const source = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [],
    value = "",
    quoted = false,
    wasQuoted = false;
  const endRow = () => {
    row.push(value);
    // A completely blank line is not a row.
    if (row.length > 1 || value !== "" || wasQuoted) rows.push(row);
    row = [];
    value = "";
    wasQuoted = false;
  };
  for (let i = 0; i < source.length; i++) {
    const char = source[i]!;
    if (quoted) {
      if (char !== '"') value += char;
      else if (source[i + 1] === '"') {
        value += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && value === "") {
      quoted = true;
      wasQuoted = true;
    } else if (char === delimiter) {
      row.push(value);
      value = "";
      wasQuoted = false;
    } else if (char === "\n") endRow();
    else if (char === "\r") {
      if (source[i + 1] === "\n") i++;
      endRow();
    } else value += char;
  }
  if (quoted) throw new Error("A quoted value is never closed. Check for a missing \" in your CSV.");
  if (value !== "" || row.length > 0 || wasQuoted) endRow();
  return rows;
}

const NUMBER = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?$/;
function typed(value: string): string | number | boolean | null {
  const trimmed = value.trim();
  if (trimmed === "") return value;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  // Long digit runs such as card or phone numbers lose precision as numbers, so they stay text.
  if (NUMBER.test(trimmed) && trimmed.replace(/\D/g, "").length <= 15) return Number(trimmed);
  return value;
}

export interface CsvToJsonOptions {
  delimiter?: CsvDelimiter | "auto";
  /** Use the first row as the property names. */
  header?: boolean;
  /** Turn numbers, true, false and null into real JSON values instead of text. */
  detectTypes?: boolean;
  indent?: JsonIndent;
}
export function csvToJson(text: string, options: CsvToJsonOptions = {}): string {
  const { delimiter = "auto", header = true, detectTypes = true, indent = "2" } = options;
  if (!text.trim()) throw new Error("Paste some CSV first.");
  if (text.length > MAX_TABLE_CHARS) throw new Error("That is too much text. Use up to 2 million characters.");
  const rows = parseCsv(text, delimiter === "auto" ? detectDelimiter(text) : delimiter);
  if (rows.length === 0) throw new Error("No rows were found in that CSV.");
  const cell = (value: string) => (detectTypes ? typed(value) : value);
  let data: unknown;
  if (header) {
    const seen = new Map<string, number>();
    const names = (rows[0] ?? []).map((raw, index) => {
      const base = raw.trim() || `column${index + 1}`;
      const count = (seen.get(base) ?? 0) + 1;
      seen.set(base, count);
      return count === 1 ? base : `${base}_${count}`;
    });
    data = rows.slice(1).map((row) => {
      const item: Record<string, unknown> = {};
      names.forEach((name, index) => {
        item[name] = cell(row[index] ?? "");
      });
      for (let index = names.length; index < row.length; index++)
        item[`column${index + 1}`] = cell(row[index] ?? "");
      return item;
    });
  } else data = rows.map((row) => row.map(cell));
  const space = indent === "min" ? undefined : indent === "tab" ? "\t" : Number(indent);
  return JSON.stringify(data, null, space);
}

function csvCell(value: unknown, delimiter: CsvDelimiter): string {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);
  return text.includes('"') || text.includes(delimiter) || /[\r\n]/.test(text) || /^\s|\s$/.test(text)
    ? `"${text.replaceAll('"', '""')}"`
    : text;
}
export interface JsonToCsvOptions {
  delimiter?: CsvDelimiter;
  /** Write the property names as the first row. */
  header?: boolean;
}
export function jsonToCsv(text: string, options: JsonToCsvOptions = {}): string {
  const { delimiter = ",", header = true } = options;
  if (!text.trim()) throw new Error("Paste some JSON first.");
  if (text.length > MAX_TABLE_CHARS) throw new Error("That is too much text. Use up to 2 million characters.");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This is not valid JSON. Check for a missing quote, comma or bracket.");
  }
  // One object becomes a one-row table.
  const list: unknown[] = Array.isArray(data) ? data : [data];
  if (list.length === 0) throw new Error("The JSON list is empty, so there are no rows to write.");
  const isRecord = (item: unknown): item is Record<string, unknown> =>
    typeof item === "object" && item !== null && !Array.isArray(item);
  const line = (cells: unknown[]) => cells.map((value) => csvCell(value, delimiter)).join(delimiter);
  if (list.every(isRecord)) {
    const columns: string[] = [];
    const known = new Set<string>();
    for (const item of list)
      for (const key of Object.keys(item))
        if (!known.has(key)) {
          known.add(key);
          columns.push(key);
        }
    if (columns.length === 0) throw new Error("The JSON objects have no properties to turn into columns.");
    const lines = list.map((item) => line(columns.map((key) => item[key])));
    return (header ? [line(columns), ...lines] : lines).join("\r\n");
  }
  if (list.every((item) => Array.isArray(item))) return list.map((item) => line(item as unknown[])).join("\r\n");
  if (list.some((item) => typeof item === "object" && item !== null))
    throw new Error("Use a list of objects, such as [{\"name\":\"Ada\"}], or a list of rows.");
  return list.map((item) => line([item])).join("\r\n");
}
