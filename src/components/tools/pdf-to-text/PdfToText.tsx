import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton, useTextDownload } from "../text-tools/TextToolLayout";
import { FileIntake, useLocalFile } from "../text-tools/DataTools";
import { countWords, extractPdfText, joinPages } from "./engine";

export function PdfToText({ tool }: { tool: Tool }) {
  const source = useLocalFile(30 * 1024 * 1024);
  const file = source.file;
  const [pages, setPages] = useState<string[] | null>(null),
    [progress, setProgress] = useState(""),
    [error, setError] = useState(""),
    [labels, setLabels] = useState(false);
  useEffect(() => {
    setPages(null);
    setError("");
    setProgress("");
    if (!file) return;
    let cancelled = false;
    setProgress("Opening your PDF…");
    void (async () => {
      try {
        const found = await extractPdfText(file.bytes, (page, total) => {
          if (!cancelled) setProgress(`Reading page ${page} of ${total}…`);
        });
        if (!cancelled) setPages(found);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "This PDF could not be read.");
      } finally {
        if (!cancelled) setProgress("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);
  const text = pages ? joinPages(pages, labels) : "";
  const hasText = !!pages && pages.some((page) => page);
  const empty = pages ? pages.filter((page) => !page).length : 0;
  const href = useTextDownload(hasText ? text : "");
  const name = file?.name.replace(/\.[^.]+$/, "") || "document";
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Pull the words out of a PDF so you can copy, edit or search them, with the free {tool.name}.
        Your PDF stays on your device.
      </p>
      <FileIntake
        state={source}
        title="Add a PDF to get its text"
        hint="PDF · Up to 30 MB and 500 pages · No password-protected PDFs"
      />
      {file && (
        <SettingsPanel title="Text from your PDF">
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : !pages ? (
            <ToolStatus>{progress || "Reading your PDF…"}</ToolStatus>
          ) : hasText ? (
            <>
              <ToolStatus success={true}>
                Text ready: {countWords(pages.join(" ")).toLocaleString("en-US")} words from {pages.length}{" "}
                {pages.length === 1 ? "page" : "pages"}.
              </ToolStatus>
              {empty > 0 && (
                <p className="text-sm text-muted-foreground">
                  {empty} {empty === 1 ? "page has" : "pages have"} no text that can be selected. They
                  are probably scans or pictures.
                </p>
              )}
              <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
                Mark where each page starts
                <Switch aria-label="Mark where each page starts" checked={labels} onCheckedChange={setLabels} />
              </label>
              <Label htmlFor="pdf-text-result" className="sr-only">
                Text from your PDF
              </Label>
              <Textarea id="pdf-text-result" readOnly rows={14} className="min-h-72 text-sm" value={text} />
            </>
          ) : (
            <p role="alert" className="text-sm text-destructive">
              No text was found in this PDF. Its pages are pictures, such as scans or photos, and
              this tool does not read words from pictures.
            </p>
          )}
          <div className="flex flex-col gap-2">
            <CopyButton value={hasText ? text : ""} label="Copy text" />
            <DownloadButton href={href} fileName={`${name}.txt`} label="Download as a text file" />
            <RestartButton size="lg" onRestart={source.reset}>
              Get text from another PDF
            </RestartButton>
          </div>
          <p className="text-xs text-muted-foreground">
            Text comes out in reading order where the PDF allows it. Columns, tables and footnotes
            may need tidying.
          </p>
        </SettingsPanel>
      )}
    </ToolWorkspace>
  );
}
