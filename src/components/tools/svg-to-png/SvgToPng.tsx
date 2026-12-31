import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { ColorControl, NumberControl } from "../workspace/EditorControls";
import { encodeCanvas, sizeLabel } from "../image-compressor/engine";
import { readImageBytes } from "../workspace/image-file";
import { prepareSvg, renderSvg } from "./engine";
export function SvgToPng({ tool }: { tool: Tool }) {
  const [code, setCode] = useState(""),
    [revision, setRevision] = useState(0),
    [width, setWidth] = useState(512),
    [height, setHeight] = useState(512),
    [locked, setLocked] = useState(true),
    [ratio, setRatio] = useState(1),
    [transparent, setTransparent] = useState(true),
    [background, setBackground] = useState("#ffffff"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [opening, setOpening] = useState(false),
    [result, setResult] = useState<{ url: string; size: number } | null>(null),
    [name, setName] = useState("image");
  const run = useRef(0),
    pick = useRef(0),
    url = useRef("");
  useEffect(
    () => () => {
      run.current++;
      pick.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  function load(text: string) {
    setRevision((current) => current + 1);
    setCode(text);
    setError("");
    try {
      const svg = prepareSvg(text);
      setRatio(svg.width / svg.height);
      const scale = Math.min(
        1,
        2048 / Math.max(svg.width, svg.height),
        Math.sqrt(4_000_000 / (svg.width * svg.height)),
      );
      setWidth(Math.max(1, Math.round(svg.width * scale)));
      setHeight(Math.max(1, Math.round(svg.height * scale)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid SVG.");
    }
  }
  async function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    const token = ++pick.current;
    run.current++;
    setResult(null);
    setOpening(true);
    try {
      if (file.size > 2_000_000) throw new Error("Choose an SVG smaller than 2 MB.");
      const bytes = await readImageBytes(file);
      if (token !== pick.current) return;
      setName(file.name.replace(/\.svg$/i, "") || "image");
      load(new TextDecoder().decode(bytes));
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "Could not read this SVG. Try pasting its code.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    if (!code.trim()) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const canvas = await renderSvg(code, width, height, transparent ? null : background);
        const blob = await encodeCanvas(canvas, "png", 1);
        if (run.current !== token) return;
        url.current = URL.createObjectURL(blob);
        setResult({ url: url.current, size: blob.size });
        setError("");
      } catch (e) {
        if (run.current === token) setError(e instanceof Error ? e.message : "Conversion failed.");
      } finally {
        if (run.current === token) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [code, width, height, transparent, background, revision]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Convert a self-contained static SVG into a PNG locally. Paste SVG code or pick a file.
      </p>
      <UploadArea
        accept="image/svg+xml,.svg"
        disabled={opening}
        onFiles={(files) => void upload(files)}
        title={opening ? "Opening SVG…" : "Choose an SVG file"}
        hint="Up to 2 MB · No external images, styles, scripts, or fonts"
      />
      <SettingsPanel title="SVG settings">
        <Label>
          SVG code
          <Textarea
            aria-label="SVG code"
            value={code}
            onChange={(e) => {
              pick.current++;
              load(e.target.value);
            }}
            placeholder="Paste your SVG code here to convert it to PNG…"
            className="mt-2 min-h-40 font-mono"
          />
        </Label>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberControl
            label="Output width (px)"
            value={width}
            max={8192}
            min={1}
            onChange={(v) => {
              setWidth(v);
              if (locked) setHeight(Math.max(1, Math.round(v / ratio)));
            }}
          />
          <NumberControl
            label="Output height (px)"
            value={height}
            max={8192}
            min={1}
            onChange={(v) => {
              setHeight(v);
              if (locked) setWidth(Math.max(1, Math.round(v * ratio)));
            }}
          />
          <label className="flex items-center justify-between gap-3 text-sm">
            Lock aspect ratio
            <Switch aria-label="Lock aspect ratio" checked={locked} onCheckedChange={setLocked} />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm">
            Transparent background
            <Switch
              aria-label="Transparent background"
              checked={transparent}
              onCheckedChange={setTransparent}
            />
          </label>
          {!transparent && (
            <ColorControl label="Background color" value={background} onChange={setBackground} />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Maximum output: 4 megapixels and 8192 px per side. SVGs using inline styles must be
          exported with presentation attributes. Text uses local fonts and can look different from
          the original.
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
      <section aria-label="PNG result" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">PNG result</h2>
        <ToolStatus success={!busy && !!result && !error} className="my-3">
          {busy
            ? "Converting SVG…"
            : result
              ? `${width} × ${height} px · ${sizeLabel(result.size)}`
              : "Add SVG code to prepare a PNG."}
        </ToolStatus>
        {result && (
          <img
            src={result.url}
            alt="Converted SVG"
            width={width}
            height={height}
            loading="lazy"
            className="mb-4 h-auto max-h-96 w-full object-contain"
          />
        )}
        <div className="flex flex-col gap-2">
          <DownloadButton
            href={busy || opening ? undefined : result?.url}
            fileName={`${name}.png`}
            label="Download PNG"
          />
          <RestartButton
            size="lg"
            onRestart={() => {
              pick.current++;
              run.current++;
              setCode("");
              setError("");
              setResult(null);
              setOpening(false);
            }}
          >
            Convert another SVG
          </RestartButton>
        </div>
      </section>
      <BatchImageExport
        settingsKey={JSON.stringify([width, height, transparent, background])}
        accept="image/svg+xml,.svg"
        hint="Up to 20 SVGs · 2 MB each"
        details="Convert up to 20 self-contained SVG files to PNG with the width, height and background above, then download one ZIP. Up to 2 MB per SVG; all processing stays on your device."
        transformFile={async (file) => {
          if (file.size > 2_000_000) throw new Error("Choose SVGs smaller than 2 MB each.");
          const canvas = await renderSvg(
            new TextDecoder().decode(await readImageBytes(file)),
            width,
            height,
            transparent ? null : background,
          );
          try {
            return {
              blob: await encodeCanvas(canvas, "png", 1),
              name: `${file.name.replace(/\.svg$/i, "")}.png`,
            };
          } finally {
            canvas.width = 1;
            canvas.height = 1;
          }
        }}
      />
    </ToolWorkspace>
  );
}
