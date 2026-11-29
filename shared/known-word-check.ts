import { targetWordsOf } from "./lesson-words";
import { EXPRESSIONS_SECTION_TYPE, expressionItemsOf } from "./lesson-expressions";
import { tryDecodeLessonContent } from "./lesson-content";

/**
 * Pure: does a new lesson teach again a word the student already knows?
 *
 * A lesson made for a student is given the words they already know, and the
 * prompt asks for new ones. This checks what came back. A lesson word counts
 * as a repeat of a known word when the two are the same word, ignoring
 * capitals, punctuation and spacing, or when one is a regular English form of
 * the other:
 *
 * - plurals and third person: deadline / deadlines, box / boxes, city / cities,
 *   "deal with" / "deals with";
 * - past and -ing forms: negotiate / negotiated / negotiating, stop / stopped,
 *   study / studied / studying, lie / lying;
 * - comparatives and superlatives where the ending is clear: happy / happier /
 *   happiest, cheap / cheapest, big / biggest.
 *
 * It is deliberately cautious, because a false match makes the lesson maker
 * replace a good word for no reason. So it never cuts a word down to a stem
 * and compares stems ("process" never matches "pro"). Instead a form only
 * counts when the shorter word really makes it by a regular rule. Plain "-er"
 * is left out on purpose: it mostly makes a different word (manage / manager,
 * teach / teacher, flow / flower, let / letter), and so is "-e" + "-st" (hone /
 * honest, mode / modest). Words of one or two letters
 * only match themselves, and so do a few words whose plural-looking form is a
 * different word (new / news, good / goods). Irregular forms (go / went) are
 * not matched.
 */

/** Words that only ever match themselves: their regular-looking forms are different words. */
const EXACT_ONLY = new Set([
  "news",
  "means",
  "goods",
  "arms",
  "glasses",
  "savings",
  "belongings",
  "surroundings",
  "earnings",
  "manners",
  "customs",
  "outskirts",
  "premises",
  "species",
  "series",
  "evening",
]);

/** A leading word dropped when the rest is a single word: "to negotiate", "a deadline". */
const LEADING_WORDS = new Set(["to", "a", "an", "the"]);

const isVowel = (c: string | undefined) => c !== undefined && "aeiou".includes(c);

/**
 * Text as words are compared: lower case, without ** marks, bracketed notes
 * like "(n.)", quote marks or other punctuation, hyphens read as spaces, and
 * single spaces.
 */
export function normaliseWord(text: string): string {
  return text
    .toLowerCase()
    .replace(/\*\*/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[‘’`´']/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/[-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The words of a term as they are compared, without a leading "to" or article. */
function tokensOf(text: string): string[] {
  const tokens = normaliseWord(text).split(" ").filter(Boolean);
  return tokens.length === 2 && LEADING_WORDS.has(tokens[0]) ? tokens.slice(1) : tokens;
}

/** Only plain English words of three letters or more take regular forms here. */
function takesForms(word: string): boolean {
  return word.length >= 3 && /^[a-z]+$/.test(word) && !EXACT_ONLY.has(word);
}

/** Consonant, vowel, consonant at the end (stop, travel), where -ed and -ing may double the last letter. */
function endsConsonantVowelConsonant(word: string): boolean {
  const [a, b, c] = word.slice(-3);
  return word.length >= 3 && !isVowel(a) && isVowel(b) && !isVowel(c) && !"wxy".includes(c);
}

/** The regular forms a word makes: plural or third person, past, -ing, and safe comparatives. */
export function regularFormsOf(word: string): Set<string> {
  const forms = new Set<string>();
  if (!takesForms(word)) return forms;
  forms.add(`${word}s`);
  if (/(s|x|z|ch|sh|o)$/.test(word)) forms.add(`${word}es`);

  if (/[^aeiou]y$/.test(word)) {
    const stem = word.slice(0, -1);
    for (const ending of ["ies", "ied", "ier", "iest"]) forms.add(stem + ending);
    forms.add(`${word}ing`);
    return forms;
  }

  if (word.endsWith("e")) {
    // see / seed and fee / feed are different words; agree / agreed and free / freed are not.
    if (!(word.endsWith("ee") && word.length <= 3)) forms.add(`${word}d`);
    if (word.endsWith("ie")) forms.add(`${word.slice(0, -2)}ying`);
    else if (/(ee|ye|oe)$/.test(word)) forms.add(`${word}ing`);
    else forms.add(`${word.slice(0, -1)}ing`);
    // No "-st" here: hone / honest, mode / modest and fore / forest are different words.
    return forms;
  }

  const plain = ["ed", "ing", "est"];
  if (endsConsonantVowelConsonant(word)) {
    const doubled = word + word[word.length - 1];
    for (const ending of plain) forms.add(doubled + ending);
    // A three-letter word always doubles (hop / hopping, never hoping);
    // a longer one may not (visit / visited, open / opened).
    if (word.length === 3) return forms;
  }
  for (const ending of plain) forms.add(word + ending);
  return forms;
}

/**
 * The word itself and every shorter word that makes it by a regular rule:
 * "negotiating" gives negotiate, "studies" gives study, "hopping" gives hop.
 */
function baseFormsOf(word: string): Set<string> {
  const bases = new Set([word]);
  if (!takesForms(word)) return bases;

  const candidates: string[] = [];
  const strip = (ending: string) => (word.endsWith(ending) ? word.slice(0, -ending.length) : undefined);
  const undouble = (stem: string | undefined) =>
    stem && stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2] ? stem.slice(0, -1) : undefined;

  for (const ending of ["ies", "ied", "ier", "iest"]) {
    const stem = strip(ending);
    if (stem) candidates.push(`${stem}y`);
  }
  for (const ending of ["s", "es", "d", "ed", "est", "ing"]) {
    const stem = strip(ending);
    if (!stem) continue;
    candidates.push(stem);
    if (ending === "ing" || ending === "ed" || ending === "est") {
      candidates.push(`${stem}e`);
      const single = undouble(stem);
      if (single) candidates.push(single);
    }
  }
  const lying = strip("ying");
  if (lying) candidates.push(`${lying}ie`);

  for (const candidate of candidates) {
    if (candidate !== word && regularFormsOf(candidate).has(word)) bases.add(candidate);
  }
  return bases;
}

function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const basesOfA = baseFormsOf(a);
  for (const base of baseFormsOf(b)) if (basesOfA.has(base)) return true;
  return false;
}

/**
 * Whether two words or phrases are the same, allowing regular forms of each
 * word: "deal with" matches "deals with", "negotiating" matches "negotiate".
 * Phrases must have the same number of words.
 */
export function isSameWord(a: string, b: string): boolean {
  const left = tokensOf(a);
  const right = tokensOf(b);
  if (!left.length || left.length !== right.length) return false;
  return left.every((token, i) => sameWord(token, right[i]));
}

export interface KnownWordLeak {
  /** The lesson's word, as the lesson writes it. */
  word: string;
  /** The word the student already knows that it repeats, as their list writes it. */
  known: string;
}

/** The lesson words that repeat a known word, each once, in the lesson's order. */
export function findKnownWordLeaks(lessonWords: string[], knownWords: string[]): KnownWordLeak[] {
  const known = knownWords.filter((word) => typeof word === "string" && normaliseWord(word));
  const exact = new Map(known.map((word) => [tokensOf(word).join(" "), word]));
  const leaks: KnownWordLeak[] = [];
  const seen = new Set<string>();
  for (const word of lessonWords) {
    if (typeof word !== "string") continue;
    const key = tokensOf(word).join(" ");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const match = exact.get(key) ?? known.find((candidate) => isSameWord(word, candidate));
    if (match) leaks.push({ word: word.trim(), known: match });
  }
  return leaks;
}

/** The words a lesson teaches: its five target words and, when it has the section, its idioms and phrasal verbs. */
export function lessonWordsToCheck(content: unknown): { vocabulary: string[]; expressions: string[] } {
  const decoded = tryDecodeLessonContent(content) as { sections?: unknown } | null;
  const sections = Array.isArray(decoded?.sections) ? (decoded!.sections as any[]) : [];
  const expressions = sections.find((s) => s && s.type === EXPRESSIONS_SECTION_TYPE);
  return {
    vocabulary: targetWordsOf(decoded),
    expressions: expressions ? expressionItemsOf(expressions).map((item) => item.expression) : [],
  };
}

export interface LessonKnownWordLeaks {
  vocabulary: KnownWordLeak[];
  expressions: KnownWordLeak[];
}

/** Where a lesson teaches a known word again: in its target words and in its idioms and phrasal verbs. */
export function knownWordLeaksIn(content: unknown, knownWords: string[]): LessonKnownWordLeaks {
  const words = lessonWordsToCheck(content);
  return {
    vocabulary: findKnownWordLeaks(words.vocabulary, knownWords),
    expressions: findKnownWordLeaks(words.expressions, knownWords),
  };
}

export interface KnownWordCheckResult {
  /** How many known words the lesson was checked against. */
  knownWords: number;
  /** How many lesson words repeat a known word (target words plus idioms and phrasal verbs). */
  leaks: number;
  /** Those lesson words, as the lesson writes them. */
  words: string[];
}

/**
 * Measures a finished lesson against the student's known words. Measure only:
 * the lesson is not changed. Null when there are no known words to check.
 */
export function measureKnownWords(content: unknown, knownWords: string[]): KnownWordCheckResult | null {
  const known = knownWords.filter((word) => typeof word === "string" && word.trim().length > 0);
  if (!known.length) return null;
  const leaks = knownWordLeaksIn(content, known);
  const all = [...leaks.vocabulary, ...leaks.expressions];
  return { knownWords: known.length, leaks: all.length, words: all.map((leak) => leak.word) };
}
