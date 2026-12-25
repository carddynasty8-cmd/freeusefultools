import QRCode from "qrcode";
import jsQR from "jsqr";
import { describe, expect, it } from "vitest";

import {
  bmi,
  compoundGrowth,
  convertPay,
  feetToMetres,
  hoursLabel,
  loanSchedule,
  monthsLabel,
  poundsToKg,
  salesTax,
  shiftMinutes,
  timesheetTotal,
} from "@/components/tools/more-calculators/engine";
import {
  dateToMs,
  decodeJwt,
  describeInstant,
  formatUuid,
  highlightParts,
  jwtState,
  makeUuids,
  readTimestamp,
  relativeTime,
  runRegex,
  uuidV4,
  uuidV7,
} from "@/components/tools/dev-tools/engine";
import { randomNumbers } from "@/components/tools/random-number-generator/engine";
import { cleanHex, contrastChecks, contrastRatio, ratioLabel } from "@/components/tools/contrast-checker/engine";
import { DEFAULT_SHADOW, layerCss, shadowCss } from "@/components/tools/box-shadow-generator/engine";
import { centeredCircle, clampCircle, outputSize } from "@/components/tools/circle-crop/engine";
import { detailsText, findExif, parseExif, photoFormat } from "@/components/tools/exif-viewer/engine";
import { describeQr, scanWidths } from "@/components/tools/qr-code-reader/engine";
import { isOriginalOrder, movePage, parseOrder } from "@/components/tools/pdf-tools/engine";
import { countWords, joinPages, pageText } from "@/components/tools/pdf-to-text/engine";
import { fitBox, inkBounds, placeOnPage } from "@/components/tools/sign-pdf/engine";
import {
  hasUndrawable,
  invoiceDate,
  invoiceMoney,
  invoiceTotals,
  pdfSafe,
  wrapText,
} from "@/components/tools/invoice-generator/engine";

describe("Mortgage and Loan Calculator", () => {
  it("works out the monthly payment and the total interest", () => {
    const loan = loanSchedule({ amount: 200000, rate: 6, months: 360 });
    expect(loan.payment).toBe(1199.1);
    expect(loan.totalInterest).toBe(231676.38);
    expect(loan.totalPaid).toBe(431676.38);
    expect(loan.monthsToPayOff).toBe(360);
    expect(loan.years).toHaveLength(30);
    expect(loan.years[29]?.balance).toBe(0);
  });
  it("divides an interest-free loan evenly", () => {
    expect(loanSchedule({ amount: 10000, rate: 0, months: 10 })).toMatchObject({ payment: 1000, totalInterest: 0 });
  });
  it("ends sooner and saves interest when extra is paid", () => {
    const loan = loanSchedule({ amount: 200000, rate: 6, months: 360, extra: 200 });
    expect(loan.monthsToPayOff).toBeLessThan(360);
    expect(loan.interestSaved).toBeGreaterThan(50000);
    expect(loan.totalInterest + loan.interestSaved).toBeCloseTo(231676.38, 1);
  });
  it("rejects impossible values and labels loan lengths", () => {
    expect(() => loanSchedule({ amount: 0, rate: 5, months: 12 })).toThrow(/loan amount/);
    expect(() => loanSchedule({ amount: 100, rate: 101, months: 12 })).toThrow(/interest rate/);
    expect(() => loanSchedule({ amount: 100, rate: 5, months: 601 })).toThrow(/loan length/);
    expect(monthsLabel(360)).toBe("30 years");
    expect(monthsLabel(55)).toBe("4 years 7 months");
    expect(monthsLabel(1)).toBe("1 month");
  });
});

describe("Compound Interest Calculator", () => {
  it("grows a starting amount with interest added yearly or monthly", () => {
    expect(compoundGrowth({ principal: 1000, rate: 5, years: 10, timesPerYear: 1 }).final).toBe(1628.89);
    expect(compoundGrowth({ principal: 1000, rate: 5, years: 10, timesPerYear: 12 }).final).toBe(1647.01);
  });
  it("adds monthly deposits", () => {
    const growth = compoundGrowth({ principal: 0, monthly: 100, rate: 5, years: 10 });
    expect(growth.final).toBe(15528.23);
    expect(growth.contributed).toBe(12000);
    expect(growth.interest).toBe(3528.23);
    expect(growth.years).toHaveLength(10);
  });
  it("needs something to grow", () => {
    expect(() => compoundGrowth({ principal: 0, rate: 5, years: 10 })).toThrow(/starting amount/);
    expect(() => compoundGrowth({ principal: 100, rate: 5, years: 0 })).toThrow(/years/);
  });
});

describe("BMI Calculator", () => {
  it("works out BMI and its range in metric and imperial units", () => {
    expect(bmi(1.75, 70)).toMatchObject({ value: 22.9, category: "Healthy weight" });
    expect(bmi(feetToMetres(5, 10), poundsToKg(180))).toMatchObject({ value: 25.8, category: "Overweight" });
    expect(bmi(1.8, 55).category).toBe("Underweight");
    expect(bmi(1.7, 90).category).toBe("Obesity");
  });
  it("gives the healthy weight range for a height", () => {
    const result = bmi(1.75, 70);
    expect(result.healthyFromKg).toBeCloseTo(56.66, 2);
    expect(result.healthyToKg).toBeCloseTo(76.26, 2);
  });
  it("rejects impossible measurements", () => {
    expect(() => bmi(0, 70)).toThrow(/height/);
    expect(() => bmi(1.75, 0)).toThrow(/weight/);
  });
});

describe("Sales Tax and VAT Calculator", () => {
  it("adds tax to a price", () => {
    expect(salesTax(100, 8.25, "add")).toEqual({ net: 100, tax: 8.25, gross: 108.25 });
  });
  it("takes tax out of a price that includes it", () => {
    expect(salesTax(120, 20, "remove")).toEqual({ net: 100, tax: 20, gross: 120 });
    expect(salesTax(108.25, 8.25, "remove")).toEqual({ net: 100, tax: 8.25, gross: 108.25 });
  });
  it("rejects impossible values", () => {
    expect(() => salesTax(-1, 10)).toThrow(/price/);
    expect(() => salesTax(10, 101)).toThrow(/tax rate/);
  });
});

describe("Hourly to Salary Calculator", () => {
  it("turns an hourly wage into every other period", () => {
    expect(convertPay({ amount: 25, per: "hour" })).toEqual({
      hour: 25,
      day: 200,
      week: 1000,
      biweek: 2000,
      month: 4333.33,
      year: 52000,
    });
  });
  it("turns a salary into an hourly rate", () => {
    expect(convertPay({ amount: 60000, per: "year" }).hour).toBe(28.85);
    expect(convertPay({ amount: 3000, per: "month", hoursPerWeek: 30 }).year).toBe(36000);
  });
  it("uses the hours and weeks actually worked", () => {
    expect(convertPay({ amount: 20, per: "hour", hoursPerWeek: 20, weeksPerYear: 48 }).year).toBe(19200);
    expect(() => convertPay({ amount: 20, per: "hour", hoursPerWeek: 0 })).toThrow(/hours a week/);
  });
});

describe("Hours and Timesheet Calculator", () => {
  it("counts the time between two clock times and takes breaks off", () => {
    expect(shiftMinutes("09:00", "17:30", 30)).toBe(480);
    expect(shiftMinutes("08:15", "12:00")).toBe(225);
  });
  it("treats an earlier end time as the next day", () => {
    expect(shiftMinutes("22:00", "06:00")).toBe(480);
  });
  it("adds up a week, skipping empty rows, and works out pay", () => {
    const total = timesheetTotal(
      [
        { start: "09:00", end: "17:00", breakMinutes: 30 },
        { start: "09:00", end: "16:45" },
        { start: "", end: "" },
      ],
      20,
    );
    expect(total).toMatchObject({ minutes: 915, decimalHours: 15.25, pay: 305, filled: 2 });
    expect(hoursLabel(915)).toBe("15 h 15 min");
    expect(hoursLabel(450)).toBe("7 h 30 min");
  });
  it("rejects a break longer than the shift", () => {
    expect(() => shiftMinutes("09:00", "09:30", 45)).toThrow(/break/);
    expect(() => shiftMinutes("25:00", "09:30")).toThrow(/times/);
  });
});

describe("Reorder PDF Pages", () => {
  it("reads a typed order, including backwards ranges", () => {
    expect(parseOrder("3, 1, 2", 3)).toEqual([3, 1, 2]);
    expect(parseOrder("5-3, 1", 5)).toEqual([5, 4, 3, 1, 2]);
  });
  it("keeps pages that were left out, at the end", () => {
    expect(parseOrder("4", 4)).toEqual([4, 1, 2, 3]);
  });
  it("rejects repeats and pages that do not exist", () => {
    expect(() => parseOrder("1, 1", 3)).toThrow(/twice/);
    expect(() => parseOrder("4", 3)).toThrow(/1 to 3/);
    expect(() => parseOrder("a", 3)).toThrow(/page numbers/);
  });
  it("moves one page a step and knows the original order", () => {
    expect(movePage([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(movePage([1, 2, 3], 2, -1)).toEqual([1, 3, 2]);
    expect(movePage([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(isOriginalOrder([1, 2, 3])).toBe(true);
    expect(isOriginalOrder([2, 1, 3])).toBe(false);
  });
});

describe("Extract Text from PDF", () => {
  it("joins the pieces of a page into lines", () => {
    expect(
      pageText([
        { str: "Hello" },
        { str: " " },
        { str: "world  ", hasEOL: true },
        { str: "", hasEOL: true },
        { str: "", hasEOL: true },
        { str: "", hasEOL: true },
        { str: "Second paragraph" },
      ]),
    ).toBe("Hello world\n\nSecond paragraph");
  });
  it("joins pages with or without page markers", () => {
    expect(joinPages(["One", "", "Three"], false)).toBe("One\n\nThree");
    expect(joinPages(["One", ""], true)).toBe("--- Page 1 ---\nOne\n\n--- Page 2 ---\n");
    expect(countWords("One two\nthree")).toBe(3);
    expect(countWords("  ")).toBe(0);
  });
});

describe("Sign PDF", () => {
  it("finds the inked part of a drawing", () => {
    const data = new Uint8ClampedArray(4 * 4 * 4);
    data[(1 * 4 + 1) * 4 + 3] = 255;
    data[(2 * 4 + 3) * 4 + 3] = 255;
    expect(inkBounds(data, 4, 4)).toEqual({ x: 1, y: 1, width: 3, height: 2 });
    expect(inkBounds(new Uint8ClampedArray(64), 4, 4)).toBeNull();
  });
  it("starts the signature near the bottom right in its own shape", () => {
    const box = fitBox(3, 612 / 792);
    expect(box.width).toBeCloseTo(0.3);
    expect((box.width * 612) / (box.height * 792)).toBeCloseTo(3);
    expect(box.x + box.width).toBeLessThanOrEqual(1);
    expect(box.y).toBeGreaterThan(0.5);
    const kept = fitBox(2, 612 / 792, { x: 0.1, y: 0.2, width: 0.4, height: 0.1 });
    expect(kept).toMatchObject({ x: 0.1, y: 0.2, width: 0.4 });
  });
  it("places the signature on an upright page, measured from the bottom left", () => {
    const spot = placeOnPage({ x: 0.5, y: 0.25, width: 0.25, height: 0.125 }, { width: 600, height: 800, rotation: 0 });
    expect(spot).toEqual({ x: 300, y: 500, width: 150, height: 100, rotate: 0 });
  });
  it("places the signature the right way up on turned pages", () => {
    const box = { x: 0.5, y: 0.25, width: 0.25, height: 0.125 };
    // Shown sideways, the page is 800 wide and 600 tall.
    expect(placeOnPage(box, { width: 600, height: 800, rotation: 90 })).toEqual({
      x: 225,
      y: 400,
      width: 200,
      height: 75,
      rotate: 90,
    });
    expect(placeOnPage(box, { width: 600, height: 800, rotation: 180 })).toEqual({
      x: 300,
      y: 300,
      width: 150,
      height: 100,
      rotate: 180,
    });
    expect(placeOnPage(box, { width: 600, height: 800, rotation: 270 })).toEqual({
      x: 375,
      y: 400,
      width: 200,
      height: 75,
      rotate: 270,
    });
    expect(placeOnPage(box, { width: 600, height: 800, rotation: 0, x: 10, y: 20 })).toMatchObject({ x: 310, y: 520 });
  });
});

describe("Invoice Generator", () => {
  it("adds up items, takes the discount off and adds tax after it", () => {
    const totals = invoiceTotals(
      [
        { description: "Design", quantity: 10, price: 50 },
        { description: "Hosting", quantity: 1, price: 19.99 },
      ],
      10,
      8,
    );
    expect(totals).toEqual({ lines: [500, 19.99], subtotal: 519.99, discount: 52, tax: 37.44, total: 505.43 });
  });
  it("works without discount or tax", () => {
    expect(invoiceTotals([{ description: "Work", quantity: 2.5, price: 40 }])).toMatchObject({ subtotal: 100, total: 100 });
  });
  it("rejects impossible values", () => {
    expect(() => invoiceTotals([])).toThrow(/at least one/);
    expect(() => invoiceTotals([{ description: "x", quantity: -1, price: 1 }])).toThrow(/quantity/);
    expect(() => invoiceTotals([{ description: "x", quantity: 1, price: 1 }], 0, 150)).toThrow(/tax rate/);
  });
  it("formats money, dates and unsupported characters", () => {
    expect(invoiceMoney(1234.5, "$")).toBe("$1,234.50");
    expect(invoiceMoney(1234.5, "CHF")).toBe("CHF 1,234.50");
    expect(invoiceMoney(1234.5, "")).toBe("1,234.50");
    expect(invoiceDate("2024-03-15")).toBe("March 15, 2024");
    expect(invoiceDate("")).toBe("");
    expect(pdfSafe("Café €5 – ok\tщ😀")).toBe("Café €5 – ok ??");
    expect(hasUndrawable("Café €5")).toBe(false);
    expect(hasUndrawable("Привет")).toBe(true);
  });
  it("wraps long descriptions and splits over-long words", () => {
    const measure = (value: string) => value.length;
    expect(wrapText("one two three four", 9, measure)).toEqual(["one two", "three", "four"]);
    expect(wrapText("abcdefghij", 4, measure)).toEqual(["abcd", "efgh", "ij"]);
    expect(wrapText("a\nb", 9, measure)).toEqual(["a", "b"]);
  });
});

describe("Circle Crop Image", () => {
  it("starts with a centered circle", () => {
    expect(centeredCircle(1000, 600, 1)).toEqual({ x: 200, y: 0, size: 600 });
    expect(centeredCircle(400, 400)).toEqual({ x: 20, y: 20, size: 360 });
  });
  it("keeps the circle inside the picture", () => {
    expect(clampCircle({ x: 900, y: -20, size: 300 }, 1000, 600)).toEqual({ x: 700, y: 0, size: 300 });
    expect(clampCircle({ x: 0, y: 0, size: 900 }, 1000, 600)).toEqual({ x: 0, y: 0, size: 600 });
  });
  it("saves at the circle's size unless a size is chosen", () => {
    expect(outputSize({ x: 0, y: 0, size: 733 }, 0)).toBe(733);
    expect(outputSize({ x: 0, y: 0, size: 733 }, 512)).toBe(512);
  });
});

/** A tiny big-endian Exif block with a camera, a date, settings and a GPS position. */
function sampleExif(): Uint8Array {
  const bytes = new Uint8Array(400);
  const view = new DataView(bytes.buffer);
  const text = (at: number, value: string) => {
    for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i);
  };
  const entry = (at: number, tag: number, type: number, count: number, value: number, inlineShort = false) => {
    view.setUint16(at, tag);
    view.setUint16(at + 2, type);
    view.setUint32(at + 4, count);
    if (inlineShort) view.setUint16(at + 8, value);
    else view.setUint32(at + 8, value);
  };
  const rational = (at: number, top: number, bottom: number) => {
    view.setUint32(at, top);
    view.setUint32(at + 4, bottom);
  };
  text(0, "MM");
  view.setUint16(2, 42);
  view.setUint32(4, 8);
  // Main block at 8: five entries.
  view.setUint16(8, 5);
  entry(10, 0x010f, 2, 6, 200); // Make
  entry(22, 0x0110, 2, 4, 0x58313000); // Model "X10", stored inline
  entry(34, 0x0112, 3, 1, 6, true); // Orientation
  entry(46, 0x8769, 4, 1, 100); // Exif block
  entry(58, 0x8825, 4, 1, 150); // GPS block
  text(200, "Canon\0");
  // Exif block at 100: three entries.
  view.setUint16(100, 3);
  entry(102, 0x9003, 2, 20, 210); // Taken
  entry(114, 0x829a, 5, 1, 240); // Shutter speed
  entry(126, 0x8827, 3, 1, 400, true); // ISO
  text(210, "2024:03:15 14:22:10\0");
  rational(240, 1, 250);
  // GPS block at 150: four entries.
  view.setUint16(150, 4);
  entry(152, 1, 2, 2, 0x4e000000); // "N"
  entry(164, 2, 5, 3, 260);
  entry(176, 3, 2, 2, 0x57000000); // "W"
  entry(188, 4, 5, 3, 290);
  rational(260, 40, 1);
  rational(268, 30, 1);
  rational(276, 0, 1);
  rational(290, 73, 1);
  rational(298, 45, 1);
  rational(306, 0, 1);
  return bytes;
}
describe("Photo Metadata Viewer", () => {
  it("reads the camera, date, settings and location from an Exif block", () => {
    const details = parseExif(sampleExif());
    const rows = Object.fromEntries(details.sections.flatMap((s) => s.rows.map((row) => [row.label, row.value])));
    expect(rows).toMatchObject({
      "Camera maker": "Canon",
      "Camera model": "X10",
      Taken: "2024-03-15 14:22:10",
      "Shutter speed": "1/250 s",
      ISO: "400",
      "Stored turned": "Turned right (90°)",
      Latitude: "40.500000° N",
      Longitude: "73.750000° W",
    });
    expect(details.location).toEqual({ latitude: 40.5, longitude: -73.75 });
    expect(detailsText(details)).toContain("Camera maker: Canon");
  });
  it("finds the Exif block inside a JPG and reports none in a plain file", () => {
    const exif = sampleExif();
    const jpeg = new Uint8Array(4 + 2 + 6 + exif.length + 2);
    jpeg.set([0xff, 0xd8, 0xff, 0xe1, ((exif.length + 8) >> 8) & 255, (exif.length + 8) & 255]);
    jpeg.set([0x45, 0x78, 0x69, 0x66, 0, 0], 6);
    jpeg.set(exif, 12);
    jpeg.set([0xff, 0xd9], 12 + exif.length);
    expect(photoFormat(jpeg)).toBe("JPG");
    expect(parseExif(findExif(jpeg) ?? new Uint8Array()).location).toEqual({ latitude: 40.5, longitude: -73.75 });
    expect(findExif(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBeNull();
  });
  it("copes with damaged data and other file types", () => {
    expect(parseExif(new Uint8Array(20))).toEqual({ sections: [], location: null });
    expect(() => photoFormat(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]))).toThrow(/JPG, PNG or WebP/);
  });
});

describe("Color Contrast Checker", () => {
  it("measures contrast between two colors", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#fff", "#fff")).toBe(1);
    expect(ratioLabel(contrastRatio("#767676", "#FFFFFF"))).toBe("4.54:1");
    expect(ratioLabel(contrastRatio("#777777", "#FFFFFF"))).toBe("4.47:1");
  });
  it("applies the WCAG limits", () => {
    const passes = (ratio: number) => contrastChecks(ratio).map((check) => check.passes);
    expect(passes(21)).toEqual([true, true, true, true, true]);
    expect(passes(contrastRatio("#767676", "#FFFFFF"))).toEqual([true, true, false, true, true]);
    expect(passes(contrastRatio("#777777", "#FFFFFF"))).toEqual([false, true, false, false, true]);
    expect(passes(2.9)).toEqual([false, false, false, false, false]);
  });
  it("accepts short and long HEX codes only", () => {
    expect(cleanHex("1a73e8")).toBe("#1A73E8");
    expect(cleanHex("#abc")).toBe("#AABBCC");
    expect(cleanHex("#12")).toBeNull();
    expect(() => contrastRatio("red", "#fff")).toThrow(/HEX/);
  });
});

describe("CSS Box Shadow Generator", () => {
  it("writes one layer as CSS", () => {
    expect(layerCss(DEFAULT_SHADOW)).toBe("0px 10px 25px -5px rgba(0, 0, 0, 0.25)");
    expect(layerCss({ x: -4, y: 2, blur: 6, spread: 0, color: "#3B82F6", opacity: 50, inset: true })).toBe(
      "inset -4px 2px 6px 0px rgba(59, 130, 246, 0.5)",
    );
  });
  it("joins layers and adds rounded corners when set", () => {
    expect(shadowCss([DEFAULT_SHADOW, { ...DEFAULT_SHADOW, y: 2, blur: 4, spread: 0, opacity: 10 }], 12)).toBe(
      "box-shadow: 0px 10px 25px -5px rgba(0, 0, 0, 0.25), 0px 2px 4px 0px rgba(0, 0, 0, 0.1);\nborder-radius: 12px;",
    );
    expect(shadowCss([], 0)).toBe("box-shadow: none;");
  });
});

describe("QR Code Reader", () => {
  it("reads back a QR code made by the generator's library", () => {
    const text = "https://freeusefultools.com/tools/qr-code-reader";
    const code = QRCode.create(text, { errorCorrectionLevel: "M" });
    const size = code.modules.size,
      scale = 6,
      quiet = 4,
      side = (size + quiet * 2) * scale;
    const data = new Uint8ClampedArray(side * side * 4).fill(255);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (code.modules.get(y, x))
          for (let dy = 0; dy < scale; dy++)
            for (let dx = 0; dx < scale; dx++) {
              const at = (((y + quiet) * scale + dy) * side + (x + quiet) * scale + dx) * 4;
              data[at] = data[at + 1] = data[at + 2] = 0;
            }
    expect(jsQR(data, side, side)?.data).toBe(text);
  });
  it("recognises links, Wi-Fi details and other content", () => {
    expect(describeQr("https://example.com/a?b=1")).toMatchObject({ kind: "link", link: "https://example.com/a?b=1" });
    expect(describeQr("javascript:alert(1)")).toMatchObject({ kind: "text" });
    expect(describeQr("javascript:alert(1)").link).toBeUndefined();
    expect(describeQr("WIFI:T:WPA;S:Cafe\\;Guest;P:p@ss:word;;").rows).toEqual([
      { label: "Network name", value: "Cafe;Guest" },
      { label: "Password", value: "p@ss:word" },
      { label: "Security", value: "WPA" },
    ]);
    expect(describeQr("mailto:ann@example.com?subject=Hi").rows).toEqual([
      { label: "To", value: "ann@example.com" },
      { label: "Subject", value: "Hi" },
    ]);
    expect(describeQr("tel:+15551234567").kind).toBe("phone");
    expect(describeQr("BEGIN:VCARD\nFN:Ann\nEND:VCARD").kind).toBe("contact");
    expect(describeQr("Just a note").kind).toBe("text");
  });
  it("tries smaller sizes for large pictures", () => {
    expect(scanWidths(4000, 3000)).toEqual([1600, 1000, 600, 300]);
    expect(scanWidths(500, 400)).toEqual([500, 300]);
  });
});

describe("Random Number Generator", () => {
  it("stays inside the range, both ends included", () => {
    const low = randomNumbers({ min: -5, max: 5, count: 3 }, () => 0);
    const high = randomNumbers({ min: -5, max: 5, count: 3 }, (max) => max - 1);
    expect(low).toEqual([-5, -5, -5]);
    expect(high).toEqual([5, 5, 5]);
    for (const value of randomNumbers({ min: 1, max: 6, count: 200 })) {
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(6);
    }
  });
  it("never repeats a number when repeats are off", () => {
    const all = randomNumbers({ min: 1, max: 50, count: 50, unique: true });
    expect(new Set(all).size).toBe(50);
    const some = randomNumbers({ min: 1, max: 100000, count: 500, unique: true });
    expect(new Set(some).size).toBe(500);
  });
  it("sorts when asked and rejects impossible requests", () => {
    const sorted = randomNumbers({ min: 1, max: 1000, count: 20, sort: "asc" });
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
    expect(() => randomNumbers({ min: 1, max: 5, count: 6, unique: true })).toThrow(/only 5/);
    expect(() => randomNumbers({ min: 10, max: 1, count: 1 })).toThrow(/highest/);
    expect(() => randomNumbers({ min: 1.5, max: 3, count: 1 })).toThrow(/whole numbers/);
    expect(() => randomNumbers({ min: 1, max: 3, count: 1001 })).toThrow(/1 to 1000/);
  });
});

describe("UUID Generator", () => {
  it("makes valid version 4 and version 7 UUIDs", () => {
    expect(uuidV4(new Uint8Array(16).fill(255))).toBe("ffffffff-ffff-4fff-bfff-ffffffffffff");
    expect(uuidV4()).toMatch(/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
    expect(uuidV7(0x018f_0000_0000, new Uint8Array(10))).toBe("018f0000-0000-7000-8000-000000000000");
    expect(uuidV7(Date.UTC(2024, 0, 1)) < uuidV7(Date.UTC(2024, 0, 2))).toBe(true);
  });
  it("makes the number asked for, all different, in the chosen format", () => {
    const list = makeUuids(200, "v4");
    expect(new Set(list).size).toBe(200);
    expect(formatUuid("ab12cd34-0000-4000-8000-000000000000", { uppercase: true, hyphens: false, braces: true })).toBe(
      "{AB12CD34000040008000000000000000}",
    );
    expect(() => makeUuids(0, "v4")).toThrow(/1 to 500/);
    expect(() => makeUuids(501, "v7")).toThrow(/1 to 500/);
  });
});

describe("Unix Timestamp Converter", () => {
  it("recognises the unit from the length of the number", () => {
    expect(readTimestamp("1700000000")).toEqual({ ms: 1700000000000, unit: "seconds" });
    expect(readTimestamp("1700000000000")).toEqual({ ms: 1700000000000, unit: "milliseconds" });
    expect(readTimestamp("1700000000000000")).toEqual({ ms: 1700000000000, unit: "microseconds" });
    expect(readTimestamp("1700000000000000000")).toEqual({ ms: 1700000000000, unit: "nanoseconds" });
    expect(readTimestamp(" 1,700,000,000 ").ms).toBe(1700000000000);
    expect(readTimestamp("-86400")).toEqual({ ms: -86400000, unit: "seconds" });
    expect(() => readTimestamp("yesterday")).toThrow(/digits/);
  });
  it("writes the moment as a date", () => {
    const instant = describeInstant(1700000000000);
    expect(instant.iso).toBe("2023-11-14T22:13:20.000Z");
    expect(instant.seconds).toBe("1700000000");
    expect(instant.utc).toContain("November 14, 2023");
    expect(instant.utc).toContain("10:13:20");
  });
  it("turns a date into a timestamp", () => {
    expect(dateToMs("2023-11-14", "22:13:20", "utc")).toBe(1700000000000);
    expect(dateToMs("1970-01-01", "00:00", "utc")).toBe(0);
    expect(() => dateToMs("", "00:00", "utc")).toThrow(/date/);
  });
  it("says how long ago or how far ahead", () => {
    const now = 1700000000000;
    expect(relativeTime(now - 3 * 86_400_000, now)).toBe("3 days ago");
    expect(relativeTime(now + 2 * 3_600_000, now)).toBe("in 2 hours");
    expect(relativeTime(now - 1000, now)).toBe("1 second ago");
    expect(relativeTime(now, now)).toBe("just now");
  });
});

describe("Regex Tester", () => {
  it("finds every match with its groups", () => {
    const result = runRegex("(\\d{4})-(\\d{2})", "g", "From 2024-03 to 2025-11.");
    expect(result.matches.map((match) => [match.index, match.text, match.groups])).toEqual([
      [5, "2024-03", ["2024", "03"]],
      [16, "2025-11", ["2025", "11"]],
    ]);
    expect(result.truncated).toBe(false);
  });
  it("finds only the first match without the g flag, and honors i", () => {
    expect(runRegex("a", "", "aaa").matches).toHaveLength(1);
    expect(runRegex("HELLO", "gi", "hello Hello").matches).toHaveLength(2);
    expect(runRegex("(?<year>\\d{4})", "", "in 1999").matches[0]?.named).toEqual({ year: "1999" });
  });
  it("does not loop forever on empty matches", () => {
    expect(runRegex("x*", "g", "abc").matches).toHaveLength(4);
  });
  it("replaces matches and splits text for highlighting", () => {
    const result = runRegex("(\\w+)@(\\w+)", "g", "ann@home, bob@work", "$2:$1");
    expect(result.replaced).toBe("home:ann, work:bob");
    expect(highlightParts("ann@home, bob@work", result.matches)).toEqual([
      { text: "ann@home", match: 0 },
      { text: ", ", match: -1 },
      { text: "bob@work", match: 1 },
    ]);
  });
  it("explains a broken pattern", () => {
    expect(() => runRegex("(", "g", "text")).toThrow(/not valid/);
    expect(() => runRegex("", "g", "text")).toThrow(/Enter a pattern/);
    expect(() => runRegex("a", "gg", "text")).toThrow(/flags/);
  });
});

describe("JWT Decoder", () => {
  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
  it("reads the header and payload", () => {
    const jwt = decodeJwt(`Bearer ${token}`);
    expect(jwt.header).toEqual({ alg: "HS256", typ: "JWT" });
    expect(jwt.payload).toEqual({ sub: "1234567890", name: "John Doe", iat: 1516239022 });
    expect(jwt.signature).toBe("SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c");
  });
  it("says whether the token's own dates allow it", () => {
    expect(jwtState({ exp: 2000 }, 1000)).toBe("active");
    expect(jwtState({ exp: 2000 }, 2000)).toBe("expired");
    expect(jwtState({ exp: 2000, nbf: 1500 }, 1000)).toBe("not-yet");
    expect(jwtState({ sub: "x" }, 1000)).toBe("no-expiry");
  });
  it("explains tokens it cannot read", () => {
    expect(() => decodeJwt("")).toThrow(/Paste a token/);
    expect(() => decodeJwt("abc.def")).toThrow(/three parts/);
    expect(() => decodeJwt("a.b.c.d.e")).toThrow(/encrypted/);
    expect(() => decodeJwt("!!!.e30.sig")).toThrow(/header/);
    expect(() => decodeJwt("e30.WzFd.sig")).toThrow(/payload is not a JSON object/);
  });
});
