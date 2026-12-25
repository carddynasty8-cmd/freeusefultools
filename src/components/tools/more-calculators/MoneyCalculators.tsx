import { useMemo, useState, type ReactNode } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { Choice } from "../workspace/EditorControls";
import { Field, Stat } from "../everyday-calculators/Calculators";
import { money } from "../everyday-calculators/engine";
import {
  compoundGrowth,
  convertPay,
  loanSchedule,
  monthsLabel,
  salesTax,
  type PayPeriod,
} from "./engine";

const Intro = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">{children}</p>
);
const Waiting = ({ children }: { children: ReactNode }) => (
  <p role="status" className="text-sm text-muted-foreground">
    {children}
  </p>
);
const Problem = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="text-sm text-destructive">
    {children}
  </p>
);
const message = (e: unknown) => (e instanceof Error ? e.message : "Check the numbers.");
/** Blank optional fields count as zero. */
const optional = (value: string) => Number(value || 0);

/** Year-by-year figures that scroll sideways on a narrow screen instead of widening the page. */
function YearTable({ columns, rows }: { columns: string[]; rows: (string | number)[][] }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, 10);
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-96 text-right text-sm">
          <thead className="bg-muted text-xs text-muted-foreground">
            <tr>
              {columns.map((column, index) => (
                <th key={column} scope="col" className={index === 0 ? "p-3 text-left font-medium" : "p-3 font-medium"}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row[0]} className="border-t">
                {row.map((cell, index) => (
                  <td key={index} className={index === 0 ? "p-3 text-left font-medium" : "p-3 tabular-nums"}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 10 && (
        <Button type="button" variant="outline" onClick={() => setAll(!all)}>
          {all ? "Show the first 10 years" : `Show all ${rows.length} years`}
        </Button>
      )}
    </div>
  );
}

export function MortgageCalculator({ tool }: { tool: Tool }) {
  const [kind, setKind] = useState("mortgage"),
    [price, setPrice] = useState(""),
    [down, setDown] = useState(""),
    [amount, setAmount] = useState(""),
    [rate, setRate] = useState(""),
    [years, setYears] = useState("30"),
    [extra, setExtra] = useState(""),
    [tax, setTax] = useState(""),
    [insurance, setInsurance] = useState("");
  const mortgage = kind === "mortgage";
  const borrowed = mortgage ? Number(price || 0) - optional(down) : Number(amount || 0);
  const started = (mortgage ? price.trim() : amount.trim()) !== "" && rate.trim() !== "";
  const result = useMemo(() => {
    if (!started) return null;
    try {
      if (mortgage && optional(down) < 0) throw new Error("Enter a down payment of 0 or more.");
      if (mortgage && borrowed <= 0) throw new Error("The down payment must be smaller than the home price.");
      const termYears = Number(years || 0);
      if (!(termYears > 0) || termYears > 50) throw new Error("Enter a loan length from 1 to 50 years.");
      const upkeep = mortgage ? (optional(tax) + optional(insurance)) / 12 : 0;
      if (!(upkeep >= 0)) throw new Error("Enter tax and insurance amounts of 0 or more.");
      return {
        ...loanSchedule({
          amount: borrowed,
          rate: Number(rate),
          months: Math.round(termYears * 12),
          extra: optional(extra),
        }),
        term: Math.round(termYears * 12),
        upkeep,
        error: "",
      };
    } catch (e) {
      return { error: message(e) } as const;
    }
  }, [started, mortgage, borrowed, down, rate, years, extra, tax, insurance]);
  function restart() {
    setKind("mortgage");
    for (const clear of [setPrice, setDown, setAmount, setRate, setExtra, setTax, setInsurance]) clear("");
    setYears("30");
  }
  return (
    <ToolWorkspace>
      <Intro>
        Enter what you want to borrow and the free {tool.name} shows the monthly payment, the total
        interest and how the balance falls each year. Nothing you enter leaves your device.
      </Intro>
      <SettingsPanel title="Loan details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="What are you working out?"
            value={kind}
            onChange={setKind}
            options={[
              { value: "mortgage", label: "A mortgage for a home" },
              { value: "loan", label: "A car, personal or other loan" },
            ]}
          />
          <span className="hidden sm:block" />
          {mortgage ? (
            <>
              <Field id="loan-price" label="Home price" value={price} onChange={setPrice} placeholder="Enter the home price here" />
              <Field
                id="loan-down"
                label="Down payment, optional"
                value={down}
                onChange={setDown}
                placeholder="Enter the amount you pay up front"
                suffix="The amount you pay yourself, not a percentage."
              />
            </>
          ) : (
            <Field id="loan-amount" label="Loan amount" value={amount} onChange={setAmount} placeholder="Enter the amount you borrow" />
          )}
          <Field id="loan-rate" label="Interest rate (% per year)" value={rate} onChange={setRate} placeholder="Enter the yearly interest rate" />
          <Field id="loan-years" label="Loan length (years)" value={years} onChange={setYears} placeholder="Enter the number of years" />
          <Field
            id="loan-extra"
            label="Extra payment each month, optional"
            value={extra}
            onChange={setExtra}
            placeholder="Enter any extra you plan to pay"
            suffix="Paying extra shortens the loan and cuts the interest."
          />
          {mortgage && (
            <>
              <Field id="loan-tax" label="Property tax per year, optional" value={tax} onChange={setTax} placeholder="Enter the yearly property tax" />
              <Field id="loan-insurance" label="Home insurance per year, optional" value={insurance} onChange={setInsurance} placeholder="Enter the yearly insurance cost" />
            </>
          )}
        </div>
      </SettingsPanel>
      <SettingsPanel title="Your payment">
        {!result ? (
          <Waiting>
            Enter {mortgage ? "the home price" : "the loan amount"} and the interest rate to see the result.
          </Waiting>
        ) : "payment" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat
                strong
                label={result.upkeep > 0 ? "Monthly payment with tax and insurance" : "Monthly payment"}
                value={money(result.payment + result.upkeep)}
              />
              {result.upkeep > 0 && <Stat label="Loan payment only" value={money(result.payment)} />}
              <Stat label="Amount borrowed" value={money(borrowed)} />
              <Stat label="Total interest" value={money(result.totalInterest)} />
              <Stat label="Total repaid" value={money(result.totalPaid)} />
              <Stat label="Paid off in" value={monthsLabel(result.monthsToPayOff)} />
              {result.interestSaved > 0 && <Stat label="Interest saved by paying extra" value={money(result.interestSaved)} />}
            </div>
            {result.monthsToPayOff < result.term && (
              <p className="text-sm text-muted-foreground">
                Paying extra clears the loan {monthsLabel(result.term - result.monthsToPayOff)} early.
              </p>
            )}
            <h3 className="font-sans text-sm font-semibold">Balance year by year</h3>
            <YearTable
              columns={["Year", "Principal paid", "Interest paid", "Balance left"]}
              rows={result.years.map((y) => [y.year, money(y.principal), money(y.interest), money(y.balance)])}
            />
            <p className="text-xs text-muted-foreground">
              An estimate for a fixed-rate loan with monthly payments. Lender fees, mortgage insurance
              and rate changes are not included, so your lender's figures may differ.
            </p>
          </>
        ) : (
          <Problem>{result.error}</Problem>
        )}
        <RestartButton size="lg" onRestart={restart}>
          Work out another loan
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

export function CompoundInterestCalculator({ tool }: { tool: Tool }) {
  const [principal, setPrincipal] = useState(""),
    [monthly, setMonthly] = useState(""),
    [rate, setRate] = useState(""),
    [years, setYears] = useState("10"),
    [times, setTimes] = useState("12");
  const started = (principal.trim() !== "" || monthly.trim() !== "") && rate.trim() !== "";
  const result = useMemo(() => {
    if (!started) return null;
    try {
      return {
        ...compoundGrowth({
          principal: optional(principal),
          monthly: optional(monthly),
          rate: Number(rate),
          years: Number(years || 0),
          timesPerYear: Number(times),
        }),
        error: "",
      };
    } catch (e) {
      return { error: message(e) } as const;
    }
  }, [started, principal, monthly, rate, years, times]);
  return (
    <ToolWorkspace>
      <Intro>
        See how savings or an investment could grow with the free {tool.name}: interest earns
        interest, and regular deposits add up. Nothing you enter leaves your device.
      </Intro>
      <SettingsPanel title="Savings details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="growth-principal" label="Starting amount" value={principal} onChange={setPrincipal} placeholder="Enter the amount you start with" />
          <Field
            id="growth-monthly"
            label="Added each month, optional"
            value={monthly}
            onChange={setMonthly}
            placeholder="Enter what you add every month"
            suffix="Counted at the end of each month."
          />
          <Field id="growth-rate" label="Interest rate (% per year)" value={rate} onChange={setRate} placeholder="Enter the yearly interest rate" />
          <Field id="growth-years" label="Number of years" value={years} onChange={setYears} placeholder="Enter how many years" />
          <Choice
            label="Interest is added"
            value={times}
            onChange={setTimes}
            options={[
              { value: "1", label: "Once a year" },
              { value: "2", label: "Twice a year" },
              { value: "4", label: "Every three months" },
              { value: "12", label: "Every month" },
              { value: "365", label: "Every day" },
            ]}
          />
        </div>
      </SettingsPanel>
      <SettingsPanel title="How it grows">
        {!result ? (
          <Waiting>Enter a starting or monthly amount and the interest rate to see the result.</Waiting>
        ) : "final" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label="Final balance" value={money(result.final)} />
              <Stat label="Total you put in" value={money(result.contributed)} />
              <Stat label="Interest earned" value={money(result.interest)} />
            </div>
            <h3 className="font-sans text-sm font-semibold">Balance year by year</h3>
            <YearTable
              columns={["Year", "Put in so far", "Interest so far", "Balance"]}
              rows={result.years.map((y) => [y.year, money(y.contributed), money(y.interest), money(y.balance)])}
            />
            <p className="text-xs text-muted-foreground">
              An estimate at a rate that stays the same. Taxes, fees and inflation are not included,
              and investment returns are never guaranteed.
            </p>
          </>
        ) : (
          <Problem>{result.error}</Problem>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setPrincipal("");
            setMonthly("");
            setRate("");
            setYears("10");
            setTimes("12");
          }}
        >
          Work out other savings
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

export function SalesTaxCalculator({ tool }: { tool: Tool }) {
  const [mode, setMode] = useState<"add" | "remove">("add"),
    [amount, setAmount] = useState(""),
    [rate, setRate] = useState("");
  const result = useMemo(() => {
    if (amount.trim() === "" || rate.trim() === "") return null;
    try {
      return { ...salesTax(Number(amount), Number(rate), mode), error: "" };
    } catch (e) {
      return { error: message(e) } as const;
    }
  }, [amount, rate, mode]);
  return (
    <ToolWorkspace>
      <Intro>
        Add sales tax or VAT to a price, or take it out of a price that already includes it, with the
        free {tool.name}. Nothing you enter leaves your device.
      </Intro>
      <SettingsPanel title="Price and tax rate">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label="What to work out"
            value={mode}
            onChange={(v) => setMode(v as "add" | "remove")}
            options={[
              { value: "add", label: "Add tax to a price" },
              { value: "remove", label: "Take tax out of a price that includes it" },
            ]}
          />
          <span className="hidden sm:block" />
          <Field
            id="tax-amount"
            label={mode === "add" ? "Price before tax" : "Price including tax"}
            value={amount}
            onChange={setAmount}
            placeholder={mode === "add" ? "Enter the price before tax" : "Enter the price that includes tax"}
          />
          <Field id="tax-rate" label="Tax or VAT rate (%)" value={rate} onChange={setRate} placeholder="Enter the tax rate" />
        </div>
      </SettingsPanel>
      <SettingsPanel title="Result">
        {!result ? (
          <Waiting>Enter a price and a tax rate to see the result.</Waiting>
        ) : "gross" in result ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label={mode === "add" ? "Price including tax" : "Price before tax"} value={money(mode === "add" ? result.gross : result.net)} />
              <Stat label="Tax amount" value={money(result.tax)} />
              <Stat label={mode === "add" ? "Price before tax" : "Price including tax"} value={money(mode === "add" ? result.net : result.gross)} />
            </div>
            <p className="text-xs text-muted-foreground">
              Amounts are rounded to two decimal places. Rates differ by place and product, so check
              the rate that applies to you.
            </p>
          </>
        ) : (
          <Problem>{result.error}</Problem>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setMode("add");
            setAmount("");
            setRate("");
          }}
        >
          Work out another price
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}

const PERIODS: { value: PayPeriod; label: string; each: string }[] = [
  { value: "hour", label: "Per hour", each: "Hourly" },
  { value: "day", label: "Per day", each: "Daily" },
  { value: "week", label: "Per week", each: "Weekly" },
  { value: "biweek", label: "Every two weeks", each: "Every two weeks" },
  { value: "month", label: "Per month", each: "Monthly" },
  { value: "year", label: "Per year", each: "Yearly" },
];
export function SalaryCalculator({ tool }: { tool: Tool }) {
  const [amount, setAmount] = useState(""),
    [per, setPer] = useState<PayPeriod>("hour"),
    [hours, setHours] = useState("40"),
    [days, setDays] = useState("5"),
    [weeks, setWeeks] = useState("52");
  const result = useMemo(() => {
    if (amount.trim() === "") return null;
    try {
      return {
        pay: convertPay({
          amount: Number(amount),
          per,
          hoursPerWeek: Number(hours || 0),
          daysPerWeek: Number(days || 0),
          weeksPerYear: Number(weeks || 0),
        }),
        error: "",
      };
    } catch (e) {
      return { pay: null, error: message(e) };
    }
  }, [amount, per, hours, days, weeks]);
  const headline: PayPeriod = per === "year" ? "hour" : "year";
  return (
    <ToolWorkspace>
      <Intro>
        Turn an hourly wage into a yearly salary, or a salary into an hourly rate, with the free{" "}
        {tool.name}. Nothing you enter leaves your device.
      </Intro>
      <SettingsPanel title="Your pay">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="pay-amount" label="Pay amount" value={amount} onChange={setAmount} placeholder="Enter your pay here" />
          <Choice label="Paid" value={per} onChange={(v) => setPer(v as PayPeriod)} options={PERIODS} />
          <Field id="pay-hours" label="Hours worked per week" value={hours} onChange={setHours} placeholder="Enter your weekly hours" />
          <Field id="pay-days" label="Days worked per week" value={days} onChange={setDays} placeholder="Enter your working days" />
          <Field
            id="pay-weeks"
            label="Weeks worked per year"
            value={weeks}
            onChange={setWeeks}
            placeholder="Enter your working weeks"
            suffix="Use 52 if holidays are paid. Lower it for unpaid weeks off."
          />
        </div>
      </SettingsPanel>
      <SettingsPanel title="The same pay in other periods">
        {!result ? (
          <Waiting>Enter your pay to see the result.</Waiting>
        ) : result.pay ? (
          <>
            <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Stat strong label={PERIODS.find((p) => p.value === headline)?.each ?? ""} value={money(result.pay[headline])} />
              {PERIODS.filter((p) => p.value !== headline).map((p) => (
                <Stat key={p.value} label={p.each} value={money(result.pay[p.value])} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              These are amounts before tax and other deductions. A month is counted as one twelfth of
              the year.
            </p>
          </>
        ) : (
          <Problem>{result.error}</Problem>
        )}
        <RestartButton
          size="lg"
          onRestart={() => {
            setAmount("");
            setPer("hour");
            setHours("40");
            setDays("5");
            setWeeks("52");
          }}
        >
          Work out other pay
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
