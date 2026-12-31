import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { BatchImageExport } from "@/components/premium/BatchImageExport";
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
import { readImageBytes } from "../workspace/image-file";
import { sizeLabel } from "../image-compressor/engine";
import { removeMetadata, type CleanResult } from "./engine";

const TYPES = {
  jpeg: ["image/jpeg", "jpg"],
  png: ["image/png", "png"],
  webp: ["image/webp", "webp"],
} as const;

export function MetadataRemover({ tool }: { tool: Tool }) {
  const [result, setResult] = useState<
      (CleanResult & { href: string; name: string; originalSize: number }) | null
    >(null),
    [opening, setOpening] = useState(false),
    [error, setError] = useState("");
  const files = useRef<HTMLInputElement>(null),
    pick = useRef(0),
    url = useRef("");
  useEffect(
    () => () => {
      pick.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  function reset() {
    pick.current++;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setResult(null);
    setError("");
    setOpening(false);
  }
  async function upload(picked: File[]) {
    const chosen = picked[0];
    if (!chosen) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      if (chosen.size > 30 * 1024 * 1024) throw new Error("Choose a photo smaller than 30 MB.");
      let bytes: Uint8Array;
      try {
        bytes = new Uint8Array(await readImageBytes(chosen));
      } catch {
        throw new Error(
          "Your phone did not hand over this photo. Pick it again with Browse Files, or pick it from your phone's Files with the button below.",
        );
      }
      const cleaned = removeMetadata(bytes);
      if (token !== pick.current) return;
      const [type, ending] = TYPES[cleaned.format];
      url.current = URL.createObjectURL(new Blob([new Uint8Array(cleaned.bytes)], { type }));
      setResult({
        ...cleaned,
        href: url.current,
        name: `${chosen.name.replace(/\.[^.]+$/, "") || "photo"}-clean.${ending}`,
        originalSize: bytes.length,
      });
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "This photo could not be opened.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Photos can carry hidden details such as where and when they were taken. The free {tool.name}{" "}
        takes them out without changing how the picture looks. Your photo stays on your device.
      </p>
      <div hidden={!!result}>
        <UploadArea
          accept="image/*"
          title={opening ? "Checking your photo…" : "Add a photo to clean"}
          hint="JPG, PNG or WebP · Up to 30 MB · Full size and quality are kept"
          disabled={opening}
          onFiles={(picked) => void upload(picked)}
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
      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            Pick it from Files instead
          </Button>
        </div>
      )}
      {result && (
        <>
          <SettingsPanel title="What was found">
            {result.removed.length ? (
              <>
                <ToolStatus success={true}>
                  {result.hadLocation
                    ? "This photo contained location (GPS) details. They have been removed."
                    : "Hidden details were found and removed. No location (GPS) details were found."}
                </ToolStatus>
                <ul className="space-y-2 text-sm">
                  {result.removed.map((item) => (
                    <li
                      key={item.label}
                      className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl border bg-accent px-4 py-3"
                    >
                      <span className="min-w-0">{item.label}</span>
                      <span className="shrink-0 text-muted-foreground">{sizeLabel(item.size)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <ToolStatus success={true}>
                No hidden details were found in this photo. It is already clean.
              </ToolStatus>
            )}
          </SettingsPanel>
          <SettingsPanel title="Clean photo">
            <p className="text-sm text-muted-foreground">
              {sizeLabel(result.originalSize)} before · {sizeLabel(result.bytes.length)} after
            </p>
            <img
              src={result.href}
              alt="Clean photo preview"
              className="h-auto max-h-96 w-full rounded-xl object-contain"
            />
            <DownloadButton
              href={result.href}
              fileName={result.name}
              label="Download clean photo"
            />
            <RestartButton size="lg" onRestart={reset}>
              Clean another photo
            </RestartButton>
            <p className="text-xs text-muted-foreground">
              The picture is not re-saved, so its quality and dimensions are unchanged. Color
              profiles are kept so colors look the same, and JPG photos keep only the setting that
              says which way up they are. Details that are part of the picture itself, such as a
              visible date stamp, cannot be removed.
            </p>
          </SettingsPanel>
        </>
      )}
      <BatchImageExport
        settingsKey="metadata"
        accept="image/jpeg,image/png,image/webp"
        transformFile={async (file) => {
          if (file.size > 40 * 1024 * 1024)
            throw new Error("Choose photos smaller than 40 MB each.");
          const cleaned = removeMetadata(new Uint8Array(await readImageBytes(file)));
          const [type, ending] = TYPES[cleaned.format];
          return {
            blob: new Blob([new Uint8Array(cleaned.bytes)], { type }),
            name: `${file.name.replace(/\.[^.]+$/, "")}-clean.${ending}`,
          };
        }}
      />
    </ToolWorkspace>
  );
}
