// How to teach each stage of a PlanWise ESL lesson, shown to the teacher in
// the presenter (/teach/:id) while the class screen shows only the lesson.
//
// Written once, from Dave's own explanation of how he teaches a PlanWise
// lesson (it replaces the old generated "Teacher Notes", which were generic).
// Lessons are built for 60 minutes; most online classes are 30. Teachers skip
// stages to fit: these minutes are a suggested route the teacher can change,
// never a rule. A 0 means "suggested to skip at this length".
//
// Stage ids match the section ids in client/src/components/lesson/lesson-content.tsx.

export type ClassLength = 30 | 45 | 60;
export const CLASS_LENGTHS: ClassLength[] = [30, 45, 60];

export interface TeachingStage {
  id: string;
  label: string;
  /** One or two sentences: how to run this stage live. */
  guide: string;
  minutes: Record<ClassLength, number>;
}

export const TEACHING_STAGES: TeachingStage[] = [
  {
    id: "overview",
    label: "Warm-up",
    guide: "Ask two or three of the questions, not all five. Follow what the student says and notice the words they already use about the topic.",
    minutes: { 30: 3, 45: 5, 60: 7 },
  },
  {
    id: "warmup",
    label: "New words",
    guide: "Say each word and let the student repeat it. Check the meaning with the picture, then ask for one sentence about their own life before moving on.",
    minutes: { 30: 6, 45: 8, 60: 10 },
  },
  {
    id: "reading",
    label: "Reading",
    guide: "The student reads the first paragraph aloud; you read the rest. Stop at each new word: what does it mean here?",
    minutes: { 30: 5, 45: 6, 60: 7 },
  },
  {
    id: "vocabulary",
    label: "Vocabulary",
    guide: "Cover the definition. The student explains each word in their own words, then makes a new sentence with it. Look at the synonyms and opposites together.",
    minutes: { 30: 0, 45: 4, 60: 5 },
  },
  {
    id: "comprehension",
    label: "Comprehension",
    guide: "Quick checks. If an answer is wrong, send the student back to the sentence in the reading rather than giving the answer.",
    minutes: { 30: 0, 45: 0, 60: 3 },
  },
  {
    id: "expressions",
    label: "Idioms & phrasal verbs",
    guide: "For each expression, ask for a real example from the student's week. Correct the form gently, keep the idea.",
    minutes: { 30: 0, 45: 4, 60: 5 },
  },
  {
    id: "sentenceFrames",
    label: "Sentence frames",
    guide: "Quiet or unsure today? Start with the first level of support. Confident? Go straight to the third and push for a longer answer.",
    minutes: { 30: 3, 45: 4, 60: 5 },
  },
  {
    id: "grammar",
    label: "Grammar",
    guide: "Point to the pattern in the reading first, then ask for two examples about the student's own life.",
    minutes: { 30: 0, 45: 0, 60: 3 },
  },
  {
    id: "grammarSpotlight",
    label: "Grammar spotlight",
    guide: "Point to the pattern in the reading first, then ask for two examples about the student's own life.",
    minutes: { 30: 0, 45: 0, 60: 3 },
  },
  {
    id: "cloze",
    label: "Fill in the blanks",
    guide: "Let the student try every gap before you check any of them.",
    minutes: { 30: 0, 45: 3, 60: 3 },
  },
  {
    id: "sentenceUnscramble",
    label: "Sentence unscramble",
    guide: "If the student is stuck, give the first word only.",
    minutes: { 30: 0, 45: 0, 60: 2 },
  },
  {
    id: "discussion",
    label: "Discussion",
    guide: "Read the set-up aloud (it's listening practice), then ask the question. Push for more: \"Why?\", \"Can you give me an example?\" This is the heart of the lesson.",
    minutes: { 30: 13, 45: 11, 60: 11 },
  },
  {
    id: "quiz",
    label: "Quiz",
    guide: "Do it together if there's time; otherwise the student can try it when they review the lesson after class.",
    minutes: { 30: 0, 45: 0, 60: 2 },
  },
];

export function stageById(id: string): TeachingStage | undefined {
  return TEACHING_STAGES.find((s) => s.id === id);
}

/**
 * The stages a lesson actually has, in teaching order. A lesson has either a
 * grammar section or a grammar spotlight (or neither), and idioms only when
 * the teacher switched them on.
 */
export function stagesInLesson(content: any, hasGrammarSpotlight = false): TeachingStage[] {
  const sections: any[] = Array.isArray(content?.sections) ? content.sections : [];
  const types = new Set(sections.filter(Boolean).map((s) => s.type));
  const has = (id: string): boolean => {
    switch (id) {
      case "overview": return true;
      case "warmup": return types.has("warmup") || types.has("warm-up");
      case "expressions": return types.has("expressions") || types.has("idioms") || !!content?.expressions;
      case "cloze": return types.has("cloze") || !!content?.cloze;
      case "sentenceUnscramble": return types.has("sentenceUnscramble") || !!content?.sentenceUnscramble;
      case "quiz": return types.has("quiz") || types.has("assessment");
      case "grammarSpotlight": return hasGrammarSpotlight || !!content?.grammarSpotlight;
      case "grammar": return !(hasGrammarSpotlight || content?.grammarSpotlight) && types.has("grammar");
      default: return types.has(id);
    }
  };
  return TEACHING_STAGES.filter((s) => has(s.id));
}

/** The suggested route for a class length: every stage with minutes > 0. */
export function suggestedRoute(stages: TeachingStage[], length: ClassLength): string[] {
  return stages.filter((s) => s.minutes[length] > 0).map((s) => s.id);
}

/** Minutes for a stage at this length; a stage the teacher switched on keeps its full-hour time. */
export function stageMinutes(stage: TeachingStage, length: ClassLength): number {
  return stage.minutes[length] || stage.minutes[60];
}

export function routeMinutes(stages: TeachingStage[], route: string[], length: ClassLength): number {
  return stages.filter((s) => route.includes(s.id)).reduce((sum, s) => sum + stageMinutes(s, length), 0);
}

/** The class link: the lesson's share address plus the chosen stages. */
export function classLink(sharePath: string, route: string[]): string {
  const params = new URLSearchParams({ class: "1" });
  if (route.length) params.set("stages", route.join(","));
  return `${sharePath}?${params.toString().replace(/%2C/g, ",")}`;
}

/** Reads ?class=1&stages=a,b from a lesson address. */
export function readClassParams(search: string): { classMode: boolean; stages: string[] } {
  const params = new URLSearchParams(search);
  const stages = (params.get("stages") || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(s));
  return { classMode: params.get("class") === "1", stages };
}

/** Link to the teacher's presenter, optionally pre-selecting a class length route. */
export function teachPath(lessonId: number, length?: ClassLength): string {
  return length ? `/teach/${lessonId}?length=${length}` : `/teach/${lessonId}`;
}

/** Reads ?length=30|45|60 from a presenter address, or null if absent or invalid. */
export function readClassLengthParam(search: string): ClassLength | null {
  const raw = new URLSearchParams(search).get("length");
  if (!raw || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return CLASS_LENGTHS.includes(n as ClassLength) ? (n as ClassLength) : null;
}

/**
 * Picks the initial class length and stage route for the presenter.
 * An explicit URL length (?length=30|45|60) wins over a saved route of a
 * different length; otherwise a saved route is restored, falling back to 30 min.
 */
export function resolveInitialRoute(
  stages: TeachingStage[],
  requestedLength: ClassLength | null,
  saved: { length: ClassLength; route: string[] } | null,
): { length: ClassLength; route: string[] } {
  const validSaved = saved
    ? saved.route.filter((id) => stages.some((s) => s.id === id))
    : [];
  if (requestedLength) {
    if (saved && saved.length === requestedLength && validSaved.length) {
      return { length: requestedLength, route: validSaved };
    }
    return { length: requestedLength, route: suggestedRoute(stages, requestedLength) };
  }
  if (saved) {
    return { length: saved.length, route: validSaved };
  }
  return { length: 30, route: suggestedRoute(stages, 30) };
}
