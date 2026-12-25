import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RestartButton, SettingsPanel, ToolWorkspace, UploadArea } from "../workspace";
import { useEditorImage } from "../workspace/ImageEditor";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton } from "../text-tools/TextToolLayout";
import { describeQr, scanWidths, type QrContent } from "./engine";

/** Looks for a QR code at several sizes, in normal and inverted colors. */
async function scan(canvas: HTMLCanvasElement): Promise<string | null> {
  const jsQR = (await import("jsqr")).default;
  for (const longest of scanWidths(canvas.width, canvas.height)) {
    const scale = longest / Math.max(canvas.width, canvas.height);
    const width = Math.max(1, Math.round(canvas.width * scale)),
      height = Math.max(1, Math.round(canvas.height * scale));
    const copy = document.createElement("canvas");
    copy.width = width;
    copy.height = height;
    const ctx = copy.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Your browser could not read the picture.");
    // A transparent picture would otherwise read as solid black.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(canvas, 0, 0, width, height);
    const found = jsQR(ctx.getImageData(0, 0, width, height).data, width, height, { inversionAttempts: "attemptBoth" });
    if (found?.data) return found.data;
  }
  return null;
}
export function QrCodeReader({ tool }: { tool: Tool }) {
  const state = useEditorImage();
  const { image, upload, opening, reset } = state;
  const [result, setResult] = useState<{ text: string; content: QrContent } | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const files = useRef<HTMLInputElement>(null),
    run = useRef(0);
  useEffect(() => {
    const current = ++run.current;
    setResult(null);
    setError("");
    if (!image) {
      setBusy(false);
      return;
    }
    setBusy(true);
    void (async () => {
      try {
        const text = await scan(image.canvas);
        if (current !== run.current) return;
        if (text === null)
          setError(
            "No QR code was found in this picture. Try a sharper, straighter picture with the whole code and a little space around it.",
          );
        else setResult({ text, content: describeQr(text) });
      } catch (e) {
        if (current === run.current) setError(e instanceof Error ? e.message : "This picture could not be read.");
      } finally {
        if (current === run.current) setBusy(false);
      }
    })();
    return () => {
      run.current++;
    };
  }, [image]);
  const problem = state.error || error;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Add a photo or screenshot of a QR code and the free {tool.name} shows what it says before you
        open anything. Your picture stays on your device.
      </p>
      <div hidden={!!image}>
        <UploadArea
          accept="image/*"
          disabled={opening}
          onFiles={(picked) => void upload(picked)}
          title={opening ? "Opening picture…" : "Add a picture of a QR code"}
          hint="JPG, PNG or WebP · A photo or a screenshot · Up to 20 MB"
        />
      </div>
      <input
        ref={files}
        type="file"
        aria-label="Pick from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {problem && (
        <div role="alert" className="space-y-3 rounded-xl border border-destructive p-4 text-sm text-destructive">
          <p>{problem}</p>
          {!image && (
            <Button
              variant="outline"
              onClick={() => {
                if (files.current) files.current.value = "";
                files.current?.click();
              }}
            >
              Pick from Files instead
            </Button>
          )}
        </div>
      )}
      {image && (
        <SettingsPanel title="What the QR code says">
          <img
            src={state.preview}
            alt="Your picture"
            width={image.canvas.width}
            height={image.canvas.height}
            className="mx-auto block h-auto max-h-64 w-auto max-w-full rounded-xl border"
          />
          {busy ? (
            <ToolStatus>Reading the QR code…</ToolStatus>
          ) : result ? (
            <>
              <ToolStatus success={true}>QR code read: {result.content.label}.</ToolStatus>
              <dl className="divide-y rounded-xl border">
                {result.content.rows.map((row) => (
                  <div key={row.label} className="grid gap-1 p-3 text-sm sm:grid-cols-[10rem_minmax(0,1fr)]">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="font-medium break-all whitespace-pre-wrap select-text">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <Label htmlFor="qr-read-text">Exact contents</Label>
              <Textarea id="qr-read-text" readOnly rows={4} className="font-mono text-sm break-all" value={result.text} />
              {result.content.link && (
                <div className="space-y-2">
                  <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                    <a href={result.content.link} target="_blank" rel="noopener noreferrer">
                      Open this link in a new tab
                    </a>
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Check the address above first. Only open links from codes you trust.
                  </p>
                </div>
              )}
            </>
          ) : null}
          <div className="flex flex-col gap-2">
            <CopyButton value={result?.text ?? ""} label="Copy contents" />
            <RestartButton size="lg" onRestart={reset}>
              Read another QR code
            </RestartButton>
          </div>
        </SettingsPanel>
      )}
    </ToolWorkspace>
  );
}
