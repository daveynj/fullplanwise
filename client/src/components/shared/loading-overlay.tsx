import { useState, useEffect } from "react";
import { Check } from "lucide-react";

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  progressText?: string;
  /** The student the lesson is for, if any: the wait explains how their lessons build on each other. */
  studentName?: string;
}

// True, unnumbered descriptions of what every lesson contains.
export const LESSON_CONTENTS = [
  "Warm-up questions about the topic",
  "5 new words with pictures, pronunciation and examples",
  "A reading at the student's level that uses each new word in context",
  "Practice: gap-fill, sentence unscramble and a quiz",
  "Sentence frames at three levels of support",
  "Discussion questions, the heart of the lesson",
  "Every section checked before you see it",
];

// How a class with a PlanWise lesson runs, for a teacher who hasn't taught one yet.
export const HOW_THE_CLASS_RUNS = [
  "Open the lesson and share your screen in class.",
  "Coach your student through the words, reading and discussion.",
  "Optional: send the class link (no account needed) to engage your student and let them control the pace.",
];

/** Most lessons are ready within this time; the bar slows near the end instead of claiming to know. */
const USUAL_SECONDS = 100;

/** How far along the bar is after `seconds`: steady to about nine tenths, then slower, never full. */
export function waitProgress(seconds: number): number {
  const steady = Math.min(seconds / USUAL_SECONDS, 1) * 0.9;
  const beyond = seconds > USUAL_SECONDS ? 0.08 * (1 - Math.exp(-(seconds - USUAL_SECONDS) / 60)) : 0;
  return Math.min(steady + beyond, 0.98);
}

export function LoadingOverlay({
  isLoading,
  message = "Making your lesson",
  progressText = "Stay on this page. It opens as soon as it is ready.",
  studentName,
}: LoadingOverlayProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setSeconds(0);
      return;
    }
    const started = Date.now();
    const interval = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;

  // Reveal the lesson's contents one line every few seconds.
  const visibleCount = Math.min(1 + Math.floor(seconds / 4), LESSON_CONTENTS.length);
  const slow = seconds > 150;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4" role="dialog" aria-modal="true" aria-labelledby="lesson-wait-title">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 md:p-8 text-left text-brand-navy">
        <h3 id="lesson-wait-title" className="text-xl font-bold">{message}</h3>
        <p className="mt-1 text-sm font-normal text-gray-600">{progressText}</p>

        <div className="mt-5" aria-hidden="true">
          <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-2 w-full origin-left rounded-full bg-brand-navy transition-transform duration-1000 ease-linear"
              style={{ transform: `scaleX(${waitProgress(seconds)})` }}
            />
          </div>
        </div>
        <p className="mt-2 text-sm font-normal text-gray-600" role="status">
          {slow ? "Taking longer than usual. It is still being made." : "Usually ready in 1–2 minutes."}
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <p className="text-sm font-semibold">Your lesson will include</p>
            <ul className="mt-2 space-y-1.5">
              {LESSON_CONTENTS.slice(0, visibleCount).map((item) => (
                <li key={item} className="flex items-start text-sm font-normal">
                  <Check className="mr-2 mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold">How the class runs</p>
            <ol className="mt-2 space-y-1.5">
              {HOW_THE_CLASS_RUNS.map((line, i) => (
                <li key={line} className="flex items-start text-sm font-normal">
                  <span className="mr-2 w-4 shrink-0 font-semibold">{i + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {studentName && (
          <div className="mt-5 rounded-lg bg-teal-50 p-4 text-sm font-normal text-teal-900" data-testid="overlay-memory-note">
            <p className="mb-1 text-sm font-semibold">How {studentName}’s lessons build on each other</p>
            <p className="text-sm font-normal">
              Teach this lesson, then press “We did this”. Its new words join {studentName}’s word list, so the next
              lesson avoids re-teaching them and can bring them back where they fit.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
