import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { CopyValue } from "../workspace/EditorControls";
import { formatHex, formatHsl, formatRgb, parseHex, parseHsl, parseRgb, type Rgba } from "./engine";

const START: Rgba = { r: 99, g: 102, b: 241, a: 1 };
type Field = "hex" | "rgb" | "hsl";
const FIELDS: { key: Field; label: string; hint: string; parse: (v: string) => Rgba | null }[] = [
  { key: "hex", label: "HEX", hint: "For example #6366F1 or #6366F180", parse: parseHex },
  { key: "rgb", label: "RGB", hint: "For example rgb(99, 102, 241)", parse: parseRgb },
  { key: "hsl", label: "HSL", hint: "For example hsl(239, 84%, 67%)", parse: parseHsl },
];
function texts(c: Rgba): Record<Field, string> {
  return { hex: formatHex(c), rgb: formatRgb(c), hsl: formatHsl(c) };
}
export function ColorConverter({ tool }: { tool: Tool }) {
  const [color, setColor] = useState(START),
    [values, setValues] = useState(texts(START)),
    [invalid, setInvalid] = useState<Field | null>(null);
  function apply(next: Rgba) {
    setColor(next);
    setValues(texts(next));
    setInvalid(null);
  }
  function type(field: (typeof FIELDS)[number], text: string) {
    const parsed = field.parse(text);
    if (!parsed) {
      setValues((current) => ({ ...current, [field.key]: text }));
      setInvalid(field.key);
      return;
    }
    setColor(parsed);
    setValues({ ...texts(parsed), [field.key]: text });
    setInvalid(null);
  }
  const css = formatRgb(color);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Type a color in any format and the others update instantly. {tool.name} is free and works on
        your device.
      </p>
      <SettingsPanel title="Color values">
        <div className="grid gap-4 sm:grid-cols-3">
          {FIELDS.map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`color-${field.key}`}>{field.label}</Label>
              <Input
                id={`color-${field.key}`}
                value={values[field.key]}
                spellCheck={false}
                autoCapitalize="off"
                aria-invalid={invalid === field.key}
                onChange={(e) => type(field, e.target.value)}
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">{field.hint}</p>
            </div>
          ))}
        </div>
        {invalid && (
          <p role="alert" className="text-sm text-destructive">
            That {invalid.toUpperCase()} value is not a valid color yet. The other fields keep the
            last valid color.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Label className="block">
            Pick a color
            <input
              aria-label="Pick a color"
              type="color"
              value={formatHex({ ...color, a: 1 }).toLowerCase()}
              onChange={(e) => {
                const picked = parseHex(e.target.value);
                if (picked) apply({ ...picked, a: color.a });
              }}
              className="mt-2 block h-11 w-full cursor-pointer rounded-md border bg-background p-1"
            />
          </Label>
          <div className="space-y-3">
            <p className="text-sm font-medium">Opacity: {Math.round(color.a * 100)}%</p>
            <Slider
              aria-label="Opacity"
              min={0}
              max={100}
              step={1}
              value={[Math.round(color.a * 100)]}
              onValueChange={(v) => apply({ ...color, a: (v[0] ?? 100) / 100 })}
            />
          </div>
        </div>
      </SettingsPanel>
      <section aria-label="Color preview" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Color preview</h2>
        <div
          className="mt-4 h-32 overflow-hidden rounded-xl border"
          style={{
            backgroundImage: "repeating-conic-gradient(#d4d4d8 0% 25%, #ffffff 0% 50%)",
            backgroundSize: "20px 20px",
          }}
        >
          <div
            role="img"
            aria-label={`Preview of ${css}`}
            className="size-full"
            style={{ backgroundColor: css }}
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <CopyValue label="Copy HEX" value={formatHex(color)} />
          <CopyValue label="Copy RGB" value={formatRgb(color)} />
          <CopyValue label="Copy HSL" value={formatHsl(color)} />
        </div>
        <RestartButton size="lg" className="mt-4 w-full" onRestart={() => apply(START)}>
          Convert another color
        </RestartButton>
      </section>
    </ToolWorkspace>
  );
}
