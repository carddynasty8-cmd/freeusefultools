import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { MOODS, PAIRINGS, fontsUrl, pairingCss, pairingLink, type Pairing } from "./engine";

const HEADING = "Make something worth sharing";
const BODY =
  "Good typography makes words easier to read and more pleasant to look at. Try your own text to see how each pair feels.";
const heading = (pair: Pairing) => ({
  fontFamily: `"${pair.heading}", ${pair.headingFallback}`,
  fontWeight: pair.headingWeight,
});
const body = (pair: Pairing) => ({ fontFamily: `"${pair.body}", ${pair.bodyFallback}` });
function Copy({ label, value }: { label: string; value: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className="min-w-0 space-y-2">
      <Button
        variant="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setMessage("Copied");
          } catch {
            setMessage("Copy unavailable. Select and copy the text below.");
          }
        }}
      >
        {label}
      </Button>
      <pre className="overflow-x-auto rounded-md border bg-muted p-3 text-xs select-text">
        {value}
      </pre>
      <ToolStatus success={message === "Copied"}>
        {message}
      </ToolStatus>
    </div>
  );
}
export function FontPairing({ tool }: { tool: Tool }) {
  const [mood, setMood] = useState("all"),
    [headingText, setHeadingText] = useState(HEADING),
    [bodyText, setBodyText] = useState(BODY),
    [selected, setSelected] = useState(0);
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = fontsUrl(PAIRINGS);
    document.head.appendChild(link);
    return () => link.remove();
  }, []);
  const pair = PAIRINGS[selected] ?? PAIRINGS[0]!;
  const shown = PAIRINGS.map((item, index) => ({ item, index })).filter(
    ({ item }) => mood === "all" || item.mood === mood,
  );
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Browse hand-picked heading and body font pairs, preview them with your own words, and copy
        the CSS. {tool.name} is free. Font previews load from Google Fonts; your text stays on your
        device.
      </p>
      <SettingsPanel title="Preview text">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pair-heading">Heading text</Label>
            <Input
              id="pair-heading"
              value={headingText}
              maxLength={80}
              onChange={(e) => setHeadingText(e.target.value)}
            />
          </div>
          <Choice
            label="Style"
            value={mood}
            onChange={setMood}
            options={[
              { value: "all", label: "All styles" },
              ...MOODS.map((m) => ({ value: m, label: m })),
            ]}
          />
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="pair-body">Body text</Label>
            <Textarea
              id="pair-body"
              value={bodyText}
              maxLength={400}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </div>
        </div>
      </SettingsPanel>
      <section
        id="selected-pairing"
        aria-label="Selected pairing"
        className="min-w-0 scroll-mt-24 rounded-2xl border bg-card p-5"
      >
        <h2 className="font-sans text-sm font-semibold">Selected pairing</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {pair.heading} + {pair.body} · {pair.mood}
        </p>
        <div className="mt-4 rounded-xl border bg-background p-5">
          <p className="break-words text-3xl leading-tight sm:text-4xl" style={heading(pair)}>
            {headingText || HEADING}
          </p>
          <p className="mt-3 break-words text-base leading-relaxed" style={body(pair)}>
            {bodyText || BODY}
          </p>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Copy label="Copy CSS" value={pairingCss(pair)} />
          <Copy label="Copy font link" value={pairingLink(pair)} />
        </div>
      </section>
      <section aria-label="Font pairings" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">
          {shown.length} {shown.length === 1 ? "pairing" : "pairings"}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {shown.map(({ item, index }) => (
            <button
              key={item.heading + item.body}
              type="button"
              aria-pressed={index === selected}
              onClick={() => {
                setSelected(index);
                document
                  .getElementById("selected-pairing")
                  ?.scrollIntoView({ behavior: "instant", block: "start" });
              }}
              className={cn(
                "min-w-0 rounded-xl border p-4 text-left transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring",
                index === selected && "border-primary bg-accent",
              )}
            >
              <span className="block truncate text-2xl" style={heading(item)}>
                {headingText || HEADING}
              </span>
              <span className="mt-2 line-clamp-2 block text-sm" style={body(item)}>
                {bodyText || BODY}
              </span>
              <span className="mt-3 block text-xs font-medium text-foreground">
                {item.heading} + {item.body}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {item.mood} · {item.note}
              </span>
            </button>
          ))}
        </div>
        <RestartButton
          size="lg"
          className="mt-4 w-full"
          onRestart={() => {
            setMood("all");
            setHeadingText(HEADING);
            setBodyText(BODY);
            setSelected(0);
          }}
        >
          Start over
        </RestartButton>
      </section>
    </ToolWorkspace>
  );
}
