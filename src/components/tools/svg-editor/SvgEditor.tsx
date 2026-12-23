import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { Choice, ColorControl, NumberControl } from "../workspace/EditorControls";
import { encodeCanvas, sizeLabel } from "../image-compressor/engine";
import { readImageBytes } from "../workspace/image-file";
import { prepareSvg, renderSvg } from "../svg-to-png/engine";
import { editSvg, svgColors, type Rotation } from "./engine";

export function SvgEditor({ tool }: { tool: Tool }) {
  const [code, setCode] = useState(""),
    [name, setName] = useState("image"),
    [colors, setColors] = useState<Record<string, string>>({}),
    [width, setWidth] = useState(512),
    [rotate, setRotate] = useState<Rotation>(0),
    [flipH, setFlipH] = useState(false),
    [flipV, setFlipV] = useState(false),
    [transparent, setTransparent] = useState(true),
    [background, setBackground] = useState("#ffffff"),
    [opening, setOpening] = useState(false),
    [readError, setReadError] = useState(""),
    [renderError, setRenderError] = useState(""),
    [busy, setBusy] = useState(false),
    [result, setResult] = useState<{ svgUrl: string; pngUrl: string; size: number } | null>(null);
  const run = useRef(0),
    pick = useRef(0),
    urls = useRef<string[]>([]);
  useEffect(
    () => () => {
      run.current++;
      pick.current++;
      urls.current.forEach((u) => URL.revokeObjectURL(u));
    },
    [],
  );
  const found = useMemo(() => {
    if (!code.trim()) return { colors: [] as string[], error: "" };
    try {
      return { colors: svgColors(code), error: "" };
    } catch (e) {
      return { colors: [] as string[], error: e instanceof Error ? e.message : "Invalid SVG." };
    }
  }, [code]);
  const edited = useMemo(() => {
    if (!code.trim() || found.error) return null;
    try {
      return {
        ...editSvg(code, {
          colors,
          rotate,
          flipH,
          flipV,
          background: transparent ? null : background,
          width,
        }),
        error: "",
      };
    } catch (e) {
      return {
        text: "",
        width: 0,
        height: 0,
        error: e instanceof Error ? e.message : "Could not edit this SVG.",
      };
    }
  }, [code, found.error, colors, rotate, flipH, flipV, transparent, background, width]);
  function load(text: string) {
    setCode(text);
    setColors({});
    setReadError("");
    try {
      const svg = prepareSvg(text);
      setWidth(Math.max(1, Math.min(2048, Math.round(svg.width))));
    } catch {
      // The validation message is shown from the same text below.
    }
  }
  async function upload(files: File[]) {
    const file = files[0];
    if (!file) return;
    const token = ++pick.current;
    setOpening(true);
    try {
      if (file.size > 2_000_000) throw new Error("Choose an SVG smaller than 2 MB.");
      const bytes = await readImageBytes(file);
      if (token !== pick.current) return;
      setName(file.name.replace(/\.svg$/i, "") || "image");
      setRotate(0);
      setFlipH(false);
      setFlipV(false);
      load(new TextDecoder().decode(bytes));
    } catch (e) {
      if (token === pick.current)
        setReadError(
          e instanceof Error ? e.message : "Could not read this SVG. Try pasting its code.",
        );
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    setRenderError("");
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    if (!edited || edited.error) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const scale = Math.min(1, Math.sqrt(4_000_000 / (edited.width * edited.height)));
        const canvas = await renderSvg(
          edited.text,
          Math.max(1, Math.floor(edited.width * scale)),
          Math.max(1, Math.floor(edited.height * scale)),
          null,
        );
        const png = await encodeCanvas(canvas, "png", 1);
        if (token !== run.current) return;
        const svgBlob = new Blob([edited.text], { type: "image/svg+xml" });
        const svgUrl = URL.createObjectURL(svgBlob),
          pngUrl = URL.createObjectURL(png);
        urls.current = [svgUrl, pngUrl];
        setResult({ svgUrl, pngUrl, size: svgBlob.size });
      } catch (e) {
        if (token === run.current)
          setRenderError(e instanceof Error ? e.message : "Could not preview this SVG.");
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [edited]);
  const error = readError || found.error || edited?.error || renderError;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Recolor, resize, rotate and flip an SVG, or edit its code with a live preview. {tool.name}{" "}
        is free and your file stays on your device.
      </p>
      <UploadArea
        accept="image/svg+xml,.svg"
        disabled={opening}
        onFiles={(files) => void upload(files)}
        title={opening ? "Opening SVG…" : "Choose an SVG file"}
        hint="Up to 2 MB · No external images, styles, scripts, or fonts"
      />
      <SettingsPanel title="Edit the code">
        <Label>
          SVG code
          <Textarea
            aria-label="SVG code"
            value={code}
            spellCheck={false}
            onChange={(e) => {
              pick.current++;
              load(e.target.value);
            }}
            placeholder="Paste your SVG code here to edit and preview it…"
            className="mt-2 min-h-40 font-mono"
          />
        </Label>
        <p className="text-xs text-muted-foreground">
          Edit shapes, paths and text directly in the code; the preview follows as you type.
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
      {!!code.trim() && !found.error && (
        <>
          <SettingsPanel title="Colors">
            {found.colors.length ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {found.colors.map((color, i) => (
                  <ColorControl
                    key={color}
                    label={`Color ${i + 1}`}
                    value={colors[color] ?? color}
                    onChange={(v) => setColors((current) => ({ ...current, [color]: v }))}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No hex colors found. Shapes without a fill are black by default; add a fill such as
                fill="#000000" in the code to recolor them here.
              </p>
            )}
          </SettingsPanel>
          <SettingsPanel title="Size and orientation">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberControl
                label="Output width (px)"
                value={width}
                min={1}
                max={8192}
                onChange={setWidth}
              />
              <Choice
                label="Rotation"
                value={String(rotate)}
                onChange={(v) => setRotate(Number(v) as Rotation)}
                options={[
                  { value: "0", label: "None" },
                  { value: "90", label: "90° clockwise" },
                  { value: "180", label: "180°" },
                  { value: "270", label: "90° counterclockwise" },
                ]}
              />
              <label className="flex items-center justify-between gap-3 text-sm">
                Flip horizontally
                <Switch aria-label="Flip horizontally" checked={flipH} onCheckedChange={setFlipH} />
              </label>
              <label className="flex items-center justify-between gap-3 text-sm">
                Flip vertically
                <Switch aria-label="Flip vertically" checked={flipV} onCheckedChange={setFlipV} />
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
                <ColorControl
                  label="Background color"
                  value={background}
                  onChange={setBackground}
                />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Height follows the artwork's proportions. The downloaded SVG is cleaned up: unknown
              attributes are removed. PNG export is limited to 4 megapixels.
            </p>
          </SettingsPanel>
        </>
      )}
      <section aria-label="Edited SVG" className="min-w-0 rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Edited SVG</h2>
        <ToolStatus success={!busy && !!result && !!edited && !error} className="my-3">
          {busy
            ? "Updating preview…"
            : result && edited
              ? `${edited.width} × ${edited.height} px · SVG ${sizeLabel(result.size)}`
              : "Add SVG code to start editing."}
        </ToolStatus>
        {result && edited && (
          <div
            className="mb-4 rounded-xl border p-3"
            style={{
              backgroundImage: "repeating-conic-gradient(#e4e4e7 0% 25%, #ffffff 0% 50%)",
              backgroundSize: "20px 20px",
            }}
          >
            <img
              src={result.pngUrl}
              alt="Edited SVG preview"
              width={edited.width}
              height={edited.height}
              className="mx-auto h-auto max-h-96 w-auto max-w-full"
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <DownloadButton
            href={busy ? undefined : result?.svgUrl}
            fileName={`${name}-edited.svg`}
            label="Download SVG"
          />
          <DownloadButton
            href={busy ? undefined : result?.pngUrl}
            fileName={`${name}-edited.png`}
            label="Download PNG"
          />
          <RestartButton
            size="lg"
            onRestart={() => {
              pick.current++;
              setCode("");
              setColors({});
              setRotate(0);
              setFlipH(false);
              setFlipV(false);
              setTransparent(true);
              setReadError("");
              setName("image");
            }}
          >
            Edit another SVG
          </RestartButton>
        </div>
      </section>
    </ToolWorkspace>
  );
}
