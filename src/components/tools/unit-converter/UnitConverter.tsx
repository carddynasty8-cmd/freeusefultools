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
import { UNIT_GROUPS, convertUnit, type UnitGroup } from "./engine";
export function UnitConverter({ tool }: { tool: Tool }) {
  const [group, setGroup] = useState<UnitGroup>("length"),
    [from, setFrom] = useState("m"),
    [to, setTo] = useState("ft"),
    [value, setValue] = useState(""),
    [copied, setCopied] = useState(false),
    [copyError, setCopyError] = useState("");
  const units = UNIT_GROUPS[group].units;
  let result: number | undefined,
    error = "";
  if (value.trim()) {
    try {
      result = convertUnit(Number(value), group, from, to);
    } catch (e) {
      error = e instanceof Error ? e.message : "Check the value.";
    }
  }
  const format = (n: number) =>
    new Intl.NumberFormat("en-US", { maximumSignificantDigits: 12 }).format(n);
  const fromName = units.find((u) => u.id === from)!.name,
    toName = units.find((u) => u.id === to)!.name;
  function reset() {
    setGroup("length");
    setFrom("m");
    setTo("ft");
    setValue("");
    setCopied(false);
    setCopyError("");
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} for length, weight, temperature, area, volume and speed. Results
        update as you type.
      </p>
      <SettingsPanel title="Convert units">
        <div className="space-y-2">
          <Label htmlFor="unit-group">Unit category</Label>
          <Select
            value={group}
            onValueChange={(v) => {
              const next = v as UnitGroup;
              setGroup(next);
              setFrom(UNIT_GROUPS[next].units[0]!.id);
              setTo(UNIT_GROUPS[next].units[1]!.id);
              setCopied(false);
            }}
          >
            <SelectTrigger id="unit-group">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(UNIT_GROUPS).map(([id, g]) => (
                <SelectItem key={id} value={id}>
                  {g.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="unit-value">Value to convert</Label>
          <Input
            id="unit-value"
            type="number"
            step="any"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setCopied(false);
            }}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              { key: "from", label: "From unit", value: from, set: setFrom },
              { key: "to", label: "To unit", value: to, set: setTo },
            ] as const
          ).map((field) => (
            <div key={field.key} className="space-y-2">
              <Label htmlFor={`unit-${field.key}`}>{field.label}</Label>
              <Select
                value={field.value}
                onValueChange={(v) => {
                  field.set(v);
                  setCopied(false);
                }}
              >
                <SelectTrigger id={`unit-${field.key}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {units.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setFrom(to);
            setTo(from);
            setCopied(false);
          }}
        >
          Swap units
        </Button>
      </SettingsPanel>
      <SettingsPanel title="Conversion result">
        <div className="rounded-xl border bg-accent p-6">
          <ToolStatus success={result !== undefined} className="text-3xl font-bold text-primary">
            {result === undefined ? "Enter a value" : `${format(result)} ${toName}`}
          </ToolStatus>
          {result !== undefined && (
            <p className="mt-3 break-words text-sm text-muted-foreground">
              {value} {fromName} = {format(result)} {toName}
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
              await navigator.clipboard.writeText(
                `${result === undefined ? "" : format(result)} ${toName}`,
              );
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
        <RestartButton onRestart={reset}>Start another conversion</RestartButton>
        <p className="text-xs text-muted-foreground">
          Results show up to 12 significant digits. Volume uses US customary units, not Imperial
          gallons. Weight units use standard international definitions.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
