import { tryDecodeLessonContent } from "./lesson-content";

/**
 * Reading a lesson's words (pure, used by the server's memory note and by the
 * "lesson ready" screen): the lesson's own new words, its reading text, and
 * where a student's earlier words come back in that reading.
 */

function sectionsOf(content: unknown): any[] {
  const decoded = tryDecodeLessonContent(content) as { sections?: unknown } | null;
  return Array.isArray(decoded?.sections) ? (decoded!.sections as any[]) : [];
}

/** The lesson's own target words. */
export function targetWordsOf(content: unknown): string[] {
  const vocab = sectionsOf(content).find((s) => s && s.type === "vocabulary");
  const words = Array.isArray(vocab?.words) ? vocab.words : [];
  return words
    .map((w: any) => (typeof w?.term === "string" ? w.term : typeof w?.word === "string" ? w.word : ""))
    .map((t: string) => t.trim())
    .filter(Boolean);
}

/** The reading's paragraphs, in order. */
export function readingParagraphsOf(content: unknown): string[] {
  const reading = sectionsOf(content).find((s) => s && s.type === "reading");
  return Array.isArray(reading?.paragraphs) ? reading.paragraphs.filter((p: unknown): p is string => typeof p === "string") : [];
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type WordKind = "new" | "known";

export interface MarkedText {
  text: string;
  /** Set when this piece is one of the lesson's new words or one the student met before. */
  kind?: WordKind;
}

/**
 * Splits text into plain pieces and whole-word matches of the given words.
 * A word in both lists counts as new (it is being taught in this lesson).
 */
export function markWords(text: string, newWords: string[], knownWords: string[]): MarkedText[] {
  const kindOf = new Map<string, WordKind>();
  for (const w of knownWords) if (w.trim()) kindOf.set(w.trim().toLowerCase(), "known");
  for (const w of newWords) if (w.trim()) kindOf.set(w.trim().toLowerCase(), "new");
  if (kindOf.size === 0) return text ? [{ text }] : [];

  // Longest first, so "settle in" wins over "settle".
  const alternatives = [...kindOf.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|");
  // No lookbehind: older Safari can't parse it. The leading group is the
  // character before the word (or the start of the text).
  const pattern = new RegExp(`(^|[^A-Za-z])(${alternatives})(?![A-Za-z])`, "gi");
  const parts: MarkedText[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const start = (match.index ?? 0) + match[1].length;
    if (start > last) parts.push({ text: text.slice(last, start) });
    parts.push({ text: match[2], kind: kindOf.get(match[2].toLowerCase()) });
    last = start + match[2].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

export interface EarlierWordsInReading {
  /** Earlier words that appear in the reading, in the order they first appear. */
  words: string[];
  /** Up to `limit` sentences from the reading that contain one, marked up. */
  sentences: MarkedText[][];
}

/** Where words the student met before come back in this lesson's reading. */
export function earlierWordsInReading(content: unknown, knownWords: string[], limit = 2): EarlierWordsInReading {
  const newWords = targetWordsOf(content);
  const words: string[] = [];
  const sentences: MarkedText[][] = [];
  for (const paragraph of readingParagraphsOf(content)) {
    for (const sentence of paragraph.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) ?? []) {
      const parts = markWords(sentence.trim(), newWords, knownWords);
      const known = parts.filter((p) => p.kind === "known").map((p) => p.text.toLowerCase());
      if (known.length === 0) continue;
      for (const w of known) if (!words.includes(w)) words.push(w);
      if (sentences.length < limit) sentences.push(parts);
    }
  }
  return { words, sentences };
}
