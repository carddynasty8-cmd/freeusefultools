import { useEffect, useMemo, useRef, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice, NumberControl } from "../workspace/EditorControls";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton, TextToolLayout } from "../text-tools/TextToolLayout";
import {
  dateToMs,
  decodeJwt,
  describeInstant,
  formatUuid,
  highlightParts,
  JWT_CLAIMS,
  jwtState,
  makeUuids,
  MAX_REGEX_MATCHES,
  MAX_UUIDS,
  readTimestamp,
  REGEX_FLAGS,
  relativeTime,
  runRegex,
  type RegexResult,
  type UuidVersion,
} from "./engine";

const message = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);
function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
      {label}
      <Switch aria-label={label} checked={checked} onCheckedChange={onChange} />
    </label>
  );
}
/** One value with its own copy button. */
function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => setCopied(false), [value]);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-accent p-4">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words font-mono text-sm font-semibold select-text">{value}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Copied" : "Copy"}
      </Button>
    </li>
  );
}

// ───────────── UUID Generator ─────────────
export function UuidGenerator({ tool }: { tool: Tool }) {
  const [count, setCount] = useState(5),
    [version, setVersion] = useState<UuidVersion>("v4"),
    [uppercase, setUppercase] = useState(false),
    [hyphens, setHyphens] = useState(true),
    [braces, setBraces] = useState(false),
    [round, setRound] = useState(0),
    [raw, setRaw] = useState<string[]>([]),
    [error, setError] = useState("");
  // Random values are made on the visitor's device after the page loads, never while it is built.
  useEffect(() => {
    try {
      setRaw(makeUuids(count, version));
      setError("");
    } catch (e) {
      setRaw([]);
      setError(message(e, "Could not make the IDs."));
    }
  }, [count, version, round]);
  const output = raw.map((uuid) => formatUuid(uuid, { uppercase, hyphens, braces })).join("\n");
  return (
    <TextToolLayout
      hideInput
      mono
      intro={`Make one random UUID or hundreds at once with the free ${tool.name}.`}
      inputId="uuid"
      inputLabel=""
      placeholder=""
      input=""
      onInput={() => {}}
      settingsTitle="UUID settings"
      settings={
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberControl label={`How many (1 to ${MAX_UUIDS})`} value={count} min={1} max={MAX_UUIDS} onChange={setCount} />
            <Choice
              label="Version"
              value={version}
              onChange={(v) => setVersion(v as UuidVersion)}
              options={[
                { value: "v4", label: "Version 4 (random)" },
                { value: "v7", label: "Version 7 (sorts by time made)" },
              ]}
            />
            <Toggle label="Capital letters" checked={uppercase} onChange={setUppercase} />
            <Toggle label="Keep the hyphens" checked={hyphens} onChange={setHyphens} />
            <Toggle label="Wrap in { } braces" checked={braces} onChange={setBraces} />
          </div>
          <Button type="button" size="lg" className="w-full sm:w-auto" onClick={() => setRound((n) => n + 1)}>
            Generate new UUIDs
          </Button>
        </>
      }
      outputTitle="Your UUIDs"
      output={output}
      error={error}
      status={raw.length ? `${raw.length} ${raw.length === 1 ? "UUID is" : "UUIDs are"} ready to copy.` : "Your UUIDs appear here."}
      download={{ name: "uuids.txt", label: "Download as a text file" }}
      restartLabel="Start over"
      onRestart={() => {
        setCount(5);
        setVersion("v4");
        setUppercase(false);
        setHyphens(true);
        setBraces(false);
        setRound((n) => n + 1);
      }}
    />
  );
}

// ───────────── Unix Timestamp Converter ─────────────
export function TimestampConverter({ tool }: { tool: Tool }) {
  const [stamp, setStamp] = useState(""),
    [date, setDate] = useState(""),
    [time, setTime] = useState("00:00:00"),
    [zone, setZone] = useState<"local" | "utc">("local");
  const fromStamp = useMemo(() => {
    if (!stamp.trim()) return null;
    try {
      const read = readTimestamp(stamp);
      return { ...describeInstant(read.ms), unit: read.unit, relative: relativeTime(read.ms, Date.now()), error: "" };
    } catch (e) {
      return { error: message(e, "Enter a valid timestamp.") } as const;
    }
  }, [stamp]);
  const fromDate = useMemo(() => {
    if (!date) return null;
    try {
      const ms = dateToMs(date, time, zone);
      return { ...describeInstant(ms), relative: relativeTime(ms, Date.now()), error: "" };
    } catch (e) {
      return { error: message(e, "Choose a valid date and time.") } as const;
    }
  }, [date, time, zone]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Turn a Unix timestamp into a readable date, or a date into a timestamp, with the free{" "}
        {tool.name}. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Timestamp to date">
        <div className="space-y-2">
          <Label htmlFor="stamp-input">Unix timestamp</Label>
          <Input
            id="stamp-input"
            inputMode="numeric"
            className="font-mono"
            value={stamp}
            placeholder="Enter a timestamp, such as 1700000000"
            onChange={(e) => setStamp(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Seconds, milliseconds, microseconds and nanoseconds are recognized by their length.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setStamp(String(Math.floor(Date.now() / 1000)))}>
          Use the current time
        </Button>
        {!fromStamp ? (
          <p role="status" className="text-sm text-muted-foreground">
            Enter a timestamp to see its date.
          </p>
        ) : "iso" in fromStamp ? (
          <>
            <ToolStatus success={true}>
              {fromStamp.local} ({fromStamp.relative})
            </ToolStatus>
            <p className="text-sm text-muted-foreground">Read as {fromStamp.unit}.</p>
            <ul className="space-y-2">
              <CopyRow label="Your local time" value={fromStamp.local} />
              <CopyRow label="UTC" value={fromStamp.utc} />
              <CopyRow label="ISO 8601" value={fromStamp.iso} />
              <CopyRow label="Seconds" value={fromStamp.seconds} />
              <CopyRow label="Milliseconds" value={fromStamp.milliseconds} />
            </ul>
          </>
        ) : (
          <p role="alert" className="text-sm text-destructive">
            {fromStamp.error}
          </p>
        )}
      </SettingsPanel>
      <SettingsPanel title="Date to timestamp">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="stamp-date">Date</Label>
            <Input id="stamp-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stamp-time">Time</Label>
            <Input id="stamp-time" type="time" step={1} value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <Choice
            label="The date and time are in"
            value={zone}
            onChange={(v) => setZone(v as "local" | "utc")}
            options={[
              { value: "local", label: "My local time" },
              { value: "utc", label: "UTC" },
            ]}
          />
        </div>
        {!fromDate ? (
          <p role="status" className="text-sm text-muted-foreground">
            Choose a date to see its timestamp.
          </p>
        ) : "iso" in fromDate ? (
          <>
            <ToolStatus success={true}>
              Timestamp {fromDate.seconds} ({fromDate.relative})
            </ToolStatus>
            <ul className="space-y-2">
              <CopyRow label="Seconds" value={fromDate.seconds} />
              <CopyRow label="Milliseconds" value={fromDate.milliseconds} />
              <CopyRow label="ISO 8601" value={fromDate.iso} />
              <CopyRow label="UTC" value={fromDate.utc} />
            </ul>
          </>
        ) : (
          <p role="alert" className="text-sm text-destructive">
            {fromDate.error}
          </p>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setStamp("");
            setDate("");
            setTime("00:00:00");
            setZone("local");
          }}
        >
          Convert another time
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

// ───────────── Regex Tester ─────────────
interface RegexState {
  result?: RegexResult;
  error: string;
  busy: boolean;
}
const SLOW = "This pattern took too long on this text and was stopped. Simplify nested repeats such as (a+)+.";
/** Runs the pattern off the page with a time limit, so a slow pattern cannot freeze the tool. */
function useRegex(pattern: string, flags: string, text: string, replacement: string | undefined): RegexState {
  const [state, setState] = useState<RegexState>({ error: "", busy: false });
  const worker = useRef<Worker | null>(null),
    run = useRef(0),
    pending = useRef(false);
  useEffect(
    () => () => {
      run.current++;
      worker.current?.terminate();
    },
    [],
  );
  useEffect(() => {
    const current = ++run.current;
    if (!pattern) {
      setState({ error: "", busy: false });
      return;
    }
    setState((previous) => ({ ...previous, busy: true }));
    let limit: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      worker.current?.terminate();
      worker.current = null;
      pending.current = false;
    };
    const direct = () => {
      try {
        setState({ result: runRegex(pattern, flags, text, replacement), error: "", busy: false });
      } catch (e) {
        setState({ error: message(e, "This pattern could not be run."), busy: false });
      }
    };
    const timer = setTimeout(() => {
      try {
        // An earlier run that is still going is stuck: start again with a fresh worker.
        if (pending.current) stop();
        const active =
          worker.current ??
          (worker.current = new Worker(new URL("./regex.worker.ts", import.meta.url), { type: "module" }));
        active.onmessage = (event: MessageEvent<{ id: number; result?: RegexResult; error?: string }>) => {
          if (event.data.id !== run.current) return;
          pending.current = false;
          clearTimeout(limit);
          setState(
            event.data.result
              ? { result: event.data.result, error: "", busy: false }
              : { error: event.data.error ?? "This pattern could not be run.", busy: false },
          );
        };
        active.onerror = () => {
          if (current !== run.current) return;
          clearTimeout(limit);
          stop();
          direct();
        };
        pending.current = true;
        active.postMessage({ id: current, pattern, flags, text, ...(replacement === undefined ? {} : { replacement }) });
        limit = setTimeout(() => {
          if (current !== run.current) return;
          stop();
          setState({ error: SLOW, busy: false });
        }, 2500);
      } catch {
        direct();
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      clearTimeout(limit);
    };
  }, [pattern, flags, text, replacement]);
  return state;
}
const REGEX_EXAMPLES = [
  { name: "Email address", pattern: "[\\w.+-]+@[\\w-]+\\.[\\w.-]+", text: "Write to ann@example.com or sales@shop.example.org today." },
  { name: "Date (YYYY-MM-DD)", pattern: "(\\d{4})-(\\d{2})-(\\d{2})", text: "Opened 2024-03-15, closed 2024-04-01." },
  { name: "Web address", pattern: "https?://[^\\s/$.?#].[^\\s]*", text: "Visit https://example.com/page or http://test.example.org." },
  { name: "Numbers", pattern: "-?\\d+(\\.\\d+)?", text: "Pay 19.99 for 3 items, minus -2.50 off." },
];
export function RegexTester({ tool }: { tool: Tool }) {
  const [pattern, setPattern] = useState(""),
    [flags, setFlags] = useState("g"),
    [text, setText] = useState(""),
    [replacing, setReplacing] = useState(false),
    [replacement, setReplacement] = useState("");
  const state = useRegex(pattern, flags, text, replacing ? replacement : undefined);
  const result = state.error ? undefined : state.result;
  const parts = useMemo(() => (result ? highlightParts(text, result.matches) : []), [result, text]);
  const found = result?.matches.length ?? 0;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Type a regular expression and some text, and the free {tool.name} highlights every match as
        you type. Your text stays on your device.
      </p>
      <SettingsPanel title="Pattern">
        <div className="space-y-2">
          <Label htmlFor="regex-pattern">Regular expression</Label>
          <Input
            id="regex-pattern"
            className="font-mono"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            value={pattern}
            placeholder="Enter your pattern here, without the surrounding slashes"
            onChange={(e) => setPattern(e.target.value)}
          />
        </div>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {REGEX_FLAGS.map(({ flag, label }) => (
            <Toggle
              key={flag}
              label={label}
              checked={flags.includes(flag)}
              onChange={(on) => setFlags(on ? flags + flag : flags.replace(flag, ""))}
            />
          ))}
        </div>
        <div role="group" aria-label="Try an example" className="flex flex-wrap gap-2">
          {REGEX_EXAMPLES.map((example) => (
            <Button
              key={example.name}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setPattern(example.pattern);
                setText(example.text);
                setFlags("g");
              }}
            >
              {example.name}
            </Button>
          ))}
        </div>
      </SettingsPanel>
      <SettingsPanel title="Text to test">
        <Label htmlFor="regex-text">Test text</Label>
        <Textarea
          id="regex-text"
          rows={6}
          spellCheck={false}
          className="min-h-36 font-mono text-sm"
          value={text}
          placeholder="Type or paste the text you want to search"
          onChange={(e) => setText(e.target.value)}
        />
        <Toggle label="Also replace the matches" checked={replacing} onChange={setReplacing} />
        {replacing && (
          <div className="space-y-2">
            <Label htmlFor="regex-replace">Replace each match with</Label>
            <Input
              id="regex-replace"
              className="font-mono"
              spellCheck={false}
              value={replacement}
              placeholder="Enter the replacement. Use $1, $2 for groups"
              onChange={(e) => setReplacement(e.target.value)}
            />
          </div>
        )}
      </SettingsPanel>
      <SettingsPanel title="Matches">
        {state.error ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : !pattern ? (
          <ToolStatus>Enter a pattern to see its matches.</ToolStatus>
        ) : !result ? (
          <ToolStatus>Checking…</ToolStatus>
        ) : (
          <>
            <ToolStatus success={found > 0}>
              {found === 0
                ? "No matches in this text."
                : `${found} ${found === 1 ? "match" : "matches"} found${result.truncated ? ` (showing the first ${MAX_REGEX_MATCHES})` : ""}.`}
            </ToolStatus>
            {text && (
              <pre
                aria-label="Text with matches highlighted"
                className="max-h-80 overflow-auto rounded-xl border bg-background p-4 font-mono text-sm break-words whitespace-pre-wrap"
              >
                {parts.map((part, index) =>
                  part.match < 0 ? (
                    <span key={index}>{part.text}</span>
                  ) : (
                    <mark key={index} className="rounded-sm border-b-2 border-primary bg-accent text-accent-foreground">
                      {part.text}
                    </mark>
                  ),
                )}
              </pre>
            )}
            {found > 0 && (
              <ol aria-label="Match details" className="space-y-2">
                {result.matches.slice(0, 50).map((match, index) => (
                  <li key={index} className="rounded-xl border p-3 text-sm">
                    <p className="font-semibold">
                      Match {index + 1} <span className="font-normal text-muted-foreground">at position {match.index}</span>
                    </p>
                    <p className="font-mono break-all">{match.text === "" ? "(empty match)" : match.text}</p>
                    {match.groups.map((group, number) => (
                      <p key={number} className="font-mono text-xs break-all text-muted-foreground">
                        Group {number + 1}: {group ?? "(not matched)"}
                      </p>
                    ))}
                    {Object.entries(match.named).map(([name, value]) => (
                      <p key={name} className="font-mono text-xs break-all text-muted-foreground">
                        {name}: {value ?? "(not matched)"}
                      </p>
                    ))}
                  </li>
                ))}
              </ol>
            )}
            {found > 50 && <p className="text-xs text-muted-foreground">Details are listed for the first 50 matches.</p>}
            {replacing && result.replaced !== undefined && (
              <div className="space-y-2">
                <Label htmlFor="regex-replaced">Text after replacing</Label>
                <Textarea id="regex-replaced" readOnly rows={5} className="font-mono text-sm" value={result.replaced} />
                <CopyButton value={result.replaced} label="Copy replaced text" />
              </div>
            )}
          </>
        )}
        <p className="text-xs text-muted-foreground">
          Patterns use JavaScript's rules, which match most web tools and editors. Other languages
          differ in small ways.
        </p>
        <RestartButton
          size="lg"
          onRestart={() => {
            setPattern("");
            setFlags("g");
            setText("");
            setReplacing(false);
            setReplacement("");
          }}
        >
          Test another pattern
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

// ───────────── JWT Decoder ─────────────
const STATE_TEXT = {
  active: "Decoded. By its own dates, this token has not expired.",
  expired: "Decoded. This token has expired.",
  "not-yet": "Decoded. This token is not valid yet.",
  "no-expiry": "Decoded. This token has no expiry date.",
} as const;
const DATE_CLAIMS = new Set(["exp", "nbf", "iat", "auth_time"]);
function claimValue(name: string, value: unknown): string {
  if (DATE_CLAIMS.has(name) && typeof value === "number" && Math.abs(value) < 8.64e12)
    return `${new Date(value * 1000).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "long" })} (${relativeTime(value * 1000, Date.now())})`;
  return typeof value === "string" ? value : JSON.stringify(value);
}
export function JwtDecoder({ tool }: { tool: Tool }) {
  const [token, setToken] = useState("");
  const decoded = useMemo(() => {
    if (!token.trim()) return null;
    try {
      const jwt = decodeJwt(token);
      return { ...jwt, state: jwtState(jwt.payload, Date.now() / 1000), error: "" };
    } catch (e) {
      return { error: message(e, "This token could not be read.") } as const;
    }
  }, [token]);
  const header = decoded && "header" in decoded ? JSON.stringify(decoded.header, null, 2) : "",
    payload = decoded && "payload" in decoded ? JSON.stringify(decoded.payload, null, 2) : "";
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Paste a JSON Web Token and the free {tool.name} shows what is inside it. The token is read on
        your device and is never sent anywhere.
      </p>
      <SettingsPanel title="Your token">
        <Label htmlFor="jwt-input">JSON Web Token</Label>
        <Textarea
          id="jwt-input"
          rows={6}
          spellCheck={false}
          className="min-h-36 font-mono text-sm break-all"
          value={token}
          placeholder="Paste your token here. It has three parts separated by dots"
          onChange={(e) => setToken(e.target.value)}
        />
      </SettingsPanel>
      <SettingsPanel title="Decoded token">
        {!decoded ? (
          <ToolStatus>Paste a token to see its contents.</ToolStatus>
        ) : "header" in decoded ? (
          <>
            <ToolStatus success={true}>{STATE_TEXT[decoded.state]}</ToolStatus>
            <p className="text-sm text-muted-foreground">
              The signature is not checked, so this does not prove the token is genuine. Anyone can
              read a token's contents; only the server that holds the key can verify it.
            </p>
            <div className="space-y-2">
              <Label htmlFor="jwt-header">Header</Label>
              <Textarea id="jwt-header" readOnly rows={4} className="font-mono text-sm" value={header} />
              <CopyButton value={header} label="Copy header" variant="outline" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jwt-payload">Payload</Label>
              <Textarea id="jwt-payload" readOnly rows={10} className="min-h-48 font-mono text-sm" value={payload} />
              <CopyButton value={payload} label="Copy payload" />
            </div>
            <h3 className="font-sans text-sm font-semibold">What the payload says</h3>
            <dl className="space-y-2">
              {Object.entries(decoded.payload).map(([name, value]) => (
                <div key={name} className="rounded-xl border p-3 text-sm">
                  <dt className="text-xs text-muted-foreground">
                    <span className="font-mono font-semibold text-foreground">{name}</span>
                    {JWT_CLAIMS[name] ? ` · ${JWT_CLAIMS[name]}` : ""}
                  </dt>
                  <dd className="mt-1 break-words">{claimValue(name, value)}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p role="alert" className="text-sm text-destructive">
            {decoded.error}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Treat a working token like a password: it can give access to an account until it expires.
        </p>
        <RestartButton size="lg" onRestart={() => setToken("")}>
          Decode another token
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
