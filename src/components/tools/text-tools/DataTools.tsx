import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import { attempt, CopyButton, TextToolLayout } from "./TextToolLayout";
import {
  base64ToBytes,
  bytesToBase64,
  decodeBase64,
  diffLines,
  encodeBase64,
  hashAll,
  HASHES,
  sameHash,
  sniffFile,
  type HashName,
} from "./engine";

const MAX_BASE64_FILE = 5 * 1024 * 1024;
const MAX_HASH_FILE = 100 * 1024 * 1024;

/** One local file read with the same phone fallbacks as the other tools. */
export function useLocalFile(maxBytes: number) {
  const [file, setFile] = useState<{ name: string; type: string; bytes: Uint8Array } | null>(null),
    [opening, setOpening] = useState(false),
    [error, setError] = useState("");
  const pick = useRef(0);
  useEffect(
    () => () => {
      pick.current++;
    },
    [],
  );
  function reset() {
    pick.current++;
    setFile(null);
    setOpening(false);
    setError("");
  }
  async function upload(files: File[]) {
    const chosen = files[0];
    if (!chosen) return;
    reset();
    const token = pick.current;
    setOpening(true);
    try {
      if (chosen.size > maxBytes) throw new Error(`Choose a file smaller than ${sizeLabel(maxBytes)}.`);
      let bytes: Uint8Array;
      try {
        bytes = new Uint8Array(await readImageBytes(chosen));
      } catch {
        throw new Error("Your device could not read this file. Try Pick from Files instead.");
      }
      if (token === pick.current) setFile({ name: chosen.name, type: chosen.type, bytes });
    } catch (e) {
      if (token === pick.current)
        setError(e instanceof Error ? e.message : "This file could not be opened.");
    } finally {
      if (token === pick.current) setOpening(false);
    }
  }
  return { file, opening, error, upload, reset };
}

export function FileIntake({
  state,
  title,
  hint,
}: {
  state: ReturnType<typeof useLocalFile>;
  title: string;
  hint: string;
}) {
  const files = useRef<HTMLInputElement>(null);
  return (
    <>
      <div hidden={!!state.file}>
        <UploadArea
          title={state.opening ? "Opening your file…" : title}
          hint={hint}
          disabled={state.opening}
          onFiles={(picked) => void state.upload(picked)}
        />
      </div>
      <input
        ref={files}
        type="file"
        aria-label="Pick from Files"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void state.upload(Array.from(e.target.files ?? []))}
      />
      {state.error && (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-destructive p-4 text-sm text-destructive"
        >
          <p>{state.error}</p>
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
      {state.file && (
        <p className="text-sm text-muted-foreground">
          <span className="break-all font-medium text-foreground">{state.file.name}</span> ·{" "}
          {sizeLabel(state.file.bytes.length)}
        </p>
      )}
    </>
  );
}

export function Base64Tool({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState("encode"),
    [input, setInput] = useState(""),
    [urlSafe, setUrlSafe] = useState(false),
    [asDataUrl, setAsDataUrl] = useState(true);
  const source = useLocalFile(MAX_BASE64_FILE);
  const [decoded, setDecoded] = useState<{
    href: string;
    name: string;
    size: number;
    image: boolean;
  } | null>(null);
  const url = useRef("");
  const text = useMemo(() => {
    if (mode === "file" || !input.trim()) return { output: "", error: "" };
    if (mode === "encode") return attempt(() => encodeBase64(input, urlSafe));
    // Files inside Base64 are offered as a download below instead of shown as text.
    try {
      return { output: decodeBase64(input), error: "" };
    } catch (e) {
      const message = e instanceof Error ? e.message : "Something went wrong.";
      return { output: "", error: message === "This Base64 holds a file, not text." ? "" : message };
    }
  }, [mode, input, urlSafe]);
  useEffect(() => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = "";
    setDecoded(null);
    if (mode !== "decode" || !input.trim()) return;
    try {
      const { bytes, mime } = base64ToBytes(input);
      const found = sniffFile(bytes);
      if (!found) {
        try {
          new TextDecoder("utf-8", { fatal: true }).decode(bytes);
          return;
        } catch {
          // Not text and not a known file: still let the visitor save the bytes.
        }
      }
      const type = found?.mime ?? (mime || "application/octet-stream");
      url.current = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
      setDecoded({
        href: url.current,
        name: `decoded.${found?.extension ?? "bin"}`,
        size: bytes.length,
        image: type.startsWith("image/"),
      });
    } catch {
      // The text result already shows the message.
    }
    return () => {
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = "";
    };
  }, [mode, input]);
  const fileOutput = useMemo(() => {
    if (!source.file) return "";
    const body = bytesToBase64(source.file.bytes);
    return asDataUrl
      ? `data:${source.file.type || "application/octet-stream"};base64,${body}`
      : body;
  }, [source.file, asDataUrl]);
  function restart() {
    setMode("encode");
    setInput("");
    setUrlSafe(false);
    setAsDataUrl(true);
    source.reset();
  }
  const modeChoice = (
    <Choice
      label="What to do"
      value={mode}
      onChange={(v) => {
        setMode(v);
        setInput("");
        source.reset();
      }}
      options={[
        { value: "encode", label: "Text to Base64" },
        { value: "decode", label: "Base64 to text or file" },
        { value: "file", label: "File or image to Base64" },
      ]}
    />
  );
  if (mode === "file")
    return (
      <ToolWorkspace>
        <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
          Turn a small file or image into Base64 with the free {tool.name}. Your file stays on your
          device.
        </p>
        <SettingsPanel title="Settings">
          <div className="grid gap-4 sm:grid-cols-2">
            {modeChoice}
            <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
              Include the data: prefix (data URL)
              <Switch
                aria-label="Include the data: prefix (data URL)"
                checked={asDataUrl}
                onCheckedChange={setAsDataUrl}
              />
            </label>
          </div>
        </SettingsPanel>
        <FileIntake state={source} title="Add a file to encode" hint="Any file · Up to 5 MB" />
        {source.file && (
          <SettingsPanel title="Result">
            <ToolStatus success={!!fileOutput}>
              {fileOutput.length.toLocaleString("en-US")} characters. Ready to copy.
            </ToolStatus>
            <Label htmlFor="base64-file-result" className="sr-only">
              Result
            </Label>
            <Textarea
              id="base64-file-result"
              readOnly
              rows={8}
              value={fileOutput}
              className="min-h-48 font-mono text-sm"
            />
            <div className="flex flex-col gap-2">
              <CopyButton value={fileOutput} />
              <RestartButton size="lg" onRestart={restart}>
                Convert another file
              </RestartButton>
            </div>
          </SettingsPanel>
        )}
      </ToolWorkspace>
    );
  return (
    <TextToolLayout
      mono
      intro={`Use the free ${tool.name} to turn text or small files into Base64 and back again.`}
      inputId="base64-input"
      inputLabel={mode === "encode" ? "Text to encode" : "Base64 or data URL to decode"}
      placeholder={mode === "encode" ? "Enter text to encode as Base64…" : "Paste Base64 text or a data URL to decode…"}
      input={input}
      onInput={setInput}
      output={text.output}
      error={text.error}
      {...(decoded && !text.output
        ? { status: `This Base64 holds a file (${sizeLabel(decoded.size)}). Save it below.` }
        : {})}
      restartLabel="Convert another text"
      onRestart={restart}
      settings={
        <div className="grid gap-4 sm:grid-cols-2">
          {modeChoice}
          {mode === "encode" && (
            <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
              Safe for links (URL-safe, no padding)
              <Switch
                aria-label="Safe for links (URL-safe, no padding)"
                checked={urlSafe}
                onCheckedChange={setUrlSafe}
              />
            </label>
          )}
        </div>
      }
    >
      {decoded && (
        <div className="space-y-3">
          {decoded.image && (
            <img
              src={decoded.href}
              alt="Decoded image"
              className="h-auto max-h-64 max-w-full rounded-xl border object-contain"
            />
          )}
          <DownloadButton href={decoded.href} fileName={decoded.name} label="Download decoded file" />
        </div>
      )}
    </TextToolLayout>
  );
}

export function HashGenerator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState("text"),
    [input, setInput] = useState(""),
    [expected, setExpected] = useState(""),
    [upper, setUpper] = useState(false),
    [hashes, setHashes] = useState<Record<HashName, string> | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const source = useLocalFile(MAX_HASH_FILE);
  const run = useRef(0);
  const bytes = source.file?.bytes;
  useEffect(() => {
    const token = ++run.current;
    setHashes(null);
    setError("");
    const data = mode === "file" ? bytes : input ? new TextEncoder().encode(input) : undefined;
    if (!data) {
      setBusy(false);
      return;
    }
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const values = await hashAll(data);
        if (token === run.current) setHashes(values);
      } catch (e) {
        if (token === run.current)
          setError(e instanceof Error ? e.message : "Could not work out the hashes.");
      } finally {
        if (token === run.current) setBusy(false);
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      run.current++;
    };
  }, [mode, input, bytes]);
  const shown = (name: HashName) => {
    const value = hashes?.[name] ?? "";
    return upper ? value.toUpperCase() : value;
  };
  const match = hashes ? HASHES.find((name) => sameHash(hashes[name], expected)) : undefined;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Work out MD5, SHA-1, SHA-256 and SHA-512 checksums with the free {tool.name}. Text and files
        stay on your device.
      </p>
      <SettingsPanel title="What to hash">
        <Choice
          label="Source"
          value={mode}
          onChange={(v) => {
            setMode(v);
            setInput("");
            source.reset();
          }}
          options={[
            { value: "text", label: "Text" },
            { value: "file", label: "A file" },
          ]}
        />
        {mode === "text" && (
          <>
            <Label htmlFor="hash-input">Text to hash</Label>
            <Textarea
              id="hash-input"
              rows={5}
              value={input}
              spellCheck={false}
              placeholder="Type or paste text…"
              className="min-h-32 font-mono text-sm"
              onChange={(e) => setInput(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Every character counts, including spaces and line breaks at the end.
            </p>
          </>
        )}
      </SettingsPanel>
      {mode === "file" && (
        <FileIntake state={source} title="Add a file to hash" hint="Any file · Up to 100 MB" />
      )}
      <SettingsPanel title="Hashes">
        <ToolStatus success={!busy && !!hashes && !error}>
          {busy
            ? "Working out the hashes…"
            : hashes
              ? "Ready to copy."
              : mode === "file"
                ? "Add a file to see its hashes."
                : "Type some text to see its hashes."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {hashes && (
          <>
            <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
              Show in capital letters
              <Switch aria-label="Show in capital letters" checked={upper} onCheckedChange={setUpper} />
            </label>
            <ul className="space-y-3">
              {HASHES.map((name) => (
                <li key={name} className="rounded-xl border bg-accent p-4">
                  <p className="text-xs font-semibold text-muted-foreground">{name}</p>
                  <p data-testid={`hash-${name}`} className="mt-1 break-all font-mono text-sm select-text">
                    {shown(name)}
                  </p>
                  <div className="mt-3">
                    <CopyButton value={shown(name)} label={`Copy ${name}`} variant="outline" />
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2">
              <Label htmlFor="hash-expected">Compare with a hash you were given (optional)</Label>
              <Input
                id="hash-expected"
                value={expected}
                spellCheck={false}
                placeholder="Paste the expected hash"
                className="font-mono"
                onChange={(e) => setExpected(e.target.value)}
              />
              {expected.trim() && (
                <ToolStatus success={!!match} className={match ? "" : "text-destructive"}>
                  {match
                    ? `Match: this is the same as the ${match} hash.`
                    : "No match: this is different from every hash above."}
                </ToolStatus>
              )}
            </div>
          </>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setMode("text");
            setInput("");
            setExpected("");
            setUpper(false);
            source.reset();
          }}
        >
          Hash something else
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          MD5 and SHA-1 are fine for checking that a download arrived intact, but they are not safe
          for protecting passwords.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

export function TextCompare({ tool }: { tool: Tool }) {
  const [first, setFirst] = useState(""),
    [second, setSecond] = useState(""),
    [ignoreCase, setIgnoreCase] = useState(false),
    [ignoreSpacing, setIgnoreSpacing] = useState(false),
    [onlyChanges, setOnlyChanges] = useState(false);
  const result = useMemo(() => {
    if (!first && !second) return null;
    try {
      return { ...diffLines(first, second, { ignoreCase, ignoreSpacing }), error: "" };
    } catch (e) {
      return {
        rows: [],
        added: 0,
        removed: 0,
        same: 0,
        error: e instanceof Error ? e.message : "Could not compare these texts.",
      };
    }
  }, [first, second, ignoreCase, ignoreSpacing]);
  const rows = result ? (onlyChanges ? result.rows.filter((r) => r.type !== "same") : result.rows) : [];
  const identical = result && !result.error && result.added === 0 && result.removed === 0;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Paste two versions of a text into the free {tool.name} to see which lines were added and
        removed. Your text stays on your device.
      </p>
      <SettingsPanel title="Texts to compare">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="compare-first">Original text</Label>
            <Textarea
              id="compare-first"
              rows={8}
              value={first}
              spellCheck={false}
              placeholder="Paste the first version…"
              className="min-h-40"
              onChange={(e) => setFirst(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="compare-second">Changed text</Label>
            <Textarea
              id="compare-second"
              rows={8}
              value={second}
              spellCheck={false}
              placeholder="Paste the second version…"
              className="min-h-40"
              onChange={(e) => setSecond(e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Ignore upper and lower case
            <Switch
              aria-label="Ignore upper and lower case"
              checked={ignoreCase}
              onCheckedChange={setIgnoreCase}
            />
          </label>
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Ignore extra spaces
            <Switch
              aria-label="Ignore extra spaces"
              checked={ignoreSpacing}
              onCheckedChange={setIgnoreSpacing}
            />
          </label>
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Show only changed lines
            <Switch
              aria-label="Show only changed lines"
              checked={onlyChanges}
              onCheckedChange={setOnlyChanges}
            />
          </label>
        </div>
      </SettingsPanel>
      <SettingsPanel title="Differences">
        {result?.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : (
          <ToolStatus success={!!result}>
            {!result
              ? "Paste both texts to see the differences."
              : identical
                ? "The two texts are the same."
                : `${result.added} ${result.added === 1 ? "line" : "lines"} added · ${result.removed} removed · ${result.same} unchanged`}
          </ToolStatus>
        )}
        {rows.length > 0 && (
          <ol
            aria-label="Line by line comparison"
            className="max-h-[32rem] overflow-auto rounded-xl border font-mono text-sm"
          >
            {rows.map((row, i) => (
              <li
                key={i}
                className={
                  row.type === "added"
                    ? "grid grid-cols-[2.5rem_1.25rem_minmax(0,1fr)] gap-1 border-l-4 border-primary bg-primary/10 px-2 py-1"
                    : row.type === "removed"
                      ? "grid grid-cols-[2.5rem_1.25rem_minmax(0,1fr)] gap-1 border-l-4 border-destructive bg-destructive/10 px-2 py-1"
                      : "grid grid-cols-[2.5rem_1.25rem_minmax(0,1fr)] gap-1 border-l-4 border-transparent px-2 py-1"
                }
              >
                <span className="text-right text-xs text-muted-foreground">
                  {row.right ?? row.left}
                </span>
                <span aria-hidden="true" className="text-center font-bold">
                  {row.type === "added" ? "+" : row.type === "removed" ? "−" : ""}
                </span>
                <span className="whitespace-pre-wrap break-words">
                  <span className="sr-only">
                    {row.type === "added" ? "Added: " : row.type === "removed" ? "Removed: " : ""}
                  </span>
                  {row.text || " "}
                </span>
              </li>
            ))}
          </ol>
        )}
        {result && !result.error && !identical && (
          <p className="text-xs text-muted-foreground">
            Lines marked + are only in the changed text. Lines marked − are only in the original.
          </p>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setFirst("");
            setSecond("");
            setIgnoreCase(false);
            setIgnoreSpacing(false);
            setOnlyChanges(false);
          }}
        >
          Compare other texts
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
