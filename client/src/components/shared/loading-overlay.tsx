import { useState, useEffect } from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";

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
  "A reading at the student's level that uses each new word 2–3 times",
  "Practice: gap-fill, sentence unscramble and a quiz",
  "Sentence frames at three levels of support",
  "Discussion questions, the heart of the lesson",
  "Every section checked before you see it",
];

export function LoadingOverlay({
  isLoading,
  message = "Generating Your Lesson",
  progressText = "Your lesson will open automatically when ready...",
  studentName,
}: LoadingOverlayProps) {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    if (!isLoading) {
      setVisibleCount(1);
      return;
    }
    // Reveal the list of lesson contents one line at a time.
    const interval = setInterval(() => {
      setVisibleCount(prev => Math.min(prev + 1, LESSON_CONTENTS.length));
    }, 4000);
    return () => clearInterval(interval);
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 max-w-lg text-center">
        <div className="mb-6">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-xl font-nunito font-bold mb-2">{message}</h3>
          <p className="text-sm text-gray-500">{progressText}</p>
        </div>

        <div className="mb-6">
          <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2 overflow-hidden">
            <div className="bg-primary h-2.5 rounded-full w-1/3 animate-pulse"></div>
          </div>
          <p className="text-xs text-gray-500">Usually ready in 1–2 minutes</p>
        </div>

        <div className="p-4 bg-blue-50 rounded-lg text-left">
          <p className="text-xs font-medium text-blue-700 mb-2 flex items-center">
            <Sparkles className="w-4 h-4 text-blue-500 mr-2 flex-shrink-0" />
            Your lesson will include
          </p>
          <ul className="space-y-1.5">
            {LESSON_CONTENTS.slice(0, visibleCount).map(item => (
              <li key={item} className="text-sm text-blue-700 flex items-start">
                <CheckCircle2 className="w-4 h-4 text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {studentName && (
          <div className="mt-4 p-4 bg-emerald-50 rounded-lg text-left text-sm text-emerald-900" data-testid="overlay-memory-note">
            <p className="font-semibold mb-1">How {studentName}’s lessons build on each other</p>
            <p>
              Teach this lesson, then press “We did this”. Its new words join {studentName}’s word list, so the next
              lesson won’t teach them again and brings them back where they fit.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
