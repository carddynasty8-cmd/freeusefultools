import { useMemo, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Choice, NumberControl } from "../workspace/EditorControls";
import { attempt, TextToolLayout } from "./TextToolLayout";
import {
  cleanLines,
  convertCase,
  decodeUrl,
  DEFAULT_LINES,
  encodeUrl,
  formatJson,
  LOREM_LIMITS,
  loremIpsum,
  type JsonIndent,
  type LineOptions,
  type LineSort,
  type LoremUnit,
  type TextCase,
  type UrlScope,
} from "./engine";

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

export function JsonFormatter({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [indent, setIndent] = useState<JsonIndent>("2"),
    [sortKeys, setSortKeys] = useState(false);
  const result = useMemo(
    () => (input.trim() ? attempt(() => formatJson(input, indent, sortKeys)) : { output: "", error: "" }),
    [input, indent, sortKeys],
  );
  return (
    <TextToolLayout
      mono
      intro={`Paste JSON into the free ${tool.name} to tidy it, shrink it and check it for mistakes.`}
      inputId="json-input"
      inputTitle="Your JSON"
      inputLabel="JSON to format"
      placeholder="Paste your JSON here to format and validate it…"
      input={input}
      onInput={setInput}
      output={result.output}
      error={result.error}
      {...(result.output ? { status: "Valid JSON. Ready to copy." } : {})}
      outputTitle="Formatted JSON"
      restartLabel="Format another JSON"
      onRestart={() => {
        setInput("");
        setIndent("2");
        setSortKeys(false);
      }}
      download={{ name: "formatted.json", type: "application/json", label: "Download JSON" }}
      settings={
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Layout"
            value={indent}
            onChange={(v) => setIndent(v as JsonIndent)}
            options={[
              { value: "2", label: "2 spaces" },
              { value: "4", label: "4 spaces" },
              { value: "tab", label: "Tabs" },
              { value: "min", label: "Minified (one line)" },
            ]}
          />
          <Toggle label="Sort keys A to Z" checked={sortKeys} onChange={setSortKeys} />
        </div>
      }
    />
  );
}

export function UrlEncoder({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [mode, setMode] = useState("encode"),
    [scope, setScope] = useState<UrlScope>("component"),
    [plus, setPlus] = useState(true);
  const result = useMemo(
    () =>
      input
        ? attempt(() => (mode === "encode" ? encodeUrl(input, scope) : decodeUrl(input, plus)))
        : { output: "", error: "" },
    [input, mode, scope, plus],
  );
  return (
    <TextToolLayout
      mono
      intro={`Use the free ${tool.name} to make text safe for a web address, or to turn %20-style codes back into readable text.`}
      inputId="url-input"
      inputLabel={mode === "encode" ? "Text or link to encode" : "Encoded text to decode"}
      placeholder={mode === "encode" ? "Enter text or a link to encode…" : "Paste URL-encoded text to decode…"}
      input={input}
      onInput={setInput}
      output={result.output}
      error={result.error}
      restartLabel="Convert another text"
      onRestart={() => {
        setInput("");
        setMode("encode");
        setScope("component");
        setPlus(true);
      }}
      settings={
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="What to do"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          {mode === "encode" ? (
            <Choice
              label="What you are encoding"
              value={scope}
              onChange={(v) => setScope(v as UrlScope)}
              options={[
                { value: "component", label: "One value (encodes / ? & =)" },
                { value: "full", label: "A whole link (keeps / ? & =)" },
              ]}
            />
          ) : (
            <Toggle label="Treat + as a space" checked={plus} onChange={setPlus} />
          )}
        </div>
      }
    />
  );
}

const CASES: { value: TextCase; label: string }[] = [
  { value: "upper", label: "UPPERCASE" },
  { value: "lower", label: "lowercase" },
  { value: "title", label: "Title Case" },
  { value: "sentence", label: "Sentence case" },
  { value: "camel", label: "camelCase" },
  { value: "pascal", label: "PascalCase" },
  { value: "snake", label: "snake_case" },
  { value: "kebab", label: "kebab-case" },
  { value: "constant", label: "CONSTANT_CASE" },
];
export function CaseConverter({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [mode, setMode] = useState<TextCase>("upper");
  const result = useMemo(() => attempt(() => convertCase(input, mode)), [input, mode]);
  return (
    <TextToolLayout
      intro={`Type or paste text into the free ${tool.name} and pick the capitalization you need.`}
      inputId="case-input"
      inputLabel="Text to convert"
      placeholder="Type or paste your text here…"
      input={input}
      onInput={setInput}
      output={result.output}
      error={result.error}
      restartLabel="Convert another text"
      onRestart={() => {
        setInput("");
        setMode("upper");
      }}
      settingsTitle="Choose a case"
      settings={
        <>
          <div role="group" aria-label="Case" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {CASES.map((item) => (
              <Button
                key={item.value}
                type="button"
                variant={mode === item.value ? "default" : "outline"}
                aria-pressed={mode === item.value}
                className="min-h-11"
                onClick={() => setMode(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE join the words on each
            line and drop punctuation.
          </p>
        </>
      }
    />
  );
}

export function LoremIpsum({ tool }: { tool: Tool }) {
  const [unit, setUnit] = useState<LoremUnit>("paragraphs"),
    [count, setCount] = useState(3),
    [start, setStart] = useState(true),
    [seed, setSeed] = useState(1);
  const result = useMemo(
    () => attempt(() => loremIpsum(unit, count, start, seed)),
    [unit, count, start, seed],
  );
  return (
    <TextToolLayout
      intro={`The free ${tool.name} makes placeholder text for layouts and mockups.`}
      inputId="lorem"
      inputTitle="Notes"
      inputLabel="Your own notes (optional, not used in the result)"
      placeholder=""
      input=""
      onInput={() => {}}
      hideInput
      output={result.output}
      error={result.error}
      {...(result.output
        ? { status: `${result.output.split(/\s+/).length} words · ${result.output.length} characters` }
        : {})}
      outputTitle="Placeholder text"
      restartLabel="Start over"
      onRestart={() => {
        setUnit("paragraphs");
        setCount(3);
        setStart(true);
        setSeed(1);
      }}
      download={{ name: "lorem-ipsum.txt", label: "Download text file" }}
      settings={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Choice
              label="Make"
              value={unit}
              onChange={(v) => {
                const next = v as LoremUnit;
                setUnit(next);
                setCount(next === "paragraphs" ? 3 : next === "sentences" ? 5 : 50);
              }}
              options={[
                { value: "paragraphs", label: "Paragraphs" },
                { value: "sentences", label: "Sentences" },
                { value: "words", label: "Words" },
              ]}
            />
            <NumberControl
              label={`How many (1–${LOREM_LIMITS[unit]})`}
              value={count}
              min={1}
              max={LOREM_LIMITS[unit]}
              onChange={(v) => setCount(Math.round(v))}
            />
            <Toggle label="Start with “Lorem ipsum dolor sit amet”" checked={start} onChange={setStart} />
          </div>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setSeed(Math.floor(Math.random() * 2 ** 31) + 2)}
          >
            Make different text
          </Button>
        </>
      }
    />
  );
}

export function DuplicateLineRemover({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(""),
    [options, setOptions] = useState<LineOptions>(DEFAULT_LINES);
  const set = <K extends keyof LineOptions>(key: K, value: LineOptions[K]) =>
    setOptions((current) => ({ ...current, [key]: value }));
  const result = useMemo(() => {
    try {
      return { ...cleanLines(input, options), error: "" };
    } catch (e) {
      return {
        output: "",
        total: 0,
        kept: 0,
        duplicates: 0,
        error: e instanceof Error ? e.message : "Something went wrong.",
      };
    }
  }, [input, options]);
  return (
    <TextToolLayout
      intro={`Paste a list into the free ${tool.name} to remove repeated lines and put it in order.`}
      inputId="lines-input"
      inputTitle="Your list"
      inputLabel="One item per line"
      placeholder="Paste your list here, with one item per line…"
      input={input}
      onInput={setInput}
      output={result.output}
      error={result.error}
      {...(input
        ? {
            status: `${result.kept} of ${result.total} lines kept · ${result.duplicates} ${result.duplicates === 1 ? "duplicate" : "duplicates"} removed`,
          }
        : {})}
      outputTitle="Cleaned list"
      restartLabel="Clean another list"
      onRestart={() => {
        setInput("");
        setOptions(DEFAULT_LINES);
      }}
      download={{ name: "cleaned-list.txt", label: "Download text file" }}
      settings={
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <Toggle
            label="Remove duplicate lines"
            checked={options.removeDuplicates}
            onChange={(v) => set("removeDuplicates", v)}
          />
          <Toggle
            label="Treat upper and lower case as the same"
            checked={options.ignoreCase}
            onChange={(v) => set("ignoreCase", v)}
          />
          <Toggle
            label="Trim spaces at line ends"
            checked={options.trim}
            onChange={(v) => set("trim", v)}
          />
          <Toggle
            label="Remove empty lines"
            checked={options.removeEmpty}
            onChange={(v) => set("removeEmpty", v)}
          />
          <Choice
            label="Order"
            value={options.sort}
            onChange={(v) => set("sort", v as LineSort)}
            options={[
              { value: "none", label: "Keep original order" },
              { value: "az", label: "A to Z" },
              { value: "za", label: "Z to A" },
              { value: "short", label: "Shortest first" },
              { value: "long", label: "Longest first" },
            ]}
          />
        </div>
      }
    />
  );
}
