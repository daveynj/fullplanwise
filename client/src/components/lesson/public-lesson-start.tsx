import type { ReactNode } from 'react';
import { ArrowRight, MessageCircle, Play, Printer, Sparkles, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { lessonStages, lessonDesign } from '@shared/lesson-pedagogy';
import { tryDecodeLessonContent } from '@shared/lesson-content';
import type { TutorLink } from '@shared/tutor-link';

const arr = (value: unknown): any[] => (Array.isArray(value) ? value : []);

/** What a visitor gets from a free lesson, counted from the lesson's own sections. */
export function publicLessonFacts(content: unknown): { words: number; reading: boolean; questions: number; minutes: number | null } {
  const decoded = tryDecodeLessonContent(content);
  const sections = arr(decoded?.sections).filter(Boolean);
  const words = sections
    .filter((s) => s.type === 'vocabulary')
    .reduce((n, s) => n + arr(s.words).length, 0);
  const reading = sections.some((s) => s.type === 'reading');
  const questions = sections
    .filter((s) => s.type === 'discussion' || s.type === 'speaking')
    .reduce((n, s) => n + arr(s.questions).length, 0);
  const rawMinutes = Number(decoded?.estimatedTime);
  const minutes = Number.isFinite(rawMinutes) && rawMinutes > 0 ? Math.round(rawMinutes) : null;
  return { words, reading, questions, minutes };
}

interface PublicLessonStartProps {
  lessonId: number;
  level: string;
  content: unknown;
  remixHref: string;
  questionsHref?: string | null;
  tutorLink: TutorLink;
  onStart: () => void;
  /** The lesson's main theme on the "conversation questions" pages, e.g. /conversation-questions/travel. */
  topicQuestions?: TopicQuestionsLink | null;
  /** The main action: save this free lesson to a student (components/lesson/teach-free-lesson.tsx). */
  teach?: ReactNode;
}

export interface TopicQuestionsLink {
  href: string;
  label: string;
}

function TopicQuestionsAnchor({ link, params, location, light = false }: { link: TopicQuestionsLink; params: Record<string, unknown>; location: string; light?: boolean }) {
  return (
    <a
      href={link.href}
      onClick={() => trackEvent('public_lesson_topic_questions_clicked', { ...params, location })}
      className={`inline-flex items-center gap-1.5 text-sm font-semibold underline decoration-brand-yellow decoration-2 underline-offset-2 ${light ? 'text-white' : 'text-brand-navy'}`}
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Conversation questions about {link.label.toLowerCase()}
    </a>
  );
}

/**
 * The one panel a visitor sees between a free lesson's title and its first
 * section: what the lesson contains, a clear way in ("Start the lesson"),
 * the free "Save to my student" box for regular students, and print/topic links.
 */
export function PublicLessonStart({ lessonId, level, content, remixHref, questionsHref, tutorLink, onStart, topicQuestions, teach }: PublicLessonStartProps) {
  const facts = publicLessonFacts(content);
  const wordCount = facts.words > 0 ? facts.words : 5;
  const stages = lessonStages(content);
  const params = { lesson_id: lessonId, cefr_level: level };
  const remixRel = remixHref.startsWith('/auth') ? 'nofollow' : undefined;
  const chips = [
    'Free · no login',
    facts.words ? `${facts.words} key words` : null,
    facts.reading ? 'A reading' : null,
    facts.questions ? `${facts.questions} discussion questions` : null,
    'Printable PDF',
  ].filter((c): c is string => !!c);

  return (
    <section
      aria-label="About this free lesson"
      className="mb-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-5 print:hidden"
      data-testid="public-lesson-start"
    >
      <ul className="flex flex-wrap gap-2" aria-label="What this lesson includes">
        {chips.map((chip) => (
          <li key={chip} className="rounded-full bg-white px-2.5 py-0.5 text-xs sm:px-3 sm:py-1 sm:text-sm font-medium text-brand-navy ring-1 ring-slate-200">
            {chip}
          </li>
        ))}
      </ul>

      <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            trackEvent('public_lesson_started', params);
            onStart();
          }}
          className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-4 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-base font-bold text-white shadow hover:bg-brand-navy/90"
          data-testid="public-lesson-start-button"
        >
          <Play className="h-4 w-4" aria-hidden="true" /> Start the lesson
        </button>
        {!teach && (
          <a
            href={remixHref}
            rel={remixRel}
            onClick={() => trackEvent('public_lesson_remix_clicked', { ...params, location: 'start' })}
            className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-2 text-sm sm:px-5 sm:py-2.5 sm:text-base font-bold text-brand-navy shadow hover:bg-amber-300"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Make it for my student
          </a>
        )}
        {questionsHref && (
          <a
            href={questionsHref}
            target="_blank"
            rel="nofollow noopener noreferrer"
            onClick={() => trackEvent('public_lesson_questions_opened', params)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-2"
          >
            <Printer className="h-4 w-4" aria-hidden="true" /> Print the questions
          </a>
        )}
        {topicQuestions && <TopicQuestionsAnchor link={topicQuestions} params={params} location="start" />}
      </div>

      {teach ? (
        <>
          <div
            className="mt-3 sm:mt-4 rounded-xl border border-brand-yellow/70 bg-amber-50/70 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            data-testid="save-to-student-box"
          >
            <div className="min-w-0">
              <h2 className="font-nunito text-base font-bold text-brand-navy">
                Teaching this to a regular?
              </h2>
              <p className="mt-0.5 text-sm text-slate-700">
                Save it to their profile, free: their {wordCount} words are remembered, flashcards sit on their own page, and the next lesson builds on it.
              </p>
            </div>
            <div className="shrink-0">
              {teach}
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-600">
            <a
              href={remixHref}
              rel={remixRel}
              onClick={() => trackEvent('public_lesson_remix_clicked', { ...params, location: 'start' })}
              className="font-semibold text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-2"
              data-testid="public-lesson-remix-link"
            >
              Or make a new lesson on this topic
            </a>
            <span className="hidden sm:inline">: type their first name, pick their level and a topic.</span>
          </p>
        </>
      ) : (
        <p className="mt-3 hidden text-sm text-slate-600 sm:block">
          Make a lesson like this for your own student: type their first name, pick their level and a topic. PlanWise ESL remembers the words they learn.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-slate-600">
        {stages.length >= 3 ? (
          <details className="group">
            <summary className="cursor-pointer font-semibold text-brand-navy">How this lesson works</summary>
            <ol className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {stages.map((stage, i) => (
                <li key={stage.type}>
                  <span className="font-semibold text-brand-navy">{i + 1}. {stage.name}:</span> {stage.purpose}
                </li>
              ))}
            </ol>
            <a href={lessonDesign.href} className="mt-2 inline-block font-medium text-brand-navy underline underline-offset-2">
              {lessonDesign.linkLabel}
            </a>
          </details>
        ) : <span />}
        <span>
          By Dave Jackson, British ESL teacher.{' '}
          <a
            href={tutorLink.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('public_lesson_tutor_clicked', { ...params, location: 'start' })}
            className="font-medium text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-2"
          >
            {tutorLink.belowTaughtLevels ? 'Learning English?' : 'Learning English? Take it 1-on-1'} <ArrowRight className="inline h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </span>
      </div>
    </section>
  );
}

/** Shown near the discussion or quiz section on public library lessons only. */
export function SaveToStudentNudge({ wordCount, teach }: { wordCount: number; teach: ReactNode }) {
  const count = wordCount > 0 ? wordCount : 5;
  return (
    <aside
      aria-label="Save words to your student's flashcards"
      className="mt-6 rounded-xl border border-brand-yellow/70 bg-amber-50/70 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-base leading-normal print:hidden"
      data-testid="save-to-student-nudge"
    >
      <p className="text-sm sm:text-base font-medium text-brand-navy">
        Taught this? Save these {count} words to your student&apos;s flashcards.
      </p>
      <div className="shrink-0">
        {teach}
      </div>
    </aside>
  );
}

/** Non-blocking offer shown on public library lessons after clicking "Word sheet (PDF)". */
export function WordSheetStudentOffer({ wordCount, teach, onDismiss }: { wordCount: number; teach: ReactNode; onDismiss: () => void }) {
  const count = wordCount > 0 ? wordCount : 5;
  return (
    <aside
      aria-label="Student page offer"
      className="max-w-4xl mx-auto mb-4 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden"
      data-testid="word-sheet-student-offer"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-brand-navy">
          Word sheet downloading — want your student to have their own page too?
        </p>
        <p className="mt-0.5 text-sm text-slate-700">
          Save this lesson to their profile, free, so these {count} words, flashcards and the word sheet stay on their page.{' '}
          <a
            href="/student-experience"
            className="font-semibold text-brand-navy underline decoration-brand-yellow decoration-2 underline-offset-2"
          >
            See a sample student page
          </a>
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {teach}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="rounded-full p-1.5 text-slate-500 hover:bg-blue-100 hover:text-brand-navy"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

interface PublicLessonFinishProps {
  lessonId: number;
  level: string;
  remixHref: string;
  questionsHref?: string | null;
  topicQuestions?: TopicQuestionsLink | null;
}

/** Shown under the last section: the natural next step once a visitor has seen the whole lesson. */
export function PublicLessonFinish({ lessonId, level, remixHref, questionsHref, topicQuestions }: PublicLessonFinishProps) {
  const params = { lesson_id: lessonId, cefr_level: level };
  const remixRel = remixHref.startsWith('/auth') ? 'nofollow' : undefined;
  return (
    <section
      aria-label="Next steps"
      className="mt-8 rounded-2xl bg-brand-navy p-5 sm:p-6 text-white print:hidden"
      data-testid="public-lesson-finish"
    >
      <h2 className="font-nunito text-xl font-bold">That&apos;s the whole lesson. What next?</h2>
      <p className="mt-1 text-sm text-white/80">
        Teaching a particular student? PlanWise ESL makes their next lesson in 1–2 minutes, at their level, using the words they already know.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a
          href={remixHref}
          rel={remixRel}
          onClick={() => trackEvent('public_lesson_remix_clicked', { ...params, location: 'finish' })}
          className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-5 py-2.5 text-base font-bold text-brand-navy shadow hover:bg-amber-300"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Make it for my student
        </a>
        <a
          href={`/esl-lessons/${level.toLowerCase()}`}
          onClick={() => trackEvent('public_lesson_more_clicked', params)}
          className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-base font-bold text-brand-navy hover:bg-amber-50"
        >
          More free {level} lessons <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        {questionsHref && (
          <a
            href={questionsHref}
            target="_blank"
            rel="nofollow noopener noreferrer"
            onClick={() => trackEvent('public_lesson_questions_opened', { ...params, location: 'finish' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-brand-yellow decoration-2 underline-offset-2"
          >
            <Printer className="h-4 w-4" aria-hidden="true" /> Print the questions
          </a>
        )}
        {topicQuestions && <TopicQuestionsAnchor link={topicQuestions} params={params} location="finish" light />}
      </div>
    </section>
  );
}
