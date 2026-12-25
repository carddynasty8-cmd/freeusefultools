/** Totals and the PDF for the invoice generator. */

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
export const MAX_INVOICE_ITEMS = 40;
export interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}
export interface Invoice {
  /** Your business: name on the first line, address and contact details below. */
  from: string;
  to: string;
  number: string;
  /** YYYY-MM-DD. */
  date: string;
  due: string;
  /** A symbol such as "$", a code such as "CHF", or empty. */
  currency: string;
  items: InvoiceItem[];
  /** Percent taken off the subtotal. */
  discountRate: number;
  /** Percent added after the discount. */
  taxRate: number;
  taxLabel: string;
  notes: string;
  paper: "letter" | "a4";
}
export function invoiceTotals(items: InvoiceItem[], discountRate = 0, taxRate = 0) {
  if (!items.length) throw new Error("Add at least one item.");
  if (items.length > MAX_INVOICE_ITEMS) throw new Error(`Add up to ${MAX_INVOICE_ITEMS} items.`);
  for (const item of items) {
    if (!Number.isFinite(item.quantity) || item.quantity < 0 || item.quantity > 1e7)
      throw new Error("Enter a quantity of 0 or more for every item.");
    if (!Number.isFinite(item.price) || item.price < 0 || item.price > 1e10)
      throw new Error("Enter a price of 0 or more for every item.");
  }
  if (!Number.isFinite(discountRate) || discountRate < 0 || discountRate > 100)
    throw new Error("Enter a discount from 0 to 100 percent.");
  if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100)
    throw new Error("Enter a tax rate from 0 to 100 percent.");
  const lines = items.map((item) => cents(item.quantity * item.price));
  const subtotal = cents(lines.reduce((sum, line) => sum + line, 0));
  const discount = cents((subtotal * discountRate) / 100);
  const tax = cents(((subtotal - discount) * taxRate) / 100);
  return { lines, subtotal, discount, tax, total: cents(subtotal - discount + tax) };
}
/** "$1,234.50", "CHF 1,234.50" or "1,234.50". */
export function invoiceMoney(value: number, currency: string): string {
  const amount = value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (!currency) return amount;
  return /^[A-Za-z]+$/.test(currency) ? `${currency} ${amount}` : `${currency}${amount}`;
}
const EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
/** True for characters the PDF's built-in typeface can draw (Western European letters and symbols). */
const drawable = (ch: string) => {
  const code = ch.codePointAt(0) ?? 0;
  return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || EXTRA.includes(ch);
};
/** Replaces characters the PDF cannot draw with "?" so the invoice can still be made. */
export function pdfSafe(text: string): string {
  return Array.from(text.replace(/\r/g, "").replace(/\t/g, " "), (ch) => (ch === "\n" || drawable(ch) ? ch : "?")).join("");
}
export function hasUndrawable(text: string): boolean {
  return Array.from(text.replace(/[\t\r]/g, " ")).some((ch) => ch !== "\n" && !drawable(ch));
}
/** "2024-03-15" becomes "March 15, 2024"; anything else is returned unchanged. */
export function invoiceDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
/** Breaks text into lines no wider than `width`, splitting over-long words. */
export function wrapText(text: string, width: number, measure: (value: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      let piece = word;
      while (measure(piece) > width && piece.length > 1) {
        let cut = piece.length - 1;
        while (cut > 1 && measure(piece.slice(0, cut)) > width) cut--;
        if (line) lines.push(line);
        lines.push(piece.slice(0, cut));
        line = "";
        piece = piece.slice(cut);
      }
      const candidate = line ? `${line} ${piece}` : piece;
      if (measure(candidate) <= width) line = candidate;
      else {
        if (line) lines.push(line);
        line = piece;
      }
    }
    lines.push(line);
  }
  return lines;
}
export async function buildInvoicePdf(invoice: Invoice): Promise<Uint8Array> {
  const totals = invoiceTotals(invoice.items, invoice.discountRate, invoice.taxRate);
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [pageWidth, pageHeight] = invoice.paper === "a4" ? [595.28, 841.89] : [612, 792];
  const margin = 48,
    right = pageWidth - margin,
    ink = rgb(0.1, 0.1, 0.12),
    soft = rgb(0.42, 0.44, 0.48),
    rule = rgb(0.82, 0.84, 0.87);
  let page = pdf.addPage([pageWidth, pageHeight]),
    y = pageHeight - margin;
  type Font = typeof regular;
  const draw = (text: string, x: number, size: number, font: Font = regular, color = ink) =>
    page.drawText(pdfSafe(text), { x, y, size, font, color });
  const drawRight = (text: string, edge: number, size: number, font: Font = regular, color = ink) =>
    draw(text, edge - font.widthOfTextAtSize(pdfSafe(text), size), size, font, color);
  const line = () => page.drawLine({ start: { x: margin, y }, end: { x: right, y }, thickness: 0.75, color: rule });
  /** Starts a new page when fewer than `needed` points are left. */
  const room = (needed: number) => {
    if (y - needed >= margin) return;
    page = pdf.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };
  const wrap = (text: string, width: number, size: number, font: Font = regular) =>
    wrapText(pdfSafe(text), width, (value) => font.widthOfTextAtSize(value, size));

  // Heading: the sender on the left, the invoice details on the right.
  const top = y;
  y -= 22;
  drawRight("INVOICE", right, 24, bold);
  y -= 22;
  const details: [string, string][] = [
    ["Invoice number", invoice.number],
    ["Date", invoiceDate(invoice.date)],
    ["Due", invoiceDate(invoice.due)],
  ];
  for (const [label, value] of details) {
    if (!value) continue;
    drawRight(value, right, 10);
    drawRight(label, right - 130, 10, regular, soft);
    y -= 15;
  }
  const detailsEnd = y;
  y = top - 14;
  const half = (right - margin) / 2 - 20;
  wrap(invoice.from, half, 10).forEach((text, index) => {
    draw(text, margin, index === 0 ? 13 : 10, index === 0 ? bold : regular);
    y -= index === 0 ? 18 : 14;
  });
  y = Math.min(y, detailsEnd) - 14;
  if (invoice.to.trim()) {
    draw("BILL TO", margin, 8, bold, soft);
    y -= 15;
    wrap(invoice.to, half, 10).forEach((text, index) => {
      draw(text, margin, 10, index === 0 ? bold : regular);
      y -= 14;
    });
    y -= 10;
  }

  // Items.
  const amountEdge = right,
    priceEdge = right - 95,
    quantityEdge = right - 190,
    descriptionWidth = quantityEdge - 55 - margin;
  const header = () => {
    draw("DESCRIPTION", margin, 8, bold, soft);
    drawRight("QTY", quantityEdge, 8, bold, soft);
    drawRight("PRICE", priceEdge, 8, bold, soft);
    drawRight("AMOUNT", amountEdge, 8, bold, soft);
    y -= 8;
    line();
    y -= 16;
  };
  room(60);
  header();
  invoice.items.forEach((item, index) => {
    const text = wrap(item.description || "Item", descriptionWidth, 10);
    if (y - text.length * 14 < margin) {
      room(pageHeight);
      header();
    }
    drawRight(String(Math.round(item.quantity * 1000) / 1000), quantityEdge, 10);
    drawRight(invoiceMoney(item.price, ""), priceEdge, 10);
    drawRight(invoiceMoney(totals.lines[index] ?? 0, ""), amountEdge, 10);
    for (const part of text) {
      draw(part, margin, 10);
      y -= 14;
    }
    y -= 4;
  });
  y += 6;
  line();
  y -= 20;

  // Totals.
  room(100);
  const sums: [string, string][] = [["Subtotal", invoiceMoney(totals.subtotal, invoice.currency)]];
  if (totals.discount > 0)
    sums.push([`Discount (${invoice.discountRate}%)`, `-${invoiceMoney(totals.discount, invoice.currency)}`]);
  if (invoice.taxRate > 0)
    sums.push([`${invoice.taxLabel || "Tax"} (${invoice.taxRate}%)`, invoiceMoney(totals.tax, invoice.currency)]);
  for (const [label, value] of sums) {
    drawRight(label, priceEdge, 10, regular, soft);
    drawRight(value, amountEdge, 10);
    y -= 16;
  }
  y -= 4;
  drawRight("Total due", priceEdge, 12, bold);
  drawRight(invoiceMoney(totals.total, invoice.currency), amountEdge, 12, bold);
  y -= 34;

  if (invoice.notes.trim()) {
    const notes = wrap(invoice.notes, right - margin, 10);
    room(30);
    draw("NOTES", margin, 8, bold, soft);
    y -= 15;
    for (const text of notes) {
      room(14);
      draw(text, margin, 10);
      y -= 14;
    }
  }
  pdf.setTitle(pdfSafe(`Invoice ${invoice.number}`.trim()));
  return pdf.save();
}
