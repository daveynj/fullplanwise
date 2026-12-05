/**
 * Answer guides: short, practical pages (/guides/...) that answer one
 * question an online one-to-one English tutor asks. They use the same page
 * model and template as the other guides (shared/guides.ts); only the text
 * lives in shared/answer-pages-data.ts, written by
 * scripts/answer-pages/md-to-guide.mjs from reviewed markdown drafts.
 *
 * The text uses {{price}}, {{yearlyPrice}}, {{trial}}, {{generationTime}} and
 * {{freeLessonCount}}, filled in here from shared/site-facts.ts so the facts
 * cannot drift from the rest of the site.
 */
import type { MarketingPage, MarketingSection, MarketingFaq, TeacherNote } from './marketing-pages';
import { siteFacts, trialText } from './site-facts';
import { answerPageData } from './answer-pages-data';

/**
 * The date these guides were published and last changed (YYYY-MM-DD). One
 * fixed value, not "today": change it by hand when the text of a guide
 * changes. It feeds the byline, datePublished, dateModified and the sitemap.
 */
export const ANSWER_PAGES_DATE = '2026-12-05';

export interface AnswerPageData {
  path: string;
  title: string;
  description: string;
  navLabel: string;
  h1: string;
  /** The direct answer, shown first. */
  intro: string[];
  sections: MarketingSection[];
  faq: MarketingFaq[];
  /** Optional first-hand note from Dave's own lessons. Leave out until he has written one. */
  teacherNote?: TeacherNote;
}

const facts: Record<string, string> = {
  price: siteFacts.price,
  yearlyPrice: siteFacts.yearlyPrice,
  trial: trialText,
  generationTime: siteFacts.generationTime,
  freeLessonCount: String(siteFacts.freeLessonCount),
};

/** Fills the {{...}} placeholders in every string of a value. */
function fill(value: unknown): any {
  if (typeof value === 'string') {
    return value.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
      if (!(key in facts)) throw new Error(`Unknown site fact {{${key}}} in an answer page`);
      return facts[key];
    });
  }
  if (Array.isArray(value)) return value.map(fill);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)]));
  }
  return value;
}

const byline = { author: siteFacts.brand, published: ANSWER_PAGES_DATE };

export const answerPages: MarketingPage[] = answerPageData.map((entry) => {
  const data = fill(entry) as AnswerPageData;
  return {
    ...data,
    eyebrow: 'Guide',
    byline,
    cta: {
      heading: `Make your next lesson in ${siteFacts.generationTime}`,
      text: `${siteFacts.brand} makes a complete, ready-to-teach lesson for a named student. [Browse the free library](/esl-lessons), or try it yourself: the ${trialText} needs no credit card.`,
      label: 'Try PlanWise ESL Free',
      href: '/auth?register=true',
    },
    schemaType: 'Article' as const,
    updated: data.teacherNote && data.teacherNote.date > ANSWER_PAGES_DATE ? data.teacherNote.date : ANSWER_PAGES_DATE,
  };
});
