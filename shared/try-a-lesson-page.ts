/**
 * The "Try a lesson" door: /try-a-lesson.
 *
 * A visitor with no login picks a CEFR level and a topic and gets the closest
 * lesson from the free public library: its warm-up questions and five key
 * words, then a way into the full lesson. No AI runs; the server only matches
 * (server/try-a-lesson.ts). This file holds the page copy (read by the React
 * page, the crawler HTML, the sitemap and llms-full.txt through
 * shared/marketing-pages.ts) and the small types the page and the server share.
 */
import type { MarketingPage } from './marketing-pages';
import { siteFacts, freeLessonsText, trialText } from './site-facts';
import { PUBLIC_LESSON_TAGS, type PublicLessonTag } from './public-lesson-tags';

const { brand, generationTime } = siteFacts;

export const TRY_DOOR_PATH = '/try-a-lesson';
/** Tags the links that leave this page (utm_source), so sign-ups can be traced back to it. */
export const TRY_DOOR_SOURCE = 'tryDoor';
export const TRY_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export const TRY_TOPIC_MAX_LENGTH = 60;
export const TRY_KEY_WORDS = 5;

const chipTags: PublicLessonTag[] = ['travel', 'work', 'money', 'health', 'food', 'technology', 'relationships', 'culture'];
/** Topic buttons: the label is shown, the keyword is what is matched. */
export const TRY_TOPIC_CHIPS: { label: string; topic: string }[] = chipTags.map((tag) => ({
  label: PUBLIC_LESSON_TAGS[tag],
  topic: tag,
}));

/** One library lesson as the door shows it. Only public, already-visible fields. */
export interface TryLesson {
  id: number;
  title: string;
  level: string;
  /** The lesson's public address. */
  path: string;
  warmUp: string[];
  keyWords: string[];
  /** False when no lesson at the asked level fitted and a nearby level was used. */
  exactLevel: boolean;
}

export interface TryLessonResult {
  level: string;
  /** "topic": the keyword fitted. "nearest": it did not, so these are the closest lessons for the level. */
  matched: 'topic' | 'nearest';
  results: TryLesson[];
}

/** The address of a library lesson as opened from this page (tagged for analytics). */
export function tryDoorLessonHref(path: string): string {
  return `${path}?utm_source=${TRY_DOOR_SOURCE}`;
}

export const tryDoorHonestLine =
  `From our free library. To make one for your own student's name and level, sign up free: custom lessons then need the ${trialText} or a subscription.`;

export const tryALessonPage: MarketingPage = {
  path: TRY_DOOR_PATH,
  title: `Try a Free ESL Lesson, No Login | ${brand}`,
  description:
    'Pick a level and a topic and open a free, ready-to-teach ESL lesson in one minute: warm-up questions, five key words and the full lesson. No login.',
  navLabel: 'Try a lesson',
  eyebrow: 'Try it first',
  h1: 'For online tutors: try a lesson in one minute',
  intro: [
    `Pick a CEFR level and a topic. You get the closest ready-to-teach lesson from our free library of ${freeLessonsText} lessons: the warm-up questions, the five key words and the whole lesson to open and teach. No login, no card.`,
    'Built for one-to-one online tutors, including those who teach on Preply, italki and Cambly.',
  ],
  sections: [
    {
      heading: 'How it works',
      bullets: [
        '**Choose a level**, A1 to C2.',
        '**Type a topic** or tap one of the topic buttons.',
        '**See the lesson:** its warm-up questions and five key words, with a button to open the full lesson.',
      ],
    },
    {
      heading: 'Teaching it to a regular student?',
      paragraphs: [
        'Press "Save to my student" (free) and the lesson goes on that student\'s page. After class, press "We did this" and its words join their list, so the next lesson can build on them. Making a lesson for your own student\'s name and level is done inside your account: see [how it works](/how-it-works).',
        'Prefer to browse? The whole [free lesson library](/esl-lessons) is open, level by level.',
      ],
    },
  ],
  faq: [
    {
      question: 'Do I need to sign up to try a lesson?',
      answer: 'No. Choose a level and a topic and the lesson opens straight away, with no login and no card.',
    },
    {
      question: 'Is this lesson made for me just now?',
      answer: `No. The page finds the closest match among the lessons already in the free library. Nothing new is created when you search.`,
    },
    {
      question: 'Can I use the lesson with my students?',
      answer: 'Yes. You may teach, screen-share and print the free lessons with your students, with a credit to PlanWise ESL.',
    },
  ],
  cta: {
    heading: 'Make the next lesson for your own student',
    text: `Type a first name, pick a level and a topic: a finished lesson in ${generationTime}. Start with a ${trialText}, no card.`,
    label: 'Start Your Free Trial',
    href: `/auth?register=true&source=${TRY_DOOR_SOURCE}`,
  },
  schemaType: 'WebPage',
  updated: '2026-12-04',
};
