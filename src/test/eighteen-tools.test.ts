import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";

import {
  base64ToBytes,
  cleanLines,
  convertCase,
  decodeBase64,
  decodeUrl,
  DEFAULT_LINES,
  diffLines,
  encodeBase64,
  encodeUrl,
  formatJson,
  hashAll,
  loremIpsum,
  md5,
  sameHash,
  sniffFile,
} from "@/components/tools/text-tools/engine";
import {
  DEFAULT_NUMBERS,
  labelPoint,
  numberPdf,
  pageLabel,
  pagesToKeep,
  removePdfPages,
  rotatePdf,
  toRanges,
} from "@/components/tools/pdf-tools/engine";
import { flipPixels, invertPixels, tonePixels } from "@/components/tools/image-adjust/engine";
import { readExif, removeMetadata } from "@/components/tools/metadata-remover/engine";
import {
  ageOn,
  clockLabel,
  dateDifference,
  discountTotals,
  offsetLabel,
  timeInZone,
  wallTimeToInstant,
  zoneOffset,
} from "@/components/tools/everyday-calculators/engine";

const text = (value: string) => new TextEncoder().encode(value);

describe("JSON Formatter", () => {
  it("formats, minifies and sorts keys", () => {
    expect(formatJson('{"b":1,"a":[1,2]}')).toBe('{\n  "b": 1,\n  "a": [\n    1,\n    2\n  ]\n}');
    expect(formatJson('{ "b": 1, "a": [1, 2] }', "min")).toBe('{"b":1,"a":[1,2]}');
    expect(formatJson('{"b":1,"a":{"d":1,"c":2}}', "min", true)).toBe('{"a":{"c":2,"d":1},"b":1}');
    expect(formatJson('{"a":1}', "tab")).toBe('{\n\t"a": 1\n}');
  });
  it("rejects invalid JSON with a plain message", () => {
    expect(() => formatJson('{"a":1,}')).toThrow(/not valid JSON/);
    expect(() => formatJson("  ")).toThrow(/Paste some JSON/);
  });
});

describe("Base64 Encoder and Decoder", () => {
  it("round-trips text including accents and emoji", () => {
    expect(encodeBase64("Hello, world!")).toBe("SGVsbG8sIHdvcmxkIQ==");
    expect(decodeBase64("SGVsbG8sIHdvcmxkIQ==")).toBe("Hello, world!");
    expect(decodeBase64(encodeBase64("São Paulo 🎉"))).toBe("São Paulo 🎉");
  });
  it("supports URL-safe output, missing padding and data URLs", () => {
    expect(encodeBase64("??>>", true)).toBe("Pz8-Pg");
    expect(decodeBase64("Pz8-Pg")).toBe("??>>");
    const { bytes, mime } = base64ToBytes("data:image/png;base64,iVBORw0KGgo=");
    expect(mime).toBe("image/png");
    expect(sniffFile(bytes)).toEqual({ mime: "image/png", extension: "png" });
  });
  it("rejects text that is not Base64", () => {
    expect(() => decodeBase64("not base64!")).toThrow(/not valid Base64/);
    expect(() => decodeBase64("iVBORw0KGgo=")).toThrow(/holds a file/);
  });
});

describe("URL Encoder and Decoder", () => {
  it("encodes one value or keeps a whole link's structure", () => {
    expect(encodeUrl("a b&c=d/é")).toBe("a%20b%26c%3Dd%2F%C3%A9");
    expect(encodeUrl("https://example.com/a b?q=é", "full")).toBe("https://example.com/a%20b?q=%C3%A9");
  });
  it("decodes, optionally treating + as a space", () => {
    expect(decodeUrl("a%20b%26c")).toBe("a b&c");
    expect(decodeUrl("a+b", true)).toBe("a b");
    expect(decodeUrl("a+b")).toBe("a+b");
    expect(() => decodeUrl("100%")).toThrow(/incomplete % code/);
  });
});

describe("Hash Generator", () => {
  it("matches published MD5 values", () => {
    expect(md5(text(""))).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(md5(text("abc"))).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(md5(text("The quick brown fox jumps over the lazy dog"))).toBe(
      "9e107d9d372bb6826bd81d3542a419d6",
    );
    expect(md5(text("a".repeat(1000)))).toBe("cabe45dcc9ae5b66ba86600cca6b8ba8");
  });
  it("matches published SHA values", async () => {
    const hashes = await hashAll(text("abc"));
    expect(hashes["SHA-1"]).toBe("a9993e364706816aba3e25717850c26c9cd0d89d");
    expect(hashes["SHA-256"]).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
    expect(hashes["SHA-512"]).toMatch(/^ddaf35a193617abacc417349ae204131/);
  });
  it("compares hashes ignoring case and spaces", () => {
    expect(sameHash("AB CD", "abcd")).toBe(true);
    expect(sameHash("", "")).toBe(false);
    expect(sameHash("abcd", "abce")).toBe(false);
  });
});

describe("Case Converter", () => {
  it("converts to each case", () => {
    expect(convertCase("hello World", "upper")).toBe("HELLO WORLD");
    expect(convertCase("Hello WORLD", "lower")).toBe("hello world");
    expect(convertCase("the quick brown fox's den", "title")).toBe("The Quick Brown Fox's Den");
    expect(convertCase("HELLO THERE. HOW ARE YOU? fine", "sentence")).toBe(
      "Hello there. How are you? Fine",
    );
    expect(convertCase("Hello big world", "camel")).toBe("helloBigWorld");
    expect(convertCase("hello big-world", "pascal")).toBe("HelloBigWorld");
    expect(convertCase("helloBigWorld", "snake")).toBe("hello_big_world");
    expect(convertCase("Hello Big World", "kebab")).toBe("hello-big-world");
    expect(convertCase("hello big world", "constant")).toBe("HELLO_BIG_WORLD");
  });
  it("keeps lines separate", () => {
    expect(convertCase("first name\nlast name", "snake")).toBe("first_name\nlast_name");
  });
});

describe("Text Compare", () => {
  it("marks added, removed and unchanged lines", () => {
    const result = diffLines("a\nb\nc", "a\nc\nd");
    expect(result.rows.map((row) => `${row.type}:${row.text}`)).toEqual([
      "same:a",
      "removed:b",
      "same:c",
      "added:d",
    ]);
    expect([result.added, result.removed, result.same]).toEqual([1, 1, 2]);
  });
  it("can ignore case and spacing", () => {
    expect(diffLines("Hello  World", "hello world").removed).toBe(1);
    const relaxed = diffLines("Hello  World ", "hello world", { ignoreCase: true, ignoreSpacing: true });
    expect([relaxed.added, relaxed.removed]).toEqual([0, 0]);
  });
});

describe("Lorem Ipsum Generator", () => {
  it("makes the requested amount", () => {
    expect(loremIpsum("words", 12).split(" ")).toHaveLength(12);
    expect(loremIpsum("paragraphs", 3).split("\n\n")).toHaveLength(3);
    expect(loremIpsum("sentences", 5).match(/\./g)).toHaveLength(5);
  });
  it("starts with the classic opening only when asked, and repeats for the same seed", () => {
    expect(loremIpsum("paragraphs", 1)).toMatch(/^Lorem ipsum dolor sit amet, consectetur adipiscing elit\./);
    expect(loremIpsum("sentences", 2, false, 7)).toBe(loremIpsum("sentences", 2, false, 7));
    expect(loremIpsum("sentences", 2, false, 7)).not.toBe(loremIpsum("sentences", 2, false, 8));
    expect(() => loremIpsum("paragraphs", 51)).toThrow(/1 to 50/);
  });
});

describe("Duplicate Line Remover", () => {
  it("keeps the first of each line and counts what was removed", () => {
    const result = cleanLines("b\na\n b \n\na", DEFAULT_LINES);
    expect(result.output).toBe("b\na");
    expect([result.total, result.kept, result.duplicates]).toEqual([5, 2, 2]);
  });
  it("can ignore case and sort, with numbers by value", () => {
    expect(cleanLines("Anna\nanna\nBob", { ...DEFAULT_LINES, ignoreCase: true }).output).toBe("Anna\nBob");
    expect(cleanLines("item 10\nitem 2\nitem 1", { ...DEFAULT_LINES, sort: "az" }).output).toBe(
      "item 1\nitem 2\nitem 10",
    );
    expect(cleanLines("a\nb", { ...DEFAULT_LINES, sort: "za" }).output).toBe("b\na");
  });
});

async function samplePdf(pages: number) {
  const pdf = await PDFDocument.create();
  for (let i = 0; i < pages; i++) pdf.addPage([200 + i, 300]);
  return pdf.save();
}

describe("Rotate PDF", () => {
  it("turns only the chosen pages and adds to an existing turn", async () => {
    const once = await rotatePdf(await samplePdf(3), [1, 3], 90);
    const twice = await PDFDocument.load(await rotatePdf(once, [1], 270));
    expect(twice.getPages().map((page) => page.getRotation().angle)).toEqual([0, 0, 90]);
    await expect(rotatePdf(await samplePdf(2), [3], 90)).rejects.toThrow(/1 to 2/);
  });
});

describe("Delete PDF Pages", () => {
  it("keeps the other pages in order", async () => {
    expect(pagesToKeep(5, [2, 4])).toEqual([1, 3, 5]);
    const out = await PDFDocument.load(await removePdfPages(await samplePdf(4), [2, 3]));
    expect(out.getPages().map((page) => page.getWidth())).toEqual([200, 203]);
  });
  it("refuses to remove nothing or everything", () => {
    expect(() => pagesToKeep(2, [])).toThrow(/at least one page to remove/);
    expect(() => pagesToKeep(2, [1, 2])).toThrow(/Keep at least one page/);
    expect(() => pagesToKeep(2, [3])).toThrow(/1 to 2/);
  });
  it("writes page lists as ranges", () => {
    expect(toRanges([5, 1, 2, 3, 3])).toBe("1-3, 5");
  });
});

describe("Add Page Numbers to PDF", () => {
  it("words the label four ways", () => {
    expect(pageLabel("n", 3, 10)).toBe("3");
    expect(pageLabel("n-of-total", 3, 10)).toBe("3 of 10");
    expect(pageLabel("page-n", 3, 10)).toBe("Page 3");
    expect(pageLabel("page-n-of-total", 3, 10)).toBe("Page 3 of 10");
  });
  it("places the label in each corner", () => {
    expect(labelPoint("bottom-center", 600, 800, 20, 10, 30)).toEqual({ x: 290, y: 30 });
    expect(labelPoint("bottom-right", 600, 800, 20, 10, 30)).toEqual({ x: 550, y: 30 });
    expect(labelPoint("top-left", 600, 800, 20, 10, 30)).toEqual({ x: 30, y: 760 });
  });
  it("keeps every page and rejects unusable settings", async () => {
    const out = await PDFDocument.load(await numberPdf(await samplePdf(3), { ...DEFAULT_NUMBERS, skipFirst: true }));
    expect(out.getPageCount()).toBe(3);
    await expect(numberPdf(await samplePdf(1), { ...DEFAULT_NUMBERS, size: 2 })).rejects.toThrow(/6 to 48/);
    await expect(numberPdf(await samplePdf(1), { ...DEFAULT_NUMBERS, skipFirst: true })).rejects.toThrow(
      /no page left/,
    );
  });
});

describe("image adjustments", () => {
  it("turns a color grey, sepia or pure black and white, leaving transparency alone", () => {
    const grey = new Uint8ClampedArray([255, 0, 0, 128]);
    tonePixels(grey, "grayscale");
    expect([...grey]).toEqual([76, 76, 76, 128]);
    const half = new Uint8ClampedArray([255, 0, 0, 255]);
    tonePixels(half, "grayscale", 0);
    expect([...half]).toEqual([255, 0, 0, 255]);
    const hard = new Uint8ClampedArray([200, 200, 200, 255, 50, 50, 50, 255]);
    tonePixels(hard, "black-white", 100, 128);
    expect([...hard]).toEqual([255, 255, 255, 255, 0, 0, 0, 255]);
    const sepia = new Uint8ClampedArray([100, 100, 100, 255]);
    tonePixels(sepia, "sepia");
    expect(sepia[0]).toBeGreaterThan(sepia[2] ?? 0);
  });
  it("inverts colors and gives the original back when done twice", () => {
    const pixels = new Uint8ClampedArray([0, 100, 255, 40]);
    invertPixels(pixels);
    expect([...pixels]).toEqual([255, 155, 0, 40]);
    invertPixels(pixels);
    expect([...pixels]).toEqual([0, 100, 255, 40]);
  });
  it("mirrors and flips pixels", () => {
    // 2 × 2 image with pixels 1 2 / 3 4 in the red channel.
    const data = new Uint8ClampedArray([1, 0, 0, 255, 2, 0, 0, 255, 3, 0, 0, 255, 4, 0, 0, 255]);
    const reds = (pixels: Uint8ClampedArray) => [pixels[0], pixels[4], pixels[8], pixels[12]];
    expect(reds(flipPixels(data, 2, 2, true, false))).toEqual([2, 1, 4, 3]);
    expect(reds(flipPixels(data, 2, 2, false, true))).toEqual([3, 4, 1, 2]);
    expect(reds(flipPixels(data, 2, 2, true, true))).toEqual([4, 3, 2, 1]);
  });
});

function exifBlock(orientation: number, withGps: boolean): number[] {
  const entries = [
    [0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, orientation, 0x00, 0x00],
    ...(withGps ? [[0x88, 0x25, 0x00, 0x04, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x1a]] : []),
  ];
  return [0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, 0x00, entries.length, ...entries.flat(), 0, 0, 0, 0];
}
function segment(marker: number, body: number[]): number[] {
  const length = body.length + 2;
  return [0xff, marker, length >> 8, length & 0xff, ...body];
}
const chars = (value: string) => [...value].map((c) => c.charCodeAt(0));

describe("Photo Metadata Remover", () => {
  const picture = [0xff, 0xda, 0x00, 0x02, 1, 2, 3, 0xff, 0xd9];
  const jfif = segment(0xe0, [...chars("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  it("removes EXIF, GPS, XMP and comments from a JPG and keeps the picture data", () => {
    const jpg = new Uint8Array([
      0xff, 0xd8,
      ...jfif,
      ...segment(0xe1, [...chars("Exif\0\0"), ...exifBlock(1, true)]),
      ...segment(0xe1, chars("http://ns.adobe.com/xap/1.0/\0<x/>")),
      ...segment(0xfe, chars("made with a camera")),
      ...picture,
    ]);
    const result = removeMetadata(jpg);
    expect(result.hadLocation).toBe(true);
    expect(result.removed.map((item) => item.label)).toEqual([
      "Camera, date and location details (EXIF)",
      "Editing details (XMP)",
      "Comments",
    ]);
    expect([...result.bytes]).toEqual([0xff, 0xd8, ...jfif, ...picture]);
  });
  it("keeps only which way up a turned JPG is", () => {
    const jpg = new Uint8Array([
      0xff, 0xd8,
      ...segment(0xe1, [...chars("Exif\0\0"), ...exifBlock(6, true)]),
      ...picture,
    ]);
    const result = removeMetadata(jpg);
    const kept = result.bytes.subarray(2, result.bytes.length - picture.length);
    expect(kept.length).toBe(36);
    expect(readExif(kept.subarray(10))).toEqual({ orientation: 6, hasLocation: false });
  });
  it("removes text and date chunks from a PNG", () => {
    const chunk = (type: string, data: number[]) => [0, 0, 0, data.length, ...chars(type), ...data, 0, 0, 0, 0];
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const header = chunk("IHDR", [0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]);
    const pixels = chunk("IDAT", [1, 2, 3]);
    const end = chunk("IEND", []);
    const png = new Uint8Array([
      ...signature,
      ...header,
      ...chunk("tEXt", chars("Software\0Camera")),
      ...chunk("tIME", [7, 230, 1, 1, 0, 0, 0]),
      ...pixels,
      ...end,
    ]);
    const result = removeMetadata(png);
    expect([...result.bytes]).toEqual([...signature, ...header, ...pixels, ...end]);
    expect(result.removed).toHaveLength(2);
    expect(result.hadLocation).toBe(false);
  });
  it("removes EXIF from a WebP and corrects the file's size and marks", () => {
    const chunk = (type: string, data: number[]) => [
      ...chars(type), data.length, 0, 0, 0, ...data, ...(data.length % 2 ? [0] : []),
    ];
    const summary = chunk("VP8X", [0x08, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const image = chunk("VP8 ", [9, 9, 9]);
    const exif = chunk("EXIF", exifBlock(1, true));
    const body = [...summary, ...image, ...exif];
    const webp = new Uint8Array([...chars("RIFF"), body.length + 4, 0, 0, 0, ...chars("WEBP"), ...body]);
    const result = removeMetadata(webp);
    expect(result.hadLocation).toBe(true);
    expect(result.bytes.length).toBe(12 + summary.length + image.length);
    expect(new DataView(result.bytes.buffer).getUint32(4, true)).toBe(result.bytes.length - 8);
    expect(result.bytes[20]).toBe(0);
  });
  it("reports a clean photo and rejects other files", () => {
    expect(removeMetadata(new Uint8Array([0xff, 0xd8, ...jfif, ...picture])).removed).toEqual([]);
    expect(() => removeMetadata(text("hello"))).toThrow(/JPG, PNG or WebP/);
  });
});

describe("Discount Calculator", () => {
  it("works out 30% off 85 plus 8% tax", () => {
    expect(discountTotals({ price: 85, discount: 30, tax: 8 })).toEqual({
      original: 85,
      saved: 25.5,
      afterDiscount: 59.5,
      taxAmount: 4.76,
      total: 64.26,
      effectiveDiscount: 30,
    });
  });
  it("takes a second discount from the reduced price and multiplies by quantity", () => {
    const result = discountTotals({ price: 100, discount: 20, extraDiscount: 10, quantity: 2 });
    expect(result.afterDiscount).toBe(144);
    expect(result.effectiveDiscount).toBe(28);
    expect(result.total).toBe(144);
  });
  it("rejects impossible numbers", () => {
    expect(() => discountTotals({ price: -1, discount: 10 })).toThrow(/price/);
    expect(() => discountTotals({ price: 10, discount: 101 })).toThrow(/0 to 100/);
    expect(() => discountTotals({ price: 10, discount: 10, quantity: 1.5 })).toThrow(/whole quantity/);
  });
});

describe("Date Difference and Age Calculator", () => {
  it("counts calendar time, total days and weekdays", () => {
    const result = dateDifference("2024-01-31", "2024-03-01");
    expect([result.years, result.months, result.days]).toEqual([0, 1, 1]);
    expect(result.totalDays).toBe(30);
    // Monday 1 January to Monday 8 January 2024: five weekdays and a weekend.
    const week = dateDifference("2024-01-01", "2024-01-08");
    expect([week.totalDays, week.weekdays, week.weekendDays, week.weeks]).toEqual([7, 5, 2, 1]);
    expect(dateDifference("2024-01-01", "2024-01-01", true).totalDays).toBe(1);
  });
  it("handles leap years and dates in either order", () => {
    expect(dateDifference("2024-02-28", "2024-03-01").totalDays).toBe(2);
    expect(dateDifference("2023-02-28", "2023-03-01").totalDays).toBe(1);
    const back = dateDifference("2025-01-01", "2024-01-01");
    expect([back.reversed, back.years, back.totalDays]).toEqual([true, 1, 366]);
    expect(() => dateDifference("2024-02-30", "2024-03-01")).toThrow(/valid date/);
  });
  it("works out an age and the next birthday", () => {
    const age = ageOn("1990-06-15", "2024-06-14");
    expect([age.years, age.months, age.days]).toEqual([33, 11, 30]);
    expect(age.nextBirthdayIn).toBe(1);
    expect(ageOn("1990-06-15", "2024-06-15").nextBirthdayIn).toBe(0);
    expect(ageOn("2000-02-29", "2023-01-01").nextBirthday).toBe("2023-02-28");
    expect(() => ageOn("2025-01-01", "2024-01-01")).toThrow(/on or before/);
  });
});

describe("Time Zone Converter", () => {
  it("converts a winter and a summer time between New York and London", () => {
    const winter = wallTimeToInstant("2024-01-15", "09:00", "America/New_York");
    expect(new Date(winter).toISOString()).toBe("2024-01-15T14:00:00.000Z");
    expect(timeInZone(winter, "Europe/London", "2024-01-15", false).time).toBe("14:00");
    const summer = wallTimeToInstant("2024-07-15", "09:00", "America/New_York");
    expect(new Date(summer).toISOString()).toBe("2024-07-15T13:00:00.000Z");
    expect(zoneOffset(summer, "America/New_York")).toBe(-240);
  });
  it("reports the next day, the offset and working hours", () => {
    const instant = wallTimeToInstant("2024-01-15", "20:00", "America/New_York");
    const tokyo = timeInZone(instant, "Asia/Tokyo", "2024-01-15");
    expect([tokyo.time, tokyo.date, tokyo.dayShift, tokyo.offset, tokyo.working]).toEqual([
      "10:00 AM",
      "2024-01-16",
      1,
      "UTC+9",
      true,
    ]);
    expect(timeInZone(instant, "Asia/Kolkata", "2024-01-15").offset).toBe("UTC+5:30");
    expect(timeInZone(instant, "America/New_York", "2024-01-15").working).toBe(false);
  });
  it("labels clocks and offsets", () => {
    expect(clockLabel(0, 5, true)).toBe("12:05 AM");
    expect(clockLabel(13, 0, true)).toBe("1:00 PM");
    expect(clockLabel(13, 0, false)).toBe("13:00");
    expect(offsetLabel(0)).toBe("UTC");
    expect(offsetLabel(-300)).toBe("UTC−5");
    expect(() => wallTimeToInstant("2024-01-15", "25:00", "UTC")).toThrow(/valid time/);
  });
});
