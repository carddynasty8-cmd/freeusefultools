import { UploadCloud } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadAreaProps {
  /** Called with the files the visitor picked. Files stay in the browser. */
  onFiles: (files: File[]) => void;
  /** Value for the file input's accept attribute, e.g. "image/*". */
  accept?: string;
  multiple?: boolean;
  title?: string;
  hint?: string;
  disabled?: boolean;
}

/** Drag-and-drop area with a Browse Files button. */
export function UploadArea({
  onFiles,
  accept,
  multiple = false,
  title = "Drag and drop your file here",
  hint,
  disabled = false,
}: UploadAreaProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function deliver(list: FileList | null) {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles(multiple ? files : files.slice(0, 1));
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) deliver(event.dataTransfer.files);
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-muted bg-stripes px-6 py-12 text-center transition-colors",
        dragging ? "border-primary bg-accent" : "border-border",
        disabled && "opacity-60",
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-background text-primary shadow-card">
        <UploadCloud className="size-6" aria-hidden="true" />
      </span>
      <p className="mt-4 text-base font-semibold text-foreground">{title}</p>
      {hint ? <p className="mt-1 text-sm text-muted-foreground">{hint}</p> : null}
      <Button
        type="button"
        className="mt-5"
        disabled={disabled}
        onClick={() => {
          // Clear before opening, not after picking: some phones revoke access to a
          // picked file when the input is cleared, so the same file can be re-picked safely.
          if (inputRef.current) inputRef.current.value = "";
          inputRef.current?.click();
        }}
      >
        Browse Files
      </Button>
      <label htmlFor={inputId} className="sr-only">
        Choose {multiple ? "files" : "a file"}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        className="sr-only"
        tabIndex={-1}
        multiple={multiple}
        disabled={disabled}
        {...(accept ? { accept } : {})}
        onChange={(event) => deliver(event.target.files)}
      />
      <p className="mt-4 max-w-md text-xs leading-relaxed text-muted-foreground">
        <span className="block font-semibold text-foreground">Private by design</span>
        Your files never leave your device. All editing and converting happens locally inside your
        browser—your files are never uploaded to a server, no account is needed, and nothing is
        saved after you close the tab.
      </p>
    </div>
  );
}
