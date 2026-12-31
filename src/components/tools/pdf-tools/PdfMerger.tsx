import { PremiumExtras } from "@/components/premium/PremiumExtras";
import { usePremiumStatus } from "@/lib/premium";
import { mergeLimits } from "@/lib/premium-features";
import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import {
  DownloadButton,
  RestartButton,
  SettingsPanel,
  ToolWorkspace,
  UploadArea,
} from "../workspace";
import { movePhoto } from "../workspace/PhotoCollection";
import { readImageBytes } from "../workspace/image-file";
import { sizeLabel } from "../image-compressor/engine";
import { countPages, mergePdfs, validateMerge } from "./engine";

interface Item {
  id: number;
  name: string;
  size: number;
  pages: number;
  bytes: Uint8Array;
}
export function PdfMerger({ tool }: { tool: Tool }) {
  const limits = mergeLimits(usePremiumStatus() === "active");
  const [items, setItems] = useState<Item[]>([]),
    [opening, setOpening] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<{ href: string; size: number; pages: number } | null>(null);
  const files = useRef<HTMLInputElement>(null),
    pick = useRef(0),
    run = useRef(0),
    nextId = useRef(1),
    url = useRef("");
  useEffect(
    () => () => {
      pick.current++;
      run.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  async function upload(picked: File[]) {
    if (!picked.length) return;
    const token = ++pick.current;
    setOpening(true);
    setError("");
    const added: Item[] = [],
      problems: string[] = [];
    for (const file of picked) {
      try {
        if (file.size > limits.fileBytes)
          throw new Error(`is larger than ${limits.fileBytes / 1024 / 1024} MB.`);
        let bytes;
        try {
          bytes = new Uint8Array(await readImageBytes(file));
        } catch {
          throw new Error("could not be read by your device. Try Pick from Files instead.");
        }
        const pages = await countPages(bytes, limits).catch((e: unknown) => {
          throw new Error(
            e instanceof Error ? e.message.replace(/^This PDF /, "") : "could not be opened.",
          );
        });
        added.push({ id: nextId.current++, name: file.name, size: file.size, pages, bytes });
      } catch (e) {
        problems.push(`${file.name}: ${e instanceof Error ? e.message : "could not be opened."}`);
      }
    }
    if (token !== pick.current) return;
    setItems((current) => {
      const room = Math.max(0, limits.maxFiles - current.length);
      if (added.length > room)
        problems.push(`Only ${limits.maxFiles} PDFs can be merged at a time.`);
      return [...current, ...added.slice(0, room)];
    });
    setError(problems.join(" "));
    setOpening(false);
  }
  useEffect(() => {
    const token = ++run.current;
    setResult(null);
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    if (items.length < 2) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        validateMerge(items, limits);
        const merged = await mergePdfs(
          items.map((item) => item.bytes),
          limits,
        );
        if (token !== run.current) return;
        const blob = new Blob([new Uint8Array(merged.bytes)], { type: "application/pdf" });
        url.current = URL.createObjectURL(blob);
        setResult({ href: url.current, size: blob.size, pages: merged.pages });
      } catch (e) {
        if (token === run.current)
          setError(e instanceof Error ? e.message : "Could not merge these PDFs.");
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [items, limits]);
  const change = (update: (current: Item[]) => Item[]) => {
    setError("");
    setItems(update);
  };
  return (
    <ToolWorkspace>
      <PremiumExtras>
        Merge up to 40 PDFs, 60 MB each, with 120 MB and 1,000 pages together. Free limits remain 20
        PDFs, 30 MB each, 60 MB and 500 pages together.
      </PremiumExtras>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Join PDFs into one document, in the order you choose. {tool.name} is free and works on your
        device; pages are copied as they are, without lowering quality.
      </p>
      <UploadArea
        multiple
        accept="application/pdf,.pdf"
        title={opening ? "Opening PDFs…" : items.length ? "Add more PDFs" : "Add PDFs to merge"}
        hint={`PDF · Up to ${limits.maxFiles} files, ${limits.fileBytes / 1024 / 1024} MB each, ${limits.maxBytes / 1024 / 1024} MB and ${limits.maxPages} pages together · No password-protected PDFs`}
        disabled={opening || items.length >= limits.maxFiles}
        onFiles={(picked) => void upload(picked)}
      />
      <input
        ref={files}
        type="file"
        multiple
        aria-label="Pick PDFs from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void upload(Array.from(e.target.files ?? []))}
      />
      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            disabled={opening}
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            Pick from Files instead
          </Button>
        </div>
      )}
      {!!items.length && (
        <SettingsPanel title="Merge order">
          <ol className="space-y-3">
            {items.map((item, index) => (
              <li key={item.id} className="min-w-0 rounded-xl border p-3">
                <p className="truncate text-sm font-medium" title={item.name}>
                  {index + 1}. {item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.pages} {item.pages === 1 ? "page" : "pages"} · {sizeLabel(item.size)}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Move PDF ${index + 1} earlier`}
                    disabled={index === 0}
                    onClick={() => change((current) => movePhoto(current, index, -1))}
                  >
                    Earlier
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Move PDF ${index + 1} later`}
                    disabled={index === items.length - 1}
                    onClick={() => change((current) => movePhoto(current, index, 1))}
                  >
                    Later
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Remove PDF ${index + 1}`}
                    onClick={() => change((current) => current.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ol>
        </SettingsPanel>
      )}
      <SettingsPanel title="Merged PDF">
        <ToolStatus success={!busy && !!result && !error}>
          {busy
            ? "Merging your PDFs…"
            : result
              ? `Merged PDF ready · ${result.pages} pages · ${sizeLabel(result.size)}`
              : items.length === 1
                ? "Add at least one more PDF to merge."
                : "Add two or more PDFs to merge them."}
        </ToolStatus>
        <DownloadButton
          label="Download merged PDF"
          href={busy ? undefined : result?.href}
          fileName="merged.pdf"
        />
        <RestartButton
          size="lg"
          disabled={opening}
          onRestart={() => {
            pick.current++;
            setItems([]);
            setError("");
            setOpening(false);
          }}
        >
          Merge other PDFs
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          Merging digitally signed PDFs invalidates their signatures, and fillable form fields or
          bookmarks may not carry over. Review important documents after downloading.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
