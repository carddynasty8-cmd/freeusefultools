import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton } from "../text-tools/TextToolLayout";
import { MAX_RANDOM_COUNT, randomNumbers } from "./engine";

const PRESETS = [
  { name: "Dice (1 to 6)", min: "1", max: "6" },
  { name: "1 to 10", min: "1", max: "10" },
  { name: "1 to 100", min: "1", max: "100" },
  { name: "1 to 1000", min: "1", max: "1000" },
];
function Whole({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" inputMode="numeric" step={1} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
export function RandomNumberGenerator({ tool }: { tool: Tool }) {
  const [min, setMin] = useState("1"),
    [max, setMax] = useState("100"),
    [count, setCount] = useState("1"),
    [unique, setUnique] = useState(false),
    [sort, setSort] = useState("none"),
    [numbers, setNumbers] = useState<number[]>([]),
    [error, setError] = useState("");
  // Numbers are only drawn when the button is pressed, on the visitor's own device.
  function generate() {
    try {
      if (min.trim() === "" || max.trim() === "") throw new Error("Enter the lowest and the highest number.");
      setNumbers(
        randomNumbers({
          min: Number(min),
          max: Number(max),
          count: Number(count || 1),
          unique,
          sort: sort as "none" | "asc" | "desc",
        }),
      );
      setError("");
    } catch (e) {
      setNumbers([]);
      setError(e instanceof Error ? e.message : "Check the numbers.");
    }
  }
  const text = numbers.join(", ");
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Pick one random number or a whole list with the free {tool.name}, for a draw, a game or a
        fair decision. Numbers are made on your device.
      </p>
      <SettingsPanel title="Range and amount">
        <div className="grid gap-4 sm:grid-cols-2">
          <Whole id="random-min" label="Lowest number" value={min} onChange={setMin} placeholder="Enter the lowest number" />
          <Whole id="random-max" label="Highest number" value={max} onChange={setMax} placeholder="Enter the highest number" />
          <Whole id="random-count" label={`How many numbers (1 to ${MAX_RANDOM_COUNT})`} value={count} onChange={setCount} placeholder="Enter how many numbers you want" />
          <Choice
            label="Order"
            value={sort}
            onChange={setSort}
            options={[
              { value: "none", label: "As drawn" },
              { value: "asc", label: "Lowest first" },
              { value: "desc", label: "Highest first" },
            ]}
          />
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            No repeats: each number once
            <Switch aria-label="No repeats: each number once" checked={unique} onCheckedChange={setUnique} />
          </label>
        </div>
        <div role="group" aria-label="Common ranges" className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.name}
              type="button"
              size="sm"
              variant={min === preset.min && max === preset.max ? "default" : "outline"}
              aria-pressed={min === preset.min && max === preset.max}
              onClick={() => {
                setMin(preset.min);
                setMax(preset.max);
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>
        <Button type="button" size="lg" className="w-full sm:w-auto" onClick={generate}>
          {numbers.length ? "Generate again" : "Generate numbers"}
        </Button>
      </SettingsPanel>
      <SettingsPanel title="Your numbers">
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : numbers.length === 0 ? (
          <ToolStatus>Press Generate numbers to draw.</ToolStatus>
        ) : numbers.length === 1 ? (
          <>
            <ToolStatus success={true}>Your random number is ready.</ToolStatus>
            <p aria-live="polite" className="rounded-xl border-2 border-primary bg-accent p-6 text-center text-5xl font-bold break-all text-primary">
              {numbers[0]?.toLocaleString("en-US")}
            </p>
          </>
        ) : (
          <>
            <ToolStatus success={true}>{numbers.length} random numbers are ready to copy.</ToolStatus>
            <Label htmlFor="random-result" className="sr-only">
              Your numbers
            </Label>
            <Textarea id="random-result" readOnly rows={5} className="font-mono text-sm" value={text} />
          </>
        )}
        <div className="flex flex-col gap-2">
          <CopyButton value={error ? "" : text} label={numbers.length > 1 ? "Copy numbers" : "Copy number"} />
          <RestartButton
            size="lg"
            onRestart={() => {
              setMin("1");
              setMax("100");
              setCount("1");
              setUnique(false);
              setSort("none");
              setNumbers([]);
              setError("");
            }}
          >
            Start over
          </RestartButton>
        </div>
        <p className="text-xs text-muted-foreground">
          Numbers come from your device's secure random source, and every number in the range is
          equally likely.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
