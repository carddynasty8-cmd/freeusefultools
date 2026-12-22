export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  count: number;
}
export const DEFAULT_PASSWORD: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  digits: true,
  symbols: true,
  excludeSimilar: false,
  count: 1,
};
export function secureIndex(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 0x100000000)
    throw new Error("Invalid random range.");
  const cutoff = 0x100000000 - (0x100000000 % max),
    buffer = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0]!;
  } while (value >= cutoff);
  return value % max;
}
export function generatePasswords(o: PasswordOptions): string[] {
  if (
    !Number.isInteger(o.length) ||
    o.length < 8 ||
    o.length > 64 ||
    !Number.isInteger(o.count) ||
    o.count < 1 ||
    o.count > 10
  )
    throw new Error("Use 8–64 characters and 1–10 passwords.");
  const groups = [
    o.uppercase ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "",
    o.lowercase ? "abcdefghijklmnopqrstuvwxyz" : "",
    o.digits ? "0123456789" : "",
    o.symbols ? "!@#$%^&*()-_=+[]{};:,.?" : "",
  ]
    .map((g) => (o.excludeSimilar ? g.replace(/[Il1O0o]/g, "") : g))
    .filter(Boolean);
  if (!groups.length) throw new Error("Select at least one character type.");
  const pool = groups.join("");
  return Array.from({ length: o.count }, () => {
    const chars = groups.map((g) => g[secureIndex(g.length)]!);
    while (chars.length < o.length) chars.push(pool[secureIndex(pool.length)]!);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureIndex(i + 1),
        value = chars[i]!;
      chars[i] = chars[j]!;
      chars[j] = value;
    }
    return chars.join("");
  });
}
