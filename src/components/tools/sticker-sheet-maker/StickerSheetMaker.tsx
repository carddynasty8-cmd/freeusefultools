import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace, UploadArea } from "../workspace";
import { openLocalImage } from "../workspace/image-file";
import { DEFAULT_SHEET, PAPERS, drawSheet, expandCopies, sheetPdf, sheetPng, type Paper, type SheetOptions } from "./engine";
interface Sticker { id: number; name: string; image: HTMLCanvasElement; preview: string; copies: number }
export function StickerSheetMaker({ tool }: { tool: Tool }) {
  const [stickers, setStickers] = useState<Sticker[]>([]), [options, setOptions] = useState<SheetOptions>(DEFAULT_SHEET);
  const [result, setResult] = useState<{ png: string; pdf: string; width: number; height: number }>();
  const [opening, setOpening] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [uploadError, setUploadError] = useState("");
  const files = useRef<HTMLInputElement>(null), pick = useRef(0), id = useRef(0);
  const count = stickers.reduce((sum, sticker) => sum + sticker.copies, 0);
  const update = (patch: Partial<SheetOptions>) => setOptions((current) => ({ ...current, ...patch }));
  useEffect(() => () => { pick.current++; }, []);
  useEffect(() => {
    let cancelled = false; const urls: string[] = [];
    setResult(undefined); setError(""); setBusy(stickers.length > 0);
    const timer = setTimeout(async () => {
      if (!stickers.length) return;
      try {
        const canvas = drawSheet(expandCopies(stickers), options);
        const png = await sheetPng(canvas), pdf = await sheetPdf(png, options.paper);
        if (cancelled) return;
        const pngUrl = URL.createObjectURL(png), pdfUrl = URL.createObjectURL(pdf); urls.push(pngUrl, pdfUrl);
        setResult({ png: pngUrl, pdf: pdfUrl, width: canvas.width, height: canvas.height });
      } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "This sheet could not be prepared."); }
      finally { if (!cancelled) setBusy(false); }
    }, 200);
    return () => { cancelled = true; clearTimeout(timer); urls.forEach((url) => URL.revokeObjectURL(url)); };
  }, [stickers, options]);
  async function upload(selected: File[]) {
    if (!selected.length) return;
    const token = ++pick.current; setOpening(true); setUploadError("");
    const available = 12 - stickers.length, accepted = selected.slice(0, available), added: Sticker[] = [], errors: string[] = [];
    if (selected.length > available) errors.push("You can add up to 12 different images. Extra files were not added.");
    for (const file of accepted) {
      try {
        const opened = await openLocalImage(file); if (pick.current !== token) return;
        const canvas = document.createElement("canvas"), scale = Math.min(1, 800 / Math.max(opened.canvas.width, opened.canvas.height));
        canvas.width = Math.max(1, Math.round(opened.canvas.width * scale)); canvas.height = Math.max(1, Math.round(opened.canvas.height * scale));
        const context = canvas.getContext("2d"); if (!context) throw new Error("Your browser could not open this image.");
        context.drawImage(opened.canvas, 0, 0, canvas.width, canvas.height);
        added.push({ id: ++id.current, name: file.name, image: canvas, preview: canvas.toDataURL("image/png"), copies: 1 });
      } catch (e) { errors.push(`${file.name}: ${e instanceof Error ? e.message : "Could not open this image."}`); }
    }
    if (pick.current === token) { setStickers((current) => [...current, ...added]); setUploadError(errors.join(" ")); setOpening(false); }
  }
  function reset() { pick.current++; setStickers([]); setOptions(DEFAULT_SHEET); setOpening(false); setUploadError(""); setError(""); }
  return <ToolWorkspace>
    <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">Arrange your images into a printable sticker sheet. Add copies, choose paper and spacing, and download PNG or PDF—all on your device.</p>
    <UploadArea multiple accept="image/*" title={opening ? "Opening sticker images…" : `Add images to use ${tool.name}`} hint="JPG, PNG or WebP · Up to 12 images, 20 MB each · Transparent PNG works best" disabled={opening || stickers.length >= 12} onFiles={(selected) => void upload(selected)} />
    <input ref={files} type="file" multiple aria-label="Pick sticker images from Files" className="sr-only" tabIndex={-1} onChange={(e) => void upload(Array.from(e.target.files ?? []))} />
    {uploadError && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{uploadError}</p><Button variant="outline" disabled={opening} onClick={() => { if (files.current) files.current.value = ""; files.current?.click(); }}>Pick from Files instead</Button></div>}
    {stickers.length > 0 && <SettingsPanel title="Sticker images"><div className="grid gap-3 sm:grid-cols-2">{stickers.map((sticker, index) => <div key={sticker.id} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 rounded-xl border p-3">
      <img src={sticker.preview} alt={`Sticker ${index + 1}`} width={64} height={64} loading="lazy" className="size-16 rounded-md bg-muted object-contain" />
      <div className="min-w-0 space-y-2"><p className="truncate text-sm font-medium" title={sticker.name}>{sticker.name}</p><div className="flex flex-wrap items-end gap-2"><div className="space-y-1"><Label htmlFor={`sticker-copies-${sticker.id}`}>Copies of image {index + 1}</Label><Input id={`sticker-copies-${sticker.id}`} type="number" min={1} max={64} value={sticker.copies} className="w-20" disabled={opening} onChange={(e) => setStickers((current) => current.map((item) => item.id === sticker.id ? { ...item, copies: Number(e.target.value) } : item))} /></div><Button variant="outline" size="sm" aria-label={`Remove image ${index + 1}`} disabled={opening} onClick={() => setStickers((current) => current.filter((item) => item.id !== sticker.id))}>Remove</Button></div></div>
    </div>)}</div><p className="text-xs text-muted-foreground">Images keep their proportions and are fitted within 800 px for reliable phone performance. Copies are placed in image order, left to right, then top to bottom.</p></SettingsPanel>}
    <SettingsPanel title="Sheet settings">
      <div className="grid gap-4 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="sticker-paper">Paper size</Label><Select value={options.paper} onValueChange={(v) => update({ paper: v as Paper })}><SelectTrigger id="sticker-paper"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(PAPERS).map(([key, paper]) => <SelectItem key={key} value={key}>{paper.label}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="sticker-shape">Sticker shape</Label><Select value={options.shape} onValueChange={(v) => update({ shape: v as SheetOptions['shape'] })}><SelectTrigger id="sticker-shape"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="rectangle">Rectangle</SelectItem><SelectItem value="circle">Circle</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label htmlFor="sticker-dpi">Resolution</Label><Select value={String(options.dpi)} onValueChange={(v) => update({ dpi: Number(v) })}><SelectTrigger id="sticker-dpi"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="150">150 DPI</SelectItem><SelectItem value="96">96 DPI</SelectItem></SelectContent></Select></div></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">{([{ key: 'columns', label: 'Columns', min: 1, max: 8 }, { key: 'rows', label: 'Rows', min: 1, max: 8 }, { key: 'margin', label: 'Margin (mm)', min: 0, max: 30 }, { key: 'gap', label: 'Spacing (mm)', min: 0, max: 20 }, { key: 'border', label: 'White border (mm)', min: 0, max: 8 }] as const).map(({key,label,min,max}) => <div key={key} className="space-y-2"><Label htmlFor={`sticker-${key}`}>{label}</Label><Input id={`sticker-${key}`} type="number" min={min} max={max} step={1} value={options[key]} onChange={(e) => update({ [key]: Number(e.target.value) })} /></div>)}</div>
      <div className="flex flex-wrap gap-5"><div className="flex items-center gap-2"><Switch id="sticker-guides" checked={options.guides} onCheckedChange={(guides) => update({ guides })} /><Label htmlFor="sticker-guides">Cutting guides</Label></div><div className="flex items-center gap-2"><Switch id="sticker-transparent" checked={options.transparent} onCheckedChange={(transparent) => update({ transparent })} /><Label htmlFor="sticker-transparent">Transparent sheet background</Label></div></div>
      <p className="text-sm text-muted-foreground">Borders and dashed guides follow each rectangular or circular sticker area—not the artwork outline. Circle stickers clip artwork at the circle edge. This is not a cutting-machine file.</p>
    </SettingsPanel>
    <SettingsPanel title="Sheet preview">
      <p className="text-sm text-muted-foreground">{count} stickers · {options.columns * options.rows} available slots</p>
      {result ? <img src={result.png} alt="Sticker sheet preview" width={result.width} height={result.height} className="mx-auto h-auto max-h-[44rem] w-full max-w-xl rounded-lg border bg-muted object-contain" /> : <div className="flex min-h-64 items-center justify-center rounded-xl border bg-muted p-5 text-center text-sm text-muted-foreground">{busy ? 'Preparing your sheet…' : error ? 'Check the sheet settings below.' : 'Add images to see your sticker sheet.'}</div>}
      <ToolStatus success={!busy && !!result && !error}>{busy ? 'Preparing your sheet…' : result ? `Sheet ready · ${result.width} × ${result.height} px · ${options.dpi} DPI` : 'Your preview appears automatically.'}</ToolStatus>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2"><DownloadButton label="Download PNG sheet" href={busy || opening ? undefined : result?.png} fileName="sticker-sheet.png" /><DownloadButton label="Download PDF sheet" href={busy || opening ? undefined : result?.pdf} fileName="sticker-sheet.pdf" /></div>
      <RestartButton onRestart={reset} disabled={opening}>Create another sticker sheet</RestartButton>
      <p className="text-xs text-muted-foreground">PDF keeps the selected paper dimensions. Print at Actual size / 100% with no page scaling. PNG resolution is shown above; some programs ignore its print size, so use PDF for accurate sizing. Transparent PNG areas appear neutral here and white on paper. Print quality depends on your source images and printer.</p>
    </SettingsPanel>
  </ToolWorkspace>;
}
