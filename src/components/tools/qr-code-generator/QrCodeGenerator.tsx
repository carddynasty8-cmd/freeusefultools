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
import { buildPayload, EMPTY_CONTENT, makeQrSvg, pngUrl, svgUrl, type Correction, type QrContent, type QrType } from "./engine";

export function QrCodeGenerator({ tool }: { tool: Tool }) {
  const [content, setContent] = useState<QrContent>({ ...EMPTY_CONTENT });
  const [size, setSize] = useState(512);
  const [foreground, setForeground] = useState("#000000");
  const [background, setBackground] = useState("#FFFFFF");
  const [correction, setCorrection] = useState<Correction>("M");
  const [logo, setLogo] = useState("");
  const [opening, setOpening] = useState(false);
  const [logoError, setLogoError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ svg: string; png: string; size: number } | null>(null);
  const filesInput = useRef<HTMLInputElement>(null);
  const run = useRef(0), pick = useRef(0);
  const hasContent = content.type === "wifi" ? !!(content.ssid || content.password) : !!content.value;
  useEffect(() => () => { pick.current++; }, []);
  function field(key: keyof QrContent, value: string | boolean) { setContent((current) => ({ ...current, [key]: value })); }
  useEffect(() => {
    const token = ++run.current;
    setResult(null); setError(""); setBusy(hasContent);
    if (!hasContent) return;
    const timer = setTimeout(async () => {
      try {
        const payload = buildPayload(content);
        const svg = await makeQrSvg(payload, { size, foreground, background, correction, logo });
        if (token !== run.current) return;
        // SVG remains downloadable if this browser cannot rasterize it.
        setResult({ svg: svgUrl(svg), png: "", size });
        const png = await pngUrl(svg, size);
        if (token === run.current) setResult({ svg: svgUrl(svg), png, size });
      } catch (e) { if (token === run.current) setError(e instanceof Error ? e.message : "This QR code could not be generated."); }
      finally { if (token === run.current) setBusy(false); }
    }, 250);
    return () => { clearTimeout(timer); run.current++; };
  }, [content, hasContent, size, foreground, background, correction, logo]);
  async function upload(files: File[]) {
    const file = files[0]; if (!file) return;
    const token = ++pick.current; setOpening(true); setLogoError("");
    try {
      const image = await openLocalImage(file);
      if (token !== pick.current) return;
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 160 / Math.max(image.canvas.width, image.canvas.height));
      canvas.width = Math.max(1, Math.round(image.canvas.width * scale)); canvas.height = Math.max(1, Math.round(image.canvas.height * scale));
      const context = canvas.getContext("2d"); if (!context) throw new Error("Your browser could not prepare the logo.");
      context.drawImage(image.canvas, 0, 0, canvas.width, canvas.height); setLogo(canvas.toDataURL("image/png"));
    } catch (e) { if (token === pick.current) setLogoError(e instanceof Error ? e.message : "This logo could not be opened."); }
    finally { if (token === pick.current) setOpening(false); }
  }
  function reset() {
    pick.current++; run.current++; setContent({ ...EMPTY_CONTENT }); setLogo(""); setLogoError(""); setOpening(false); setResult(null); setError(""); setBusy(false);
  }
  return <ToolWorkspace>
    <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">Your QR code updates automatically as you type. No account, tracking service, or upload is needed. Anyone who scans your code can read its contents—including Wi-Fi credentials.</p>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0 space-y-4">
        <SettingsPanel title="QR content">
          <div className="space-y-2"><Label htmlFor="qr-type">Content type</Label><Select value={content.type} onValueChange={(v) => setContent({ ...EMPTY_CONTENT, type: v as QrType })}><SelectTrigger id="qr-type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="url">Website link</SelectItem><SelectItem value="text">Text</SelectItem><SelectItem value="email">Email</SelectItem><SelectItem value="phone">Phone</SelectItem><SelectItem value="wifi">Wi-Fi</SelectItem></SelectContent></Select></div>
          {content.type === "text" ? <div className="space-y-2"><Label htmlFor="qr-text">Text to encode</Label><textarea id="qr-text" rows={4} value={content.value} onChange={(e) => field("value", e.target.value)} className="w-full rounded-lg border bg-background p-3 text-sm" /></div> : content.type !== "wifi" ? <div className="space-y-2"><Label htmlFor="qr-value">{content.type === "url" ? "Website link" : content.type === "email" ? "Email address" : "Phone number"}</Label><Input id="qr-value" type="text" inputMode={content.type === "email" ? "email" : content.type === "phone" ? "tel" : "url"} value={content.value} onChange={(e) => field("value", e.target.value)} />{content.type === "url" && <p className="text-xs text-muted-foreground">Links without a protocol use https://.</p>}</div> : <>
            <div className="space-y-2"><Label htmlFor="qr-ssid">Network name (SSID)</Label><Input id="qr-ssid" value={content.ssid} onChange={(e) => field("ssid", e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="qr-security">Wi-Fi security</Label><Select value={content.security} onValueChange={(v) => field("security", v)}><SelectTrigger id="qr-security"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="WPA">WPA / WPA2 / WPA3</SelectItem><SelectItem value="WEP">WEP</SelectItem><SelectItem value="nopass">Open (no password)</SelectItem></SelectContent></Select></div>
            {content.security !== "nopass" && <div className="space-y-2"><Label htmlFor="qr-password">Wi-Fi password</Label><Input id="qr-password" type="password" autoComplete="off" value={content.password} onChange={(e) => field("password", e.target.value)} /></div>}
            <label className="flex items-center justify-between gap-3 text-sm">Hidden network<Switch aria-label="Hidden network" checked={content.hidden} onCheckedChange={(v) => field("hidden", v)} /></label>
          </>}
          {content.type === "email" && <><div className="space-y-2"><Label htmlFor="qr-subject">Subject (optional)</Label><Input id="qr-subject" value={content.subject} onChange={(e) => field("subject", e.target.value)} /></div><div className="space-y-2"><Label htmlFor="qr-body">Message (optional)</Label><textarea id="qr-body" rows={3} value={content.body} onChange={(e) => field("body", e.target.value)} className="w-full rounded-lg border bg-background p-3 text-sm" /></div></>}
        </SettingsPanel>
        <SettingsPanel title="Appearance">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="qr-size">Download size</Label><Select value={String(size)} onValueChange={(v) => setSize(Number(v))}><SelectTrigger id="qr-size"><SelectValue /></SelectTrigger><SelectContent>{[256, 512, 1024, 2048].map((v) => <SelectItem key={v} value={String(v)}>{v} × {v} px</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="qr-correction">Error correction</Label><Select value={logo ? "H" : correction} onValueChange={(v) => setCorrection(v as Correction)} disabled={!!logo}><SelectTrigger id="qr-correction"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="L">Low (L)</SelectItem><SelectItem value="M">Medium (M)</SelectItem><SelectItem value="Q">Quartile (Q)</SelectItem><SelectItem value="H">High (H)</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="qr-dark">Code color</Label><Input id="qr-dark" type="color" value={foreground} onChange={(e) => setForeground(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="qr-light">Background color</Label><Input id="qr-light" type="color" value={background} onChange={(e) => setBackground(e.target.value)} /></div>
          </div>
          <p className="text-xs text-muted-foreground">Use a dark code on a light background. A clear border is always included. Logos use high error correction; scan-test the final download before printing or sharing.</p>
        </SettingsPanel>
      </div>
      <section aria-label="QR result" className="min-w-0 self-start rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">QR preview</h2>
        <div className="mt-4 flex aspect-square items-center justify-center rounded-xl bg-muted p-4">
          {result && !busy ? <img src={result.svg} alt="Generated QR code" width={result.size} height={result.size} className="h-auto max-h-96 w-full max-w-96 object-contain" /> : <p className="text-center text-sm text-muted-foreground">{busy ? "Generating QR code…" : error ? "Check your content or settings below." : `Enter your content to use ${tool.name}.`}</p>}
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
        <ToolStatus success={!busy && !!result && !error} className="mt-3">{busy ? "Updating…" : result ? `Ready · ${result.size} × ${result.size} px` : "Your preview will appear automatically."}</ToolStatus>
        <div className="mt-4 flex flex-col gap-2"><DownloadButton label="Download PNG" href={!busy && result?.png ? result.png : undefined} fileName="qr-code.png" /><DownloadButton label="Download SVG" href={!busy ? result?.svg : undefined} fileName="qr-code.svg" /><RestartButton variant="outline" onRestart={reset}>Create another QR code</RestartButton></div>
        <p className="mt-4 text-xs text-muted-foreground">Static QR codes do not expire, but linked websites can change or disappear. Downloads contain the content you entered. Wi-Fi support depends on the scanning device.</p>
      </section>
    </div>
    <SettingsPanel title="Center logo (optional)">
      <input ref={filesInput} type="file" aria-label="Pick logo from Files" className="sr-only" tabIndex={-1} onChange={(e) => void upload(Array.from(e.target.files ?? []))} />
      {logoError && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{logoError}</p><Button variant="outline" onClick={() => { if (filesInput.current) filesInput.current.value = ""; filesInput.current?.click(); }}>Pick from Files instead</Button></div>}
      {logo && <div className="flex items-center gap-3"><img src={logo} alt="Selected center logo" width={64} height={64} loading="lazy" className="size-16 rounded-lg border object-contain" /><Button variant="outline" disabled={opening} onClick={() => setLogo("")}>Remove logo</Button></div>}
      <UploadArea accept="image/*" disabled={opening} title={opening ? "Opening logo…" : "Add a small center logo"} hint="JPG, PNG or WebP · Up to 20 MB · Logo is kept small to protect scan reliability" onFiles={(files) => void upload(files)} />
    </SettingsPanel>
  </ToolWorkspace>;
}
