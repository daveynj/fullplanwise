import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { trackEvent } from '@/lib/analytics';
import { trackPublicLibraryEvent } from '@/lib/public-library-analytics';
import { TeachFreeLesson } from '@/components/lesson/teach-free-lesson';
import {
  TRY_LEVELS,
  TRY_TOPIC_CHIPS,
  TRY_TOPIC_MAX_LENGTH,
  tryDoorHonestLine,
  tryDoorLessonHref,
  type TryLesson,
  type TryLessonResult,
} from '@shared/try-a-lesson-page';

const pill = (active: boolean) =>
  `rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 transition ${
    active ? 'bg-brand-navy text-white ring-brand-navy' : 'bg-white text-brand-navy ring-slate-300 hover:bg-amber-50'
  }`;

function ResultCard({ lesson, signedIn }: { lesson: TryLesson; signedIn: boolean }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm" data-testid="try-lesson-result">
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
        {lesson.level}
        {lesson.exactLevel ? '' : ' (nearest level to your choice)'}
      </p>
      <h3 className="mt-1 font-nunito text-xl font-bold text-brand-navy">{lesson.title}</h3>

      <h4 className="mt-4 text-sm font-bold text-brand-navy">Warm-up questions</h4>
      <ol className="mt-1 list-decimal space-y-1 pl-5 text-slate-700">
        {lesson.warmUp.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>

      <h4 className="mt-4 text-sm font-bold text-brand-navy">Five key words</h4>
      <ul className="mt-1 flex flex-wrap gap-2" data-testid="try-lesson-words">
        {lesson.keyWords.map((w) => (
          <li key={w} className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-brand-navy ring-1 ring-brand-yellow/70">
            {w}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a
          href={tryDoorLessonHref(lesson.path)}
          onClick={() =>
            trackPublicLibraryEvent('public_library_lesson_opened', { tag: '', category: '', level: lesson.level, resultCount: 1, lessonId: lesson.id })
          }
          className="inline-flex items-center gap-2 rounded-full bg-brand-navy px-5 py-2.5 text-base font-bold text-white shadow hover:bg-brand-navy/90"
          data-testid="try-lesson-open"
        >
          Open the full lesson (free) <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-brand-yellow/70 bg-amber-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4" data-testid="save-to-student-box">
        <div className="min-w-0">
          <h4 className="font-nunito text-base font-bold text-brand-navy">Teaching this to a regular?</h4>
          <p className="mt-0.5 text-sm text-slate-700">
            Save it to their profile, free. After class, press &apos;We did this&apos; and their words are remembered.
          </p>
        </div>
        <div className="shrink-0">
          <TeachFreeLesson lessonId={lesson.id} lessonPath={lesson.path} title={lesson.title} level={lesson.level} signedIn={signedIn} />
        </div>
      </div>
    </article>
  );
}

/** The interactive part of /try-a-lesson: level + topic in, the closest free library lesson out. No AI. */
export function TryALessonDoor() {
  const { user } = useAuth();
  const [level, setLevel] = useState<string>('B1');
  const [topic, setTopic] = useState('');
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'error'; message?: string }>({ status: 'idle' });
  const [result, setResult] = useState<TryLessonResult | null>(null);

  async function search(topicText: string, input: 'chip' | 'typed') {
    // Only the level and how the topic was entered are sent to analytics; never the words typed.
    trackEvent('try_lesson_started', { cefr_level: level, input });
    setState({ status: 'loading' });
    try {
      const params = new URLSearchParams({ level, topic: topicText.trim() });
      const res = await fetch(`/api/try-a-lesson?${params}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Something went wrong. Please try again.');
      setResult(data as TryLessonResult);
      setState({ status: 'idle' });
    } catch (err) {
      setState({ status: 'error', message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    }
  }

  return (
    <section aria-label="Try a lesson" className="mt-8 rounded-3xl border border-amber-200/80 bg-amber-50/40 p-4 sm:p-6 print:hidden" data-testid="try-a-lesson-door">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void search(topic, 'typed');
        }}
      >
        <fieldset>
          <legend className="text-sm font-bold text-brand-navy">1. Your student&apos;s level</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TRY_LEVELS.map((lv) => (
              <button key={lv} type="button" aria-pressed={level === lv} onClick={() => setLevel(lv)} className={pill(level === lv)}>
                {lv}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <label htmlFor="try-topic" className="text-sm font-bold text-brand-navy">
            2. A topic
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            <Input
              id="try-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={TRY_TOPIC_MAX_LENGTH}
              placeholder="For example: travel, job interviews, food"
              className="min-w-0 flex-1 basis-56 bg-white"
            />
            <button
              type="submit"
              disabled={state.status === 'loading'}
              className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-5 py-2 text-base font-bold text-brand-navy shadow hover:bg-amber-300 disabled:opacity-60"
              data-testid="try-lesson-submit"
            >
              <Search className="h-4 w-4" aria-hidden="true" /> Find a lesson
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Topic ideas">
            {TRY_TOPIC_CHIPS.map((chip) => (
              <button
                key={chip.topic}
                type="button"
                disabled={state.status === 'loading'}
                onClick={() => {
                  setTopic(chip.topic);
                  void search(chip.topic, 'chip');
                }}
                className={pill(false)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      <div aria-live="polite" className="mt-6">
        {state.status === 'loading' && <p className="text-sm text-slate-600">Finding a lesson…</p>}
        {state.status === 'error' && (
          <p className="text-sm text-red-700" role="alert">
            {state.message}
          </p>
        )}
        {result && state.status !== 'loading' && (
          <div className="space-y-4">
            {result.matched === 'nearest' && (
              <p className="text-sm text-slate-700" data-testid="try-lesson-nearest">
                We have no lesson on that exact topic, so here are the closest lessons for {result.level}.
              </p>
            )}
            {result.results.map((lesson) => (
              <ResultCard key={lesson.id} lesson={lesson} signedIn={!!user} />
            ))}
            <p className="text-sm text-slate-600" data-testid="try-lesson-honest-line">
              {tryDoorHonestLine}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
