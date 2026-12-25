/** Pure maths for the loan, savings, BMI, sales tax, pay and hours calculators. */

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const within = (value: number, min: number, max: number) =>
  Number.isFinite(value) && value >= min && value <= max;

// ───────────── Mortgage and loan ─────────────
export interface LoanInput {
  /** Amount borrowed. */
  amount: number;
  /** Yearly interest rate in percent. */
  rate: number;
  /** Length of the loan in months. */
  months: number;
  /** Extra paid on top of the monthly payment, every month. */
  extra?: number;
}
export interface LoanYear {
  year: number;
  principal: number;
  interest: number;
  balance: number;
}
export function loanSchedule(input: LoanInput) {
  const { amount, rate, months, extra = 0 } = input;
  if (!within(amount, 0.01, 1e10)) throw new Error("Enter a loan amount greater than 0.");
  if (!within(rate, 0, 100)) throw new Error("Enter an interest rate from 0 to 100 percent.");
  if (!Number.isInteger(months) || months < 1 || months > 600)
    throw new Error("Enter a loan length from 1 month to 50 years.");
  if (!within(extra, 0, 1e10)) throw new Error("Enter an extra payment of 0 or more.");
  const monthly = rate / 100 / 12;
  const payment = monthly === 0 ? amount / months : (amount * monthly) / (1 - (1 + monthly) ** -months);
  const years: LoanYear[] = [];
  let balance = amount,
    month = 0,
    totalInterest = 0,
    yearPrincipal = 0,
    yearInterest = 0;
  while (balance > 0.005 && month < months) {
    const interest = balance * monthly;
    const principal = Math.min(balance, payment + extra - interest);
    balance -= principal;
    totalInterest += interest;
    yearPrincipal += principal;
    yearInterest += interest;
    month++;
    if (month % 12 === 0 || balance <= 0.005 || month === months) {
      years.push({
        year: Math.ceil(month / 12),
        principal: cents(yearPrincipal),
        interest: cents(yearInterest),
        balance: cents(Math.max(0, balance)),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }
  const withoutExtra = payment * months - amount;
  return {
    payment: cents(payment),
    totalInterest: cents(totalInterest),
    totalPaid: cents(amount + totalInterest),
    /** Months until the balance reaches zero; shorter than the term when extra is paid. */
    monthsToPayOff: month,
    interestSaved: cents(Math.max(0, withoutExtra - totalInterest)),
    years,
  };
}
/** "30 years", "4 years 7 months", "9 months". */
export function monthsLabel(months: number): string {
  const years = Math.floor(months / 12),
    rest = months % 12;
  const part = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
  if (!years) return part(rest, "month");
  return rest ? `${part(years, "year")} ${part(rest, "month")}` : part(years, "year");
}

// ───────────── Compound interest ─────────────
export interface GrowthInput {
  /** Starting amount. */
  principal: number;
  /** Yearly interest rate in percent. */
  rate: number;
  years: number;
  /** How many times a year interest is added: 1, 2, 4, 12 or 365. */
  timesPerYear?: number;
  /** Added at the end of every month. */
  monthly?: number;
}
export interface GrowthYear {
  year: number;
  contributed: number;
  interest: number;
  balance: number;
}
export function compoundGrowth(input: GrowthInput) {
  const { principal, rate, years, timesPerYear = 12, monthly = 0 } = input;
  if (!within(principal, 0, 1e12)) throw new Error("Enter a starting amount of 0 or more.");
  if (!within(monthly, 0, 1e9)) throw new Error("Enter a monthly amount of 0 or more.");
  if (principal === 0 && monthly === 0) throw new Error("Enter a starting amount or a monthly amount.");
  if (!within(rate, 0, 100)) throw new Error("Enter an interest rate from 0 to 100 percent.");
  if (!Number.isInteger(years) || years < 1 || years > 100)
    throw new Error("Enter a whole number of years from 1 to 100.");
  if (![1, 2, 4, 12, 365].includes(timesPerYear)) throw new Error("Choose how often interest is added.");
  // The yearly rate, added `timesPerYear` times, expressed as one monthly step.
  const step = (1 + rate / 100 / timesPerYear) ** (timesPerYear / 12);
  const table: GrowthYear[] = [];
  let balance = principal,
    contributed = principal;
  for (let month = 1; month <= years * 12; month++) {
    balance = balance * step + monthly;
    contributed += monthly;
    if (month % 12 === 0)
      table.push({
        year: month / 12,
        contributed: cents(contributed),
        interest: cents(balance - contributed),
        balance: cents(balance),
      });
  }
  return {
    final: cents(balance),
    contributed: cents(contributed),
    interest: cents(balance - contributed),
    years: table,
  };
}

// ───────────── BMI ─────────────
export type BmiCategory = "Underweight" | "Healthy weight" | "Overweight" | "Obesity";
export function bmiCategory(value: number): BmiCategory {
  if (value < 18.5) return "Underweight";
  if (value < 25) return "Healthy weight";
  if (value < 30) return "Overweight";
  return "Obesity";
}
const POUND = 0.45359237,
  INCH = 0.0254;
/** Body mass index from metres and kilograms, with the healthy weight range for that height. */
export function bmi(heightMetres: number, weightKg: number) {
  if (!within(heightMetres, 0.5, 2.75)) throw new Error("Enter a height between 50 and 275 cm (1 ft 8 in to 9 ft).");
  if (!within(weightKg, 2, 650)) throw new Error("Enter a weight between 2 and 650 kg (5 to 1430 lb).");
  const value = Math.round((weightKg / heightMetres ** 2) * 10) / 10;
  return {
    value,
    category: bmiCategory(value),
    healthyFromKg: 18.5 * heightMetres ** 2,
    healthyToKg: 24.9 * heightMetres ** 2,
  };
}
export const feetToMetres = (feet: number, inches: number) => (feet * 12 + inches) * INCH;
export const poundsToKg = (pounds: number) => pounds * POUND;
export const kgToPounds = (kg: number) => kg / POUND;

// ───────────── Sales tax and VAT ─────────────
/** "add" puts tax on top of a price; "remove" takes it out of a price that already includes it. */
export function salesTax(amount: number, rate: number, mode: "add" | "remove" = "add") {
  if (!within(amount, 0, 1e12)) throw new Error("Enter a price of 0 or more.");
  if (!within(rate, 0, 100)) throw new Error("Enter a tax rate from 0 to 100 percent.");
  if (mode === "add") {
    const tax = cents((amount * rate) / 100);
    return { net: cents(amount), tax, gross: cents(amount + tax) };
  }
  const net = cents(amount / (1 + rate / 100));
  return { net, tax: cents(amount - net), gross: cents(amount) };
}

// ───────────── Hourly to salary ─────────────
export type PayPeriod = "hour" | "day" | "week" | "biweek" | "month" | "year";
export interface PayInput {
  amount: number;
  per: PayPeriod;
  hoursPerWeek?: number;
  daysPerWeek?: number;
  weeksPerYear?: number;
}
export function convertPay(input: PayInput): Record<PayPeriod, number> {
  const { amount, per, hoursPerWeek = 40, daysPerWeek = 5, weeksPerYear = 52 } = input;
  if (!within(amount, 0, 1e12)) throw new Error("Enter a pay amount of 0 or more.");
  if (!within(hoursPerWeek, 0.25, 168)) throw new Error("Enter between 0.25 and 168 hours a week.");
  if (!within(daysPerWeek, 1, 7)) throw new Error("Enter between 1 and 7 days a week.");
  if (!within(weeksPerYear, 1, 52)) throw new Error("Enter between 1 and 52 weeks a year.");
  const yearlyHours = hoursPerWeek * weeksPerYear;
  const hoursIn: Record<PayPeriod, number> = {
    hour: 1,
    day: hoursPerWeek / daysPerWeek,
    week: hoursPerWeek,
    biweek: hoursPerWeek * 2,
    month: yearlyHours / 12,
    year: yearlyHours,
  };
  const hourly = amount / hoursIn[per];
  return {
    hour: cents(hourly),
    day: cents(hourly * hoursIn.day),
    week: cents(hourly * hoursIn.week),
    biweek: cents(hourly * hoursIn.biweek),
    month: cents(hourly * hoursIn.month),
    year: cents(hourly * hoursIn.year),
  };
}

// ───────────── Hours and timesheet ─────────────
/** "09:30" becomes 570 minutes after midnight. */
export function parseClock(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  const hours = Number(match?.[1]),
    minutes = Number(match?.[2]);
  if (!match || hours > 23 || minutes > 59) throw new Error("Enter times as hours and minutes, for example 09:00.");
  return hours * 60 + minutes;
}
/** Minutes worked in one shift. An end time earlier than the start counts as the next day. */
export function shiftMinutes(start: string, end: string, breakMinutes = 0): number {
  const from = parseClock(start),
    to = parseClock(end);
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) throw new Error("Enter a break of 0 minutes or more.");
  const length = to >= from ? to - from : to + 24 * 60 - from;
  if (breakMinutes > length) throw new Error("The break is longer than the shift.");
  return length - breakMinutes;
}
export interface Shift {
  start: string;
  end: string;
  breakMinutes?: number;
}
/** Total of every filled-in row; rows with no start or end are skipped. */
export function timesheetTotal(shifts: Shift[], hourlyRate = 0) {
  if (!within(hourlyRate, 0, 1e9)) throw new Error("Enter an hourly rate of 0 or more.");
  const rows = shifts.map((shift) =>
    shift.start && shift.end ? shiftMinutes(shift.start, shift.end, shift.breakMinutes ?? 0) : null,
  );
  const minutes = rows.reduce<number>((sum, row) => sum + (row ?? 0), 0);
  return {
    rows,
    minutes,
    decimalHours: Math.round((minutes / 60) * 100) / 100,
    pay: cents((minutes / 60) * hourlyRate),
    filled: rows.filter((row) => row !== null).length,
  };
}
/** 450 becomes "7 h 30 min". */
export function hoursLabel(minutes: number): string {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}
