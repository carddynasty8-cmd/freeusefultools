export type Mood = "Classic" | "Modern" | "Elegant" | "Bold" | "Friendly";
export const MOODS: Mood[] = ["Classic", "Modern", "Elegant", "Bold", "Friendly"];
export interface Pairing {
  heading: string;
  headingWeight: number;
  headingFallback: "serif" | "sans-serif";
  body: string;
  bodyFallback: "serif" | "sans-serif";
  mood: Mood;
  note: string;
}
const p = (
  heading: string,
  headingWeight: number,
  headingFallback: Pairing["headingFallback"],
  body: string,
  bodyFallback: Pairing["bodyFallback"],
  mood: Mood,
  note: string,
): Pairing => ({ heading, headingWeight, headingFallback, body, bodyFallback, mood, note });
/** Hand-picked pairs of open-source fonts. Not generated. */
export const PAIRINGS: Pairing[] = [
  p(
    "Playfair Display",
    700,
    "serif",
    "Source Sans 3",
    "sans-serif",
    "Elegant",
    "High-contrast serif headings with a calm, readable sans.",
  ),
  p(
    "Montserrat",
    700,
    "sans-serif",
    "Merriweather",
    "serif",
    "Modern",
    "Geometric headings over a sturdy reading serif.",
  ),
  p(
    "Oswald",
    600,
    "sans-serif",
    "Open Sans",
    "sans-serif",
    "Bold",
    "Condensed, punchy headings with a neutral body.",
  ),
  p(
    "Lora",
    700,
    "serif",
    "Roboto",
    "sans-serif",
    "Classic",
    "Bookish headings with a familiar, clean body.",
  ),
  p(
    "Poppins",
    700,
    "sans-serif",
    "Inter",
    "sans-serif",
    "Modern",
    "Rounded geometric headings with a screen-first body.",
  ),
  p(
    "Raleway",
    700,
    "sans-serif",
    "Lato",
    "sans-serif",
    "Modern",
    "Light, airy headings paired with a warm sans.",
  ),
  p(
    "Bebas Neue",
    400,
    "sans-serif",
    "Montserrat",
    "sans-serif",
    "Bold",
    "All-caps poster headings with a geometric body.",
  ),
  p(
    "DM Serif Display",
    400,
    "serif",
    "DM Sans",
    "sans-serif",
    "Elegant",
    "A matched serif and sans from the same family.",
  ),
  p(
    "Space Grotesk",
    700,
    "sans-serif",
    "Inter",
    "sans-serif",
    "Modern",
    "Quirky tech headings with a neutral body.",
  ),
  p(
    "Libre Baskerville",
    700,
    "serif",
    "Source Sans 3",
    "sans-serif",
    "Classic",
    "Traditional headings with a quiet modern sans.",
  ),
  p(
    "Quicksand",
    700,
    "sans-serif",
    "Nunito",
    "sans-serif",
    "Friendly",
    "Soft, rounded letters throughout.",
  ),
  p(
    "Abril Fatface",
    400,
    "serif",
    "Poppins",
    "sans-serif",
    "Bold",
    "Heavy display headings with a simple body.",
  ),
  p(
    "Cormorant Garamond",
    700,
    "serif",
    "Montserrat",
    "sans-serif",
    "Elegant",
    "Delicate headings with a confident sans.",
  ),
  p(
    "Archivo Black",
    400,
    "sans-serif",
    "Roboto",
    "sans-serif",
    "Bold",
    "Dense, loud headings with an everyday body.",
  ),
  p(
    "Merriweather",
    700,
    "serif",
    "Open Sans",
    "sans-serif",
    "Classic",
    "A dependable serif and sans for long reads.",
  ),
  p(
    "Fredoka",
    600,
    "sans-serif",
    "Nunito",
    "sans-serif",
    "Friendly",
    "Playful headings with a gentle body.",
  ),
  p(
    "Comfortaa",
    700,
    "sans-serif",
    "Lato",
    "sans-serif",
    "Friendly",
    "Rounded display headings with a warm body.",
  ),
];
/** One stylesheet request for the given pairs; each family lists its weights once, ascending. */
export function fontsUrl(pairings: Pairing[]): string {
  const weights = new Map<string, Set<number>>();
  const add = (family: string, weight: number) =>
    weights.set(family, (weights.get(family) ?? new Set<number>()).add(weight));
  for (const pair of pairings) {
    add(pair.heading, pair.headingWeight);
    add(pair.body, 400);
  }
  const families = [...weights].map(
    ([family, set]) =>
      `family=${family.replace(/ /g, "+")}:wght@${[...set].sort((a, b) => a - b).join(";")}`,
  );
  return `https://fonts.googleapis.com/css2?${families.join("&")}&display=swap`;
}
export function pairingCss(pair: Pairing): string {
  return `h1, h2, h3 {\n  font-family: "${pair.heading}", ${pair.headingFallback};\n  font-weight: ${pair.headingWeight};\n}\nbody {\n  font-family: "${pair.body}", ${pair.bodyFallback};\n  font-weight: 400;\n}`;
}
export function pairingLink(pair: Pairing): string {
  return `<link rel="stylesheet" href="${fontsUrl([pair]).replace(/&/g, "&amp;")}">`;
}
