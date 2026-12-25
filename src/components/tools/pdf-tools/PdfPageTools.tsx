import { useCallback, useEffect, useMemo, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Choice, NumberControl } from "../workspace/EditorControls";
import { openPdf } from "../pdf-to-jpg/engine";
import { PdfPageTool, type PdfFile } from "./PdfPageTool";
import {
  DEFAULT_NUMBERS,
  numberPdf,
  pageLabel,
  parseRanges,
  removePdfPages,
  rotatePdf,
  toRanges,
  type NumberFormat,
  type NumberOptions,
  type NumberPosition,
  type Turn,
} from "./engine";

const SIGNED_NOTE =
  "Changing a digitally signed PDF invalidates its signature. Review important documents after downloading.";

export function RotatePdf({ tool }: { tool: Tool }) {
  const [turn, setTurn] = useState<Turn>(90),
    [scope, setScope] = useState("all"),
    [ranges, setRanges] = useState("1");
  const run = useCallback(
    (file: PdfFile) => {
      const pages =
        scope === "all"
          ? Array.from({ length: file.pages }, (_, i) => i + 1)
          : parseRanges(ranges, file.pages).flat();
      return rotatePdf(file.bytes, pages, turn);
    },
    [turn, scope, ranges],
  );
  return (
    <PdfPageTool
      intro={`Turn sideways or upside-down pages the right way up with the free ${tool.name}. Pages are turned, not re-scanned, so quality stays the same.`}
      uploadTitle="Add a PDF to rotate"
      settingsTitle="Rotation settings"
      resultTitle="Rotated PDF"
      busyLabel="Rotating your PDF…"
      idleLabel="Fix the pages above to prepare your download."
      restartLabel="Rotate another PDF"
      suffix="rotated"
      note={SIGNED_NOTE}
      run={run}
      onFile={() => {
        setTurn(90);
        setScope("all");
        setRanges("1");
      }}
    >
      {() => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Turn pages"
            value={String(turn)}
            onChange={(v) => setTurn(Number(v) as Turn)}
            options={[
              { value: "90", label: "Right (90° clockwise)" },
              { value: "270", label: "Left (90° counter-clockwise)" },
              { value: "180", label: "Upside down (180°)" },
            ]}
          />
          <Choice
            label="Which pages"
            value={scope}
            onChange={setScope}
            options={[
              { value: "all", label: "Every page" },
              { value: "some", label: "Only the pages I list" },
            ]}
          />
          {scope === "some" && (
            <div className="space-y-2">
              <Label htmlFor="rotate-pages">Pages to rotate</Label>
              <Input
                id="rotate-pages"
                value={ranges}
                inputMode="text"
                placeholder="Enter pages to rotate, e.g. 1-3, 5"
                onChange={(e) => setRanges(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Page numbers or ranges separated by commas, for example 1-3, 5.
              </p>
            </div>
          )}
        </div>
      )}
    </PdfPageTool>
  );
}

const THUMBNAIL_LIMIT = 60;
/** Small page pictures so pages can be recognised; numbers alone are used when they cannot be drawn. */
export function usePageThumbnails(file: PdfFile | null) {
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  useEffect(() => {
    setThumbnails({});
    if (!file) return;
    let cancelled = false;
    void (async () => {
      let pdf: Awaited<ReturnType<typeof openPdf>> | undefined;
      try {
        pdf = await openPdf(file.bytes);
        for (let number = 1; number <= Math.min(file.pages, THUMBNAIL_LIMIT); number++) {
          if (cancelled) break;
          const page = await pdf.getPage(number);
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: 220 / Math.max(base.width, base.height) });
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          await page.render({ canvas, viewport, background: "#FFFFFF" }).promise;
          page.cleanup();
          const picture = canvas.toDataURL("image/jpeg", 0.7);
          if (!cancelled) setThumbnails((current) => ({ ...current, [number]: picture }));
        }
      } catch {
        // Page numbers remain usable without pictures.
      } finally {
        await pdf?.loadingTask.destroy().catch(() => {});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [file]);
  return thumbnails;
}

export function DeletePdfPages({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<PdfFile | null>(null),
    [removed, setRemoved] = useState<number[]>([]),
    [text, setText] = useState(""),
    [textError, setTextError] = useState("");
  const thumbnails = usePageThumbnails(file);
  const run = useMemo(
    () =>
      removed.length && !textError
        ? (opened: PdfFile) => removePdfPages(opened.bytes, removed)
        : null,
    [removed, textError],
  );
  function toggle(page: number) {
    const next = removed.includes(page) ? removed.filter((p) => p !== page) : [...removed, page];
    setRemoved(next);
    setText(toRanges(next));
    setTextError("");
  }
  return (
    <PdfPageTool
      intro={`Tap the pages you don't want and the free ${tool.name} saves a new PDF without them. The remaining pages are copied as they are.`}
      uploadTitle="Add a PDF to remove pages from"
      settingsTitle="Pages to remove"
      resultTitle="New PDF"
      busyLabel="Removing pages…"
      idleLabel={textError ? "Fix the page list above to prepare your download." : "Choose at least one page to remove."}
      restartLabel="Remove pages from another PDF"
      suffix="pages-removed"
      note={`${SIGNED_NOTE} Fillable form fields or bookmarks may not carry over.`}
      run={run}
      onFile={(opened) => {
        setFile(opened);
        setRemoved([]);
        setText("");
        setTextError("");
      }}
    >
      {(opened) => (
        <>
          <p role="status" className="text-sm font-medium">
            {removed.length
              ? `${removed.length} of ${opened.pages} ${opened.pages === 1 ? "page" : "pages"} will be removed · ${opened.pages - removed.length} kept`
              : "Tap a page to mark it for removal."}
          </p>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: opened.pages }, (_, i) => i + 1).map((page) => {
              const gone = removed.includes(page);
              const picture = thumbnails[page];
              return (
                <li key={page}>
                  <button
                    type="button"
                    aria-pressed={gone}
                    aria-label={`Page ${page}${gone ? ", will be removed" : ""}`}
                    onClick={() => toggle(page)}
                    className={
                      gone
                        ? "flex w-full flex-col items-center gap-1 rounded-xl border-2 border-destructive bg-destructive/10 p-2 text-xs font-semibold text-destructive focus-visible:ring-3 focus-visible:ring-ring"
                        : "flex w-full flex-col items-center gap-1 rounded-xl border-2 border-border bg-background p-2 text-xs font-semibold focus-visible:ring-3 focus-visible:ring-ring"
                    }
                  >
                    <span className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-md bg-muted">
                      {picture ? (
                        <img
                          src={picture}
                          alt=""
                          className={gone ? "max-h-full max-w-full opacity-40" : "max-h-full max-w-full"}
                        />
                      ) : (
                        <span className="text-lg text-muted-foreground">{page}</span>
                      )}
                    </span>
                    <span>{gone ? `Remove ${page}` : `Page ${page}`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="space-y-2">
            <Label htmlFor="remove-pages">Or type the pages to remove</Label>
            <Input
              id="remove-pages"
              value={text}
              inputMode="text"
              placeholder="Enter pages to remove, e.g. 2, 5-7"
              onChange={(e) => {
                const value = e.target.value;
                setText(value);
                if (!value.trim()) {
                  setRemoved([]);
                  setTextError("");
                  return;
                }
                try {
                  setRemoved([...new Set(parseRanges(value, opened.pages).flat())]);
                  setTextError("");
                } catch (error) {
                  setTextError(error instanceof Error ? error.message : "Check the page list.");
                }
              }}
            />
            {textError && (
              <p role="alert" className="text-sm text-destructive">
                {textError}
              </p>
            )}
          </div>
          {removed.length > 0 && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => {
                setRemoved([]);
                setText("");
                setTextError("");
              }}
            >
              Keep every page
            </Button>
          )}
        </>
      )}
    </PdfPageTool>
  );
}

export function PdfPageNumbers({ tool }: { tool: Tool }) {
  const [options, setOptions] = useState<NumberOptions>(DEFAULT_NUMBERS);
  const set = <K extends keyof NumberOptions>(key: K, value: NumberOptions[K]) =>
    setOptions((current) => ({ ...current, [key]: value }));
  const run = useCallback((file: PdfFile) => numberPdf(file.bytes, options), [options]);
  return (
    <PdfPageTool
      intro={`Stamp a number on every page with the free ${tool.name}. Choose the wording, the corner and where counting starts.`}
      uploadTitle="Add a PDF to number"
      settingsTitle="Page number settings"
      resultTitle="Numbered PDF"
      busyLabel="Adding page numbers…"
      idleLabel="Fix the settings above to prepare your download."
      restartLabel="Number another PDF"
      suffix="numbered"
      note={`${SIGNED_NOTE} Numbers are printed in black, so they may be hard to see on dark pages.`}
      run={run}
      onFile={() => setOptions(DEFAULT_NUMBERS)}
    >
      {(file) => {
        const first = options.skipFirst ? 1 : 0;
        const last = options.start + (file.pages - first) - 1;
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Choice
                label="Wording"
                value={options.format}
                onChange={(v) => set("format", v as NumberFormat)}
                options={[
                  { value: "n", label: "1" },
                  { value: "n-of-total", label: "1 of 10" },
                  { value: "page-n", label: "Page 1" },
                  { value: "page-n-of-total", label: "Page 1 of 10" },
                ]}
              />
              <Choice
                label="Position"
                value={options.position}
                onChange={(v) => set("position", v as NumberPosition)}
                options={[
                  { value: "bottom-center", label: "Bottom center" },
                  { value: "bottom-right", label: "Bottom right" },
                  { value: "bottom-left", label: "Bottom left" },
                  { value: "top-center", label: "Top center" },
                  { value: "top-right", label: "Top right" },
                  { value: "top-left", label: "Top left" },
                ]}
              />
              <NumberControl
                label="Start counting at"
                value={options.start}
                min={0}
                max={99999}
                onChange={(v) => set("start", Math.round(v))}
              />
              <NumberControl
                label="Text size (points)"
                value={options.size}
                min={6}
                max={48}
                onChange={(v) => set("size", v)}
              />
              <NumberControl
                label="Distance from the edge (points)"
                value={options.margin}
                min={0}
                max={200}
                onChange={(v) => set("margin", v)}
              />
              <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
                Leave the first page without a number
                <Switch
                  aria-label="Leave the first page without a number"
                  checked={options.skipFirst}
                  onCheckedChange={(v) => set("skipFirst", v)}
                />
              </label>
            </div>
            {file.pages - first > 0 && (
              <p className="text-sm text-muted-foreground">
                First number: “{pageLabel(options.format, options.start, last)}” · Last number: “
                {pageLabel(options.format, last, last)}”. 72 points is one inch.
              </p>
            )}
          </>
        );
      }}
    </PdfPageTool>
  );
}
