import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DownloadButton, RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";

/** Copies text and says so; falls back to a message when the browser blocks copying. */
export function CopyButton({
  value,
  label = "Copy result",
  variant = "default",
}: {
  value: string;
  label?: string;
  variant?: "default" | "outline";
}) {
  const [message, setMessage] = useState("");
  useEffect(() => setMessage(""), [value]);
  return (
    <div className="space-y-1">
      <Button
        type="button"
        size="lg"
        variant={variant}
        className="w-full sm:w-auto"
        disabled={!value}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setMessage("Copied");
          } catch {
            setMessage("Copy was blocked. Select the text and copy it yourself.");
          }
        }}
      >
        {message === "Copied" ? "Copied" : label}
      </Button>
      <p role="status" className="text-xs text-muted-foreground">
        {message === "Copied" ? "" : message}
      </p>
    </div>
  );
}

/** Object URL for text that is released when the text changes or the tool closes. */
export function useTextDownload(text: string, type = "text/plain") {
  const [href, setHref] = useState<string>();
  const url = useRef("");
  useEffect(() => {
    if (!text) {
      setHref(undefined);
      return;
    }
    url.current = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    setHref(url.current);
    const made = url.current;
    return () => URL.revokeObjectURL(made);
  }, [text, type]);
  return href;
}

/** Text in, settings, text out: the shared shape of the text and data tools. */
export function TextToolLayout({
  intro,
  inputId,
  inputLabel,
  inputTitle = "Your text",
  placeholder,
  input,
  onInput,
  settings,
  settingsTitle = "Settings",
  outputTitle = "Result",
  output,
  error,
  status,
  hint,
  restartLabel,
  onRestart,
  download,
  children,
  mono = false,
  hideInput = false,
}: {
  intro: string;
  inputId: string;
  inputLabel: string;
  inputTitle?: string;
  placeholder: string;
  input: string;
  onInput: (value: string) => void;
  settings?: ReactNode;
  settingsTitle?: string;
  outputTitle?: string;
  output: string;
  error?: string;
  status?: string;
  hint?: string;
  restartLabel: string;
  onRestart: () => void;
  download?: { name: string; type?: string; label: string };
  children?: ReactNode;
  mono?: boolean;
  /** For generators that have settings but no text to paste. */
  hideInput?: boolean;
}) {
  const href = useTextDownload(download ? output : "", download?.type);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        {intro} {hideInput ? "It is made on your device." : "Your text stays on your device."}
      </p>
      {!hideInput && (
      <SettingsPanel title={inputTitle}>
        <Label htmlFor={inputId}>{inputLabel}</Label>
        <Textarea
          id={inputId}
          rows={8}
          value={input}
          placeholder={placeholder}
          spellCheck={false}
          className={mono ? "min-h-48 font-mono text-sm" : "min-h-48"}
          onChange={(e) => onInput(e.target.value)}
        />
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </SettingsPanel>
      )}
      {settings && <SettingsPanel title={settingsTitle}>{settings}</SettingsPanel>}
      <SettingsPanel title={outputTitle}>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            {status ?? (output ? "Ready to copy." : "Your result appears here as you type.")}
          </p>
        )}
        <Label htmlFor={`${inputId}-result`} className="sr-only">
          {outputTitle}
        </Label>
        <Textarea
          id={`${inputId}-result`}
          rows={8}
          readOnly
          value={error ? "" : output}
          placeholder="Nothing yet"
          className={mono ? "min-h-48 font-mono text-sm" : "min-h-48"}
        />
        {children}
        <div className="flex flex-col gap-2">
          <CopyButton value={error ? "" : output} />
          {download && (
            <DownloadButton
              href={error ? undefined : href}
              fileName={download.name}
              label={download.label}
            />
          )}
          <RestartButton size="lg" onRestart={onRestart}>
            {restartLabel}
          </RestartButton>
        </div>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

/** Runs a text transform and turns a thrown message into a result the page can show. */
export function attempt(run: () => string): { output: string; error: string } {
  try {
    return { output: run(), error: "" };
  } catch (e) {
    return { output: "", error: e instanceof Error ? e.message : "Something went wrong." };
  }
}
