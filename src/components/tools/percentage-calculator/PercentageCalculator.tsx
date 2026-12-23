import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { calculatePercentage, percentageExplanation, type PercentageMode } from "./engine";
const modes = {
  of: { name: "Percentage of a number", a: "Percentage (%)", b: "Number" },
  portion: { name: "What percentage is one number of another?", a: "Part", b: "Total" },
  change: { name: "Percentage change", a: "Original value", b: "New value" },
  increase: { name: "Increase by a percentage", a: "Original number", b: "Increase (%)" },
  decrease: { name: "Decrease by a percentage", a: "Original number", b: "Decrease (%)" },
};
export function PercentageCalculator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState<PercentageMode>("of"),
    [a, setA] = useState(""),
    [b, setB] = useState(""),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState("");
  let result: number | undefined,
    error = "";
  if (a.trim() && b.trim()) {
    try {
      result = calculatePercentage(mode, Number(a), Number(b));
    } catch (e) {
      error = e instanceof Error ? e.message : "Check your numbers.";
    }
  }
  const formatted =
    result === undefined
      ? ""
      : new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(result) +
        (mode === "portion" || mode === "change" ? "%" : "");
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} for percentages, percentage change, increases and decreases.
        Results update as you type.
      </p>
      <SettingsPanel title="Calculation">
        <div className="space-y-2">
          <Label htmlFor="percentage-mode">Calculation type</Label>
          <Select
            value={mode}
            onValueChange={(v) => {
              setMode(v as PercentageMode);
              setA("");
              setB("");
              setCopied(false);
            }}
          >
            <SelectTrigger id="percentage-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(modes).map(([value, details]) => (
                <SelectItem key={value} value={value}>
                  {details.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="percentage-a">{modes[mode].a}</Label>
            <Input
              id="percentage-a"
              type="number"
              step="any"
              value={a}
              onChange={(e) => {
                setA(e.target.value);
                setCopied(false);
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="percentage-b">{modes[mode].b}</Label>
            <Input
              id="percentage-b"
              type="number"
              step="any"
              value={b}
              onChange={(e) => {
                setB(e.target.value);
                setCopied(false);
              }}
            />
          </div>
        </div>
      </SettingsPanel>
      <SettingsPanel title="Result">
        <div className="rounded-xl border bg-accent p-6">
          <ToolStatus success={result !== undefined} className="text-3xl font-bold text-primary">
            {result !== undefined ? formatted : "Enter both numbers"}
          </ToolStatus>
          {result !== undefined && (
            <p className="mt-3 break-words text-sm text-muted-foreground">
              {percentageExplanation(mode, Number(a), Number(b))} = {formatted}
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button
          disabled={result === undefined}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(formatted);
              setCopied(true);
              setCopyError("");
            } catch {
              setCopyError("Copy was blocked. Select and copy the result above.");
            }
          }}
        >
          {copied ? "Result copied" : "Copy result"}
        </Button>
        {copyError && (
          <p role="alert" className="text-sm text-destructive">
            {copyError}
          </p>
        )}
        <RestartButton
          onRestart={() => {
            setA("");
            setB("");
            setMode("of");
            setCopied(false);
            setCopyError("");
          }}
        >
          Start another calculation
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          Results are rounded to six decimal places. Percentage change uses the absolute original
          value as its denominator; change from zero is undefined.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
