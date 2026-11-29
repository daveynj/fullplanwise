import { EXPRESSIONS_COMPONENT, expressionsRulesFor } from "@shared/lesson-expressions";

/**
 * The request the lesson maker sends, built in one place so the form and
 * "make next week's lesson" on the lesson-ready screen ask for the same lesson
 * sequence.
 */

export const LESSON_COMPONENTS = ["warm-up", "vocabulary", "reading", "comprehension", "sentences", "discussion", "quiz"] as const;

/** Whether idioms & phrasal verbs are in the lesson: the level's default unless the teacher chose. */
export function includesExpressions(cefrLevel: string, choice: boolean | null = null): boolean {
  const rules = expressionsRulesFor(cefrLevel);
  return rules !== null && (choice ?? rules.onByDefault);
}

export interface LessonRequestInput {
  cefrLevel: string;
  topic: string;
  studentId?: number;
  category?: string;
  targetVocabulary?: string;
  /** The teacher's choice for idioms & phrasal verbs; null follows the level's default. */
  expressionsChoice?: boolean | null;
}

export function buildLessonRequest(input: LessonRequestInput) {
  const targetVocabulary = input.targetVocabulary?.trim();
  return {
    cefrLevel: input.cefrLevel,
    topic: input.topic,
    studentId: input.studentId,
    targetVocabulary: targetVocabulary || undefined,
    aiProvider: "gemini" as const,
    focus: "general",
    lessonLength: 60,
    category: input.category || "general",
    components: [
      ...LESSON_COMPONENTS,
      ...(includesExpressions(input.cefrLevel, input.expressionsChoice ?? null) ? [EXPRESSIONS_COMPONENT] : []),
    ],
    generateImages: true,
    useStudentHistory: true,
  };
}
