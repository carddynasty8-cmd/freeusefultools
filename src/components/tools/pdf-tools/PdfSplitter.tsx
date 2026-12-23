import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { readImageBytes } from "../workspace/image-file";
import { sizeLabel } from "../image-compressor/engine";
import { countPages, splitGroups, splitName, splitPdf, type SplitMode } from "./engine";

export function PdfSplitter({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<{ name: string; bytes: Uint8Array; pages: number } | null>(null),
    [mode, setMode] = useState<SplitMode>("extract"),
    [ranges, setRanges] = useState("1"),
    [opening, setOpening] = useState(false),
    [busy, setBusy] = useState(false),
    [openError, setOpenError] = useState(""),
    [error, setError] = useState(""),
    [result, setResult] = useState<{
      href: string;
      name: string;
      size: number;
      count: number;
    } | null>(null);
  const files = useRef<HTMLInputElement>(null),
    pick = useRef(0),
    run = useRef(0),
    url = useRef("");
  useEffect(
    () => () => {
      pick.current++;
      run.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  function reset() {
    pick.current++;
    setFile(null);
    setMode("extract");
    setRanges("1");
    setOpenError("");
    setOpening(false);
  }
  async function upload(picked: File[]) {
    const chosen = picked[0];
    if (!chosen) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      if (chosen.size > 30 * 1024 * 1024) throw new Error("Choose a PDF smaller than 30 MB.");
      let bytes;
      try {
        bytes = new Uint8Array(await readImageBytes(chosen));
      } catch {
        throw new Error("Your device could not read this PDF. Try Pick from Files instead.");
      }
      const pages = await countPages(bytes);
      if (token !== pick.current) return;
      setFile({ name: chosen.name.replace(/\.[^.]+$/, "") || "document", bytes, pages });
    } catch (e) {
      if (token === pick.current)
        setOpenError(e instanceof Error ? e.message : "Could not open this PDF.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    setError("");
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    if (!file) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const groups = splitGroups(mode, ranges, file.pages);
        const parts = await splitPdf(file.bytes, groups);
        if (token !== run.current) return;
        let blob: Blob, name: string;
        const only = parts[0];
        if (parts.length === 1 && only) {
          blob = new Blob([new Uint8Array(only)], { type: "application/pdf" });
          name = splitName(file.name, groups[0] ?? [1]);
        } else {
          const { zipSync } = await import("fflate");
          const entries: Record<string, Uint8Array> = {};
          parts.forEach((part, i) => {
            let entry = splitName(file.name, groups[i] ?? [i + 1]);
            if (entries[entry]) entry = entry.replace(/\.pdf$/, `-${i + 1}.pdf`);
            entries[entry] = part;
          });
          blob = new Blob([new Uint8Array(zipSync(entries, { level: 0 }))], {
            type: "application/zip",
          });
          name = `${file.name}-split.zip`;
        }
        if (token !== run.current) return;
        url.current = URL.createObjectURL(blob);
        setResult({ href: url.current, name, size: blob.size, count: parts.length });
      } catch (e) {
        if (token === run.current)
          setError(e instanceof Error ? e.message : "Could not split this PDF.");
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [file, mode, ranges]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Pull out the pages you need or split a PDF into separate files. {tool.name} is free and
        works on your device; pages are copied as they are, without lowering quality.
      </p>
      <div hidden={!!file}>
        <UploadArea
          accept="application/pdf,.pdf"
          title={opening ? "Opening your PDF…" : "Add a PDF to split"}
          hint="PDF · Up to 30 MB and 500 pages · No password-protected PDFs"
          disabled={opening}
          onFiles={(picked) => void upload(picked)}
        />
      </div>
      <input
        ref={files}
        type="file"
        aria-label="Pick PDF from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {openError && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{openError}</p>
          <Button
            variant="outline"
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      {file && (
        <>
          <SettingsPanel title="Split settings">
            <p className="text-sm text-muted-foreground">
              <span className="break-all font-medium text-foreground">{file.name}.pdf</span> ·{" "}
              {file.pages} {file.pages === 1 ? "page" : "pages"}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Choice
                label="How to split"
                value={mode}
                onChange={(v) => setMode(v as SplitMode)}
                options={[
                  { value: "extract", label: "Extract pages into one PDF" },
                  { value: "ranges", label: "One PDF per range" },
                  { value: "every", label: "Every page as its own PDF" },
                ]}
              />
              {mode !== "every" && (
                <div className="space-y-2">
                  <Label htmlFor="split-pages">Pages</Label>
                  <Input
                    id="split-pages"
                    value={ranges}
                    inputMode="text"
                    placeholder="Enter page numbers or ranges, e.g. 1-3, 5"
                    onChange={(e) => setRanges(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Page numbers or ranges separated by commas, for example 1-3, 5.
                    {mode === "ranges" ? " Each part becomes its own PDF." : ""}
                  </p>
                </div>
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </SettingsPanel>
          <SettingsPanel title="Split result">
            <ToolStatus success={!busy && !!result && !error}>
              {busy
                ? "Splitting your PDF…"
                : result
                  ? result.count === 1
                    ? `PDF ready · ${sizeLabel(result.size)}`
                    : `${result.count} PDFs ready in one ZIP · ${sizeLabel(result.size)}`
                  : "Fix the pages above to prepare your download."}
            </ToolStatus>
            <DownloadButton
              label={result && result.count > 1 ? "Download ZIP" : "Download PDF"}
              href={busy ? undefined : result?.href}
              fileName={result?.name ?? "split.pdf"}
            />
            <RestartButton size="lg" onRestart={reset}>
              Split another PDF
            </RestartButton>
            <p className="text-xs text-muted-foreground">
              Splitting digitally signed PDFs invalidates their signatures, and fillable form fields
              or bookmarks may not carry over. Review important documents after downloading.
            </p>
          </SettingsPanel>
        </>
      )}
    </ToolWorkspace>
  );
}
