export type UnitGroup = "length" | "weight" | "temperature" | "area" | "volume" | "speed";
interface Unit {
  id: string;
  name: string;
  factor: number;
}
const units = (entries: [string, string, number][]): Unit[] =>
  entries.map(([id, name, factor]) => ({ id, name, factor }));
export const UNIT_GROUPS: Record<UnitGroup, { name: string; units: Unit[] }> = {
  length: {
    name: "Length",
    units: units([
      ["m", "Meters", 1],
      ["cm", "Centimeters", 0.01],
      ["mm", "Millimeters", 0.001],
      ["km", "Kilometers", 1000],
      ["in", "Inches", 0.0254],
      ["ft", "Feet", 0.3048],
      ["yd", "Yards", 0.9144],
      ["mi", "Miles", 1609.344],
    ]),
  },
  weight: {
    name: "Weight / mass",
    units: units([
      ["kg", "Kilograms", 1],
      ["g", "Grams", 0.001],
      ["mg", "Milligrams", 0.000001],
      ["lb", "Pounds", 0.45359237],
      ["oz", "Ounces", 0.028349523125],
      ["t", "Metric tonnes", 1000],
    ]),
  },
  temperature: {
    name: "Temperature",
    units: units([
      ["c", "Celsius", 1],
      ["f", "Fahrenheit", 1],
      ["k", "Kelvin", 1],
    ]),
  },
  area: {
    name: "Area",
    units: units([
      ["m2", "Square meters", 1],
      ["cm2", "Square centimeters", 0.0001],
      ["km2", "Square kilometers", 1e6],
      ["ft2", "Square feet", 0.09290304],
      ["acre", "Acres", 4046.8564224],
      ["ha", "Hectares", 10000],
    ]),
  },
  volume: {
    name: "Volume",
    units: units([
      ["l", "Liters", 1],
      ["ml", "Milliliters", 0.001],
      ["m3", "Cubic meters", 1000],
      ["gal", "US gallons", 3.785411784],
      ["qt", "US quarts", 0.946352946],
      ["cup", "US cups", 0.2365882365],
      ["floz", "US fluid ounces", 0.0295735295625],
    ]),
  },
  speed: {
    name: "Speed",
    units: units([
      ["ms", "Meters per second", 1],
      ["kmh", "Kilometers per hour", 1 / 3.6],
      ["mph", "Miles per hour", 0.44704],
      ["kn", "Knots", 0.5144444444444445],
    ]),
  },
};
export function convertUnit(value: number, group: UnitGroup, from: string, to: string): number {
  if (!Number.isFinite(value)) throw new Error("Enter a valid finite number.");
  const source = UNIT_GROUPS[group].units.find((u) => u.id === from),
    target = UNIT_GROUPS[group].units.find((u) => u.id === to);
  if (!source || !target) throw new Error("Choose units from the same category.");
  let result: number;
  if (group === "temperature") {
    const c = from === "c" ? value : from === "f" ? ((value - 32) * 5) / 9 : value - 273.15;
    result = to === "c" ? c : to === "f" ? (c * 9) / 5 + 32 : c + 273.15;
  } else result = (value * source.factor) / target.factor;
  if (!Number.isFinite(result)) throw new Error("This number is too large to convert.");
  return Object.is(result, -0) ? 0 : result;
}
