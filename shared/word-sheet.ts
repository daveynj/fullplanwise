/**
 * The free printable word sheet offered on every public library lesson
 * (GET /api/lessons/:id/pdf, with ?format=html for the editable version).
 * One set of words for the server HTML (server/lesson-prerender.ts) and the
 * React lesson page, so readers and crawlers see the same thing.
 *
 * What the sheet really contains is set by server/services/pdf-generator.service.ts:
 * for each target word of the lesson's vocabulary section: part of speech,
 * pronunciation, definition, example sentences, word family, common
 * collocations, usage notes and a semantic map (synonyms, antonyms, related
 * ideas, contexts, associated words). It is A4 portrait.
 */

export const wordSheetLinkText = 'Download the printable word sheet (PDF or HTML)';
export const wordSheetPdfLabel = 'PDF';
export const wordSheetHtmlLabel = 'HTML';

/** The clause used in the lesson summary sentence. */
export const wordSheetSummaryClause = 'a printable PDF word sheet is included';

export function wordSheetPdfPath(lessonId: number): string {
  return `/api/lessons/${lessonId}/pdf`;
}

export function wordSheetHtmlPath(lessonId: number): string {
  return `/api/lessons/${lessonId}/pdf?format=html`;
}

/**
 * How many target words the sheet lists: the same words the PDF route uses
 * (the first vocabulary section). Zero means the route has no sheet to give.
 */
export function wordSheetWordCount(content: unknown): number {
  const sections = (content as { sections?: unknown } | null | undefined)?.sections;
  if (!Array.isArray(sections)) return 0;
  const vocabulary = sections.find((s) => s && (s as { type?: unknown }).type === 'vocabulary') as { words?: unknown } | undefined;
  return Array.isArray(vocabulary?.words) ? vocabulary.words.length : 0;
}

/** One factual sentence about the sheet. The count comes from the lesson, never a fixed number. */
export function wordSheetSentence(wordCount: number): string {
  const words = wordCount === 1 ? 'the 1 target word' : `the ${wordCount} target words`;
  return `The word sheet covers ${words} of this lesson, each with its part of speech, definition and example sentences, plus pronunciation, word family, collocations, usage notes and synonyms and antonyms where the lesson has them. It is free, needs no login and prints on A4.`;
}

export const wordSheetHtmlSentence = 'The HTML version is editable and works offline.';
