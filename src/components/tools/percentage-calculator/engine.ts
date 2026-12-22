export type PercentageMode = "of" | "portion" | "change" | "increase" | "decrease";
export function calculatePercentage(mode: PercentageMode, a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error("Enter valid finite numbers.");
  let result: number;
  switch (mode) {
    case "of":
      result = (a / 100) * b;
      break;
    case "portion":
      if (b === 0) throw new Error("The total cannot be zero.");
      result = (a / b) * 100;
      break;
    case "change":
      if (a === 0) throw new Error("Percentage change from zero is undefined.");
      result = ((b - a) / Math.abs(a)) * 100;
      break;
    case "increase":
      result = a * (1 + b / 100);
      break;
    case "decrease":
      result = a * (1 - b / 100);
      break;
  }
  if (!Number.isFinite(result)) throw new Error("These numbers are too large to calculate.");
  return Object.is(result, -0) ? 0 : result;
}
export function percentageExplanation(mode: PercentageMode, a: number, b: number): string {
  switch (mode) {
    case "of":
      return `${a} ÷ 100 × ${b}`;
    case "portion":
      return `${a} ÷ ${b} × 100`;
    case "change":
      return `(${b} − ${a}) ÷ |${a}| × 100`;
    case "increase":
      return `${a} × (1 + ${b} ÷ 100)`;
    case "decrease":
      return `${a} × (1 − ${b} ÷ 100)`;
  }
}
