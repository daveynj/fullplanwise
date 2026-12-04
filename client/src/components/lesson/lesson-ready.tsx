import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/queryClient";
import { trackEvent } from "@/lib/analytics";
import { earlierWordsInReading, targetWordsOf, type MarkedText } from "@shared/lesson-words";
import { topicIdeas } from "./topic-ideas";
import { SendStudentPageButton } from "@/components/student/send-student-page-button";
import {
  classLink as withClassRoute,
  stagesInLesson,
  CLASS_LENGTHS,
  type ClassLength,
  resolveInitialRoute,
  teachPath,
} from "@shared/teaching-guide";
import { isLibraryCopy, SUBSCRIBE_PATH } from "@shared/library-teach";
import { FOUNDER_WALKTHROUGH_CALL_URL } from "@shared/site-facts";
import { rememberReadyShown } from "@/components/coach/coach-memory";
import { AddNextStudentPanel } from "@/components/lesson/add-next-student-panel";

function savedClassRoute(lessonId: number): { length: ClassLength; route: string[] } | null {
  try {
    const saved = JSON.parse(localStorage.getItem(`pw-class-route-${lessonId}`) || "null");
    if (saved && CLASS_LENGTHS.includes(saved.length) && Array.isArray(saved.route) && saved.route.length) {
      return saved;
    }
  } catch { /* no saved route */ }
  return null;
}

/**
 * The stages for the class link: uses the chosen class length if given
 * (preserving any saved stage picks for that same length), otherwise the
 * saved presenter stages for this lesson, or the suggested 30-minute stages.
 */
export function classRouteFor(lessonId: number, content: unknown, length?: ClassLength): string[] {
  let parsed: unknown = content;
  if (typeof content === "string") {
    try { parsed = JSON.parse(content); } catch { parsed = null; }
  }
  const stages = stagesInLesson(parsed);
  return resolveInitialRoute(stages, length ?? null, savedClassRoute(lessonId)).route;
}

export interface ReadyLesson {
  id: number;
  title: string;
  topic: string;
  cefrLevel: string;
  studentId?: number | null;
  category?: string | null;
  /** "From the free library" on a library lesson added to a student (shared/library-teach.ts). */
  notes?: string | null;
  content: unknown;
}

interface StudentMemoryNote {
  studentName: string;
  earlierWords: number;
  earlierWordList?: string[];
  /** Earlier words the server found in this lesson's reading (it checks all of them, not only the named ones). */
  reusedInReading?: string[];
  /** Earlier words marked "Not yet" in flashcards that appear in this lesson's reading. */
  stillLearningInReading?: string[];
  /** Earlier words marked "Not yet" in flashcards. */
  stillLearning?: string[];
}

interface LessonReadyProps {
  lesson: ReadyLesson;
  /** Makes another lesson for the same student at the same level. */
  onMakeNext: (topic: string) => void;
  /** False when the teacher has no lessons left: the offer is not shown. */
  canMakeNext: boolean;
  /** Free lessons left for a teacher who is neither on the trial nor subscribed. */
  freeLessonsLeft?: number;
  /** The student's name if the page already knows it, shown while the word history loads. */
  studentName?: string;
}

/** How many earlier words are named before "and N more". */
const EARLIER_WORDS_SHOWN = 15;

/** Topics for the next lesson: the one-click ideas, without the topic just made. */
export function nextTopicIdeas(currentTopic: string, count = 3): string[] {
  const current = currentTopic.trim().toLowerCase();
  return topicIdeas.filter((idea) => idea.toLowerCase() !== current).slice(0, count);
}

function Marked({ parts }: { parts: MarkedText[] }) {
  return (
    <>
      {parts.map((part, i) =>
        part.kind === "known" ? (
          <mark key={i} className="rounded-sm bg-teal-50 px-0.5 font-semibold text-teal-800">{part.text}</mark>
        ) : part.kind === "new" ? (
          <mark key={i} className="rounded-sm bg-brand-yellow/40 px-0.5 font-semibold text-brand-navy">{part.text}</mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

function WordChips({ words, kind }: { words: string[]; kind: "new" | "known" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {words.map((word) => (
        <li
          key={word}
          className={
            kind === "new"
              ? "rounded-md bg-brand-yellow/40 px-2 py-0.5 text-sm font-semibold text-brand-navy"
              : "rounded-md bg-teal-50 px-2 py-0.5 text-sm font-semibold text-teal-800"
          }
        >
          {word}
        </li>
      ))}
    </ul>
  );
}

/**
 * The moment a lesson is ready. For a student's first lesson it shows the new
 * words kept under their name and offers next week's lesson, so the teacher
 * sees the word memory in the same sitting. For every later lesson it names
 * the earlier words this lesson does not teach again.
 */
export function LessonReady({ lesson, onMakeNext, canMakeNext, freeLessonsLeft, studentName }: LessonReadyProps) {
  const forStudent = lesson.studentId != null;
  const { data: note } = useQuery<StudentMemoryNote>({
    queryKey: [`/api/lessons/${lesson.id}/student-memory`],
    enabled: forStudent,
    retry: false,
  });
  const [ownTopic, setOwnTopic] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const [sharePath, setSharePath] = useState<string | null>(null);
  const [classLink, setClassLink] = useState<string | null>(null);
  const [selectedLength, setSelectedLength] = useState<ClassLength>(() => savedClassRoute(lesson.id)?.length ?? 30);
  // The coach won't repeat this screen's "Open the lesson" and "Send <Name> their page" (components/coach).
  useEffect(() => {
    if (forStudent) rememberReadyShown(lesson.id);
  }, [forStudent, lesson.id]);

  const name = note?.studentName ?? studentName;
  const newWords = targetWordsOf(lesson.content);
  const earlierList = note?.earlierWordList ?? [];
  const earlierCount = note?.earlierWords ?? 0;
  // A free library lesson wasn't made around the student's words, so it
  // doesn't claim to build on them.
  const fromLibrary = isLibraryCopy(lesson);
  const buildsOnEarlier = earlierCount > 0 && !fromLibrary;
  const stillLearning = buildsOnEarlier ? (note?.stillLearning ?? []) : [];
  const stillLearningInReading = buildsOnEarlier ? (note?.stillLearningInReading ?? []) : [];
  // The named list stops at 40 words, so also look for the earlier words the
  // server already found in the reading.
  const backInReading = buildsOnEarlier
    ? earlierWordsInReading(lesson.content, [...earlierList, ...(note?.reusedInReading ?? []), ...stillLearningInReading])
    : { words: [], sentences: [] };
  const hiddenEarlier = earlierCount - Math.min(earlierList.length, EARLIER_WORDS_SHOWN);

  const chooseClassLength = (length: ClassLength) => {
    setSelectedLength(length);
    setClassLink(null);
    if (copyState !== "idle") setCopyState("idle");
    trackEvent("class_length_picked", { from: "lesson_ready", class_length: length });
  };

  const copyClassLink = async () => {
    setCopyState("copying");
    let path = sharePath;
    try {
      if (!path) {
        // The same link the lesson page copies: it opens without an account.
        const res = await apiRequest("POST", `/api/lessons/${lesson.id}/share`);
        const { shareUrl } = (await res.json()) as { shareUrl: string };
        path = shareUrl;
        setSharePath(path);
      }
      // Class mode: only today's stages for the chosen length, and each stage is reported so the presenter can follow.
      const url = `${window.location.origin}${withClassRoute(path, classRouteFor(lesson.id, lesson.content, selectedLength))}`;
      setClassLink(url);
      await navigator.clipboard.writeText(url);
      setCopyState("copied");
      trackEvent("class_link_copied", { from: "lesson_ready", class_length: selectedLength });
    } catch {
      // The link is shown so it can be selected and copied by hand.
      setCopyState("failed");
    }
  };

  const makeNext = (topic: string, source: "idea" | "typed") => {
    const clean = topic.trim();
    if (clean.length < 3) return;
    trackEvent("next_lesson_from_ready", { source, first_lesson: !buildsOnEarlier });
    onMakeNext(clean);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]" data-testid="lesson-ready">
      <section className="rounded-xl border border-gray-200 bg-white p-5 md:p-6 space-y-5">
        <div className="space-y-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-600">
            {name ? `${name}’s lesson is ready` : "Your lesson is ready"}
          </p>
          <h2 className="text-2xl font-bold text-brand-navy [text-wrap:balance]">{lesson.title}</h2>
          <p className="text-sm font-normal text-gray-600">
            {lesson.cefrLevel}
            {newWords.length > 0 && <> · {newWords.length} new words</>}
            {buildsOnEarlier && <> · builds on {earlierCount} earlier word{earlierCount === 1 ? "" : "s"}</>}
            {" "}· saved in your lessons
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild className="h-12 rounded-lg bg-brand-yellow px-6 text-base font-semibold text-brand-navy hover:bg-brand-yellow-light">
            <Link href={`/lessons/${lesson.id}`}>Open the lesson</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-lg border-brand-navy px-5 text-base font-semibold text-brand-navy"
            onClick={copyClassLink}
            disabled={copyState === "copying"}
          >
            {copyState === "copied" ? <Check className="mr-2 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-2 h-4 w-4" aria-hidden="true" />}
            {copyState === "copied" ? "Link copied" : "Copy the class link"}
          </Button>
        </div>
        <p className="text-sm font-normal text-gray-600" role="status">
          {copyState === "copied" && <>Optional class link copied. Send it to {name ?? "your student"} if you’d like them to open the lesson themselves (no account needed) and control the pace.</>}
          {copyState === "failed" && classLink && <>Copy it yourself: <span className="select-all break-all font-semibold text-brand-navy">{classLink}</span></>}
          {copyState === "failed" && !classLink && <>We couldn’t make the link. Open the lesson and use “Copy link” there.</>}
          {(copyState === "idle" || copyState === "copying") && <>Open the lesson and share your screen in class. Optional: copy the class link to engage {name ?? "your student"} and let them control the pace themselves (no account needed).</>}
        </p>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3" data-testid="class-length-picker">
          <p className="text-sm font-medium text-brand-navy">
            How long is your class? Pick a class length; you can change it any time.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {CLASS_LENGTHS.map((length) => {
              const selected = selectedLength === length;
              return (
                <button
                  key={length}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseClassLength(length)}
                  className={`flex min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-2 text-center transition-colors ${
                    selected
                      ? "border-brand-navy bg-brand-navy text-white hover:bg-brand-navy/90"
                      : "border-slate-300 bg-white text-brand-navy hover:border-brand-navy hover:bg-slate-50"
                  }`}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">{length} min</span>
                  {length === 30 && (
                    <span className={`text-[11px] font-normal ${selected ? "text-white/80" : "text-gray-500"}`}>
                      Suggested
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <Link
            href={teachPath(lesson.id, selectedLength)}
            onClick={() => trackEvent("presenter_route_picked", { from: "lesson_ready", class_length: selectedLength })}
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center rounded-lg border border-brand-navy bg-white px-4 py-2 text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white transition-colors"
          >
            Open your presenter ({selectedLength} min)
          </Link>
          <p className="text-xs font-normal text-gray-600">
            Shows how to run each stage while you teach, and sets the stages for the class link.
          </p>
        </div>
        {forStudent && name && lesson.studentId != null && (
          <SendStudentPageButton
            studentId={lesson.studentId}
            studentName={name}
            lessonId={lesson.id}
            when="before_class"
            location="lesson_ready"
            variant="outline"
          />
        )}

        {!forStudent && (
          <AddNextStudentPanel lesson={lesson} location="lesson_ready" />
        )}

        {forStudent && name && note && !buildsOnEarlier && canMakeNext && (
          <div className="border-t border-gray-200 pt-5 space-y-3" data-testid="next-week-offer">
            <div>
              <h3 className="text-base font-semibold text-brand-navy">Do you see {name} every week?</h3>
              <p className="text-sm font-normal text-gray-600">
                Make next week’s lesson now. It avoids re-teaching {newWords.length > 0 ? `these ${newWords.length} words` : "this lesson’s words"},
                and you’ll see how {name}’s lessons build on each other.
                {freeLessonsLeft != null && freeLessonsLeft > 0 && <> It uses 1 of your {freeLessonsLeft} free lesson{freeLessonsLeft === 1 ? "" : "s"}.</>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {nextTopicIdeas(lesson.topic).map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm text-brand-navy hover:border-brand-navy"
                  onClick={() => makeNext(idea, "idea")}
                >
                  {idea}
                </button>
              ))}
            </div>
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                makeNext(ownTopic, "typed");
              }}
            >
              <Input
                aria-label="Your own topic for next week’s lesson"
                placeholder="Or your own topic"
                value={ownTopic}
                onChange={(e) => setOwnTopic(e.target.value)}
                className="min-w-0 flex-1 basis-56 bg-white"
                maxLength={300}
              />
              <Button type="submit" variant="outline" className="border-brand-navy text-brand-navy" disabled={ownTopic.trim().length < 3}>
                Make next week’s lesson
              </Button>
            </form>
          </div>
        )}

        {fromLibrary && !canMakeNext && name && (
          <p className="text-sm font-normal text-gray-600" data-testid="library-upgrade-line">
            Want a lesson on {name}’s own topic?{" "}
            <a
              href={SUBSCRIBE_PATH}
              onClick={() => trackEvent("free_lesson_upgrade_clicked", { location: "lesson_ready" })}
              className="font-semibold text-brand-navy underline underline-offset-2"
            >
              Unlimited makes one in 1–2 minutes.
            </a>
          </p>
        )}

        <p className="text-sm font-normal">
          <Link
            href={forStudent ? `/generate?studentId=${lesson.studentId}` : "/generate"}
            className="text-brand-navy underline underline-offset-2"
          >
            {forStudent && name ? `Make another lesson for ${name}` : "Make another lesson"}
          </Link>
        </p>

        <p className="text-xs font-normal text-gray-600 print:hidden" data-testid="founder-walkthrough-link">
          Want help making your student's next lesson?{" "}
          <a
            href={FOUNDER_WALKTHROUGH_CALL_URL}
            target="_blank"
            rel="noopener"
            className="text-brand-navy underline underline-offset-2 hover:text-brand-navy/80"
          >
            Book a 15-minute call with Dave.
          </a>
        </p>
      </section>

      <aside className="rounded-xl border border-gray-200 bg-white p-5 md:p-6 space-y-5 self-start">
        {newWords.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-base font-semibold text-brand-navy">
              {buildsOnEarlier ? "New today" : `This lesson’s ${newWords.length} new words`}
            </h3>
            <WordChips words={newWords} kind="new" />
          </div>
        )}

        {buildsOnEarlier && name && (
          <div className="space-y-2" data-testid="not-taught-again">
            <h3 className="text-base font-semibold text-brand-navy">Not taught again</h3>
            <p className="text-sm font-normal text-gray-600">
              {earlierCount} word{earlierCount === 1 ? "" : "s"} from {name}’s earlier lessons.
            </p>
            <WordChips words={earlierList.slice(0, EARLIER_WORDS_SHOWN)} kind="known" />
            {hiddenEarlier > 0 && <p className="text-sm font-normal text-gray-600">and {hiddenEarlier} more</p>}
          </div>
        )}

        {stillLearning.length > 0 && name && (
          <div className="space-y-2" data-testid={stillLearningInReading.length > 0 ? "still-learning-in-reading" : "still-learning-words"}>
            <h3 className="text-base font-semibold text-brand-navy">Words {name} is still practising</h3>
            {stillLearningInReading.length > 0 ? (
              <>
                <p className="text-sm font-normal text-gray-600">
                  Marked ‘Not yet’ in flashcards. These appear in today’s reading:
                </p>
                <WordChips words={stillLearningInReading} kind="known" />
              </>
            ) : (
              <>
                <p className="text-sm font-normal text-gray-600">
                  Marked ‘Not yet’ in flashcards. None of them appear in today’s reading.
                </p>
                <WordChips words={stillLearning} kind="known" />
              </>
            )}
          </div>
        )}

        {backInReading.sentences.length > 0 && (
          <div className="space-y-2" data-testid="back-in-reading">
            <h3 className="text-base font-semibold text-brand-navy">Back in today’s reading</h3>
            {backInReading.sentences.map((parts, i) => (
              <p key={i} className="border-l-2 border-teal-700 pl-3 text-sm font-normal leading-relaxed text-brand-navy">
                <Marked parts={parts} />
              </p>
            ))}
          </div>
        )}

        {forStudent && name && !buildsOnEarlier && (
          <p className="text-sm font-normal text-gray-600">
            Kept under {name}’s name, so the next lesson avoids re-teaching them. After class, press “We did this” at the end of the
            lesson and they join {name}’s flashcards.
          </p>
        )}
        {forStudent && name && buildsOnEarlier && (
          <p className="text-sm font-normal text-gray-600">
            After class, press “We did this” at the end of the lesson and today’s words join {name}’s flashcards.
          </p>
        )}
        {!forStudent && (
          <p className="text-sm font-normal text-gray-600">
            This lesson isn’t saved to a student. Make one with a student’s first name and PlanWise remembers their words, so each
            lesson builds on the last.
          </p>
        )}
      </aside>
    </div>
  );
}
