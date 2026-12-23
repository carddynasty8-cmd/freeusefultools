import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace, UploadArea } from "../workspace";
import { openLocalImage } from "../workspace/image-file";
import { DEFAULT_PATTERN, patternPng, patternSvg, patternUrl, type Motif, type PatternOptions, type Repeat } from "./engine";

export function PatternGenerator({ tool }: { tool: Tool }) {
  const [options, setOptions] = useState<PatternOptions>(DEFAULT_PATTERN);
  const [svg, setSvg] = useState(""); const [png, setPng] = useState<string>();
  const [busy, setBusy] = useState(true); const [opening, setOpening] = useState(false);
  const [error, setError] = useState(""); const [imageError, setImageError] = useState("");
  const files = useRef<HTMLInputElement>(null); const pick = useRef(0);
  const update = (patch: Partial<PatternOptions>) => setOptions((current) => ({ ...current, ...patch }));
  useEffect(() => () => { pick.current++; }, []);
  useEffect(() => {
    let cancelled = false; setBusy(true); setPng(undefined); setSvg(""); setError("");
    const timer = setTimeout(() => {
      try {
        const next = patternSvg(options); setSvg(next);
        void patternPng(next, options.size).then((result) => { if (!cancelled) setPng(result); }).catch((e: unknown) => { if (!cancelled) setError(e instanceof Error ? e.message : "PNG could not be prepared. Try SVG instead."); }).finally(() => { if (!cancelled) setBusy(false); });
      } catch (e) { setError(e instanceof Error ? e.message : "Could not create this pattern."); setBusy(false); }
    }, 150);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [options]);
  async function upload(selected: File[]) {
    const file = selected[0]; if (!file) return;
    const token = ++pick.current; setOpening(true); setImageError("");
    try {
      const image = await openLocalImage(file);
      const canvas = document.createElement("canvas");
      const ratio = Math.min(1, 512 / Math.max(image.canvas.width, image.canvas.height));
      canvas.width = Math.max(1, Math.round(image.canvas.width * ratio)); canvas.height = Math.max(1, Math.round(image.canvas.height * ratio));
      const context = canvas.getContext("2d"); if (!context) throw new Error("Your browser could not prepare the artwork.");
      context.drawImage(image.canvas, 0, 0, canvas.width, canvas.height);
      if (pick.current === token) update({ artwork: canvas.toDataURL("image/png"), motif: "image" });
    } catch (e) { if (pick.current === token) setImageError(e instanceof Error ? e.message : "This image could not be opened."); }
    finally { if (pick.current === token) setOpening(false); }
  }
  return <ToolWorkspace>
    <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">Create seamless repeating patterns with shapes or your own artwork. Changes appear automatically, and everything stays on your device.</p>
    <SettingsPanel title="Pattern settings">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2"><Label htmlFor="pattern-shape">Shape or artwork</Label><Select value={options.motif} onValueChange={(v) => update({ motif: v as Motif })}><SelectTrigger id="pattern-shape"><SelectValue /></SelectTrigger><SelectContent>{([['circle', 'Circles'], ['square', 'Squares'], ['diamond', 'Diamonds'], ['triangle', 'Triangles'], ['star', 'Stars'], ['image', 'My artwork']] as const).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pattern-repeat">Repeat layout</Label><Select value={options.repeat} onValueChange={(v) => update({ repeat: v as Repeat })}><SelectTrigger id="pattern-repeat"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="grid">Grid</SelectItem><SelectItem value="brick">Brick</SelectItem><SelectItem value="half-drop">Half-drop</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="pattern-size">Tile download size</Label><Select value={String(options.size)} onValueChange={(v) => update({ size: Number(v) })}><SelectTrigger id="pattern-size"><SelectValue /></SelectTrigger><SelectContent>{[256, 512, 1024, 2048].map((size) => <SelectItem key={size} value={String(size)}>{size} × {size} px</SelectItem>)}</SelectContent></Select></div>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">{([{ key: 'scale', label: 'Motif scale', min: 10, max: 100, unit: '%' }, { key: 'spacing', label: 'Spacing', min: 0, max: 100, unit: '' }, { key: 'rotation', label: 'Rotation', min: 0, max: 360, unit: '°' }] as const).map(({ key, label, min, max, unit }) => <div key={key} className="space-y-3"><Label>{label}: {options[key]}{unit}</Label><Slider aria-label={label} value={[options[key]]} min={min} max={max} step={1} onValueChange={(v) => update({ [key]: v[0] ?? min })} /></div>)}</div>
      <div className="flex flex-wrap items-center gap-5"><div className="space-y-2"><Label htmlFor="pattern-color">Shape color</Label><Input id="pattern-color" type="color" className="w-16 p-1" disabled={options.motif === 'image'} value={options.foreground} onChange={(e) => update({ foreground: e.target.value })} /></div><div className="space-y-2"><Label htmlFor="pattern-bg">Background color</Label><Input id="pattern-bg" type="color" className="w-16 p-1" disabled={options.transparent} value={options.background} onChange={(e) => update({ background: e.target.value })} /></div><div className="flex items-center gap-2"><Switch id="pattern-transparent" checked={options.transparent} onCheckedChange={(transparent) => update({ transparent })} /><Label htmlFor="pattern-transparent">Transparent background</Label></div></div>
      {options.motif === 'image' && <p className="text-sm text-muted-foreground">Your artwork keeps its original colors. Add an image below to get started.</p>}
    </SettingsPanel>
    <SettingsPanel title="Repeating preview">
      <div role="img" aria-label="Repeating pattern preview" data-testid="pattern-preview" className="h-80 rounded-lg border bg-muted" style={{ backgroundImage: svg ? `url("${patternUrl(svg)}")` : undefined, backgroundSize: '240px 240px', backgroundRepeat: 'repeat' }} />
      <p className="text-sm text-muted-foreground">The preview repeats the same tile in both directions. Download size changes resolution, not pattern density. Transparent areas are shown against a neutral background.</p>
      <ToolStatus success={!busy && !!svg && !error}>{busy ? 'Preparing your pattern…' : svg ? 'Pattern ready. Download a tile and repeat it seamlessly.' : 'Choose a shape or add your artwork.'}</ToolStatus>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><DownloadButton label="Download PNG tile" href={busy ? undefined : png} fileName="pattern-tile.png" /><DownloadButton label="Download SVG tile" href={svg ? patternUrl(svg) : undefined} fileName="pattern-tile.svg" /><RestartButton disabled={opening} onRestart={() => { setOptions(DEFAULT_PATTERN); setImageError(''); }}>Reset pattern</RestartButton></div>
      <p className="text-xs text-muted-foreground">SVG shape patterns stay sharp at any size. Uploaded artwork is embedded as a raster image, fitted within 512 px, with its aspect ratio preserved.</p>
    </SettingsPanel>
    <SettingsPanel title="Use your own artwork">
      <input ref={files} type="file" aria-label="Pick from Files" className="sr-only" tabIndex={-1} onChange={(e) => void upload(Array.from(e.target.files ?? []))} />
      <UploadArea title={opening ? 'Opening artwork…' : `Add artwork to use ${tool.name}`} hint="JPG, PNG or WebP · Up to 20 MB · Transparent PNG works best" accept="image/*" disabled={opening} onFiles={(selected) => void upload(selected)} />
      {imageError && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{imageError}</p><Button variant="outline" onClick={() => { if (files.current) files.current.value = ''; files.current?.click(); }}>Pick from Files instead</Button></div>}
      {options.artwork && <Button variant="outline" disabled={opening} onClick={() => update({ artwork: '', motif: 'circle' })}>Remove artwork</Button>}
    </SettingsPanel>
  </ToolWorkspace>;
}
