import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton } from "../text-tools/TextToolLayout";
import { ColorField } from "../contrast-checker/ContrastChecker";
import {
  DEFAULT_SHADOW,
  MAX_SHADOW_LAYERS,
  SHADOW_PRESETS,
  shadowCss,
  shadowValue,
  type ShadowLayer,
} from "./engine";

function Range({
  label,
  value,
  min,
  max,
  unit = "px",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">
        {label}: {value}
        {unit}
      </p>
      <Slider aria-label={label} value={[value]} min={min} max={max} step={1} onValueChange={(v) => onChange(v[0] ?? value)} />
    </div>
  );
}
const BOX = "#FFFFFF",
  PAGE = "#F1F5F9";
export function BoxShadowGenerator({ tool }: { tool: Tool }) {
  const [layers, setLayers] = useState<ShadowLayer[]>([DEFAULT_SHADOW]),
    [active, setActive] = useState(0),
    [radius, setRadius] = useState(12),
    [box, setBox] = useState(BOX),
    [page, setPage] = useState(PAGE);
  const layer = layers[active] ?? layers[0] ?? DEFAULT_SHADOW;
  const change = (part: Partial<ShadowLayer>) =>
    setLayers((list) => list.map((item, index) => (index === active ? { ...item, ...part } : item)));
  const css = shadowCss(layers, radius);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Move the sliders to shape a shadow, watch the preview, and copy the CSS with the free{" "}
        {tool.name}. Everything is made on your device.
      </p>
      <section aria-label="Preview" className="min-w-0 rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Preview</h2>
        <div className="mt-4 flex min-h-64 items-center justify-center overflow-hidden rounded-xl border p-10" style={{ backgroundColor: page }}>
          <div
            role="img"
            aria-label="Box with your shadow"
            className="h-32 w-full max-w-56"
            style={{ backgroundColor: box, borderRadius: `${radius}px`, boxShadow: shadowValue(layers) }}
          />
        </div>
      </section>
      <SettingsPanel title="Shadow">
        <div role="group" aria-label="Start from a ready-made shadow" className="flex flex-wrap gap-2">
          {SHADOW_PRESETS.map((preset) => (
            <Button
              key={preset.name}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setLayers(preset.layers);
                setActive(0);
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>
        {layers.length > 1 && (
          <div role="group" aria-label="Choose a layer to change" className="flex flex-wrap gap-2">
            {layers.map((_, index) => (
              <Button
                key={index}
                type="button"
                size="sm"
                variant={index === active ? "default" : "outline"}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                Layer {index + 1}
              </Button>
            ))}
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Range label="Move right or left" value={layer.x} min={-100} max={100} onChange={(x) => change({ x })} />
          <Range label="Move down or up" value={layer.y} min={-100} max={100} onChange={(y) => change({ y })} />
          <Range label="Blur" value={layer.blur} min={0} max={150} onChange={(blur) => change({ blur })} />
          <Range label="Spread" value={layer.spread} min={-50} max={50} onChange={(spread) => change({ spread })} />
          <Range label="Opacity" value={layer.opacity} min={0} max={100} unit="%" onChange={(opacity) => change({ opacity })} />
          <ColorField id="shadow-color" label="Shadow color" value={layer.color.toUpperCase()} onChange={(color) => change({ color })} />
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Inside the box (inset)
            <Switch aria-label="Inside the box (inset)" checked={layer.inset} onCheckedChange={(inset) => change({ inset })} />
          </label>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            disabled={layers.length >= MAX_SHADOW_LAYERS}
            onClick={() => {
              setLayers([...layers, { ...DEFAULT_SHADOW, y: 2, blur: 6, spread: 0, opacity: 15 }]);
              setActive(layers.length);
            }}
          >
            Add another layer
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={layers.length <= 1}
            onClick={() => {
              setLayers(layers.filter((_, index) => index !== active));
              setActive(Math.max(0, active - 1));
            }}
          >
            Remove this layer
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Stacking two or three soft layers looks more natural than one heavy shadow. Up to{" "}
          {MAX_SHADOW_LAYERS} layers.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Box and background">
        <div className="grid gap-5 sm:grid-cols-2">
          <Range label="Rounded corners" value={radius} min={0} max={100} onChange={setRadius} />
          <span className="hidden sm:block" />
          <ColorField id="shadow-box" label="Box color" value={box} onChange={setBox} />
          <ColorField id="shadow-page" label="Background color" value={page} onChange={setPage} />
        </div>
        <p className="text-xs text-muted-foreground">
          The box and background colors are only for the preview. They are not part of the CSS.
        </p>
      </SettingsPanel>
      <SettingsPanel title="CSS code">
        <ToolStatus success={true}>Ready to copy.</ToolStatus>
        <Label htmlFor="shadow-css" className="sr-only">
          CSS code
        </Label>
        <Textarea id="shadow-css" readOnly rows={4} className="font-mono text-sm" value={css} />
        <div className="flex flex-col gap-2">
          <CopyButton value={css} label="Copy CSS" />
          <RestartButton
            size="lg"
            onRestart={() => {
              setLayers([DEFAULT_SHADOW]);
              setActive(0);
              setRadius(12);
              setBox(BOX);
              setPage(PAGE);
            }}
          >
            Start a new shadow
          </RestartButton>
        </div>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
