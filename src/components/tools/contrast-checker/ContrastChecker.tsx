import { useEffect, useState } from "react";
import { ArrowLeftRight, CircleCheck, CircleX } from "lucide-react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { ToolStatus } from "../workspace/ToolStatus";
import { cleanHex, contrastChecks, contrastRatio, ratioLabel } from "./engine";

/** A color picker with a HEX box beside it; half-typed codes never reach the tool. */
export function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    setDraft((current) => (cleanHex(current) === value ? current : value));
  }, [value]);
  const invalid = cleanHex(draft) === null;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={value.toLowerCase()}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-14 shrink-0 cursor-pointer rounded-md border bg-background p-1"
        />
        <Input
          id={id}
          className="font-mono"
          spellCheck={false}
          autoCapitalize="characters"
          value={draft}
          aria-invalid={invalid}
          placeholder="Enter a HEX code, such as #1A73E8"
          onChange={(e) => {
            setDraft(e.target.value);
            const hex = cleanHex(e.target.value);
            if (hex) onChange(hex);
          }}
        />
      </div>
      {invalid && <p className="text-xs text-destructive">Enter a HEX code such as #1A73E8.</p>}
    </div>
  );
}

const TEXT = "#1F2937",
  BACKGROUND = "#FFFFFF";
export function ContrastChecker({ tool }: { tool: Tool }) {
  const [text, setText] = useState(TEXT),
    [background, setBackground] = useState(BACKGROUND);
  const ratio = contrastRatio(text, background);
  const checks = contrastChecks(ratio);
  const readable = checks[0]?.passes ?? false;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Choose a text color and a background color, and the free {tool.name} shows whether people
        can read them together, measured against the WCAG accessibility guidelines.
      </p>
      <SettingsPanel title="Colors">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorField id="contrast-text" label="Text color" value={text} onChange={setText} />
          <ColorField id="contrast-background" label="Background color" value={background} onChange={setBackground} />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setText(background);
            setBackground(text);
          }}
        >
          <ArrowLeftRight aria-hidden="true" />
          Swap the colors
        </Button>
      </SettingsPanel>
      <SettingsPanel title="Result">
        <ToolStatus success={readable}>
          {readable
            ? `Contrast ${ratioLabel(ratio)}. Easy to read as normal text.`
            : `Contrast ${ratioLabel(ratio)}. Too low for normal text.`}
        </ToolStatus>
        <div
          aria-label="Preview of the two colors"
          className="space-y-2 rounded-xl border p-5"
          style={{ color: text, backgroundColor: background }}
        >
          <p className="text-2xl font-bold">Large heading text</p>
          <p className="text-base">
            Normal body text looks like this. Can you read it comfortably without straining?
          </p>
          <p className="text-xs">Small print and captions are the hardest to read.</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {checks.map((check) => (
            <li key={check.label} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded-xl border p-3 text-sm">
              {check.passes ? (
                <CircleCheck aria-hidden="true" className="mt-0.5 size-5 text-primary" />
              ) : (
                <CircleX aria-hidden="true" className="mt-0.5 size-5 text-destructive" />
              )}
              <span>
                <span className="font-semibold">
                  {check.passes ? "Pass" : "Fail"}: {check.label}
                </span>
                <span className="block text-xs text-muted-foreground">Needs at least {check.needs}:1</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          AA is the level most websites aim for and many laws require. AAA is stricter. Large text
          means about 24 px, or 19 px in bold.
        </p>
        <RestartButton
          size="lg"
          onRestart={() => {
            setText(TEXT);
            setBackground(BACKGROUND);
          }}
        >
          Check other colors
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
