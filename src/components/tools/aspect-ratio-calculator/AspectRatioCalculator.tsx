import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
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
import { aspectRatio, ratioDimensions } from "./engine";
export function AspectRatioCalculator({ tool }: { tool: Tool }) {
  const [width, setWidth] = useState("1920"),
    [height, setHeight] = useState("1080"),
    [axis, setAxis] = useState<"width" | "height">("width"),
    [target, setTarget] = useState("1280"),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState("");
  let ratio = "",
    result: { width: number; height: number } | undefined,
    error = "";
  try {
    if (width && height) ratio = aspectRatio(Number(width), Number(height));
    if (ratio && target)
      result = ratioDimensions(Number(width), Number(height), Number(target), axis);
  } catch (e) {
    error = e instanceof Error ? e.message : "Check the dimensions.";
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to simplify a ratio and calculate new dimensions without changing
        proportions.
      </p>
      <SettingsPanel title="Original dimensions">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ratio-width">Original width</Label>
            <Input
              id="ratio-width"
              type="number"
              min={1}
              value={width}
              onChange={(e) => {
                setWidth(e.target.value);
                setCopied(false);
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ratio-height">Original height</Label>
            <Input
              id="ratio-height"
              type="number"
              min={1}
              value={height}
              onChange={(e) => {
                setHeight(e.target.value);
                setCopied(false);
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            [1, 1],
            [4, 3],
            [3, 2],
            [16, 9],
            [9, 16],
          ].map(([w, h]) => (
            <Button
              key={`${w}:${h}`}
              variant="outline"
              onClick={() => {
                setWidth(String(w));
                setHeight(String(h));
                setCopied(false);
              }}
            >
              {w}:{h}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setWidth(height);
            setHeight(width);
            setCopied(false);
          }}
        >
          Swap width and height
        </Button>
      </SettingsPanel>
      <SettingsPanel title="New dimensions">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ratio-axis">Known new dimension</Label>
            <Select
              value={axis}
              onValueChange={(v) => {
                setAxis(v as "width" | "height");
                setCopied(false);
              }}
            >
              <SelectTrigger id="ratio-axis">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="width">Width</SelectItem>
                <SelectItem value="height">Height</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ratio-target">New {axis}</Label>
            <Input
              id="ratio-target"
              type="number"
              min={1}
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                setCopied(false);
              }}
            />
          </div>
        </div>
      </SettingsPanel>
      <SettingsPanel title="Ratio result">
        <ToolStatus success={!!ratio} className="text-3xl font-bold text-primary">
          {ratio ? `Aspect ratio: ${ratio}` : "Enter original dimensions"}
        </ToolStatus>
        {result && (
          <>
            <p className="text-xl font-semibold">
              New dimensions: {result.width} × {result.height}
            </p>
            <div className="flex h-48 items-center justify-center rounded-xl border bg-muted">
              <div
                aria-label="Aspect ratio preview"
                className="max-h-40 max-w-full rounded-lg border-2 border-primary bg-accent"
                style={{
                  aspectRatio: `${Number(width)} / ${Number(height)}`,
                  width: Math.min(240, (160 * Number(width)) / Number(height)),
                }}
              />
            </div>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button
          disabled={!result}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                `${ratio} · ${result?.width} × ${result?.height}`,
              );
              setCopied(true);
            } catch {
              setCopyError("Copy was blocked. Select and copy the result above.");
            }
          }}
        >
          {copied ? "Dimensions copied" : "Copy dimensions"}
        </Button>
        {copyError && (
          <p role="alert" className="text-sm text-destructive">
            {copyError}
          </p>
        )}
        <RestartButton
          onRestart={() => {
            setWidth("1920");
            setHeight("1080");
            setAxis("width");
            setTarget("1280");
            setCopied(false);
            setCopyError("");
          }}
        >
          Start another ratio calculation
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          Use any consistent unit. The calculated dimension is rounded to the nearest whole number,
          so its ratio may differ slightly.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
