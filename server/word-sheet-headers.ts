import { lessonPublicMetadata } from '@shared/lesson-public-metadata';

type SheetLesson = {
  id: number;
  title: string;
  cefrLevel: string;
  content: unknown;
  publicSlug?: string | null;
  publicLevel?: string | null;
  isPublic?: boolean | null;
};

type HeaderSetter = { setHeader(name: string, value: string): unknown };

/**
 * Headers for the word sheet downloads (PDF and ?format=html): never indexed
 * in their own right, and for public lessons they name the lesson page as the
 * canonical page. robots.txt still allows the URLs so crawlers can read these.
 */
export function applyWordSheetHeaders(res: HeaderSetter, lesson: SheetLesson): void {
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!lesson.isPublic) return;
  const { canonicalUrl } = lessonPublicMetadata(lesson);
  // Header values must be plain ASCII without angle brackets or line breaks.
  if (/^https:\/\/[\x21-\x7e]+$/.test(canonicalUrl) && !/[<>]/.test(canonicalUrl)) {
    res.setHeader('Link', `<${canonicalUrl}>; rel="canonical"`);
  }
}
