import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice, CopyValue } from "../workspace/EditorControls";
import { calculateDpi, type PrintUnit } from "./engine";
export function DpiCalculator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState<"size" | "pixels" | "dpi">("size"),
    [a, setA] = useState(""),
    [b, setB] = useState(""),
    [dpi, setDpi] = useState("300"),
    [unit, setUnit] = useState<PrintUnit>("in");
  let result = "",
    error = "",
    density = 0;
  if (a.trim() && b.trim() && dpi.trim())
    try {
      const r = calculateDpi(mode, Number(a), Number(b), Number(dpi), unit);
      density = r.dpi;
      result =
        mode === "dpi"
          ? `${r.dpi.toFixed(2)} PPI`
          : mode === "pixels"
            ? `${r.width} × ${r.height} px`
            : `${r.width.toFixed(2)} × ${r.height.toFixed(2)} ${unit}`;
    } catch (e) {
      error = e instanceof Error ? e.message : "Check your values.";
    }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Calculate print dimensions, required pixels, or effective pixel density. Results update as
        you type.
      </p>
      <SettingsPanel title="Print calculation">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Calculation type"
            value={mode}
            onChange={(v) => {
              setMode(v as typeof mode);
              setA("");
              setB("");
            }}
            options={[
              { value: "size", label: "Pixels to print size" },
              { value: "pixels", label: "Print size to pixels" },
              { value: "dpi", label: "Calculate PPI / DPI" },
            ]}
          />
          <Choice
            label="Print units"
            value={unit}
            onChange={(v) => setUnit(v as PrintUnit)}
            options={[
              { value: "in", label: "Inches" },
              { value: "cm", label: "Centimeters" },
              { value: "mm", label: "Millimeters" },
            ]}
          />
          {[
            {
              label:
                mode === "size"
                  ? "Pixel width"
                  : mode === "pixels"
                    ? "Print width"
                    : "Pixels on one side",
              value: a,
              set: setA,
            },
            {
              label:
                mode === "size"
                  ? "Pixel height"
                  : mode === "pixels"
                    ? "Print height"
                    : "Print length on that side",
              value: b,
              set: setB,
            },
            ...(mode !== "dpi" ? [{ label: "Target PPI / DPI", value: dpi, set: setDpi }] : []),
          ].map((f) => (
            <Label key={f.label}>
              {f.label}
              <Input
                aria-label={f.label}
                type="number"
                min="0.01"
                step="any"
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
              />
            </Label>
          ))}
          {mode === "pixels" && (
            <Choice
              label="Paper preset"
              value="custom"
              onChange={(v) => {
                if (v === "custom") return;
                setUnit("mm");
                setA(v === "a4" ? "210" : "215.9");
                setB(v === "a4" ? "297" : "279.4");
              }}
              options={[
                { value: "custom", label: "Custom size" },
                { value: "a4", label: "A4 (210 × 297 mm)" },
                { value: "letter", label: "US Letter (8.5 × 11 in)" },
              ]}
            />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Image resolution is PPI (pixels per inch); printer DPI is a different measure. 300 PPI is
          a common close-view print target, not a guarantee of quality. This calculator does not
          change your image or its metadata.
        </p>
      </SettingsPanel>
      <section aria-label="Print result" className="rounded-2xl border bg-card p-5">
        <h2 className="font-sans text-sm font-semibold">Result</h2>
        {error ? (
          <p role="alert" className="mt-3 text-destructive">
            {error}
          </p>
        ) : result ? (
          <>
            <ToolStatus success={true} className="my-4 text-2xl">
              {result}
            </ToolStatus>
            <p className="mb-4 text-sm text-muted-foreground">
              {density >= 300
                ? "At least 300 PPI: a common target for close-view prints."
                : density >= 150
                  ? "150–299 PPI: may suit larger prints viewed from farther away."
                  : "Below 150 PPI: likely soft when viewed close up."}
            </p>
            <CopyValue label="Copy result" value={result} />
          </>
        ) : (
          <p className="my-4 text-sm text-muted-foreground">
            Enter your dimensions to see the result.
          </p>
        )}
        <RestartButton
          className="mt-4"
          onRestart={() => {
            setA("");
            setB("");
            setDpi("300");
          }}
        >
          Calculate another print
        </RestartButton>
      </section>
    </ToolWorkspace>
  );
}
