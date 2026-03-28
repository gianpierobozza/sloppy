export function normalizeRawJoke(value: string): string {
  let normalized = value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\r?\n+/g, " ")
    .replace(/^assistant:\s*/i, "")
    .replace(/^joke:\s*/i, "")
    .replace(/^output:\s*/i, "")
    .replace(/^[-*]\s+/, "")
    .replace(/^\d+\.\s+/, "")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  normalized = stripWrappingQuotes(normalized);
  normalized = removeDanglingDoubleQuotes(normalized);

  return normalized.trim();
}

export function stripWrappingQuotes(value: string): string {
  return value.replace(/^["'`]+|["'`]+$/g, "");
}

export function removeDanglingDoubleQuotes(value: string): string {
  const quoteCount = value.match(/"/g)?.length ?? 0;

  if (quoteCount % 2 === 1) {
    return value.replace(/"/g, "");
  }

  return value;
}

export function finalizeSentence(value: string): string {
  let normalized = value
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/^[-*]\s+/, "")
    .trim();

  normalized = stripWrappingQuotes(normalized);
  normalized = removeDanglingDoubleQuotes(normalized);
  normalized = normalized.replace(/[!?]+$/, ".");
  normalized = normalized.replace(/\.+$/, ".");

  if (!normalized.endsWith(".")) {
    normalized = `${normalized.replace(/[;:,]+$/, "")}.`;
  }

  return normalized.trim();
}

export function getWordCount(value: string): number {
  return value.split(/\s+/).filter(Boolean).length;
}

export function normalizeForComparison(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
