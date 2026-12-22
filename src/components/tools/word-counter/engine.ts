export function countText(text: string) {
  const graphemes = Array.from(
      new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text),
      (s) => s.segment,
    ),
    words = Array.from(new Intl.Segmenter("en", { granularity: "word" }).segment(text)).filter(
      (s) => s.isWordLike,
    ).length;
  const sentences = text.split(/[.!?。！？]+/u).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  const paragraphs = text.trim()
    ? text
        .trim()
        .split(/\n\s*\n/)
        .filter((s) => s.trim()).length
    : 0;
  return {
    words,
    characters: graphemes.length,
    charactersNoSpaces: graphemes.filter((s) => !/\s/u.test(s)).length,
    sentences,
    paragraphs,
    readingSeconds: Math.ceil((words / 200) * 60),
    speakingSeconds: Math.ceil((words / 130) * 60),
  };
}
export function timeLabel(seconds: number): string {
  if (seconds === 0) return "0 seconds";
  if (seconds < 60) return `${seconds} seconds`;
  return `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
}
export function limitRemaining(count: number, limit: number): number | undefined {
  return Number.isInteger(limit) && limit > 0 ? limit - count : undefined;
}
