/** Pure maths for the discount, date and time zone tools. */

const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

// ───────────── Discount and sales tax ─────────────
export interface DiscountInput {
  price: number;
  /** Percent off, 0–100. */
  discount: number;
  /** A second percent off, taken from the already reduced price. */
  extraDiscount?: number;
  /** Sales tax percent added after the discounts. */
  tax?: number;
  quantity?: number;
}
export function discountTotals(input: DiscountInput) {
  const { price, discount, extraDiscount = 0, tax = 0, quantity = 1 } = input;
  if (!Number.isFinite(price) || price < 0 || price > 1e12) throw new Error("Enter a price of 0 or more.");
  for (const value of [discount, extraDiscount])
    if (!Number.isFinite(value) || value < 0 || value > 100)
      throw new Error("Enter a discount from 0 to 100 percent.");
  if (!Number.isFinite(tax) || tax < 0 || tax > 100) throw new Error("Enter a tax from 0 to 100 percent.");
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000)
    throw new Error("Enter a whole quantity from 1 to 100000.");
  const original = cents(price * quantity);
  const afterDiscount = cents(original * (1 - discount / 100) * (1 - extraDiscount / 100));
  const saved = cents(original - afterDiscount);
  const taxAmount = cents((afterDiscount * tax) / 100);
  return {
    original,
    saved,
    afterDiscount,
    taxAmount,
    total: cents(afterDiscount + taxAmount),
    /** The two discounts expressed as one percentage. */
    effectiveDiscount: original ? cents((saved / original) * 100) : 0,
  };
}
export const money = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ───────────── Dates ─────────────
interface Day {
  y: number;
  m: number;
  d: number;
}
const DAY = 86_400_000;
const utc = (day: Day) => Date.UTC(day.y, day.m - 1, day.d);
const fromUtc = (time: number): Day => {
  const date = new Date(time);
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
};
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export function parseDay(value: string): Day {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const day = match ? { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) } : null;
  if (!day || day.y < 1 || day.m < 1 || day.m > 12 || day.d < 1 || day.d > daysInMonth(day.y, day.m))
    throw new Error("Choose a valid date.");
  return day;
}
export const isoDay = (day: Day) =>
  `${String(day.y).padStart(4, "0")}-${String(day.m).padStart(2, "0")}-${String(day.d).padStart(2, "0")}`;
/** Today's date on the visitor's own calendar. */
export function localToday(now = new Date()): string {
  return isoDay({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
}
export interface DateDifference {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weeks: number;
  extraDays: number;
  weekdays: number;
  weekendDays: number;
  /** True when the second date is before the first; the result is still positive. */
  reversed: boolean;
}
/** Calendar time between two dates. `includeEnd` counts the last day as a full day. */
export function dateDifference(first: string, second: string, includeEnd = false): DateDifference {
  let start = parseDay(first),
    end = parseDay(second);
  const reversed = utc(end) < utc(start);
  if (reversed) [start, end] = [end, start];
  if (includeEnd) end = fromUtc(utc(end) + DAY);
  // Whole months are counted from the start date, with the day held to the
  // month's length (31 January plus one month is the last day of February).
  const plusMonths = (count: number): Day => {
    const index = start.y * 12 + (start.m - 1) + count;
    const y = Math.floor(index / 12),
      m = (index % 12) + 1;
    return { y, m, d: Math.min(start.d, daysInMonth(y, m)) };
  };
  let wholeMonths = (end.y - start.y) * 12 + (end.m - start.m);
  if (utc(plusMonths(wholeMonths)) > utc(end)) wholeMonths--;
  const years = Math.floor(wholeMonths / 12),
    months = wholeMonths % 12,
    days = Math.round((utc(end) - utc(plusMonths(wholeMonths))) / DAY);
  const totalDays = Math.round((utc(end) - utc(start)) / DAY);
  // Whole weeks hold five weekdays; only the leftover days need checking one by one.
  let weekdays = Math.floor(totalDays / 7) * 5;
  const startWeekday = new Date(utc(start)).getUTCDay();
  for (let i = 0; i < totalDays % 7; i++) {
    const weekday = (startWeekday + i) % 7;
    if (weekday !== 0 && weekday !== 6) weekdays++;
  }
  return {
    years,
    months,
    days,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    extraDays: totalDays % 7,
    weekdays,
    weekendDays: totalDays - weekdays,
    reversed,
  };
}
/** Age on a date, and how many days until the next birthday (0 on the birthday). */
export function ageOn(birth: string, on: string) {
  const born = parseDay(birth),
    day = parseDay(on);
  if (utc(born) > utc(day)) throw new Error("The date of birth must be on or before the other date.");
  const age = dateDifference(birth, on);
  const birthdayIn = (year: number): Day => ({
    y: year,
    m: born.m,
    d: Math.min(born.d, daysInMonth(year, born.m)),
  });
  let next = birthdayIn(day.y);
  if (utc(next) < utc(day)) next = birthdayIn(day.y + 1);
  return {
    years: age.years,
    months: age.months,
    days: age.days,
    totalDays: age.totalDays,
    totalWeeks: age.weeks,
    totalMonths: age.years * 12 + age.months,
    nextBirthdayIn: Math.round((utc(next) - utc(day)) / DAY),
    nextBirthday: isoDay(next),
  };
}
export function longDate(value: string): string {
  return new Date(utc(parseDay(value))).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

// ───────────── Time zones ─────────────
export const CITIES: { zone: string; label: string }[] = [
  { zone: "Pacific/Honolulu", label: "Honolulu" },
  { zone: "America/Anchorage", label: "Anchorage" },
  { zone: "America/Los_Angeles", label: "Los Angeles" },
  { zone: "America/Vancouver", label: "Vancouver" },
  { zone: "America/Denver", label: "Denver" },
  { zone: "America/Phoenix", label: "Phoenix" },
  { zone: "America/Chicago", label: "Chicago" },
  { zone: "America/Mexico_City", label: "Mexico City" },
  { zone: "America/New_York", label: "New York" },
  { zone: "America/Toronto", label: "Toronto" },
  { zone: "America/Bogota", label: "Bogotá" },
  { zone: "America/Lima", label: "Lima" },
  { zone: "America/Santiago", label: "Santiago" },
  { zone: "America/Sao_Paulo", label: "São Paulo" },
  { zone: "America/Argentina/Buenos_Aires", label: "Buenos Aires" },
  { zone: "UTC", label: "UTC" },
  { zone: "Europe/London", label: "London" },
  { zone: "Europe/Dublin", label: "Dublin" },
  { zone: "Europe/Lisbon", label: "Lisbon" },
  { zone: "Africa/Lagos", label: "Lagos" },
  { zone: "Europe/Paris", label: "Paris" },
  { zone: "Europe/Madrid", label: "Madrid" },
  { zone: "Europe/Berlin", label: "Berlin" },
  { zone: "Europe/Rome", label: "Rome" },
  { zone: "Europe/Amsterdam", label: "Amsterdam" },
  { zone: "Europe/Stockholm", label: "Stockholm" },
  { zone: "Europe/Warsaw", label: "Warsaw" },
  { zone: "Africa/Cairo", label: "Cairo" },
  { zone: "Africa/Johannesburg", label: "Johannesburg" },
  { zone: "Europe/Athens", label: "Athens" },
  { zone: "Europe/Kyiv", label: "Kyiv" },
  { zone: "Europe/Istanbul", label: "Istanbul" },
  { zone: "Africa/Nairobi", label: "Nairobi" },
  { zone: "Asia/Riyadh", label: "Riyadh" },
  { zone: "Asia/Tehran", label: "Tehran" },
  { zone: "Asia/Dubai", label: "Dubai" },
  { zone: "Asia/Karachi", label: "Karachi" },
  { zone: "Asia/Kolkata", label: "Mumbai / Delhi" },
  { zone: "Asia/Dhaka", label: "Dhaka" },
  { zone: "Asia/Bangkok", label: "Bangkok" },
  { zone: "Asia/Jakarta", label: "Jakarta" },
  { zone: "Asia/Singapore", label: "Singapore" },
  { zone: "Asia/Hong_Kong", label: "Hong Kong" },
  { zone: "Asia/Shanghai", label: "Beijing / Shanghai" },
  { zone: "Asia/Manila", label: "Manila" },
  { zone: "Australia/Perth", label: "Perth" },
  { zone: "Asia/Seoul", label: "Seoul" },
  { zone: "Asia/Tokyo", label: "Tokyo" },
  { zone: "Australia/Sydney", label: "Sydney" },
  { zone: "Pacific/Auckland", label: "Auckland" },
];
export const DEFAULT_COMPARE = ["America/New_York", "Europe/London", "Asia/Dubai", "Asia/Tokyo"];
function wallParts(instant: number, zone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { y: get("year"), m: get("month"), d: get("day"), hour: get("hour") % 24, minute: get("minute") };
}
/** Minutes a zone is ahead of UTC at a moment (negative when behind). */
export function zoneOffset(instant: number, zone: string): number {
  const p = wallParts(instant, zone);
  const minute = Math.floor(instant / 60000) * 60000;
  return Math.round((Date.UTC(p.y, p.m - 1, p.d, p.hour, p.minute) - minute) / 60000);
}
/** The moment a clock in `zone` shows this date and time. */
export function wallTimeToInstant(date: string, time: string, zone: string): number {
  const day = parseDay(date);
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  const hour = Number(match?.[1]),
    minute = Number(match?.[2]);
  if (!match || hour > 23 || minute > 59) throw new Error("Choose a valid time.");
  const guess = Date.UTC(day.y, day.m - 1, day.d, hour, minute);
  let instant = guess - zoneOffset(guess, zone) * 60000;
  // Around a clock change the first offset can be an hour out; one more pass settles it.
  const settled = guess - zoneOffset(instant, zone) * 60000;
  if (settled !== instant) instant = settled;
  return instant;
}
export function offsetLabel(minutes: number): string {
  if (!minutes) return "UTC";
  const size = Math.abs(minutes);
  const rest = size % 60;
  return `UTC${minutes < 0 ? "−" : "+"}${Math.floor(size / 60)}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}
export function clockLabel(hour: number, minute: number, twelveHour: boolean): string {
  const mm = String(minute).padStart(2, "0");
  if (!twelveHour) return `${String(hour).padStart(2, "0")}:${mm}`;
  return `${hour % 12 || 12}:${mm} ${hour < 12 ? "AM" : "PM"}`;
}
export interface ZoneTime {
  zone: string;
  time: string;
  date: string;
  /** Days ahead of (+1) or behind (−1) the starting date. */
  dayShift: number;
  offset: string;
  /** 9:00 up to 17:00 on a weekday. */
  working: boolean;
}
export function timeInZone(instant: number, zone: string, fromDate: string, twelveHour = true): ZoneTime {
  const p = wallParts(instant, zone);
  const date = isoDay(p);
  const weekday = new Date(utc(p)).getUTCDay();
  return {
    zone,
    time: clockLabel(p.hour, p.minute, twelveHour),
    date,
    dayShift: Math.round((utc(p) - utc(parseDay(fromDate))) / DAY),
    offset: offsetLabel(zoneOffset(instant, zone)),
    working: weekday !== 0 && weekday !== 6 && p.hour >= 9 && p.hour < 17,
  };
}

// ───────────── Tip and bill split ─────────────
export type TipRounding = "none" | "total" | "share";
export interface TipInput {
  bill: number;
  /** Tip as a percentage of the bill. */
  tip: number;
  people?: number;
  /** Round the total, or each person's share, up to a whole amount. */
  rounding?: TipRounding;
}
export function tipTotals(input: TipInput) {
  const { bill, tip, people = 1, rounding = "none" } = input;
  if (!Number.isFinite(bill) || bill < 0 || bill > 1e9) throw new Error("Enter a bill of 0 or more.");
  if (!Number.isFinite(tip) || tip < 0 || tip > 100) throw new Error("Enter a tip from 0 to 100 percent.");
  if (!Number.isInteger(people) || people < 1 || people > 100)
    throw new Error("Enter a whole number of people from 1 to 100.");
  const amount = cents(bill);
  let total = cents(amount + cents((amount * tip) / 100));
  if (rounding === "total") total = Math.ceil(total - 1e-9);
  // Shares are rounded up to the next cent so together they always cover the bill.
  let share = Math.ceil(cents((total / people) * 100) - 1e-9) / 100;
  if (rounding === "share") {
    share = Math.ceil(share - 1e-9);
    total = share * people;
  }
  const tipAmount = cents(total - amount);
  return {
    bill: amount,
    tipAmount,
    total,
    share,
    tipShare: cents(tipAmount / people),
    /** The tip actually paid after rounding, as a percentage of the bill. */
    effectiveTip: amount ? cents((tipAmount / amount) * 100) : 0,
  };
}
