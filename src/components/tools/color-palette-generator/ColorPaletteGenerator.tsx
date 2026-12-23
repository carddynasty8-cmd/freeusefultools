import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import { LockKeyhole, LockKeyholeOpen, Shuffle } from "lucide-react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DownloadButton, SettingsPanel, ToolWorkspace, UploadArea } from "../workspace";
import { openLocalImage } from "../workspace/image-file";
import { cssPalette, extractColors, formatColor, fromHsl, generatePalette, mergeUnlocked, normalizeHex, svgPalette, textColor, type ColorFormat, type Harmony } from "./engine";

export function ColorPaletteGenerator({ tool }: { tool: Tool }) {
  const [base, setBase] = useState("#6366F1");
  const [mode, setMode] = useState<Harmony>("analogous");
  const [colors, setColors] = useState(() => generatePalette("#6366F1", "analogous"));
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false, false]);
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const filesInput = useRef<HTMLInputElement>(null);
  const pick = useRef(0);
  useEffect(() => () => { pick.current++; }, []);
  const valid = normalizeHex(base);
  const allLocked = locked.every(Boolean);
  function apply(nextBase: string, nextMode: Harmony) {
    if (!normalizeHex(nextBase)) return;
    setColors((current) => mergeUnlocked(current, generatePalette(nextBase, nextMode), locked));
    setStatus("Palette updated. Locked colors are unchanged.");
  }
  function shuffle() {
    const next = fromHsl(Math.random() * 360, 45 + Math.random() * 40, 35 + Math.random() * 30);
    setBase(next); apply(next, mode); setError("");
  }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setStatus(`Copied: ${text}`); }
    catch { setStatus("Copy is unavailable in this browser. Select the values below and copy them manually."); }
  }
  async function upload(files: File[]) {
    const file = files[0]; if (!file) return;
    const token = ++pick.current;
    setOpening(true); setError("");
    try {
      const image = await openLocalImage(file);
      if (pick.current !== token) return;
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 200 / Math.max(image.canvas.width, image.canvas.height));
      canvas.width = Math.max(1, Math.round(image.canvas.width * scale));
      canvas.height = Math.max(1, Math.round(image.canvas.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser could not read image colors.");
      context.drawImage(image.canvas, 0, 0, canvas.width, canvas.height);
      const extracted = extractColors(context.getImageData(0, 0, canvas.width, canvas.height).data);
      if (!extracted.length) throw new Error("This image is fully transparent. Choose an image with visible colors.");
      setColors((current) => mergeUnlocked(current, extracted, locked));
      setStatus(`Extracted ${extracted.length} dominant color${extracted.length === 1 ? "" : "s"} from ${file.name}. Locked colors and any unused swatches are unchanged.`);
    } catch (e) { if (pick.current === token) setError(e instanceof Error ? e.message : "This image could not be opened."); }
    finally { if (pick.current === token) setOpening(false); }
  }
  const values = colors.map((color) => formatColor(color, format)).join("\n");
  return <ToolWorkspace>
    <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">Create five harmonious colors, lock your favorites, or pick a photo to find its dominant colors. Everything stays on your device.</p>
    <SettingsPanel title="Palette settings">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2"><Label htmlFor="palette-base">Base color (HEX)</Label><div className="flex gap-2"><Input aria-label="Choose base color" type="color" value={valid ?? "#6366F1"} className="w-12 shrink-0 p-1" onChange={(e) => { setBase(e.target.value.toUpperCase()); apply(e.target.value, mode); }} /><Input id="palette-base" value={base} maxLength={7} aria-invalid={!valid} onChange={(e) => { setBase(e.target.value); apply(e.target.value, mode); }} /></div>{!valid && <p className="text-sm text-destructive">Enter a valid HEX color, such as #6366F1.</p>}</div>
        <div className="space-y-2"><Label htmlFor="palette-harmony">Color harmony</Label><Select value={mode} onValueChange={(v) => { setMode(v as Harmony); apply(base, v as Harmony); }}><SelectTrigger id="palette-harmony"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="analogous">Analogous</SelectItem><SelectItem value="complementary">Complementary</SelectItem><SelectItem value="triadic">Triadic</SelectItem><SelectItem value="monochromatic">Monochromatic</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="palette-format">Color values</Label><Select value={format} onValueChange={(v) => setFormat(v as ColorFormat)}><SelectTrigger id="palette-format"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="hex">HEX</SelectItem><SelectItem value="rgb">RGB</SelectItem><SelectItem value="hsl">HSL</SelectItem></SelectContent></Select></div>
      </div>
      <Button onClick={shuffle} disabled={allLocked || opening}><Shuffle aria-hidden="true" />Generate new palette</Button>
      {allLocked && <p className="text-sm text-muted-foreground">Unlock at least one color to generate or extract new colors.</p>}
    </SettingsPanel>
    <section aria-label="Palette" className="grid gap-3 sm:grid-cols-5">
      {colors.map((color, i) => <div key={i} className="min-w-0 overflow-hidden rounded-xl border bg-card">
        <div data-testid={`swatch-${i + 1}`} style={{ backgroundColor: color, color: textColor(color) }} className="flex h-32 items-end justify-between gap-2 p-3 sm:h-52"><span className="font-mono text-sm font-semibold">{color}</span><button type="button" disabled={opening} aria-label={`${locked[i] ? "Unlock" : "Lock"} color ${i + 1}`} aria-pressed={locked[i]} className="rounded-md p-2 focus-visible:outline-2 focus-visible:outline-offset-2" onClick={() => setLocked((current) => current.map((value, index) => index === i ? !value : value))}>{locked[i] ? <LockKeyhole size={18} /> : <LockKeyholeOpen size={18} />}</button></div>
        <Button variant="ghost" className="h-auto w-full whitespace-normal break-all px-2 py-3 font-mono text-xs" aria-label={`Copy color ${i + 1}`} onClick={() => void copy(formatColor(color, format))}>{formatColor(color, format)}</Button>
      </div>)}
    </section>
    <ToolStatus success={status.startsWith("Copied:")}>{status || "Tap a color value to copy it. Lock colors to keep them when generating a new palette."}</ToolStatus>
    <SettingsPanel title="Copy and download">
      <textarea aria-label="Palette values" readOnly value={values} rows={5} className="w-full rounded-lg border bg-background p-3 font-mono text-sm" />
      <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => void copy(values)}>Copy palette</Button><DownloadButton label="Download CSS" href={`data:text/css;charset=utf-8,${encodeURIComponent(cssPalette(colors))}`} fileName="palette.css" /><DownloadButton label="Download SVG" href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgPalette(colors))}`} fileName="palette.svg" /><DownloadButton label="Download JSON" href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({ colors }, null, 2))}`} fileName="palette.json" /></div>
    </SettingsPanel>
    <SettingsPanel title="Extract colors from an image">
      <p className="text-sm text-muted-foreground">Find up to five distinct dominant colors. Photos with fewer colors leave the remaining swatches unchanged. Locked swatches are always kept.</p>
      <input ref={filesInput} type="file" aria-label="Pick from Files" className="sr-only" tabIndex={-1} onChange={(e) => void upload(Array.from(e.target.files ?? []))} />
      {error && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{error}</p><Button variant="outline" onClick={() => { if (filesInput.current) filesInput.current.value = ""; filesInput.current?.click(); }}>Pick from Files instead</Button></div>}
      <UploadArea accept="image/*" title={opening ? "Reading image colors…" : `Add an image to use ${tool.name}`} hint="JPG, PNG or WebP · Up to 20 MB · Images are sampled for dominant colors" disabled={opening || allLocked} onFiles={(files) => void upload(files)} />
    </SettingsPanel>
  </ToolWorkspace>;
}
