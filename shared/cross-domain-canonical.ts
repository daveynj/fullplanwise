// Public library lessons whose original lives on speakwithdave.com.
//
// Dave publishes these same lessons as sample-lesson pages on speakwithdave.com. Bing's Webmaster
// Guidelines (read 29 Nov 2026) say "Publishing the same or substantially similar content across
// multiple URLs reduces confidence", and that sitemaps should "List only canonical URLs". Dave owns
// both sites and decided on 29 Nov 2026 that the speakwithdave.com copies are the originals.
//
// So for these lessons PlanWise ESL:
// - points <link rel="canonical">, og:url and twitter:url at the speakwithdave.com page
//   (server prerender and client SEO head), and the LearningResource `url` too;
// - keeps the page indexable (a cross-domain canonical consolidates signals; noindex would not);
// - leaves the page out of its sitemap and the IndexNow resubmit list.
//
// Keyed by lesson id (the PlanWise lesson id, `planwiseId` in the speakwithdave.com repo's
// src/content/lessons/<slug>.json), not by slug, because public slugs can change.
// Each pair was checked live on 29 Nov 2026 (same lesson id, same title and reading).

import { TUTOR_SITE } from './tutor-link';

export const CROSS_DOMAIN_CANONICALS: Readonly<Record<number, string>> = Object.freeze({
  1935: `${TUTOR_SITE}/free-lessons/business-small-talk-in-english`,
  1900: `${TUTOR_SITE}/free-lessons/explaining-a-technical-problem-in-english`,
  1899: `${TUTOR_SITE}/free-lessons/handling-price-objections-in-english`,
  1932: `${TUTOR_SITE}/free-lessons/how-to-disagree-diplomatically`,
  1902: `${TUTOR_SITE}/free-lessons/keep-a-conversation-going-in-english`,
  1897: `${TUTOR_SITE}/free-lessons/patient-handover-english`,
  1898: `${TUTOR_SITE}/free-lessons/presenting-monthly-results-in-english`,
  1934: `${TUTOR_SITE}/free-lessons/pros-and-cons-of-international-aid`,
  1936: `${TUTOR_SITE}/free-lessons/stop-translating-in-your-head`,
  1901: `${TUTOR_SITE}/free-lessons/understanding-contracts-in-plain-english`,
  1921: `${TUTOR_SITE}/free-lessons/vocabulary-to-talk-about-films`,
  1920: `${TUTOR_SITE}/free-lessons/words-to-describe-a-leader`,
  1933: `${TUTOR_SITE}/free-lessons/words-to-describe-inequality`,
});

/** The speakwithdave.com original for this lesson, or null when PlanWise's own page is canonical. */
export function crossDomainCanonicalFor(lessonId: number | null | undefined): string | null {
  if (typeof lessonId !== 'number') return null;
  return Object.prototype.hasOwnProperty.call(CROSS_DOMAIN_CANONICALS, lessonId)
    ? CROSS_DOMAIN_CANONICALS[lessonId]
    : null;
}

/** False for lessons whose canonical is on another domain: sitemaps list only canonical URLs. */
export function isSelfCanonicalLesson(lesson: { id: number }): boolean {
  return crossDomainCanonicalFor(lesson.id) === null;
}
