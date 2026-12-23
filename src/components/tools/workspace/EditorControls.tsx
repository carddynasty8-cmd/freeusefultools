import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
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
import { useState, type MouseEvent } from "react";
import { toHex } from "../color-palette-generator/engine";
import type { EditorImageState } from "./ImageEditor";
export function NumberControl({
  label,
  value,
  onChange,
  min = 0,
  max = 200,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        <Input
          aria-label={label}
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            if (e.target.value !== "") onChange(Number(e.target.value));
          }}
        />
      </Label>
    </div>
  );
}
export function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="block">
        {label}
        <input
          aria-label={label}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 block h-11 w-full cursor-pointer rounded-md border bg-background p-1"
        />
      </Label>
      <p className="text-xs text-muted-foreground">{value.toUpperCase()}</p>
    </div>
  );
}
export function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function ImageSample({
  state,
  onPick,
}: {
  state: EditorImageState;
  onPick: (hex: string) => void;
}) {
  const [error, setError] = useState("");
  function pick(e: MouseEvent<HTMLButtonElement>) {
    const image = state.image;
    if (!image) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(
        image.canvas.width - 1,
        Math.floor(((e.clientX - rect.left) / rect.width) * image.canvas.width),
      ),
    );
    const y = Math.max(
      0,
      Math.min(
        image.canvas.height - 1,
        Math.floor(((e.clientY - rect.top) / rect.height) * image.canvas.height),
      ),
    );
    const ctx = image.canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(
      e.detail === 0 ? Math.floor(image.canvas.width / 2) : x,
      e.detail === 0 ? Math.floor(image.canvas.height / 2) : y,
      1,
      1,
    ).data;
    if (!data[3]) {
      setError("That pixel is transparent. Pick a visible color.");
      return;
    }
    setError("");
    onPick(toHex(data[0] ?? 0, data[1] ?? 0, data[2] ?? 0));
  }
  return (
    state.image && (
      <section aria-label="Sample image" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Pick a color from the image</h2>
        <p className="my-3 text-xs text-muted-foreground">
          Tap or click a pixel. Press Enter to sample the center pixel. Touching elsewhere scrolls
          normally.
        </p>
        <div className="flex justify-center">
          <button
            aria-label="Sample image color"
            onClick={pick}
            className="block max-w-full cursor-crosshair rounded-md focus-visible:ring-3 focus-visible:ring-ring"
          >
            <img
              src={state.preview}
              alt="Image for color sampling"
              width={state.image.canvas.width}
              height={state.image.canvas.height}
              className="block h-auto w-auto max-h-96 max-w-full"
            />
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </section>
    )
  );
}
export function CopyValue({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setMessage("Copied");
          } catch {
            setMessage("Copy unavailable. Select and copy the text below.");
          }
        }}
      >
        {label}
      </Button>
      <p className="break-all font-mono text-sm select-text">{value}</p>
      <ToolStatus success={message === "Copied"}>
        {message}
      </ToolStatus>
    </div>
  );
}
