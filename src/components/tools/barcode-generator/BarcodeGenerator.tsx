import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { makeBarcode, type BarcodeFormat } from "./engine";
export function BarcodeGenerator({ tool }: { tool: Tool }) {
  const [value, setValue] = useState("1234567890"),
    [format, setFormat] = useState<BarcodeFormat>("CODE128"),
    [foreground, setForeground] = useState("#000000"),
    [background, setBackground] = useState("#FFFFFF"),
    [height, setHeight] = useState(100),
    [showText, setShowText] = useState(true),
    [result, setResult] = useState<{ svg: string; png: string; width: number; height: number }>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setResult(undefined);
    setError("");
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const generated = await makeBarcode(
          value,
          format,
          foreground,
          background,
          height,
          showText,
        );
        if (cancelled) return;
        const svg = URL.createObjectURL(new Blob([generated.svg], { type: "image/svg+xml" })),
          png = URL.createObjectURL(generated.png);
        urls.push(svg, png);
        setResult({ svg, png, width: generated.width, height: generated.height });
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not generate this barcode.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [value, format, foreground, background, height, showText]);
  function reset() {
    setValue("1234567890");
    setFormat("CODE128");
    setForeground("#000000");
    setBackground("#FFFFFF");
    setHeight(100);
    setShowText(true);
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Create a free {tool.name.toLowerCase().replace(" generator", "")} for labels and inventory.
        Use Code 128, EAN-13, EAN-8 or UPC-A and download PNG or SVG. Generation does not register a
        retail product code.
      </p>
      <SettingsPanel title="Barcode details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="barcode-format">Barcode format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as BarcodeFormat)}>
              <SelectTrigger id="barcode-format">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CODE128">Code 128</SelectItem>
                <SelectItem value="EAN13">EAN-13</SelectItem>
                <SelectItem value="EAN8">EAN-8</SelectItem>
                <SelectItem value="UPC">UPC-A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode-value">Barcode value</Label>
            <Input id="barcode-value" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode-height">Bar height (px)</Label>
            <Input
              id="barcode-height"
              type="number"
              min={40}
              max={200}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="barcode-text" checked={showText} onCheckedChange={setShowText} />
            <Label htmlFor="barcode-text">Show barcode text</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode-foreground">Bar color</Label>
            <Input
              id="barcode-foreground"
              type="color"
              value={foreground}
              onChange={(e) => setForeground(e.target.value)}
              className="h-10 w-20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode-background">Background color</Label>
            <Input
              id="barcode-background"
              type="color"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              className="h-10 w-20"
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          EAN and UPC check digits are added when omitted and checked when included. High contrast
          and quiet space are required; scan-test before printing.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Barcode preview">
        {result && (
          <img
            src={result.svg}
            alt="Generated barcode"
            width={result.width}
            height={result.height}
            className="mx-auto h-auto max-w-full rounded-lg border"
          />
        )}
        <ToolStatus success={!busy && !!result && !error}>
          {busy ? "Generating barcode…" : result ? "Barcode ready" : "Check the barcode details."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <DownloadButton
            label="Download barcode PNG"
            href={busy ? undefined : result?.png}
            fileName="barcode.png"
          />
          <DownloadButton
            label="Download barcode SVG"
            href={busy ? undefined : result?.svg}
            fileName="barcode.svg"
          />
        </div>
        <RestartButton onRestart={reset}>Create another barcode</RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
