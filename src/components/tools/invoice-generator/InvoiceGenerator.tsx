import { useEffect, useMemo, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { ToolStatus } from "../workspace/ToolStatus";
import { Field, Stat } from "../everyday-calculators/Calculators";
import { localToday } from "../everyday-calculators/engine";
import { sizeLabel } from "../image-compressor/engine";
import { renderPdfPage } from "../pdf-tools/render";
import {
  buildInvoicePdf,
  hasUndrawable,
  invoiceMoney,
  invoiceTotals,
  MAX_INVOICE_ITEMS,
  type Invoice,
} from "./engine";

interface Row {
  description: string;
  quantity: string;
  price: string;
}
const EMPTY: Row = { description: "", quantity: "1", price: "" };
const CURRENCIES = [
  { value: "$", label: "$ Dollar" },
  { value: "€", label: "€ Euro" },
  { value: "£", label: "£ Pound" },
  { value: "¥", label: "¥ Yen or yuan" },
  { value: "CHF", label: "CHF Swiss franc" },
  { value: "INR", label: "INR Indian rupee" },
  { value: "none", label: "No currency symbol" },
];
function Block({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
export function InvoiceGenerator({ tool }: { tool: Tool }) {
  const [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [number, setNumber] = useState("INV-001"),
    [date, setDate] = useState(""),
    [due, setDue] = useState(""),
    [currency, setCurrency] = useState("$"),
    [rows, setRows] = useState<Row[]>([EMPTY]),
    [discount, setDiscount] = useState(""),
    [tax, setTax] = useState(""),
    [taxLabel, setTaxLabel] = useState("Tax"),
    [notes, setNotes] = useState(""),
    [paper, setPaper] = useState<"letter" | "a4">("letter"),
    [result, setResult] = useState<{ href: string; size: number; picture: string } | null>(null),
    [busy, setBusy] = useState(false),
    [buildError, setBuildError] = useState("");
  const urls = useRef<string[]>([]),
    run = useRef(0);
  // Today is only known on the visitor's device, so it is filled in after the page loads.
  useEffect(() => setDate((current) => current || localToday()), []);
  useEffect(
    () => () => {
      run.current++;
      urls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  const symbol = currency === "none" ? "" : currency;
  const set = (index: number, change: Partial<Row>) =>
    setRows((list) => list.map((row, i) => (i === index ? { ...row, ...change } : row)));
  const filled = rows.filter((row) => row.description.trim() !== "" || row.price.trim() !== "");
  const invoice = useMemo<Invoice | null>(() => {
    if (!from.trim() || filled.length === 0) return null;
    return {
      from,
      to,
      number: number.trim(),
      date,
      due,
      currency: symbol,
      items: filled.map((row) => ({
        description: row.description.trim(),
        quantity: Number(row.quantity || 0),
        price: Number(row.price || 0),
      })),
      discountRate: Number(discount || 0),
      taxRate: Number(tax || 0),
      taxLabel: taxLabel.trim(),
      notes,
      paper,
    };
    // `filled` is derived from `rows`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, number, date, due, symbol, rows, discount, tax, taxLabel, notes, paper]);
  const totals = useMemo(() => {
    if (!invoice) return null;
    try {
      return { ...invoiceTotals(invoice.items, invoice.discountRate, invoice.taxRate), error: "" };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the numbers." } as const;
    }
  }, [invoice]);
  const valid = !!totals && "total" in totals;
  useEffect(() => {
    const current = ++run.current;
    setResult(null);
    setBuildError("");
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current = [];
    if (!invoice || !valid) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const bytes = await buildInvoicePdf(invoice);
        const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
        let picture = "";
        try {
          picture = URL.createObjectURL((await renderPdfPage(bytes, 1, 1000)).blob);
        } catch {
          // The invoice can still be downloaded without its preview.
        }
        if (current !== run.current) {
          if (picture) URL.revokeObjectURL(picture);
          return;
        }
        const href = URL.createObjectURL(blob);
        urls.current = [href, ...(picture ? [picture] : [])];
        setResult({ href, size: blob.size, picture });
      } catch (e) {
        if (current === run.current) setBuildError(e instanceof Error ? e.message : "The invoice could not be made.");
      } finally {
        if (current === run.current) setBusy(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [invoice, valid]);
  const replaced = hasUndrawable([from, to, number, taxLabel, notes, ...rows.map((row) => row.description)].join("\n"));
  const fileName = `invoice-${number.trim().replace(/[^\w-]+/g, "-") || "new"}.pdf`;
  function restart() {
    for (const clear of [setFrom, setTo, setDue, setDiscount, setTax, setNotes]) clear("");
    setNumber("INV-001");
    setDate(localToday());
    setCurrency("$");
    setRows([EMPTY]);
    setTaxLabel("Tax");
    setPaper("letter");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Fill in who the invoice is from, who it is for and what you are charging, and the free{" "}
        {tool.name} makes a clean PDF to send. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Who and when">
        <div className="grid gap-4 sm:grid-cols-2">
          <Block
            id="invoice-from"
            label="Your business"
            value={from}
            onChange={setFrom}
            placeholder={"Enter your name or business name on the first line\nThen your address, email or phone below"}
          />
          <Block
            id="invoice-to"
            label="Bill to"
            value={to}
            onChange={setTo}
            placeholder={"Enter your customer's name on the first line\nThen their address below"}
          />
          <Field id="invoice-number" type="text" label="Invoice number" value={number} onChange={setNumber} placeholder="Enter the invoice number" />
          <Choice label="Currency" value={currency} onChange={setCurrency} options={CURRENCIES} />
          <Field id="invoice-date" type="date" label="Invoice date" value={date} onChange={setDate} />
          <Field id="invoice-due" type="date" label="Due date, optional" value={due} onChange={setDue} />
        </div>
      </SettingsPanel>
      <SettingsPanel title="What you are charging for">
        <ol className="space-y-3">
          {rows.map((row, index) => (
            <li key={index} className="space-y-3 rounded-xl border p-4">
              <div className="space-y-2">
                <Label htmlFor={`invoice-item-${index}`}>Item {index + 1}</Label>
                <Input
                  id={`invoice-item-${index}`}
                  value={row.description}
                  maxLength={300}
                  placeholder="Describe the product or service"
                  onChange={(e) => set(index, { description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor={`invoice-quantity-${index}`}>Quantity</Label>
                  <Input
                    id={`invoice-quantity-${index}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={row.quantity}
                    placeholder="Enter how many"
                    onChange={(e) => set(index, { quantity: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`invoice-price-${index}`}>Price each</Label>
                  <Input
                    id={`invoice-price-${index}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={row.price}
                    placeholder="Enter the price"
                    onChange={(e) => set(index, { price: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <p className="min-w-0 text-sm text-muted-foreground">
                  Amount:{" "}
                  <span className="font-semibold text-foreground">
                    {invoiceMoney(Number(row.quantity || 0) * Number(row.price || 0) || 0, symbol)}
                  </span>
                </p>
                {rows.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    aria-label={`Remove item ${index + 1}`}
                    onClick={() => setRows((list) => list.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="outline"
          disabled={rows.length >= MAX_INVOICE_ITEMS}
          onClick={() => setRows((list) => [...list, EMPTY])}
        >
          Add another item
        </Button>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="invoice-discount" label="Discount (%), optional" value={discount} onChange={setDiscount} placeholder="Enter a discount, if any" />
          <Field id="invoice-tax" label="Tax rate (%), optional" value={tax} onChange={setTax} placeholder="Enter the tax rate, if any" />
          <Field
            id="invoice-tax-label"
            type="text"
            label="Name of the tax"
            value={taxLabel}
            onChange={setTaxLabel}
            placeholder="Enter the name, such as Tax, VAT or GST"
          />
          <Choice
            label="Paper size"
            value={paper}
            onChange={(v) => setPaper(v as "letter" | "a4")}
            options={[
              { value: "letter", label: "US Letter" },
              { value: "a4", label: "A4" },
            ]}
          />
        </div>
        <Block
          id="invoice-notes"
          label="Notes, optional"
          value={notes}
          onChange={setNotes}
          rows={3}
          placeholder="Enter payment details, terms or a thank-you message"
        />
      </SettingsPanel>
      <SettingsPanel title="Your invoice">
        {!invoice ? (
          <ToolStatus>Enter your business name and at least one item to make the invoice.</ToolStatus>
        ) : totals && "total" in totals ? (
          <>
            <ToolStatus success={!busy && !!result}>
              {busy || !result
                ? buildError
                  ? "The invoice could not be made."
                  : "Preparing your invoice…"
                : `Invoice ready · ${sizeLabel(result.size)}`}
            </ToolStatus>
            <div aria-live="polite" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat strong label="Total due" value={invoiceMoney(totals.total, symbol)} />
              <Stat label="Subtotal" value={invoiceMoney(totals.subtotal, symbol)} />
              {totals.discount > 0 && <Stat label="Discount" value={invoiceMoney(totals.discount, symbol)} />}
              {totals.tax > 0 && <Stat label={taxLabel.trim() || "Tax"} value={invoiceMoney(totals.tax, symbol)} />}
            </div>
            {replaced && (
              <p className="text-sm text-muted-foreground">
                Some characters cannot be shown in the PDF and appear as "?". The invoice supports
                English and Western European letters; emoji and other scripts are not included.
              </p>
            )}
            {result?.picture && (
              <img
                src={result.picture}
                alt="Preview of the first page of your invoice"
                className="mx-auto block h-auto max-h-[36rem] w-auto max-w-full rounded-xl border"
              />
            )}
          </>
        ) : (
          <p role="alert" className="text-sm text-destructive">
            {totals?.error}
          </p>
        )}
        {buildError && (
          <p role="alert" className="text-sm text-destructive">
            {buildError}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <DownloadButton href={busy ? undefined : result?.href} fileName={fileName} label="Download invoice PDF" />
          <RestartButton size="lg" onRestart={restart}>
            Create another invoice
          </RestartButton>
        </div>
        <p className="text-xs text-muted-foreground">
          Invoice rules differ by country: check which details, such as a tax number, yours must
          show.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
