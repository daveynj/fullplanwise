/**
 * Public information pages (how it works, about, pricing, comparisons).
 *
 * Like shared/homepage-content.ts, this is the single source for both the
 * React page (client/src/pages/marketing-page.tsx) and the crawler-readable
 * HTML (server/marketing-prerender.ts), so what search engines and AI
 * assistants read always matches what visitors see.
 *
 * Text supports two inline marks: **bold** and [link text](/path).
 * Every claim must be true of the product today; lesson numbers come from
 * the lesson prompt (server/services/lesson-prompt.ts).
 */
import { siteFacts, trialText, trialLessonsText, priceText, yearlyPriceText, cancellingHeading, cancellingText, platformDisclaimer, platformNames } from './site-facts';
import { cefrLevelsGuide, planConversationLessonGuide, topicsByLevelGuide, personaliseGuide, freeAdultLessonsGuide, freeB1LessonsGuide, christmasNewYearGuide, thirtyMinuteLessonGuide, englishAsAHobbyGuide, guidesIndex } from './guides';
import { answerPages } from './answer-pages';
import { icpPages } from './icp-pages';
import { comparisonPages } from './comparison-pages';
import { studentExperiencePage } from './student-experience-page';
import { tryALessonPage } from './try-a-lesson-page';
import { legalPages } from './legal-pages';

export interface MarketingTable {
  headers: string[];
  rows: string[][];
}

export interface MarketingVerdict {
  heading: string;
  text: string;
}

export interface MarketingWorkflowProof {
  planwiseTitle: string;
  planwiseSteps: string[];
  competitorTitle: string;
  competitorSteps: string[];
}

export interface MarketingSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  /** A numbered list. With howTo set, the steps are also published as HowTo structured data. */
  steps?: string[];
  howTo?: boolean;
  table?: MarketingTable;
  /** Paragraphs shown after the list and table. */
  after?: string[];
  workflowProof?: MarketingWorkflowProof;
}

export interface MarketingFaq {
  question: string;
  answer: string;
}

export interface MarketingPage {
  path: string;
  /** <title> and social title. */
  title: string;
  /** Meta description, 160 characters at most. */
  description: string;
  /** Short name for breadcrumbs and navigation. */
  navLabel: string;
  h1: string;
  /** Short line above the H1. */
  eyebrow: string;
  intro: string[];
  /** Answer-first summary block placed directly above the detailed sections for visitors and AI extraction. */
  verdict?: MarketingVerdict;
  sections: MarketingSection[];
  faq?: MarketingFaq[];
  references?: string[];
  /** Small print shown at the end of the page. */
  disclaimer?: string;
  cta: { heading: string; text: string; label: string; href: string };
  schemaType: 'WebPage' | 'AboutPage' | 'Article';
  /** For guides: who wrote it and when it was first published (YYYY-MM-DD). */
  byline?: { author: string; published: string; note?: string };
  /** Optional short first-hand note from the founder's own lessons (plain text). Shown after the intro. */
  teacherNote?: TeacherNote;
  /** Last meaningful content change (YYYY-MM-DD), used for the sitemap and dateModified. */
  updated: string;
}

export interface TeacherNote {
  text: string;
  /** YYYY-MM-DD */
  date: string;
}

export const TEACHER_NOTE_HEADING = "From Dave's own lessons";
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function isRealDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
}

export const TEACHER_NOTE_MAX_CHARS = 400;

/** Returns a list of problems with a teacher note (empty when it is fine). `today` is YYYY-MM-DD. */
export function validateTeacherNote(note: TeacherNote, today: string): string[] {
  const errors: string[] = [];
  if (!isRealDate(note.date)) errors.push('date is not a real YYYY-MM-DD date');
  else if (note.date > today) errors.push('date is in the future');
  if (!note.text || !note.text.trim()) errors.push('text is empty');
  else if (note.text.length > TEACHER_NOTE_MAX_CHARS) errors.push(`text is over ${TEACHER_NOTE_MAX_CHARS} characters`);
  return errors;
}

/** "Dave Jackson, British English teacher, 5 December 2026" for a teacher note's YYYY-MM-DD date. */
export function teacherNoteAttribution(date: string): string {
  if (!isRealDate(date)) throw new Error(`Invalid teacher note date: ${date}`);
  const [y, m, d] = date.split('-').map(Number);
  return `${siteFacts.founder}, British English teacher, ${d} ${MONTHS[m - 1]} ${y}`;
}

const { brand, generationTime } = siteFacts;

const trialCta = {
  label: 'Start Your Free Trial',
  href: '/auth?register=true',
};

const howItWorks: MarketingPage = {
  path: '/how-it-works',
  title: `How ${brand} Works: What You Click, and the Research Behind It`,
  description:
    `Name your student, teach the lesson, press "We did this": their next lesson uses their word list. Then the research behind each lesson stage.`,
  navLabel: 'How It Works',
  eyebrow: 'How it works',
  h1: 'How PlanWise ESL works, and the research behind every lesson',
  intro: [
    `First, what you click. Then every stage of a lesson, how ${brand} sets the CEFR level, and the research behind them.`,
  ],
  sections: [
    {
      heading: 'What you click',
      bullets: [
        '**1. Name your student.** Type their first name, pick their level (A1–C2) and a topic they care about. Add anything about them to the topic, e.g. “Advances in AI. She’s 16 and studies computing at school”: the lesson is written around it. A complete lesson is ready in 1–2 minutes.',
        '**2. Teach it.** Screen-share the lesson on Zoom, Preply or italki, or open the presenter with 30-, 45- and 60-minute routes.',
        '**3. Press "We did this".** The lesson’s five words join that student’s word list.',
        '**4. Make their next lesson.** It uses that student’s word list: it avoids re-teaching those words, and can bring earlier ones back where they fit naturally.',
        '**5. Send them their page.** One tap gives the student a private page with no login: their lessons, their words, spaced flashcards and a word sheet PDF.',
      ],
      paragraphs: [
        'See it with one sample student: [four lessons in a row, open with no sign-up](/compare/student-memory-proof).',
      ],
    },
    {
      heading: 'Inside every lesson',
      paragraphs: [
        `A ${brand} lesson is not generic worksheet material or a random mix of activities. Every lesson follows the same sequence, and each stage is there because second-language research shows it helps students retain and use new language.`,
        `In short: **warm-up vocabulary recall, five deeply pre-taught words (pronunciation, levelled definition, examples, word families, usage notes and pictures), a levelled reading in context, recall flashcards and synonyms/antonyms, targeted practice (quiz, beginner-friendly tiered sentence frames, fill-in-the-blanks and sentence unscramble), deep target-vocabulary discussion, earlier words reused in later lessons where they fit naturally, a private learner page and a downloadable word sheet PDF.**`,
      ],
    },
    {
      heading: '1. Warm-up: recall existing vocabulary around the subject',
      paragraphs: [
        'Every lesson opens with warm-up discussion questions on the topic. They get the student speaking from the first minute and activate the vocabulary and ideas they already know about the subject before any new words are introduced.',
        '**Why:** readers understand far more when relevant background knowledge and known vocabulary are switched on before they read (Carrell & Eisterhold, 1983). In a one-to-one class, opening with conversation also lowers anxiety and lets the teacher gauge what the student can already say.',
      ],
    },
    {
      heading: '2. Pre-teach five key words with full lexical grounding',
      paragraphs: [
        'Next, the lesson introduces **five target words**. Each word comes with its **part of speech, pronunciation guide, a definition written in simpler words than the word itself, example sentences at the student’s level, word families, usage notes and a picture**. That gives the student a strong grounding before they ever meet the word in a text.',
        '**Why:** learners need to know roughly 95–98% of the words in a text to read it comfortably (Hu & Nation, 2000; Laufer & Ravenhorst-Kalovski, 2010). Teaching the key words first—together with word families and practical usage notes—builds depth of vocabulary knowledge (Nation, 2013), while pairing each word with an image gives the learner two memory pathways (Paivio, 1986).',
      ],
    },
    {
      heading: '3. Levelled reading and comprehension in context',
      paragraphs: [
        'The reading is five paragraphs long and uses each target word in natural context, with context clues. The AI is asked to keep new words to a small share of the text, so most of it is familiar. Five comprehension questions follow—one per target word—to check understanding in context rather than trivial detail recall. The table shows the targets the AI is given for each level. The level is the AI’s judgement, guided by CEFR descriptors, not a measured word count.',
        '**Why:** learners acquire language from comprehensible input that stretches them slightly (Krashen, 1982). Seeing every target word in meaningful prose, after meeting it on its card, deepens contextual understanding and provides the repeated encounters vocabulary acquisition requires (Webb, 2007).',
      ],
      table: {
        headers: ['Level', 'Reading length', 'Definitions written in', 'Reading style'],
        rows: [
          ['A1 Beginner', '80–120 words', 'The 500 most common English words, under 8 words', 'Very simple sentences of 6–8 words about concrete, everyday things'],
          ['A2 Elementary', '100–150 words', 'The 1,000 most common words, under 10 words', 'Simple sentences of 8–10 words with and, but, because'],
          ['B1 Intermediate', '120–180 words', 'A2 words plus common B1 words, under 12 words', 'Sentences of 10–12 words with opinions and reasons'],
          ['B2 Upper intermediate', '150–220 words', 'B1 words, under 15 words', 'Like a magazine feature, with more than one point of view'],
          ['C1 Advanced', '180–250 words', 'Plain English, under 20 words, always easier than the word', 'Quality long-form magazine style, with idiom and implied meaning'],
          ['C2 Proficient', '180–250 words', 'Natural English, under 20 words, showing how the word differs from close synonyms', 'Subtle and idiomatic, as a skilled native writer would write'],
        ],
      },
    },
    {
      heading: '4. Active recall flashcards and semantic maps (synonyms & antonyms)',
      paragraphs: [
        'After the reading, the student moves into interactive **flashcards**: they see the word, recall its meaning from memory before flipping the card, and create their own original sentence. Right below each card, a **semantic map** explores **synonyms, antonyms, related concepts, common contexts and associated words**.',
        '**Why:** actively retrieving a meaning from memory—and producing an original sentence with it—strengthens retention far more than rereading a list (Roediger & Karpicke, 2006; Swain, 1985). Mapping synonyms, antonyms and related concepts connects the new word into the student’s wider mental lexicon so they truly understand how and when to use it (Nation, 2013).',
      ],
    },
    {
      heading: '5. Guided practice: quiz, sentence frames, fill-in-the-blanks and sentence unscramble',
      paragraphs: [
        'Once the student has a firm grasp of the vocabulary, four focused practice stages lock in accuracy, word order and recall:',
      ],
      bullets: [
        '**Quiz:** a five-question check that brings every target word back in fresh scenarios.',
        '**Tiered sentence frames (especially helpful for beginners):** three useful speaking functions, each scaffolded at three levels of support (**emerging, developing and expanding**) with model answers so hesitant or lower-level students can express complex ideas without freezing (Wood, Bruner & Ross, 1976).',
        '**Fill in the blanks (cloze):** a paragraph using all five target words in a shuffled order so the student must choose by meaning rather than position.',
        '**Sentence unscramble:** natural sentences containing the target vocabulary for the student to put back in order, reinforcing word order and collocation.',
      ],
    },
    {
      heading: '6. Deep discussion using the target vocabulary',
      paragraphs: [
        'The lesson finishes with five open **deep discussion** questions, each with a short context and a picture. The questions are designed to get the student talking deeply about the subject while actively deploying the lesson’s target vocabulary.',
        '**Why:** negotiating meaning in real conversation—expressing opinions, explaining reasons, clarifying and reformulating—is where receptive knowledge turns into fluent spoken English (Long, 1996). In one-to-one classes, this is where the richest speaking happens.',
      ],
    },
    {
      heading: '7. Optional: idioms and phrasal verbs from the reading (A2 and up)',
      paragraphs: [
        'From A2 up, a lesson can add three or four phrasal verbs, idioms or everyday expressions drawn directly from its own reading, each with its meaning, an example, a tip on common mistakes and a speaking prompt.',
        '**Why:** fluent speakers rely heavily on ready-made chunks of language (Wray, 2002), and learning them from a text the student has just read gives them immediate context to anchor to (Boers & Lindstromberg, 2009).',
      ],
    },
    {
      heading: '8. Across lessons: word tracking, learner dashboard, custom student lessons & study PDF',
      paragraphs: [
        'Research shows learners usually need around ten meaningful encounters with a word across time before it sticks (Webb, 2007; Nation, 2013). One isolated worksheet cannot do that, so PlanWise ESL extends the method beyond a single class:',
      ],
      bullets: [
        '**Natural vocabulary reuse:** new lessons ask the AI to avoid words the student has already met or has planned, and pass their previous vocabulary to lesson generation so earlier words reappear in future readings and questions **only when they fit the new topic naturally and relevantly** (never forced awkwardly). Pressing "We did this" adds the lesson’s words to their record.',
        '**Private learner dashboard:** every student gets a zero-login personal page containing all their finished lessons, a preview of the next lesson, their cumulative word list, and spaced flashcards where harder words return sooner (Cepeda et al., 2006).',
        '**Students can create custom lessons on any subject:** from their dashboard, students suggest topics for the next class—and on Unlimited they can generate custom lessons themselves on any topic they care about at their own CEFR level, saved straight into their teacher’s library.',
        '**Printable Vocabulary Review study PDF:** every lesson (including free public lessons with no login) downloads as clean, print-ready HTML to save as a PDF with phonetic pronunciation, 4 examples per word, word families, common collocations, usage notes and 5-part semantic maps. See a real breakdown on our [Student Experience page](/student-experience).',
      ],
    },
    {
      heading: 'A balanced lesson: the four strands',
      paragraphs: [
        'Paul Nation argues that a well-balanced language course gives roughly equal weight to four strands: meaning-focused input, meaning-focused output, language-focused learning and fluency development (Nation, 2007). Every PlanWise ESL lesson covers the first three directly—the reading (input), sentence frames and deep discussion (output), and vocabulary cards, semantic maps, gap-fill, sentence unscramble and idioms (language-focused learning). Fluency development stays with the teacher. Between classes, the student’s word list, flashcards and word sheet give them more encounters with each word.',
      ],
    },
    {
      heading: 'Checked by code before the teacher sees it',
      paragraphs: [
        'Code checks every new lesson before it is saved: verifying usable vocabulary cards, tiered sentence frames, comprehension, quiz, discussion questions, and a gap-fill whose every blank has a valid answer. A broken exercise in the middle of a class costs a tutor trust.',
      ],
    },
    {
      heading: 'What PlanWise ESL does not do',
      paragraphs: [
        'It does not replace the teacher. You guide the conversation, listen for natural errors, and build the relationship with your student. PlanWise ESL does the hours of structured pedagogical preparation in 1–2 minutes, whether you teach on Cambly, Preply or italki, run an independent tutoring practice, or manage a small to medium language school.',
      ],
    },
  ],
  faq: [
    {
      question: `Is ${brand} based on research?`,
      answer: `Yes. Every ${brand} lesson follows an explicit, research-backed sequence: warm-up vocabulary recall, deep pre-teaching (pronunciation, levelled definition, examples, word families, usage notes and pictures) so the reading holds fewer surprises, comprehensible input in context, active recall flashcards and semantic maps (synonyms/antonyms), guided practice (quiz, tiered sentence frames, fill-in-the-blanks, sentence unscramble), deep target-vocabulary discussion, and later lessons that avoid re-teaching those words and reuse earlier ones where they fit naturally.`,
    },
    {
      question: `How is ${brand} different from generic pre-made ESL lesson libraries?`,
      answer: `Pre-made ESL libraries offer fixed catalogues of generic lessons that do not adapt to your student’s exact topic or track what they have already learned. ${brand} builds a custom, CEFR-levelled lesson on any subject in ${generationTime} using the full pedagogical sequence above, uses that student’s word list to avoid re-teaching words they already know, reuses earlier words where they fit naturally, lets students create custom lessons on any subject, and includes a learner dashboard and complete vocabulary study PDF.`,
    },
    {
      question: `How many new words does a ${brand} lesson teach?`,
      answer: 'Five target words per lesson. Each appears in the warm-up, pre-teaching cards (with word families and usage notes), the reading, recall flashcards, semantic maps (synonyms and antonyms), comprehension, gap-fill, sentence unscramble, quiz and deep discussion. When you press "We did this", it joins that student’s word list, and later lessons avoid teaching it again as a new word.',
    },
    {
      question: `Are ${brand} lessons CEFR-aligned?`,
      answer: 'You choose the level, from A1 to C2, and the AI writes the reading length, sentence style and definitions to the targets in the table on this page, guided by CEFR descriptors. The level is the AI’s judgement, not a measured word count, so look over a lesson before you teach it. The lesson’s structure and answers are checked by code before it is saved.',
    },
    {
      question: 'Does it work for Cambly, Preply and italki tutors, freelance teachers and language schools?',
      answer: 'Yes. Lessons are built for online tutors on Cambly, Preply and italki, independent freelance English teachers, and small to medium language schools teaching one-to-one or small-group teenage and adult classes.',
    },
  ],
  references: [
    'Boers, F., & Lindstromberg, S. (2009). Optimizing a Lexical Approach to Instructed Second Language Acquisition. Palgrave Macmillan.',
    'Carrell, P. L., & Eisterhold, J. C. (1983). Schema theory and ESL reading pedagogy. TESOL Quarterly, 17(4), 553–573.',
    'Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354–380.',
    'Council of Europe (2020). Common European Framework of Reference for Languages: Learning, Teaching, Assessment – Companion Volume. Council of Europe Publishing.',
    'Hu, M., & Nation, I. S. P. (2000). Unknown vocabulary density and reading comprehension. Reading in a Foreign Language, 13(1), 403–430.',
    'Krashen, S. D. (1982). Principles and Practice in Second Language Acquisition. Pergamon.',
    'Laufer, B., & Ravenhorst-Kalovski, G. C. (2010). Lexical threshold revisited: Lexical text coverage, learners’ vocabulary size and reading comprehension. Reading in a Foreign Language, 22(1), 15–30.',
    'Long, M. H. (1996). The role of the linguistic environment in second language acquisition. In W. C. Ritchie & T. K. Bhatia (Eds.), Handbook of Second Language Acquisition (pp. 413–468). Academic Press.',
    'Nation, I. S. P. (2007). The four strands. Innovation in Language Learning and Teaching, 1(1), 2–13.',
    'Nation, I. S. P. (2013). Learning Vocabulary in Another Language (2nd ed.). Cambridge University Press.',
    'Paivio, A. (1986). Mental Representations: A Dual Coding Approach. Oxford University Press.',
    'Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249–255.',
    'Swain, M. (1985). Communicative competence: Some roles of comprehensible input and comprehensible output in its development. In S. Gass & C. Madden (Eds.), Input in Second Language Acquisition (pp. 235–253). Newbury House.',
    'Webb, S. (2007). The effects of repetition on vocabulary knowledge. Applied Linguistics, 28(1), 46–65.',
    'Wood, D., Bruner, J. S., & Ross, G. (1976). The role of tutoring in problem solving. Journal of Child Psychology and Psychiatry, 17(2), 89–100.',
    'Wray, A. (2002). Formulaic Language and the Lexicon. Cambridge University Press.',
  ],
  cta: {
    heading: 'See it in a real lesson',
    text: `Every part described here is in this [B2 lesson on money and happiness](/esl-lessons/b2/can-money-buy-happiness), exactly as ${brand} made it. Or make your own: the ${trialText} needs no credit card.`,
    ...trialCta,
  },
  schemaType: 'WebPage',
  updated: '2026-11-26',
};

const about: MarketingPage = {
  path: '/about',
  title: `About ${brand}: Built by an ESL Teacher, for ESL Teachers`,
  description:
    `${brand} was built by Dave Jackson, a British English teacher since 2015 with over 2,000 students taught, who still makes every one-to-one lesson with it.`,
  navLabel: 'About',
  eyebrow: 'About',
  h1: 'Built by an ESL teacher who loves teaching, and hated making materials',
  intro: [
    'Hi, I’m Dave Jackson. I’m a British English teacher, I’ve taught English since 2015, and I built PlanWise ESL as a solo working teacher who cares deeply about lesson quality. I still make every lesson for my own students with it.',
  ],
  sections: [
    {
      heading: 'Why I built it',
      paragraphs: [
        'I love teaching. What I never loved was the hours before teaching: finding a text at the right level, writing comprehension and discussion questions, building vocabulary cards with word families, synonyms, antonyms and usage notes, preparing study PDFs, and then doing it all again for the next student—because every student is different.',
        'Personalising lessons properly is what makes teaching work, and it is also what eats your evenings and weekends. Generic lesson libraries are quicker, but they give every student the same fixed catalogue, not a lesson built on what that student learned last week. Students can tell, and they stop booking.',
        'So I built PlanWise ESL to follow the pedagogical sequence I use in my own classes: at the student’s CEFR level, on any topic they care about, building on the words they already know, with flashcards, semantic maps, guided exercises, a learner dashboard and a complete study PDF ready to teach.',
      ],
    },
    {
      heading: 'My background',
      bullets: [
        '**Teaching English since 2015,** with over 2,000 students taught, many of whom stay with me for years.',
        '**One-to-one, online, every week:** I teach private conversation lessons six days a week from Cambodia, mostly to working professionals at B1 and above, in finance, healthcare, sales, engineering, IT and law.',
        '**Qualifications:** a 120-hour TEFL certificate, and a BA in Business Administration from the University of Southampton.',
        '**Before teaching,** 13 years in business lending in the UK, including at HSBC. It is why I know what a real meeting, pitch or client call sounds like, and it shapes the business English lessons PlanWise makes.',
      ],
      paragraphs: [
        'You can see my teaching, and read my students’ reviews, on my tutoring site, [speakwithdave.com](https://speakwithdave.com).',
      ],
    },
    {
      heading: 'What I believe a good lesson needs',
      bullets: [
        '**A topic the student actually cares about.** Motivation does more than any generic worksheet—and students can even create custom lessons on any subject from their own dashboard.',
        '**Deep vocabulary grounding before reading.** Pronunciation, levelled definitions, examples, word families and usage notes make the reading enjoyable instead of a dictionary exercise.',
        '**Active recall and lexical connections.** Flashcards where students recall meanings and make sentences, plus synonyms and antonyms, turn passive recognition into active vocabulary.',
        '**Right-sized scaffolding and deep speaking.** Tiered sentence frames help beginners find their voice, while closing discussion questions push every student to talk deeply using the target vocabulary.',
        '**Memory across lessons.** Students need repeated encounters over time, so later lessons avoid re-teaching a known word and reuse earlier ones where they fit naturally, backed by a learner dashboard and a downloadable study PDF.',
      ],
      paragraphs: [
        'Each of these is backed by second-language research. You can read [how a PlanWise lesson is built and the research behind it](/how-it-works).',
      ],
    },
    {
      heading: 'Who it is for',
      paragraphs: [
        'PlanWise ESL is built for [Cambly, Preply and italki tutors](/for/online-tutors), [freelance and independent English teachers](/for/freelance-esl-teachers), and [small to medium language schools](/for/language-schools). It works for any ESL or EFL teacher with teenage or adult learners who wants structured, high-quality, personalised conversation lessons instead of generic off-the-shelf material.',
      ],
    },
    {
      heading: 'Get in touch',
      paragraphs: [
        'I read every message, and many of PlanWise ESL’s features came from teachers’ suggestions. Email me at [dave@planwiseesl.com](mailto:dave@planwiseesl.com), or find me on [YouTube](https://www.youtube.com/@EnglishteacherDave), [X](https://x.com/DaveTeacher1) and my tutoring site, [speakwithdave.com](https://speakwithdave.com).',
      ],
    },
  ],
  cta: {
    heading: 'Try it with your next student',
    text: `Make a lesson for a student you are teaching this week, on whatever they are into. The ${trialText} needs no credit card.`,
    ...trialCta,
  },
  schemaType: 'AboutPage',
  updated: '2026-11-26',
};

const pricing: MarketingPage = {
  path: '/pricing',
  title: `${brand} Pricing: Free Trial and Unlimited Plan`,
  description:
    `${brand} has a ${trialText} (${trialLessonsText}, no card needed). The Unlimited plan is ${priceText} or ${yearlyPriceText} (${siteFacts.yearlySavingsText}), cancel anytime.`,
  navLabel: 'Pricing',
  eyebrow: 'Pricing',
  h1: 'Simple pricing for ESL teachers and language schools',
  intro: [
    `Start with a ${trialText}: ${trialLessonsText} and every teaching feature, no credit card (students making their own lessons is on Unlimited). Then keep going on the Unlimited plan for ${priceText}, or ${yearlyPriceText} (${siteFacts.yearlySavingsText}), or stop and keep everything you made.`,
  ],
  sections: [
    {
      heading: 'Plans',
      table: {
        headers: ['', 'Free', 'Unlimited'],
        rows: [
          ['Price', '$0', `${priceText} or ${yearlyPriceText} (${siteFacts.yearlySavingsText})`],
          ['Lesson generation on any topic (CEFR A1–C2)', `Up to ${siteFacts.freeDailyLessons} a day during the ${trialText}`, 'Unlimited (fair use: up to 20 an hour)'],
          ['Full pedagogical sequence (vocab, word families, flashcards, semantic maps, exercises, discussion, idioms)', 'Yes, in every lesson', 'Yes'],
          ['Downloadable study PDF (vocab, examples, synonyms/antonyms, usage notes)', 'Yes', 'Yes'],
          ['Student word lists ("We did this" adds each lesson’s words)', 'Yes, on every plan', 'Yes'],
          ['Private learner dashboards with past lessons & flashcards', 'Yes', 'Yes'],
          ['Students suggest topics for the next class', 'Yes', 'Yes'],
          ['Students can create custom lessons on any subject', 'No', 'Yes'],
          ['Keep every lesson you made', 'Yes', 'Yes'],
          ['Free ESL lesson library', 'Yes', 'Yes'],
          ['Cancel anytime', '–', 'Yes'],
        ],
      },
    },
    {
      heading: cancellingHeading,
      paragraphs: [cancellingText],
    },
    {
      heading: 'What each student gets',
      paragraphs: [
        `Each lesson is made for one student and builds on their earlier lessons, so their word list grows and their own page and flashcards stay up to date. Prep time comes second: a complete lesson is ready in ${generationTime}, instead of an evening of preparing it by hand.`,
      ],
    },
  ],
  faq: [
    {
      question: 'Do I need a credit card for the free trial?',
      answer: `No. Create an account and you get the ${trialText} straight away: ${trialLessonsText}.`,
    },
    {
      question: 'Can I pay yearly instead of monthly?',
      answer: `Yes. Unlimited is ${priceText} billed monthly, or ${yearlyPriceText} billed yearly (${siteFacts.yearlySavingsText}). Both include every Unlimited feature and start after your ${trialText}.`,
    },
    {
      question: 'What happens when the trial ends?',
      answer: 'Every lesson you made stays in your account, and your students keep their pages and word lists. You can still teach the free library lessons to a student and press "We did this", so their word list keeps growing. To make new lessons of your own, upgrade to Unlimited.',
    },
    {
      question: 'Can I cancel anytime?',
      answer: 'Yes. Cancel from your account settings and you keep Unlimited until the end of the period you have paid for.',
    },
    {
      question: 'Is there a plan for small to medium language schools?',
      answer: 'Yes. Email dave@planwiseesl.com with the number of teachers in your school and we will set up a plan that fits your team.',
    },
    {
      question: 'What currency are prices in?',
      answer: 'US dollars. Payment is by card through Stripe.',
    },
  ],
  cta: {
    heading: 'Try every teaching feature free',
    text: `Up to ${siteFacts.freeDailyLessons} lessons a day for ${siteFacts.trialDays} days, no credit card.`,
    ...trialCta,
  },
  schemaType: 'WebPage',
  updated: '2026-12-03',
};

const compareChatGpt: MarketingPage = {
  path: '/compare/chatgpt',
  title: `${brand} vs ChatGPT for One-to-One Tutors`,
  description:
    `Can't you just use ChatGPT for ESL lessons? An honest comparison with ${brand}: pedagogy, CEFR level, student memory and the study PDF.`,
  navLabel: 'PlanWise vs ChatGPT',
  eyebrow: 'Comparison',
  h1: 'PlanWise ESL vs ChatGPT for one-to-one tutors',
  intro: [
    'Many teachers already use ChatGPT (or Claude, or Gemini) to help with lessons, and for plenty of tasks it is excellent. So why use a dedicated ESL lesson tool built around a pedagogical sequence? Here is an honest comparison.',
  ],
  verdict: {
    heading: 'PlanWise ESL vs. ChatGPT: when is a dedicated lesson maker worth it?',
    text: `**Choose ${brand}** (${priceText} Unlimited after a ${trialText}, no card) if you teach ongoing 1-on-1 or small-group students and want a complete, code-checked **CEFR A1–C2 lesson** ready in ${generationTime}—plus **a word list for each student** with earlier words reused where they fit ([live 4-lesson example](/compare/student-memory-proof)), a zero-login **student flashcard dashboard**, and a one-click **Vocabulary Review PDF**. **Choose ChatGPT** if you only need quick ad-hoc tasks (translating a phrase, drafting an email, or explaining a grammar rule) and are happy to write the prompts and check the result yourself.`,
  },
  sections: [
    {
      heading: 'Side by side',
      table: {
        headers: ['', 'General chatbot (ChatGPT, Claude, Gemini)', brand],
        rows: [
          ['What you get', 'Whatever your prompt asks for, usually a block of text to copy and format', 'A complete, formatted lesson with the same pedagogical structure every time, ready to screen-share or export as a study PDF'],
          ['Lesson sequence', 'Depends on your prompt every time', 'Warm-up recall, 5 pre-taught words (pronunciation, word families, usage notes), levelled reading, comprehension, recall flashcards, semantic maps (synonyms/antonyms), quiz, tiered sentence frames, fill-in-the-blanks, sentence unscramble, and deep discussion'],
          ['CEFR level', 'You describe the level in your prompt', 'Level set by the AI’s judgement, guided by CEFR descriptors; the structure and answer keys are checked by code before saving'],
          ['Your students', 'Starts fresh each time unless you paste context in again', 'Remembers each student’s vocabulary: keeps a word list, avoids re-teaching those words and reuses earlier ones where they fit'],
          ['Student practice & autonomy', 'None built in', 'Private learner dashboard with past lessons and flashcards, downloadable study PDF, and students can create custom lessons on any subject (Unlimited)'],
          ['Pictures', 'Possible if you ask, one at a time', 'Added to each vocabulary word and discussion question'],
          ['Time per lesson', 'Prompting, checking and formatting, each time', `${generationTime}; pictures follow about a minute later, while you teach the warm-up`],
        ],
      },
    },
    {
      heading: 'Real-world prep test: 1–2 minute lesson vs. prompting a chatbot from scratch',
      paragraphs: [
        'Compare building the exact same C1 executive risk-forecasting lesson right before a class starts:',
      ],
      workflowProof: {
        planwiseTitle: `${brand} Workflow (${generationTime})`,
        planwiseSteps: [
          'Pick the student, choose C1, and enter the topic—opening a complete lesson ([inspect live C1 Risk & Uncertainty lesson](/esl-lessons/c1/delivering-the-numbers-talking-about-risk-and-uncertainty)) checked by code. Custom illustrations load while you finish the warm-up.',
          'Every word includes phonetic pronunciation, collocations, word families, 4 examples, usage notes, and 5-part semantic maps; exercises and 3-tier speaking frames are checked by code before you see them ([CEFR comparison](/compare/cefr-benchmark)).',
          'Mark the class "We did this" so your student’s word list grows and to feed your student’s zero-login flashcard hub and future lessons ([4-lesson memory example](/compare/student-memory-proof)).',
        ],
        competitorTitle: 'ChatGPT / Raw Chatbot Workflow',
        competitorSteps: [
          'Prompt separately for warm-up, 5 words, levelled reading, comprehension check, cloze, unscramble, and discussion questions.',
          'Check every definition and exercise yourself, and keep the level right in each prompt.',
          'Copy-paste into Docs/Slides to create a student handout, then lose the entire word history the moment you open a new chat next week.',
        ],
      },
    },
    {
      heading: 'When a general chatbot is the better choice',
      bullets: [
        'Quick one-off tasks: explaining a grammar point in the moment, translating a word, writing an email.',
        'Content outside a lesson, such as course descriptions or feedback comments.',
        'If you enjoy writing prompts and checking every output, and only teach a few lessons a week.',
      ],
    },
    {
      heading: `When ${brand} is the better choice`,
      bullets: [
        'You teach regular students on Cambly, Preply, italki, privately, or at a small to medium language school and want each lesson to build on the last.',
        'You want every lesson to follow a complete pedagogical sequence—vocab depth, reading, recall flashcards, synonyms/antonyms, guided exercises and deep discussion—without prompting each part by hand.',
        'You want the level and the exercises handled for you, with the structure and answers checked by code.',
        'You want your students to practise between classes on their own learner dashboard, study from a full vocabulary PDF, and even create custom lessons on subjects they love.',
      ],
    },
    {
      heading: 'Inspect the difference yourself with zero login',
      bullets: [
        '**Live A1, B1 & C1 examples:** [First Day at a New Job (A1)](/esl-lessons/a1/first-day-at-a-new-job-meeting-your-team), [Handling Difficult Guests Like a Pro (B1)](/esl-lessons/b1/handling-difficult-guests-like-a-pro), and [Delivering the Numbers: Talking About Risk and Uncertainty (C1)](/esl-lessons/c1/delivering-the-numbers-talking-about-risk-and-uncertainty).',
        '**Side-by-side comparisons:** [9-point CEFR Comparison (Raw ChatGPT vs. PlanWise ESL)](/compare/cefr-benchmark) and our [4-Lesson Student Memory Example](/compare/student-memory-proof).',
      ],
    },
    {
      heading: 'See the five tools side by side',
      paragraphs: [
        'A dated, fair table of PlanWise ESL, ChatGPT, ESL Brains, Off2Class and Twee for one-to-one tutors is on [the five-tool comparison](/compare/esl-tools-for-one-to-one-tutors-2026) (last checked 5 December 2026).',
      ],
    },
  ],
  faq: [
    {
      question: 'Can I use ChatGPT to make ESL lessons?',
      answer: 'Yes, and many teachers do. It works best with detailed prompts and careful checking, and a chat does not keep a record of the words each student has learned or give them flashcards and a study PDF. A dedicated lesson maker handles the lesson structure, the level, the checks and the student’s word list for you.',
    },
    {
      question: `Is ${brand} built on ChatGPT?`,
      answer: `${brand} uses large language models behind the scenes, plus its own lesson sequence, CEFR-level guidance, per-student word lists, semantic maps, picture generation, study PDF export and structure and answer checks by code. The model writes; ${brand} supplies the lesson structure and checks it by code.`,
    },
    {
      question: `Is ${brand} worth it if I already pay for ChatGPT?`,
      answer: `If you teach regular one-to-one or small-group ESL classes, the prep time saved on each lesson, the consistent pedagogical sequence, the student memory and the learner dashboard usually make it worth it. The ${trialText} needs no card, so you can compare them on your own students.`,
    },
  ],
  cta: {
    heading: 'Compare them on your own student',
    text: `Make the same lesson in both and see which one you would rather teach. The ${trialText} needs no credit card.`,
    ...trialCta,
  },
  schemaType: 'WebPage',
  updated: '2026-12-05',
};

/** Guides, in the order the /guides page lists them. */
export const guidePages: MarketingPage[] = [planConversationLessonGuide, topicsByLevelGuide, cefrLevelsGuide, personaliseGuide, freeAdultLessonsGuide, freeB1LessonsGuide, thirtyMinuteLessonGuide, christmasNewYearGuide, englishAsAHobbyGuide, ...answerPages];

export { icpPages, comparisonPages, studentExperiencePage };

/**
 * Adds the shared "not affiliated" line to a page that names Cambly, Preply or
 * italki in its title, description, H1, intro or FAQ, unless the page already
 * carries it or its own disclaimer already covers every platform it names.
 */
export function withPlatformDisclaimer(page: MarketingPage): MarketingPage {
  const named = [page.title, page.description, page.h1, ...page.intro, ...(page.faq ?? []).flatMap((f) => [f.question, f.answer])].join(' ');
  const existing = page.disclaimer ?? '';
  if (existing.includes(platformDisclaimer)) return page;
  const missing = platformNames.filter((name) => new RegExp(name, 'i').test(named) && !new RegExp(name, 'i').test(existing));
  if (missing.length === 0) return page;
  return { ...page, disclaimer: existing ? `${existing} ${platformDisclaimer}` : platformDisclaimer };
}

export const marketingPages: MarketingPage[] = [howItWorks, studentExperiencePage, tryALessonPage, about, pricing, ...icpPages, ...comparisonPages, compareChatGpt, guidesIndex(guidePages), ...guidePages, ...legalPages].map(withPlatformDisclaimer);

/**
 * Sitemap entries for the home page and every information page, each with the
 * date of its last real content change (never "now"). The home page links to
 * the newest content, so its date is the newest date among these pages.
 */
export function staticSitemapEntries(): { url: string; lastmod: string }[] {
  const newest = marketingPages.map((p) => p.updated).sort().pop()!;
  return [{ url: '/', lastmod: newest }, ...marketingPages.map((p) => ({ url: p.path, lastmod: p.updated }))];
}

/**
 * The sign-up link for a page's call to action. Comparison pages carry
 * `source=compare-<slug>` so a sign-up can be traced to the page that brought it.
 */
export function ctaHref(page: MarketingPage): string {
  const slug = page.path.startsWith('/compare/') ? page.path.slice('/compare/'.length).replace(/[^a-z0-9-]/gi, '') : '';
  if (!slug || !page.cta.href.startsWith('/auth?register=true') || page.cta.href.includes('source=')) return page.cta.href;
  return `${page.cta.href}&source=compare-${slug}`;
}

export function marketingPageByPath(pathname: string): MarketingPage | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return marketingPages.find((p) => p.path === clean);
}

/**
 * Main public navigation, shared by the React headers and the crawler HTML.
 * `serverPage` marks pages the server renders on its own (not app routes):
 * the React headers link to them with a normal link, never client routing.
 */
export const publicNav: { label: string; href: string; serverPage?: boolean }[] = [
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Free Lessons', href: '/esl-lessons' },
  { label: 'Conversation Questions', href: '/conversation-questions', serverPage: true },
  { label: 'Compare', href: '/compare' },
  { label: 'Guides', href: '/guides' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** *italic* (single asterisks, not touching a space inside) and `word` (backticks): both shown as <em>. */
const ITALIC = /(^|[^*\w])\*([^\s*](?:[^*]*?[^\s*])?)\*(?![*\w])/g;
const TICKED = /`([^`]+)`/g;

/**
 * Renders the inline marks (**bold**, *italic*, `word`, [text](href)) as HTML.
 * The text is escaped first, so only these marks become markup. Used by both
 * the server HTML and the React page.
 */
export function renderInline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(ITALIC, '$1<em>$2</em>')
    .replace(TICKED, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) => {
      const external = /^https?:\/\//.test(href);
      return `<a href="${href}"${external ? ' rel="noopener noreferrer"' : ''}>${label}</a>`;
    });
}

/** Plain text of an inline-marked string (for meta tags and structured data). */
export function plainInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(ITALIC, '$1$2')
    .replace(TICKED, '$1')
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1');
}
