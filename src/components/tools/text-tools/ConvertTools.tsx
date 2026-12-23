import { useEffect, useMemo, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Choice } from "../workspace/EditorControls";
import { attempt, TextToolLayout } from "./TextToolLayout";
import {
  csvToJson,
  jsonToCsv,
  MAX_TABLE_CHARS,
  type CsvDelimiter,
  type JsonIndent,
} from "./engine";
import { htmlToMarkdown, markdownToHtml } from "./markdown";

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
      {label}
      <Switch aria-label={label} checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

const DELIMITERS = [
  { value: ",", label: "Comma ( , )" },
  { value: ";", label: "Semicolon ( ; )" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipe ( | )" },
];

export function CsvJsonConverter({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [mode, setMode] = useState("csv-json"),
    [delimiter, setDelimiter] = useState("auto"),
    [header, setHeader] = useState(true),
    [detectTypes, setDetectTypes] = useState(true),
    [indent, setIndent] = useState<JsonIndent>("2"),
    [fileError, setFileError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const toJson = mode === "csv-json";
  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    return attempt(() =>
      toJson
        ? csvToJson(input, {
            delimiter: delimiter as CsvDelimiter | "auto",
            header,
            detectTypes,
            indent,
          })
        : jsonToCsv(input, {
            delimiter: delimiter === "auto" ? "," : (delimiter as CsvDelimiter),
            header,
          }),
    );
  }, [input, toJson, delimiter, header, detectTypes, indent]);
  async function openFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setFileError("");
    if (file.size > MAX_TABLE_CHARS) {
      setFileError("Choose a file smaller than 2 MB.");
      return;
    }
    try {
      const text = await file.text();
      // A JSON file switches the direction for you; anything else is read as CSV.
      setMode(/\.json$/i.test(file.name) ? "json-csv" : "csv-json");
      setInput(text);
    } catch {
      setFileError("Your browser could not read this file. Paste its contents instead.");
    }
  }
  return (
    <TextToolLayout
      mono
      intro={`Turn a spreadsheet export into JSON, or JSON into a CSV file that opens in a spreadsheet, with the free ${tool.name}.`}
      inputId="csv-json-input"
      inputTitle={toJson ? "Your CSV" : "Your JSON"}
      inputLabel={toJson ? "CSV to convert" : "JSON to convert"}
      placeholder={
        toJson
          ? "Paste your CSV here, with the column names on the first line…"
          : "Paste your JSON here, such as a list of objects…"
      }
      input={input}
      onInput={setInput}
      output={result.output}
      error={fileError || result.error}
      {...(result.output
        ? { status: toJson ? "Converted to JSON. Ready to copy." : "Converted to CSV. Ready to copy." }
        : {})}
      outputTitle={toJson ? "JSON" : "CSV"}
      restartLabel="Convert another file"
      onRestart={() => {
        setInput("");
        setMode("csv-json");
        setDelimiter("auto");
        setHeader(true);
        setDetectTypes(true);
        setIndent("2");
        setFileError("");
      }}
      download={
        toJson
          ? { name: "converted.json", type: "application/json", label: "Download JSON" }
          : { name: "converted.csv", type: "text/csv", label: "Download CSV" }
      }
      settings={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Choice
              label="What to do"
              value={mode}
              onChange={(value) => {
                setMode(value);
                setFileError("");
              }}
              options={[
                { value: "csv-json", label: "CSV to JSON" },
                { value: "json-csv", label: "JSON to CSV" },
              ]}
            />
            <Choice
              label={toJson ? "Values are separated by" : "Separate values with"}
              value={toJson ? delimiter : delimiter === "auto" ? "," : delimiter}
              onChange={setDelimiter}
              options={toJson ? [{ value: "auto", label: "Detect automatically" }, ...DELIMITERS] : DELIMITERS}
            />
            <Toggle
              label={toJson ? "First row holds the column names" : "Write column names as the first row"}
              checked={header}
              onChange={setHeader}
            />
            {toJson && (
              <Toggle
                label="Turn numbers and true/false into real values"
                checked={detectTypes}
                onChange={setDetectTypes}
              />
            )}
            {toJson && (
              <Choice
                label="JSON layout"
                value={indent}
                onChange={(v) => setIndent(v as JsonIndent)}
                options={[
                  { value: "2", label: "2 spaces" },
                  { value: "4", label: "4 spaces" },
                  { value: "tab", label: "Tabs" },
                  { value: "min", label: "Minified (one line)" },
                ]}
              />
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={fileInput}
              type="file"
              accept=".csv,.tsv,.txt,.json,text/csv,text/plain,application/json"
              aria-label="Open a CSV or JSON file"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                void openFile(e.target.files);
                e.target.value = "";
              }}
            />
            <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
              Open a CSV or JSON file instead
            </Button>
            <p className="text-xs text-muted-foreground">
              Files up to 2 MB. The file is read on your device and is not uploaded.
            </p>
          </div>
        </>
      }
    />
  );
}

/** Typography for the rendered preview; the HTML itself carries no classes. */
const PREVIEW =
  "min-w-0 space-y-3 break-words text-sm leading-relaxed text-foreground " +
  "[&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold " +
  "[&_h4]:font-semibold [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 " +
  "[&_li]:my-1 [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground " +
  "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.85em] " +
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
  "[&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_th]:border [&_th]:px-2 [&_th]:py-1 [&_th]:text-left " +
  "[&_td]:border [&_td]:px-2 [&_td]:py-1 [&_hr]:my-4 [&_img]:h-auto [&_img]:max-w-full";

export function MarkdownConverter({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [mode, setMode] = useState("md-html"),
    [lineBreaks, setLineBreaks] = useState(false),
    [markdown, setMarkdown] = useState({ output: "", error: "" });
  const toHtml = mode === "md-html";
  const html = useMemo(
    () => (toHtml ? attempt(() => markdownToHtml(input, lineBreaks)) : { output: "", error: "" }),
    [toHtml, input, lineBreaks],
  );
  // HTML is read with the browser's own parser, so that direction finishes after the render.
  useEffect(() => {
    if (toHtml) return;
    let current = true;
    htmlToMarkdown(input).then(
      (output) => current && setMarkdown({ output, error: "" }),
      (e: unknown) =>
        current &&
        setMarkdown({
          output: "",
          error: e instanceof Error ? e.message : "This HTML could not be converted.",
        }),
    );
    return () => {
      current = false;
    };
  }, [toHtml, input]);
  const result = toHtml ? html : input.trim() ? markdown : { output: "", error: "" };
  return (
    <TextToolLayout
      mono
      intro={`Write or paste Markdown into the free ${tool.name} to see it formatted and get clean HTML, or turn HTML back into Markdown.`}
      inputId="markdown-input"
      inputTitle={toHtml ? "Your Markdown" : "Your HTML"}
      inputLabel={toHtml ? "Markdown to convert" : "HTML to convert"}
      placeholder={
        toHtml
          ? "Type or paste Markdown here, for example # Heading, **bold** or - a list item…"
          : "Paste HTML here, for example <h1>Heading</h1><p>Some <strong>bold</strong> text</p>…"
      }
      input={input}
      onInput={setInput}
      output={result.output}
      error={result.error}
      {...(result.output
        ? { status: toHtml ? "Converted to HTML. Ready to copy." : "Converted to Markdown. Ready to copy." }
        : {})}
      outputTitle={toHtml ? "HTML code" : "Markdown"}
      restartLabel="Convert another text"
      onRestart={() => {
        setInput("");
        setMode("md-html");
        setLineBreaks(false);
      }}
      download={
        toHtml
          ? { name: "converted.html", type: "text/html", label: "Download HTML" }
          : { name: "converted.md", type: "text/markdown", label: "Download Markdown" }
      }
      settings={
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="What to do"
            value={mode}
            onChange={setMode}
            options={[
              { value: "md-html", label: "Markdown to HTML" },
              { value: "html-md", label: "HTML to Markdown" },
            ]}
          />
          {toHtml && (
            <Toggle
              label="Treat every line break as a new line"
              checked={lineBreaks}
              onChange={setLineBreaks}
            />
          )}
        </div>
      }
    >
      {toHtml && html.output && (
        <section aria-label="Preview" className="rounded-xl border bg-background p-4">
          <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Preview
          </h3>
          {/* Sanitized in markdownToHtml: scripts, event handlers and unsafe links are removed. */}
          <div className={PREVIEW} dangerouslySetInnerHTML={{ __html: html.output }} />
        </section>
      )}
    </TextToolLayout>
  );
}
