import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useMemo, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import {
  ageOn,
  CITIES,
  dateDifference,
  DEFAULT_COMPARE,
  discountTotals,
  localToday,
  longDate,
  money,
  timeInZone,
  tipTotals,
  wallTimeToInstant,
  type TipRounding,
} from "./engine";

export function Field({
  id,
  label,
  value,
  onChange,
  type = "number",
  placeholder,
  suffix,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        {...(type === "number" ? { inputMode: "decimal" as const, min: 0, step: "any" } : {})}
        {...(placeholder ? { placeholder } : {})}
        onChange={(e) => onChange(e.target.value)}
      />
      {suffix && <p className="text-xs text-muted-foreground">{suffix}</p>}
    </div>
  );
}
export function Stat({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "rounded-xl border-2 border-primary bg-accent p-4" : "rounded-xl border bg-accent p-4"}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-2xl font-bold text-primary">{value}</p>
    </div>
  );
}
const plural = (count: number, word: string) =>
  `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

export function DiscountCalculator({ tool }: { tool: Tool }) {
  const [price, setPrice] = useState(""),
    [discount, setDiscount] = useState(""),
    [extra, setExtra] = useState(""),
    [tax, setTax] = useState(""),
    [quantity, setQuantity] = useState("1");
  const result = useMemo(() => {
    if (price.trim() === "") return null;
    try {
      return {
        ...discountTotals({
          price: Number(price),
          discount: Number(discount || 0),
          extraDiscount: Number(extra || 0),
          tax: Number(tax || 0),
          quantity: Number(quantity || 1),
        }),
        error: "",
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the numbers." } as const;
    }
  }, [price, discount, extra, tax, quantity]);
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Enter a price and a percent off, and the free {tool.name} shows what you save and what you
        pay, with sales tax if you add it. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Price and discount">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="discount-price" label="Original price" value={price} onChange={setPrice} placeholder="Enter the original price here" />
          <Field id="discount-percent" label="Discount (%)" value={discount} onChange={setDiscount} placeholder="Enter the discount percentage" />
          <Field
            id="discount-extra"
            label="Extra discount (%), optional"
            value={extra}
            onChange={setExtra}
            placeholder="Enter an extra discount, if any"
            suffix="Taken off the already reduced price, like a coupon on a sale item."
          />
          <Field
            id="discount-tax"
            label="Sales tax (%), optional"
            value={tax}
            onChange={setTax}
            placeholder="Enter the sales tax, if any"
            suffix="Added after the discount."
          />
          <Field id="discount-quantity" label="Quantity" value={quantity} onChange={setQuantity} placeholder="Enter the number of items" />
        </div>
      </SettingsPanel>
      <SettingsPanel title="What you pay">
        {!result ? (
          <p role="status" className="text-sm text-muted-foreground">
            Enter a price to see the result.
          </p>
        ) : "total" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="Final price" value={money(result.total)} />
              <Stat label="You save" value={money(result.saved)} />
              <Stat label="Price after discount" value={money(result.afterDiscount)} />
              <Stat label="Sales tax" value={money(result.taxAmount)} />
              <Stat label="Original price" value={money(result.original)} />
              <Stat label="Total discount" value={`${result.effectiveDiscount}%`} />
            </div>
            <p className="text-xs text-muted-foreground">
              Amounts are rounded to two decimal places. Shops may round tax slightly differently.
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
            setPrice("");
            setDiscount("");
            setExtra("");
            setTax("");
            setQuantity("1");
          }}
        >
          Work out another price
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

export function DateCalculator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState("between"),
    [first, setFirst] = useState(""),
    [second, setSecond] = useState(""),
    [includeEnd, setIncludeEnd] = useState(false);
  // Today is only known on the visitor's device, so it is filled in after the page loads.
  useEffect(() => {
    setFirst((current) => current || localToday());
    setSecond((current) => current || localToday());
  }, []);
  function restart() {
    setMode("between");
    setFirst(localToday());
    setSecond(localToday());
    setIncludeEnd(false);
  }
  const between = useMemo(() => {
    if (mode !== "between" || !first || !second) return null;
    try {
      return { ...dateDifference(first, second, includeEnd), error: "" };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Choose valid dates." } as const;
    }
  }, [mode, first, second, includeEnd]);
  const age = useMemo(() => {
    if (mode !== "age" || !first || !second) return null;
    try {
      return { ...ageOn(first, second), error: "" };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Choose valid dates." } as const;
    }
  }, [mode, first, second]);
  const result = mode === "age" ? age : between;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Count the days between two dates or work out an exact age with the free {tool.name}.
        Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Dates">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="What to work out"
            value={mode}
            onChange={(v) => {
              setMode(v);
              if (v === "age") {
                setFirst("");
                setSecond(localToday());
              } else {
                setFirst(localToday());
                setSecond(localToday());
              }
            }}
            options={[
              { value: "between", label: "Time between two dates" },
              { value: "age", label: "Age from a date of birth" },
            ]}
          />
          <span className="hidden sm:block" />
          <Field
            id="date-first"
            type="date"
            label={mode === "age" ? "Date of birth" : "Start date"}
            value={first}
            onChange={setFirst}
          />
          <Field
            id="date-second"
            type="date"
            label={mode === "age" ? "Age on this date" : "End date"}
            value={second}
            onChange={setSecond}
          />
          {mode === "between" && (
            <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
              Count the end date as a full day
              <Switch
                aria-label="Count the end date as a full day"
                checked={includeEnd}
                onCheckedChange={setIncludeEnd}
              />
            </label>
          )}
        </div>
      </SettingsPanel>
      <SettingsPanel title="Result">
        {!result ? (
          <p role="status" className="text-sm text-muted-foreground">
            {mode === "age" ? "Choose a date of birth to see the age." : "Choose both dates to see the result."}
          </p>
        ) : result.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : between && "totalDays" in between ? (
          <>
            <ToolStatus success={true}>
              {plural(between.years, "year")}, {plural(between.months, "month")},{" "}
              {plural(between.days, "day")}
            </ToolStatus>
            {between.reversed && (
              <p className="text-sm text-muted-foreground">
                The end date is before the start date, so the time is counted backwards.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="Total days" value={between.totalDays.toLocaleString("en-US")} />
              <Stat
                label="Weeks and days"
                value={`${between.weeks.toLocaleString("en-US")} w ${between.extraDays} d`}
              />
              <Stat label="Weekdays (Mon–Fri)" value={between.weekdays.toLocaleString("en-US")} />
              <Stat label="Weekend days" value={between.weekendDays.toLocaleString("en-US")} />
              <Stat label="Hours" value={(between.totalDays * 24).toLocaleString("en-US")} />
            </div>
            <p className="text-xs text-muted-foreground">
              Weekdays are Monday to Friday. Public holidays are not taken out, because they differ
              from place to place.
            </p>
          </>
        ) : age && "nextBirthdayIn" in age ? (
          <>
            <ToolStatus success={true}>
              {plural(age.years, "year")}, {plural(age.months, "month")}, {plural(age.days, "day")} old
            </ToolStatus>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="Age in years" value={String(age.years)} />
              <Stat label="Total months" value={age.totalMonths.toLocaleString("en-US")} />
              <Stat label="Total weeks" value={age.totalWeeks.toLocaleString("en-US")} />
              <Stat label="Total days" value={age.totalDays.toLocaleString("en-US")} />
              <Stat
                label="Next birthday"
                value={age.nextBirthdayIn === 0 ? "Today" : `In ${plural(age.nextBirthdayIn, "day")}`}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Next birthday: {longDate(age.nextBirthday)}. A 29 February birthday is counted on 28
              February in other years.
            </p>
          </>
        ) : null}
        <RestartButton size="lg" onRestart={restart}>
          Work out other dates
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

const cityLabel = (zone: string) => CITIES.find((city) => city.zone === zone)?.label ?? zone.replace(/_/g, " ");

export function TimeZoneConverter({ tool }: { tool: Tool }) {
  const [date, setDate] = useState(""),
    [time, setTime] = useState("09:00"),
    [from, setFrom] = useState("America/New_York"),
    [zones, setZones] = useState<string[]>(DEFAULT_COMPARE),
    [twelveHour, setTwelveHour] = useState(true),
    [local, setLocal] = useState("");
  // The visitor's own zone and date are only known on their device.
  useEffect(() => {
    setDate((current) => current || localToday());
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (zone) {
        setLocal(zone);
        setFrom(zone);
      }
    } catch {
      // New York stays selected.
    }
  }, []);
  const options = useMemo(() => {
    const list = CITIES.map((city) => ({ value: city.zone, label: city.label }));
    if (local && !CITIES.some((city) => city.zone === local))
      list.unshift({ value: local, label: `My time zone (${cityLabel(local)})` });
    return list;
  }, [local]);
  const result = useMemo(() => {
    if (!date || !time) return null;
    try {
      const instant = wallTimeToInstant(date, time, from);
      return {
        source: timeInZone(instant, from, date, twelveHour),
        rows: zones.filter((zone) => zone !== from).map((zone) => timeInZone(instant, zone, date, twelveHour)),
        error: "",
      };
    } catch (e) {
      return { rows: [], source: null, error: e instanceof Error ? e.message : "Choose a valid date and time." };
    }
  }, [date, time, from, zones, twelveHour]);
  const available = options.filter((option) => !zones.includes(option.value) && option.value !== from);
  function restart() {
    setDate(localToday());
    setTime("09:00");
    setFrom(local || "America/New_York");
    setZones(DEFAULT_COMPARE);
    setTwelveHour(true);
  }
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Pick a time in one city and the free {tool.name} shows the same moment in other cities, with
        daylight saving time already taken into account. Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Starting time">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="zone-date" type="date" label="Date" value={date} onChange={setDate} />
          <Field id="zone-time" type="time" label="Time" value={time} onChange={setTime} />
          <Choice label="Time is in" value={from} onChange={setFrom} options={options} />
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            Show AM and PM
            <Switch aria-label="Show AM and PM" checked={twelveHour} onCheckedChange={setTwelveHour} />
          </label>
        </div>
      </SettingsPanel>
      <SettingsPanel title="Same moment in other cities">
        {result?.error ? (
          <p role="alert" className="text-sm text-destructive">
            {result.error}
          </p>
        ) : !result?.source ? (
          <p role="status" className="text-sm text-muted-foreground">
            Choose a date and time to see the result.
          </p>
        ) : (
          <>
            <ToolStatus success={true}>
              {result.source.time} in {cityLabel(from)} ({result.source.offset}) on{" "}
              {longDate(result.source.date)} is:
            </ToolStatus>
            {result.rows.length === 0 && (
              <p className="text-sm text-muted-foreground">Add a city below to compare.</p>
            )}
            <ul className="space-y-2">
              {result.rows.map((row) => (
                <li
                  key={row.zone}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl border bg-accent p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{cityLabel(row.zone)}</p>
                    <p className="text-2xl font-bold text-primary">{row.time}</p>
                    <p className="text-xs text-muted-foreground">
                      {longDate(row.date)}
                      {row.dayShift > 0 ? " (next day)" : row.dayShift < 0 ? " (previous day)" : ""} ·{" "}
                      {row.offset}
                    </p>
                    <p className="mt-1 text-xs font-medium">
                      {row.working ? "Inside working hours (9–5)" : "Outside working hours"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 shrink-0"
                    aria-label={`Remove ${cityLabel(row.zone)}`}
                    onClick={() => setZones((current) => current.filter((zone) => zone !== row.zone))}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          </>
        )}
        {available.length > 0 && zones.length < 12 && (
          <Choice
            label="Add a city"
            value=""
            onChange={(zone) => setZones((current) => [...current, zone])}
            options={available}
          />
        )}
        <p className="text-xs text-muted-foreground">
          Working hours are 9:00 to 17:00, Monday to Friday, in each city. Times follow the clock
          rules your device knows for each place.
        </p>
        <RestartButton size="lg" onRestart={restart}>
          Start over
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

const TIP_CHOICES = ["10", "15", "18", "20", "25"];
export function TipCalculator({ tool }: { tool: Tool }) {
  const [bill, setBill] = useState(""),
    [tip, setTip] = useState("15"),
    [people, setPeople] = useState("1"),
    [rounding, setRounding] = useState<TipRounding>("none");
  const result = useMemo(() => {
    if (bill.trim() === "") return null;
    try {
      return {
        ...tipTotals({
          bill: Number(bill),
          tip: Number(tip || 0),
          people: Number(people || 1),
          rounding,
        }),
        error: "",
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check the numbers." } as const;
    }
  }, [bill, tip, people, rounding]);
  const split = Number(people || 1) > 1;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Enter the bill and the free {tool.name} shows the tip, the total and what each person pays.
        Nothing you enter leaves your device.
      </p>
      <SettingsPanel title="Bill and tip">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="tip-bill" label="Bill amount" value={bill} onChange={setBill} placeholder="Enter the bill amount here" />
          <div className="space-y-2">
            <Field id="tip-percent" label="Tip (%)" value={tip} onChange={setTip} placeholder="Enter the tip percentage" />
            <div role="group" aria-label="Common tips" className="flex flex-wrap gap-2">
              {TIP_CHOICES.map((choice) => (
                <Button
                  key={choice}
                  type="button"
                  size="sm"
                  variant={tip === choice ? "default" : "outline"}
                  aria-pressed={tip === choice}
                  onClick={() => setTip(choice)}
                >
                  {choice}%
                </Button>
              ))}
            </div>
          </div>
          <Field
            id="tip-people"
            label="Number of people"
            value={people}
            onChange={setPeople}
            placeholder="Enter how many people are paying"
            suffix="Leave at 1 if you are paying on your own."
          />
          <Choice
            label="Rounding"
            value={rounding}
            onChange={(v) => setRounding(v as TipRounding)}
            options={[
              { value: "none", label: "No rounding" },
              { value: "total", label: "Round the total up" },
              { value: "share", label: "Round each person's share up" },
            ]}
          />
        </div>
      </SettingsPanel>
      <SettingsPanel title="What to pay">
        {!result ? (
          <p role="status" className="text-sm text-muted-foreground">
            Enter the bill amount to see the result.
          </p>
        ) : "total" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label={split ? "Each person pays" : "Total to pay"} value={money(split ? result.share : result.total)} />
              <Stat label="Tip" value={money(result.tipAmount)} />
              {split && <Stat label="Total with tip" value={money(result.total)} />}
              {split && <Stat label="Tip per person" value={money(result.tipShare)} />}
              <Stat label="Bill before tip" value={money(result.bill)} />
              {rounding !== "none" && <Stat label="Tip after rounding" value={`${result.effectiveTip}%`} />}
            </div>
            <p className="text-xs text-muted-foreground">
              {split
                ? "Shares are rounded up to the next cent so that together they cover the whole bill."
                : "Amounts are rounded to two decimal places."}
              {rounding !== "none" && " Rounding up adds the difference to the tip."}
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
            setBill("");
            setTip("15");
            setPeople("1");
            setRounding("none");
          }}
        >
          Work out another bill
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
