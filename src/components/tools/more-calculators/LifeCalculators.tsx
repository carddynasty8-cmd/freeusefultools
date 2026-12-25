import { useMemo, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { ToolStatus } from "../workspace/ToolStatus";
import { Field, Stat } from "../everyday-calculators/Calculators";
import { money } from "../everyday-calculators/engine";
import {
  bmi,
  feetToMetres,
  hoursLabel,
  kgToPounds,
  poundsToKg,
  shiftMinutes,
  timesheetTotal,
} from "./engine";

const message = (e: unknown) => (e instanceof Error ? e.message : "Check the numbers.");
const one = (value: number) => (Math.round(value * 10) / 10).toLocaleString("en-US");

const BMI_RANGES = [
  { name: "Underweight", range: "Below 18.5" },
  { name: "Healthy weight", range: "18.5 to 24.9" },
  { name: "Overweight", range: "25 to 29.9" },
  { name: "Obesity", range: "30 or above" },
];
export function BmiCalculator({ tool }: { tool: Tool }) {
  const [unit, setUnit] = useState("metric"),
    [cm, setCm] = useState(""),
    [kg, setKg] = useState(""),
    [feet, setFeet] = useState(""),
    [inches, setInches] = useState(""),
    [pounds, setPounds] = useState("");
  const metric = unit === "metric";
  const started = metric ? cm.trim() !== "" && kg.trim() !== "" : feet.trim() !== "" && pounds.trim() !== "";
  const result = useMemo(() => {
    if (!started) return null;
    try {
      return {
        ...(metric
          ? bmi(Number(cm) / 100, Number(kg))
          : bmi(feetToMetres(Number(feet), Number(inches || 0)), poundsToKg(Number(pounds)))),
        error: "",
      };
    } catch (e) {
      return { error: message(e) } as const;
    }
  }, [started, metric, cm, kg, feet, inches, pounds]);
  const weight = (value: number) => (metric ? `${one(value)} kg` : `${one(kgToPounds(value))} lb`);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Enter your height and weight and the free {tool.name} shows your body mass index and the
        range it falls in. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Height and weight">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="Units"
            value={unit}
            onChange={setUnit}
            options={[
              { value: "metric", label: "Centimetres and kilograms" },
              { value: "imperial", label: "Feet, inches and pounds" },
            ]}
          />
          <span className="hidden sm:block" />
          {metric ? (
            <>
              <Field id="bmi-cm" label="Height (cm)" value={cm} onChange={setCm} placeholder="Enter your height in centimetres" />
              <Field id="bmi-kg" label="Weight (kg)" value={kg} onChange={setKg} placeholder="Enter your weight in kilograms" />
            </>
          ) : (
            <>
              <Field id="bmi-feet" label="Height (feet)" value={feet} onChange={setFeet} placeholder="Enter the feet" />
              <Field id="bmi-inches" label="Height (extra inches)" value={inches} onChange={setInches} placeholder="Enter the inches" />
              <Field id="bmi-pounds" label="Weight (lb)" value={pounds} onChange={setPounds} placeholder="Enter your weight in pounds" />
            </>
          )}
        </div>
      </SettingsPanel>
      <SettingsPanel title="Your BMI">
        {!result ? (
          <p role="status" className="text-sm text-muted-foreground">
            Enter your height and weight to see the result.
          </p>
        ) : "value" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="BMI" value={result.value.toFixed(1)} />
              <Stat label="Range" value={result.category} />
              <Stat label="Healthy weight for your height" value={`${weight(result.healthyFromKg)} to ${weight(result.healthyToKg)}`} />
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {BMI_RANGES.map((row) => (
                <li
                  key={row.name}
                  aria-current={row.name === result.category ? "true" : undefined}
                  className={
                    row.name === result.category
                      ? "rounded-xl border-2 border-primary bg-accent p-3 text-sm font-semibold"
                      : "rounded-xl border p-3 text-sm text-muted-foreground"
                  }
                >
                  {row.name}: {row.range}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              These are the standard adult ranges. BMI does not tell muscle from fat and is not a
              diagnosis: it is less reliable for children, teenagers, athletes, older adults and
              during pregnancy. Talk to a doctor about what is healthy for you.
            </p>
          </>
        ) : (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setUnit("metric");
            for (const clear of [setCm, setKg, setFeet, setInches, setPounds]) clear("");
          }}
        >
          Work out another BMI
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

interface Row {
  start: string;
  end: string;
  rest: string;
}
const EMPTY: Row = { start: "", end: "", rest: "" };
const MAX_ROWS = 14;
export function HoursCalculator({ tool }: { tool: Tool }) {
  const [rows, setRows] = useState<Row[]>([EMPTY]),
    [rate, setRate] = useState("");
  const set = (index: number, change: Partial<Row>) =>
    setRows((list) => list.map((row, i) => (i === index ? { ...row, ...change } : row)));
  const perRow = rows.map((row) => {
    if (!row.start || !row.end) return { minutes: null, error: "" };
    try {
      return { minutes: shiftMinutes(row.start, row.end, Number(row.rest || 0)), error: "" };
    } catch (e) {
      return { minutes: null, error: message(e) };
    }
  });
  const result = useMemo(() => {
    try {
      return {
        ...timesheetTotal(
          rows.map((row) => ({ start: row.start, end: row.end, breakMinutes: Number(row.rest || 0) })),
          Number(rate || 0),
        ),
        error: "",
      };
    } catch (e) {
      return { error: message(e) } as const;
    }
  }, [rows, rate]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Enter when you started and finished, and the free {tool.name} adds up the hours for a day or
        a whole week, with breaks taken off. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Your hours">
        <ol className="space-y-3">
          {rows.map((row, index) => (
            <li key={index} className="space-y-3 rounded-xl border p-4">
              <p className="text-sm font-semibold">Day {index + 1}</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor={`hours-start-${index}`}>Start time</Label>
                  <Input id={`hours-start-${index}`} type="time" value={row.start} onChange={(e) => set(index, { start: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`hours-end-${index}`}>End time</Label>
                  <Input id={`hours-end-${index}`} type="time" value={row.end} onChange={(e) => set(index, { end: e.target.value })} />
                </div>
                <div className="col-span-2 space-y-2 sm:col-span-1">
                  <Label htmlFor={`hours-break-${index}`}>Break (minutes)</Label>
                  <Input
                    id={`hours-break-${index}`}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={row.rest}
                    placeholder="Enter unpaid break minutes"
                    onChange={(e) => set(index, { rest: e.target.value })}
                  />
                </div>
              </div>
              {perRow[index]?.error ? (
                <p role="alert" className="text-sm text-destructive">
                  {perRow[index]?.error}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {perRow[index]?.minutes == null
                    ? "Choose a start and end time."
                    : `Worked: ${hoursLabel(perRow[index]?.minutes ?? 0)}`}
                </p>
              )}
              {rows.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Remove day ${index + 1}`}
                  onClick={() => setRows((list) => list.filter((_, i) => i !== index))}
                >
                  Remove this day
                </Button>
              )}
            </li>
          ))}
        </ol>
        <Button
          type="button"
          variant="outline"
          disabled={rows.length >= MAX_ROWS}
          onClick={() => setRows((list) => [...list, EMPTY])}
        >
          Add another day
        </Button>
        <p className="text-xs text-muted-foreground">
          An end time earlier than the start time counts as the next day, so night shifts work. Add up
          to {MAX_ROWS} days.
        </p>
        <Field
          id="hours-rate"
          label="Hourly pay, optional"
          value={rate}
          onChange={setRate}
          placeholder="Enter your hourly pay to see earnings"
        />
      </SettingsPanel>
      <SettingsPanel title="Total">
        {"minutes" in result && result.filled > 0 ? (
          <>
            <ToolStatus success={true}>
              {hoursLabel(result.minutes)} worked over {result.filled} {result.filled === 1 ? "day" : "days"}
            </ToolStatus>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="Total time" value={hoursLabel(result.minutes)} />
              <Stat label="As decimal hours" value={result.decimalHours.toFixed(2)} />
              {Number(rate || 0) > 0 && <Stat label="Pay before tax" value={money(result.pay)} />}
            </div>
            <p className="text-xs text-muted-foreground">
              Decimal hours are what most payroll and invoices use: 7 h 30 min is 7.50 hours.
            </p>
          </>
        ) : "error" in result && result.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Choose a start and end time to see the total.
          </p>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setRows([EMPTY]);
            setRate("");
          }}
        >
          Start a new timesheet
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
