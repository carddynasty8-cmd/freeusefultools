import { describe, expect, it } from "vitest";

import { tipTotals } from "@/components/tools/everyday-calculators/engine";
import {
  csvToJson,
  detectDelimiter,
  jsonToCsv,
  parseCsv,
} from "@/components/tools/text-tools/engine";
import { htmlToMarkdown, markdownToHtml } from "@/components/tools/text-tools/markdown";
import { fitCaption, outlineColor, wrapCaption } from "@/components/tools/meme-generator/engine";
import {
  areaRect,
  clampArea,
  redactPixels,
  redactScale,
} from "@/components/tools/image-redactor/engine";

describe("Tip and Bill Split Calculator", () => {
  it("works out the tip and the total", () => {
    expect(tipTotals({ bill: 60, tip: 20 })).toMatchObject({ tipAmount: 12, total: 72, share: 72 });
    expect(tipTotals({ bill: 45.5, tip: 0 })).toMatchObject({ tipAmount: 0, total: 45.5 });
  });
  it("splits evenly and rounds shares up so they cover the bill", () => {
    const result = tipTotals({ bill: 100, tip: 18, people: 3 });
    expect(result.total).toBe(118);
    expect(result.share).toBe(39.34);
    expect(result.share * 3).toBeGreaterThanOrEqual(result.total);
    expect(tipTotals({ bill: 100, tip: 20, people: 4 }).share).toBe(30);
  });
  it("adds the rounding difference to the tip", () => {
    expect(tipTotals({ bill: 47.3, tip: 15, rounding: "total" })).toMatchObject({
      total: 55,
      tipAmount: 7.7,
    });
    expect(tipTotals({ bill: 100, tip: 18, people: 3, rounding: "share" })).toMatchObject({
      share: 40,
      total: 120,
      tipAmount: 20,
      effectiveTip: 20,
    });
  });
  it("rejects impossible values", () => {
    expect(() => tipTotals({ bill: -1, tip: 10 })).toThrow(/bill/);
    expect(() => tipTotals({ bill: 10, tip: 101 })).toThrow(/tip/);
    expect(() => tipTotals({ bill: 10, tip: 10, people: 0 })).toThrow(/people/);
    expect(() => tipTotals({ bill: 10, tip: 10, people: 1.5 })).toThrow(/people/);
  });
});

describe("CSV to JSON Converter", () => {
  it("reads quoted values with commas, quotes and line breaks", () => {
    expect(parseCsv('name,note\r\n"Smith, Ann","said ""hi"""\n"two\nlines",x\n')).toEqual([
      ["name", "note"],
      ["Smith, Ann", 'said "hi"'],
      ["two\nlines", "x"],
    ]);
    expect(parseCsv("a,,c\n\n,\n")).toEqual([
      ["a", "", "c"],
      ["", ""],
    ]);
    expect(() => parseCsv('a,"b')).toThrow(/never closed/);
  });
  it("detects the separator from the first line", () => {
    expect(detectDelimiter("a;b;c\n1,5;2;3")).toBe(";");
    expect(detectDelimiter("a\tb\n1\t2")).toBe("\t");
    expect(detectDelimiter('"x;y",b,c')).toBe(",");
  });
  it("turns rows into objects with real numbers and booleans", () => {
    expect(JSON.parse(csvToJson("name,age,member\nAda,36,true\nBob,,false"))).toEqual([
      { name: "Ada", age: 36, member: true },
      { name: "Bob", age: "", member: false },
    ]);
    expect(JSON.parse(csvToJson("id\n4111111111111111\n007", { detectTypes: true }))).toEqual([
      { id: "4111111111111111" },
      { id: "007" },
    ]);
    expect(JSON.parse(csvToJson("a,b\n1,2", { header: false, detectTypes: false }))).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
    expect(JSON.parse(csvToJson("a,a,\n1,2,3"))).toEqual([{ a: 1, a_2: 2, column3: 3 }]);
    expect(csvToJson("a\n1", { indent: "min" })).toBe('[{"a":1}]');
  });
  it("turns a list of objects into CSV and quotes where needed", () => {
    expect(jsonToCsv('[{"name":"Smith, Ann","age":36},{"name":"Bob","city":"Oslo"}]')).toBe(
      'name,age,city\r\n"Smith, Ann",36,\r\nBob,,Oslo',
    );
    expect(jsonToCsv('[{"a":"say \\"hi\\"","b":{"c":1}}]', { header: false })).toBe(
      '"say ""hi""","{""c"":1}"',
    );
    expect(jsonToCsv("[[1,2],[3,4]]", { delimiter: ";" })).toBe("1;2\r\n3;4");
    expect(jsonToCsv('{"a":1}')).toBe("a\r\n1");
  });
  it("round-trips a table", () => {
    const csv = 'name,note\r\n"Smith, Ann","line one\nline two"';
    expect(jsonToCsv(csvToJson(csv))).toBe(csv);
  });
  it("explains bad input", () => {
    expect(() => jsonToCsv("{oops")).toThrow(/not valid JSON/);
    expect(() => jsonToCsv("[]")).toThrow(/empty/);
    expect(() => csvToJson("  ")).toThrow(/Paste some CSV/);
  });
});

describe("Markdown to HTML Converter", () => {
  it("converts headings, emphasis, lists and tables", () => {
    const html = markdownToHtml("# Title\n\nSome **bold** and *italic*.\n\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<li>one</li>");
    expect(html).toContain("<table>");
  });
  it("removes scripts, event handlers and javascript links", () => {
    const html = markdownToHtml(
      'Hi <script>alert(1)</script><img src="x" onerror="alert(1)"> [link](javascript:alert(1))',
    );
    expect(html).not.toMatch(/<script|onerror|javascript:/i);
    expect(html).toContain("Hi");
  });
  it("only adds line breaks when asked", () => {
    expect(markdownToHtml("one\ntwo")).not.toContain("<br");
    expect(markdownToHtml("one\ntwo", true)).toContain("<br");
  });
  it("turns HTML back into Markdown", async () => {
    expect(
      await htmlToMarkdown(
        '<h2>Title</h2><p>Some <strong>bold</strong> and <a href="https://example.com">a link</a>.</p><ul><li>one</li><li>two</li></ul><script>alert(1)</script>',
      ),
    ).toBe("## Title\n\nSome **bold** and [a link](https://example.com).\n\n-   one\n-   two");
    expect(await htmlToMarkdown("  ")).toBe("");
  });
});

describe("Meme Generator", () => {
  // Every character is as wide as half the letter height.
  const measureAt = (line: string, size: number) => line.length * size * 0.5;
  it("wraps captions at the available width and keeps typed line breaks", () => {
    expect(wrapCaption("ONE TWO THREE FOUR", 45, (line) => line.length * 5)).toEqual([
      "ONE TWO",
      "THREE",
      "FOUR",
    ]);
    expect(wrapCaption("A\nB C", 1000, (line) => line.length)).toEqual(["A", "B C"]);
    expect(wrapCaption("   ", 100, (line) => line.length)).toEqual([]);
  });
  it("keeps the wanted size when the caption fits", () => {
    expect(fitCaption("HELLO", 40, 500, 200, measureAt)).toEqual({ size: 40, lines: ["HELLO"] });
  });
  it("shrinks a long caption until it fits the width and height", () => {
    const text = "THIS IS A VERY LONG CAPTION THAT NEEDS SEVERAL LINES TO FIT";
    const fitted = fitCaption(text, 60, 400, 150, measureAt);
    expect(fitted.size).toBeLessThan(60);
    expect(fitted.lines.length * fitted.size * 1.12).toBeLessThanOrEqual(150);
    for (const line of fitted.lines) expect(measureAt(line, fitted.size)).toBeLessThanOrEqual(400);
    expect(fitted.lines.join(" ")).toBe(text);
  });
  it("outlines light text in black and dark text in white", () => {
    expect(outlineColor("#ffffff")).toBe("#000000");
    expect(outlineColor("#ffe600")).toBe("#000000");
    expect(outlineColor("#000000")).toBe("#ffffff");
    expect(outlineColor("#1a237e")).toBe("#ffffff");
  });
});

describe("Image Redactor", () => {
  // 10 × 10 picture where every pixel has a different red value.
  const picture = () => {
    const data = new Uint8ClampedArray(10 * 10 * 4);
    for (let i = 0; i < 100; i++) data.set([i * 2, 100, 200, 255], i * 4);
    return data;
  };
  const pixel = (data: Uint8ClampedArray, x: number, y: number) =>
    Array.from(data.slice((y * 10 + x) * 4, (y * 10 + x) * 4 + 4));
  const area = { x: 0.2, y: 0.2, width: 0.4, height: 0.4 };

  it("covers the whole selected area and never less", () => {
    expect(areaRect(area, 10, 10)).toEqual({ left: 2, top: 2, width: 4, height: 4 });
    expect(areaRect({ x: 0.25, y: 0.25, width: 0.3, height: 0.3 }, 10, 10)).toEqual({
      left: 2,
      top: 2,
      width: 4,
      height: 4,
    });
    expect(clampArea({ x: 0.9, y: -1, width: 0.5, height: 0 })).toEqual({
      x: 0.5,
      y: 0,
      width: 0.5,
      height: 0.01,
    });
  });
  it("replaces every pixel under a solid bar and nothing outside it", () => {
    const data = picture();
    redactPixels(data, 10, 10, [area], "solid", 50);
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 10; x++) {
        const inside = x >= 2 && x < 6 && y >= 2 && y < 6;
        expect(pixel(data, x, y)).toEqual(inside ? [0, 0, 0, 255] : [(y * 10 + x) * 2, 100, 200, 255]);
      }
  });
  it("pixelates an area into blocks of one color", () => {
    const data = picture();
    redactPixels(data, 10, 10, [area], "pixelate", 100);
    const first = pixel(data, 2, 2);
    for (let y = 2; y < 6; y++) for (let x = 2; x < 6; x++) expect(pixel(data, x, y)).toEqual(first);
    // Average of the red values that were under the block.
    expect(first).toEqual([77, 100, 200, 255]);
    expect(pixel(data, 6, 6)).toEqual([132, 100, 200, 255]);
  });
  it("blurs inside the area only", () => {
    const data = picture();
    redactPixels(data, 10, 10, [area], "blur", 100);
    expect(pixel(data, 2, 2)).not.toEqual([44, 100, 200, 255]);
    expect(pixel(data, 1, 2)).toEqual([42, 100, 200, 255]);
    expect(pixel(data, 6, 5)).toEqual([112, 100, 200, 255]);
  });
  it("hides several areas and scales the effect with the picture", () => {
    const data = picture();
    redactPixels(data, 10, 10, [area, { x: 0.8, y: 0.8, width: 0.2, height: 0.2 }], "solid", 50);
    expect(pixel(data, 3, 3)).toEqual([0, 0, 0, 255]);
    expect(pixel(data, 9, 9)).toEqual([0, 0, 0, 255]);
    expect(pixel(data, 7, 7)).toEqual([154, 100, 200, 255]);
    expect(redactScale(1000, 2000, 40)).toBe(40);
    expect(redactScale(100, 100, 1)).toBe(4);
  });
});
