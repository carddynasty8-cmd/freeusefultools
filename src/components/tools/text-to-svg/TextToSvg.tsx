import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice, ColorControl, NumberControl } from "../workspace/EditorControls";
import { encodeCanvas } from "../image-compressor/engine";
import { renderSvg } from "../svg-to-png/engine";
import {
  DEFAULT_TEXT_SVG,
  textToSvg,
  type OutlineFont,
  type TextAlign,
  type TextSvgOptions,
} from "./engine";

/** Open-source fonts bundled with the site, so nothing is fetched from another service. */
const FONTS: Record<string, { label: string; load: () => Promise<{ default: string }> }> = {
  inter: {
    label: "Inter Bold — clean sans-serif",
    load: () => import("@fontsource/inter/files/inter-latin-700-normal.woff?url"),
  },
  playfair: {
    label: "Playfair Display Bold — elegant serif",
    load: () =>
      import("@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff?url"),
  },
  mono: {
    label: "Roboto Mono Bold — monospace",
    load: () => import("@fontsource/roboto-mono/files/roboto-mono-latin-700-normal.woff?url"),
  },
  pacifico: {
    label: "Pacifico — brush script",
    load: () => import("@fontsource/pacifico/files/pacifico-latin-400-normal.woff?url"),
  },
  bebas: {
    label: "Bebas Neue — tall capitals",
    load: () => import("@fontsource/bebas-neue/files/bebas-neue-latin-400-normal.woff?url"),
  },
};
export function TextToSvg({ tool }: { tool: Tool }) {
  const [options, setOptions] = useState<TextSvgOptions>(DEFAULT_TEXT_SVG),
    [background, setBackground] = useState("#ffffff"),
    [fontKey, setFontKey] = useState("inter"),
    [font, setFont] = useState<OutlineFont | null>(null),
    [error, setError] = useState(""),
    [result, setResult] = useState<{
      svg: string;
      svgUrl: string;
      pngUrl: string;
      width: number;
      height: number;
    } | null>(null),
    [copied, setCopied] = useState("");
  const cache = useRef(new Map<string, OutlineFont>()),
    run = useRef(0),
    urls = useRef<string[]>([]);
  const set = (updates: Partial<TextSvgOptions>) =>
    setOptions((current) => ({ ...current, ...updates }));
  useEffect(
    () => () => {
      run.current++;
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );
  useEffect(() => {
    let cancelled = false;
    const cached = cache.current.get(fontKey);
    if (cached) {
      setFont(cached);
      return;
    }
    setFont(null);
    void (async () => {
      try {
        const entry = FONTS[fontKey];
        if (!entry) throw new Error("Unknown font.");
        const [{ parse }, file] = await Promise.all([import("opentype.js"), entry.load()]);
        const bytes = await (await fetch(file.default)).arrayBuffer();
        const parsed = parse(bytes) as unknown as OutlineFont;
        cache.current.set(fontKey, parsed);
        if (!cancelled) setFont(parsed);
      } catch {
        if (!cancelled) setError("This font could not be loaded. Try another font.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fontKey]);
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    setCopied("");
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    if (!font) return;
    setError("");
    const timer = setTimeout(async () => {
      try {
        const made = textToSvg(font, options);
        const scale = Math.min(
          1,
          Math.sqrt(4_000_000 / (made.width * made.height)),
          8192 / Math.max(made.width, made.height),
        );
        const canvas = await renderSvg(
          made.svg,
          Math.max(1, Math.floor(made.width * scale)),
          Math.max(1, Math.floor(made.height * scale)),
          null,
        );
        const png = await encodeCanvas(canvas, "png", 1);
        if (token !== run.current) return;
        const svgUrl = URL.createObjectURL(new Blob([made.svg], { type: "image/svg+xml" })),
          pngUrl = URL.createObjectURL(png);
        urls.current = [svgUrl, pngUrl];
        setResult({ ...made, svgUrl, pngUrl });
      } catch (e) {
        if (token === run.current)
          setError(e instanceof Error ? e.message : "Could not create the SVG.");
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [font, options]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Turn text into real vector outlines. Each letter becomes a path, so the SVG looks the same
        everywhere without the font installed. {tool.name} is free and works on your device.
      </p>
      <SettingsPanel title="Text settings">
        <div className="space-y-2">
          <Label htmlFor="svg-text">Your text</Label>
          <Textarea
            id="svg-text"
            value={options.text}
            maxLength={300}
            onChange={(e) => set({ text: e.target.value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Font"
            value={fontKey}
            onChange={setFontKey}
            options={Object.entries(FONTS).map(([value, f]) => ({ value, label: f.label }))}
          />
          <Choice
            label="Alignment"
            value={options.align}
            onChange={(v) => set({ align: v as TextAlign })}
            options={[
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
            ]}
          />
          <NumberControl
            label="Font size (px)"
            value={options.size}
            min={8}
            max={400}
            onChange={(v) => set({ size: v })}
          />
          <NumberControl
            label="Letter spacing (px)"
            value={options.spacing}
            min={-20}
            max={200}
            onChange={(v) => set({ spacing: v })}
          />
          <ColorControl
            label="Fill color"
            value={options.fill}
            onChange={(v) => set({ fill: v })}
          />
          <NumberControl
            label="Outline width (px)"
            value={options.strokeWidth}
            max={40}
            onChange={(v) => set({ strokeWidth: v })}
          />
          {options.strokeWidth > 0 && (
            <ColorControl
              label="Outline color"
              value={options.stroke}
              onChange={(v) => set({ stroke: v })}
            />
          )}
          <NumberControl
            label="Padding (px)"
            value={options.padding}
            max={400}
            onChange={(v) => set({ padding: v })}
          />
          <label className="flex items-center justify-between gap-3 text-sm">
            Transparent background
            <Switch
              aria-label="Transparent background"
              checked={options.background === null}
              onCheckedChange={(on) => set({ background: on ? null : background })}
            />
          </label>
          {options.background !== null && (
            <ColorControl
              label="Background color"
              value={options.background}
              onChange={(v) => {
                setBackground(v);
                set({ background: v });
              }}
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          The bundled fonts cover Latin letters, numbers and common punctuation. Emoji and other
          scripts are not supported. Outlined text can no longer be edited as text.
        </p>
      </SettingsPanel>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <section aria-label="SVG result" className="min-w-0 rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">SVG result</h2>
        <ToolStatus success={!!result && !error} className="my-3">
          {result
            ? `${result.width} × ${result.height} px · vector outlines`
            : error
              ? "Fix the settings above to prepare your SVG."
              : "Preparing your SVG…"}
        </ToolStatus>
        {result && (
          <div
            className="mb-4 rounded-xl border p-3"
            style={{
              backgroundImage: "repeating-conic-gradient(#e4e4e7 0% 25%, #ffffff 0% 50%)",
              backgroundSize: "20px 20px",
            }}
          >
            <img
              src={result.pngUrl}
              alt="Outlined text preview"
              width={result.width}
              height={result.height}
              className="mx-auto h-auto max-h-72 w-auto max-w-full"
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <DownloadButton href={result?.svgUrl} fileName="text.svg" label="Download SVG" />
          <DownloadButton href={result?.pngUrl} fileName="text.png" label="Download PNG" />
          <Button
            variant="outline"
            size="lg"
            disabled={!result}
            onClick={async () => {
              if (!result) return;
              try {
                await navigator.clipboard.writeText(result.svg);
                setCopied("SVG code copied");
              } catch {
                setCopied("Copy unavailable in this browser. Download the SVG instead.");
              }
            }}
          >
            Copy SVG code
          </Button>
          <ToolStatus success={copied === "SVG code copied"}>
            {copied}
          </ToolStatus>
          <RestartButton
            size="lg"
            onRestart={() => {
              setOptions(DEFAULT_TEXT_SVG);
              setFontKey("inter");
              setBackground("#ffffff");
            }}
          >
            Create another text SVG
          </RestartButton>
        </div>
      </section>
    </ToolWorkspace>
  );
}
