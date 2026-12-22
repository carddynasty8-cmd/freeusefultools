import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import {
  SIZE_UNITS,
  SPEED_UNITS,
  sizeInBytes,
  rawImageBytes,
  transferSeconds,
  formatNumber,
  formatDuration,
  type SizeUnit,
  type SpeedUnit,
} from "./engine";

type Mode = "convert" | "image" | "transfer";
export function FileSizeCalculator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState<Mode>("convert");
  const [size, setSize] = useState("");
  const [unit, setUnit] = useState<SizeUnit>("MB");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [depth, setDepth] = useState("24");
  const [speed, setSpeed] = useState("");
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>("Mbps");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  let bytes: number | undefined,
    seconds: number | undefined,
    error = "";
  try {
    if (mode === "image") {
      if (width.trim() && height.trim())
        bytes = rawImageBytes(Number(width), Number(height), Number(depth));
    } else if (size.trim()) {
      bytes = sizeInBytes(Number(size), unit);
      if (mode === "transfer" && speed.trim())
        seconds = transferSeconds(bytes, Number(speed), speedUnit);
    }
  } catch (e) {
    bytes = undefined;
    error = e instanceof Error ? e.message : "Check your values.";
  }
  const resultText =
    mode === "transfer"
      ? seconds === undefined
        ? "Enter a file size and transfer speed"
        : formatDuration(seconds)
      : bytes === undefined
        ? mode === "image"
          ? "Enter image dimensions"
          : "Enter a file size"
        : `${formatNumber(bytes)} bytes`;
  const canCopy = mode === "transfer" ? seconds !== undefined : bytes !== undefined;
  const clearCopy = () => {
    setCopied(false);
    setCopyError("");
  };
  function reset() {
    setMode("convert");
    setSize("");
    setUnit("MB");
    setWidth("");
    setHeight("");
    setDepth("24");
    setSpeed("");
    setSpeedUnit("Mbps");
    clearCopy();
  }
  function numberField(
    id: string,
    label: string,
    value: string,
    setter: (value: string) => void,
    whole = false,
  ) {
    return (
      <div className="space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <Input
          id={id}
          type="number"
          min="0"
          step={whole ? "1" : "any"}
          value={value}
          onChange={(e) => {
            setter(e.target.value);
            clearCopy();
          }}
        />
      </div>
    );
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to convert storage units, estimate uncompressed image sizes, or
        calculate ideal transfer times. Results update as you type. No files or uploads needed.
      </p>
      <SettingsPanel title="Calculation settings">
        <div className="space-y-2">
          <Label htmlFor="size-mode">Calculation</Label>
          <Select
            value={mode}
            onValueChange={(v) => {
              setMode(v as Mode);
              clearCopy();
            }}
          >
            <SelectTrigger id="size-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="convert">Convert file size</SelectItem>
              <SelectItem value="image">Estimate image size</SelectItem>
              <SelectItem value="transfer">Estimate transfer time</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {mode === "image" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {numberField("size-width", "Width (pixels)", width, setWidth, true)}
              {numberField("size-height", "Height (pixels)", height, setHeight, true)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="size-depth">Color depth</Label>
              <Select
                value={depth}
                onValueChange={(v) => {
                  setDepth(v);
                  clearCopy();
                }}
              >
                <SelectTrigger id="size-depth">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 bit — black and white</SelectItem>
                  <SelectItem value="8">8 bits — grayscale / indexed</SelectItem>
                  <SelectItem value="24">24 bits — RGB color</SelectItem>
                  <SelectItem value="32">32 bits — RGB + transparency</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {numberField("size-value", "File size", size, setSize)}
              <div className="space-y-2">
                <Label htmlFor="size-unit">Size unit</Label>
                <Select
                  value={unit}
                  onValueChange={(v) => {
                    setUnit(v as SizeUnit);
                    clearCopy();
                  }}
                >
                  <SelectTrigger id="size-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SIZE_UNITS.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {mode === "transfer" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {numberField("size-speed", "Transfer speed", speed, setSpeed)}
                <div className="space-y-2">
                  <Label htmlFor="size-speed-unit">Speed unit</Label>
                  <Select
                    value={speedUnit}
                    onValueChange={(v) => {
                      setSpeedUnit(v as SpeedUnit);
                      clearCopy();
                    }}
                  >
                    <SelectTrigger id="size-speed-unit">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SPEED_UNITS.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </>
        )}
      </SettingsPanel>
      <SettingsPanel title="Calculation result">
        <div className="rounded-xl border bg-accent p-6">
          <p role="status" className="break-words text-3xl font-bold text-primary">
            {resultText}
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {bytes !== undefined && mode !== "transfer" && (
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SIZE_UNITS.map((u) => (
              <div key={u.id} className="min-w-0 rounded-lg border p-3">
                <dt className="text-sm text-muted-foreground">{u.label}</dt>
                <dd className="mt-1 break-words font-semibold">
                  {formatNumber(bytes! / u.bytes)} {u.id}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <p className="text-sm text-muted-foreground">
          {mode === "image"
            ? "Raw estimate = width × height × bits per pixel ÷ 8, rounded up to a whole byte. JPG, PNG and WebP use compression, so actual file sizes will differ. Metadata and format overhead are not included."
            : mode === "transfer"
              ? "Ideal time = file size in bits ÷ speed in bits per second. One byte is 8 bits; Mbps and MB/s are not the same. Actual transfers usually take longer due to network overhead and changing speeds."
              : "Decimal units use 1,000: 1 KB = 1,000 bytes. Binary units use 1,024: 1 KiB = 1,024 bytes. Displayed results are rounded to 10 significant digits."}
        </p>
        <Button
          disabled={!canCopy}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                mode === "transfer"
                  ? resultText
                  : SIZE_UNITS.map((u) => `${formatNumber(bytes! / u.bytes)} ${u.id}`).join("\n"),
              );
              setCopied(true);
              setCopyError("");
            } catch {
              setCopyError("Copy was blocked. Select and copy the result above.");
            }
          }}
        >
          {copied ? "Result copied" : "Copy result"}
        </Button>
        {copyError && (
          <p role="alert" className="text-sm text-destructive">
            {copyError}
          </p>
        )}
        <RestartButton onRestart={reset}>Start another calculation</RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
