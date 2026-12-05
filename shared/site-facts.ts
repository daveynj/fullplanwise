/**
 * The facts about PlanWise ESL that appear on public pages, in structured
 * data and in /llms.txt. Search engines and AI assistants compare these
 * across pages, so they must say the same thing everywhere: change them here,
 * and a test checks that public/llms.txt agrees.
 */
export const siteFacts = {
  brand: 'PlanWise ESL',
  /** Older or informal spellings, listed in structured data so they are recognised as the same product. */
  alternateNames: ['PlanWise', 'PlanwiseESL', 'Plan Wise ESL', 'Planwise ESL'],
  url: 'https://planwiseesl.com',
  founder: 'Dave Jackson',
  // Dave, 29 Nov 2026: "both English teacher and tech founder" (mostly pivoting to tech for the English teaching and
  // learning market). Matches speakwithdave.com's "British English teacher".
  founderRole: 'British English teacher and tech founder of PlanWise ESL',
  /** Dave's own tutoring site, where his background and student reviews live. */
  founderSite: 'https://speakwithdave.com',
  /** Price of the Unlimited plan (monthly and yearly). */
  price: '$19.99',
  priceValue: '19.99',
  currency: 'USD',
  pricePeriod: 'month',
  yearlyPrice: '$199',
  yearlyPriceValue: '199',
  yearlyPricePeriod: 'year',
  yearlySavingsText: '2 months free',
  /** Length of the free trial new accounts get (server/storage.ts createUser). */
  trialDays: 14,
  /** Lessons a trial or free account can make in 24 hours (server/daily-generation-limit.ts DEFAULT_FREE_DAILY_LIMIT). */
  freeDailyLessons: 25,
  /** How long a lesson usually takes to generate. Pictures follow about a minute later, while the lesson is already open. */
  generationTime: '1–2 minutes',
  levels: 'A1–C2',
  email: 'dave@planwiseesl.com',
  /** What every PlanWise ESL lesson is: mirrored in public/llms.txt so pages and AI summaries stay in step. */
  lessonFocus: 'topic-based conversation lessons that teach vocabulary',
  /**
   * A floor for the number of free public lessons, used in copy as "190+" or
   * "over 190". The library pages show the live count. Raise this when the
   * library passes the next round number; a test checks every page agrees.
   */
  freeLessonCount: 190,
} as const;

export const trustpilotProfileUrl = 'https://www.trustpilot.com/review/planwiseesl.com';
/** Footer link label for the Trustpilot profile (React and server-rendered footers). */
export const trustpilotLinkLabel = 'PlanWise ESL on Trustpilot';

/**
 * Homepage "What tutors say" block. Each quote must match the Trustpilot
 * review word for word (the omission in the second is marked with " ... ")
 * and must be removed if the reviewer deletes their review. Reviewers stay
 * anonymous. Never add a score or Review/AggregateRating structured data.
 */
export const trustpilotQuotes = [
  {
    text: 'This website saves me so much time creating interesting lessons for my students. The lessons are complete with open-ended questions, vocabulary, reading, and comprehension.',
    attribution: 'Online English tutor, United States, Trustpilot review',
  },
  {
    text: 'This site is brilliant, and very adaptable to individual students. ... The lessons are generated very quickly and good that you can choose the level you want.',
    attribution: 'Online English tutor, United Kingdom, Trustpilot review, December 2026',
  },
] as const;
export const trustpilotSummaryText = '2 reviews on Trustpilot, both 5 stars';
export const tutorsSayHeading = 'What tutors say';

/** One shared line for every page that names Cambly, Preply or italki. */
export const platformDisclaimer = 'PlanWise ESL is not affiliated with or endorsed by Cambly, Preply or italki. Those names belong to their respective owners.';
/** Platform names that trigger the disclaimer when a page names them. */
export const platformNames = ['Cambly', 'Preply', 'italki'] as const;

export const freeLessonsText = `${siteFacts.freeLessonCount}+`;

/**
 * Where the use rights (freeLessonUseRights, below) are explained on the
 * library hub. The structured data of every public lesson links here.
 */
export const freeLessonUseRightsSection = {
  id: 'free-to-use',
  heading: 'Using the free lessons',
  path: '/esl-lessons#free-to-use',
} as const;

/**
 * Use rights, shown near the top of every free library lesson page (server
 * HTML and React page). Never shown on teacher-private lessons or student pages.
 */
export const freeLessonUseRights =
  "Free to screen-share, print and teach with your paying one-to-one students, and to share the link with other teachers. Please don't resell or republish it.";

/** Cancelling block on /pricing (marketing-pages.ts, rendered by the prerender and the React page). */
export const cancellingHeading = 'Cancelling';
export const cancellingText =
  'Cancel anytime from your account; you keep access until the end of the period you paid for. The 14-day trial needs no card, so nothing is charged unless you subscribe. We do not refund past periods.';

/** Real public profiles representing the PlanWise ESL organisation. */
export const organizationSameAs = [
  'https://x.com/PlanwiseESL',
  // Independent review listings: they tell search engines and AI that this
  // "PlanWise" is the ESL product (many other products share the name).
  'https://www.g2.com/products/planwise-esl/reviews',
  'https://www.capterra.com/p/10296345/PlanWise-ESL/',
  trustpilotProfileUrl,
  // Crunchbase company profile (checked live 29 Nov 2026).
  'https://www.crunchbase.com/organization/planwise-esl',
] as const;

/** Real public profiles representing founder Dave Jackson. */
export const founderSameAs = [
  siteFacts.founderSite,
  'https://x.com/DaveTeacher1',
  'https://www.youtube.com/@EnglishteacherDave',
  'https://www.crunchbase.com/person/dave-jackson-49a4',
] as const;

/**
 * The founder as structured data (schema.org Person), from his own site
 * speakwithdave.com/about. Used everywhere PlanWise names its founder, so
 * search engines and AI assistants connect the same person across sites.
 */
export const founderPerson = {
  '@type': 'Person',
  // The same @id as the Person on speakwithdave.com, so both sites describe one person, not two.
  '@id': `${siteFacts.founderSite}/#dave`,
  name: siteFacts.founder,
  jobTitle: siteFacts.founderRole,
  url: siteFacts.founderSite,
  sameAs: [...founderSameAs],
  nationality: 'British',
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Southampton' },
  hasCredential: [
    { '@type': 'EducationalOccupationalCredential', name: '120-hour TEFL certificate (Teaching English as a Foreign Language)' },
    { '@type': 'EducationalOccupationalCredential', name: 'BA Business Administration, University of Southampton' },
  ],
  knowsAbout: ['Teaching English as a foreign language', 'One-to-one English conversation lessons', 'Business English', 'CEFR'],
} as const;

export const trialText = `${siteFacts.trialDays}-day free trial`;
/** What a trial or free account can make, for copy: never call the trial "unlimited". */
export const trialLessonsText = `up to ${siteFacts.freeDailyLessons} lessons a day`;
export const priceText = `${siteFacts.price}/${siteFacts.pricePeriod}`;

/**
 * Founder's 15-minute walkthrough call link for teachers who want help.
 * Teacher-only chrome: never render on public pages, library lessons,
 * class mode, presenter, fullscreen, print, or the student's own page.
 */
export const FOUNDER_WALKTHROUGH_CALL_URL =
  'https://calendly.com/daveynj113/planwiseesl-walkthrough-with-dave-15-min';

export const yearlyPriceText = `${siteFacts.yearlyPrice}/${siteFacts.yearlyPricePeriod}`;
export const yearlyMonthlyEquivalent = Number(siteFacts.yearlyPriceValue) / 12;
export const yearlyMonthlyEquivalentText = `~$${yearlyMonthlyEquivalent.toFixed(2)}/${siteFacts.pricePeriod}`;
