import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { readImageBytes } from "../workspace/image-file";
import { sizeLabel } from "../image-compressor/engine";
import { countPages } from "./engine";

export interface PdfFile {
  name: string;
  bytes: Uint8Array;
  pages: number;
}

/**
 * One PDF in, one PDF out. The tool supplies its settings and a `run` that
 * returns the new file; `run` is null while the settings are not usable yet.
 */
export function PdfPageTool({
  intro,
  uploadTitle,
  settingsTitle,
  resultTitle,
  busyLabel,
  idleLabel,
  restartLabel,
  suffix,
  note,
  run,
  onFile,
  children,
}: {
  intro: string;
  uploadTitle: string;
  settingsTitle: string;
  resultTitle: string;
  busyLabel: string;
  idleLabel: string;
  restartLabel: string;
  /** Added to the original file name, for example "rotated". */
  suffix: string;
  note: string;
  run: ((file: PdfFile) => Promise<Uint8Array>) | null;
  /** Called with the opened PDF, and with null when the tool is restarted. */
  onFile: (file: PdfFile | null) => void;
  children: (file: PdfFile) => ReactNode;
}) {
  const [file, setFile] = useState<PdfFile | null>(null),
    [opening, setOpening] = useState(false),
    [busy, setBusy] = useState(false),
    [openError, setOpenError] = useState(""),
    [error, setError] = useState(""),
    [result, setResult] = useState<{ href: string; size: number } | null>(null);
  const files = useRef<HTMLInputElement>(null),
    pick = useRef(0),
    token = useRef(0),
    url = useRef("");
  useEffect(
    () => () => {
      pick.current++;
      token.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  function reset() {
    pick.current++;
    setFile(null);
    setOpenError("");
    setOpening(false);
    onFile(null);
  }
  async function upload(picked: File[]) {
    const chosen = picked[0];
    if (!chosen) return;
    reset();
    const current = pick.current;
    setOpening(true);
    try {
      if (chosen.size > 30 * 1024 * 1024) throw new Error("Choose a PDF smaller than 30 MB.");
      let bytes: Uint8Array;
      try {
        bytes = new Uint8Array(await readImageBytes(chosen));
      } catch {
        throw new Error("Your device could not read this PDF. Try Pick from Files instead.");
      }
      const pages = await countPages(bytes);
      if (current !== pick.current) return;
      const opened = { name: chosen.name.replace(/\.[^.]+$/, "") || "document", bytes, pages };
      setFile(opened);
      onFile(opened);
    } catch (e) {
      if (current === pick.current)
        setOpenError(e instanceof Error ? e.message : "Could not open this PDF.");
    } finally {
      if (current === pick.current) setOpening(false);
    }
  }
  useEffect(() => {
    const current = ++token.current;
    setResult(null);
    setError("");
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    if (!file || !run) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const out = await run(file);
        if (current !== token.current) return;
        const blob = new Blob([new Uint8Array(out)], { type: "application/pdf" });
        url.current = URL.createObjectURL(blob);
        setResult({ href: url.current, size: blob.size });
      } catch (e) {
        if (current === token.current)
          setError(e instanceof Error ? e.message : "Could not prepare this PDF.");
      } finally {
        if (current === token.current) setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      token.current++;
    };
  }, [file, run]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        {intro} Your PDF stays on your device.
      </p>
      <div hidden={!!file}>
        <UploadArea
          accept="application/pdf,.pdf"
          title={opening ? "Opening your PDF…" : uploadTitle}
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
          <SettingsPanel title={settingsTitle}>
            <p className="text-sm text-muted-foreground">
              <span className="break-all font-medium text-foreground">{file.name}.pdf</span> ·{" "}
              {file.pages} {file.pages === 1 ? "page" : "pages"}
            </p>
            {children(file)}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </SettingsPanel>
          <SettingsPanel title={resultTitle}>
            <ToolStatus success={!busy && !!result && !error}>
              {busy ? busyLabel : result ? `PDF ready · ${sizeLabel(result.size)}` : idleLabel}
            </ToolStatus>
            <DownloadButton
              label="Download PDF"
              href={busy ? undefined : result?.href}
              fileName={`${file.name}-${suffix}.pdf`}
            />
            <RestartButton size="lg" onRestart={reset}>
              {restartLabel}
            </RestartButton>
            <p className="text-xs text-muted-foreground">{note}</p>
          </SettingsPanel>
        </>
      )}
    </ToolWorkspace>
  );
}
