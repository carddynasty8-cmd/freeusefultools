import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice, ColorControl, CopyValue, NumberControl } from "../workspace/EditorControls";
import { encodeCanvas } from "../image-compressor/engine";
import {
  DEFAULT_STOPS,
  drawGradient,
  gradientCss,
  type GradientStop,
  type GradientType,
} from "./engine";
export function GradientGenerator({ tool }: { tool: Tool }) {
  const [type, setType] = useState<GradientType>("linear"),
    [angle, setAngle] = useState(90),
    [stops, setStops] = useState<GradientStop[]>(DEFAULT_STOPS),
    [width, setWidth] = useState(1200),
    [height, setHeight] = useState(800),
    [href, setHref] = useState(""),
    [error, setError] = useState("");
  const run = useRef(0),
    url = useRef("");
  const css = gradientCss(type, angle, stops);
  useEffect(
    () => () => {
      run.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  useEffect(() => {
    const token = ++run.current;
    setHref("");
    setError("");
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    const timer = setTimeout(async () => {
      try {
        const canvas = drawGradient(type, angle, stops, width, height);
        const blob = await encodeCanvas(canvas, "png", 1);
        if (token !== run.current) return;
        url.current = URL.createObjectURL(blob);
        setHref(url.current);
      } catch (e) {
        if (token === run.current)
          setError(e instanceof Error ? e.message : "Could not create gradient.");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [type, angle, stops, width, height]);
  function change(index: number, updates: Partial<GradientStop>) {
    setStops((current) => current.map((s, i) => (i === index ? { ...s, ...updates } : s)));
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Create linear, radial, and conic gradients. Adjust color stops, copy CSS, or download a PNG.
      </p>
      <SettingsPanel title="Gradient settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Gradient type"
            value={type}
            onChange={(v) => setType(v as GradientType)}
            options={[
              { value: "linear", label: "Linear" },
              { value: "radial", label: "Radial" },
              { value: "conic", label: "Conic" },
            ]}
          />
          {type !== "radial" && (
            <NumberControl
              label="Angle (degrees)"
              value={angle}
              min={0}
              max={360}
              onChange={(v) => setAngle(Math.max(0, Math.min(360, v)))}
            />
          )}
          <NumberControl
            label="PNG width (px)"
            value={width}
            min={1}
            max={2048}
            onChange={setWidth}
          />
          <NumberControl
            label="PNG height (px)"
            value={height}
            min={1}
            max={2048}
            onChange={setHeight}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          PNG exports are limited to 4 megapixels and 2048 px per side. The preview uses the same
          gradient direction and stop positions as the export.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Color stops">
        <div className="space-y-4">
          {stops.map((stop, i) => (
            <div
              key={i}
              className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]"
            >
              <ColorControl
                label={`Stop ${i + 1} color`}
                value={stop.color}
                onChange={(v) => change(i, { color: v })}
              />
              <div className="space-y-3">
                <NumberControl
                  label={`Stop ${i + 1} position (%)`}
                  value={stop.position}
                  max={100}
                  onChange={(v) => change(i, { position: Math.max(0, Math.min(100, v)) })}
                />
                <Slider
                  aria-label={`Drag stop ${i + 1}`}
                  min={0}
                  max={100}
                  step={1}
                  value={[stop.position]}
                  onValueChange={(v) => change(i, { position: v[0] ?? 0 })}
                />
              </div>
              <Button
                variant="outline"
                disabled={stops.length <= 2}
                aria-label={`Remove stop ${i + 1}`}
                onClick={() => setStops((current) => current.filter((_, n) => n !== i))}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          disabled={stops.length >= 8}
          onClick={() => setStops((current) => [...current, { color: "#ffffff", position: 50 }])}
        >
          Add color stop
        </Button>
      </SettingsPanel>
      <section aria-label="Gradient preview" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Gradient preview</h2>
        <div
          aria-label="Generated gradient"
          className="mx-auto my-4 w-full rounded-xl border"
          style={{
            background: css,
            aspectRatio: `${Math.max(1, width)} / ${Math.max(1, height)}`,
            maxWidth: 384 * Math.max(1, width) / Math.max(1, height),
          }}
        />
        <CopyValue label="Copy CSS" value={`background: ${css};`} />
        <div className="mt-4 flex flex-col gap-2">
          <DownloadButton
            href={href || undefined}
            fileName="gradient.png"
            label="Download gradient PNG"
          />
          <RestartButton
            size="lg"
            onRestart={() => {
              setType("linear");
              setAngle(90);
              setStops(DEFAULT_STOPS);
              setWidth(1200);
              setHeight(800);
            }}
          >
            Create another gradient
          </RestartButton>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
      </section>
    </ToolWorkspace>
  );
}
