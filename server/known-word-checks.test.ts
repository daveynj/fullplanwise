// @vitest-environment node
//
// A lesson made for a student is measured against the words the student
// already knows (writeLessonText in server/lesson-generation.ts, using
// shared/known-word-check.ts) and the result is recorded once the lesson is
// saved (server/known-word-checks.ts). Measure only:
//  - a repeated known word is counted and recorded with the word;
//  - the lesson is exactly what the model returned, and nothing more is asked;
//  - a lesson with no words to avoid is not checked or recorded;
//  - recording never throws.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LessonGenerateParams } from "@shared/schema";

const execute = vi.fn(async (_query: unknown) => ({ rows: [] as unknown[] }));
const storageMock = vi.hoisted(() => ({
  getStudent: vi.fn(),
  getStudentVocabulary: vi.fn(async () => [] as unknown[]),
  getPlannedLessonWords: vi.fn(async () => [] as string[]),
}));
vi.mock("./db", () => ({ db: { execute: (query: unknown) => execute(query) } }));
vi.mock("./storage", () => ({ storage: storageMock }));

import { studentHistoryForTeacher, writeLessonText } from "./lesson-generation";
import { knownWordCheckLogLine, recordKnownWordCheck } from "./known-word-checks";
import { completeLesson } from "./services/lesson-check.fixture";

const PARAMS = {
  cefrLevel: "B1",
  topic: "getting to work",
  focus: "general",
  lessonLength: 60,
  components: [],
  generateImages: true,
} as unknown as LessonGenerateParams;

/** The fixture lesson teaches "commute", which this student knows as "commuting". */
const KNOWN = ["commuting", "negotiate", "look forward to"];

/** Stands in for the OpenRouter service; a section request would fail the test. */
function stubModel(lesson: unknown = completeLesson()) {
  return {
    generateLesson: vi.fn(async () => lesson),
    regenerateGrammarSpotlight: vi.fn(),
    regenerateLessonSection: vi.fn(async () => {
      throw new Error("not expected");
    }),
  };
}

function isStringChunk(chunk: unknown): boolean {
  return Boolean(chunk && typeof chunk === "object" && Array.isArray((chunk as { value?: unknown }).value));
}

/** The values (not the SQL text) of a drizzle query. */
function sqlValues(query: unknown): unknown[] {
  return ((query as { queryChunks?: unknown[] }).queryChunks ?? []).filter((chunk) => !isStringChunk(chunk));
}

function sqlText(query: unknown): string {
  return ((query as { queryChunks?: unknown[] }).queryChunks ?? [])
    .map((chunk) => (isStringChunk(chunk) ? (chunk as { value: string[] }).value.join("") : ""))
    .join("");
}

const inserts = () =>
  execute.mock.calls.map(([query]) => query).filter((query) => /INSERT INTO known_word_checks/.test(sqlText(query)));

beforeEach(() => {
  execute.mockReset();
  execute.mockImplementation(async () => ({ rows: [] }));
  storageMock.getStudent.mockReset();
  storageMock.getStudentVocabulary.mockReset();
  storageMock.getStudentVocabulary.mockResolvedValue([]);
  storageMock.getPlannedLessonWords.mockReset();
  storageMock.getPlannedLessonWords.mockResolvedValue([]);
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("making a lesson for a student", () => {
  it("counts a repeated known word and records it, leaving the lesson exactly as the model wrote it", async () => {
    const model = stubModel();
    const { content, knownWordCheck } = await writeLessonText(model, PARAMS, KNOWN, "test-model", "job1");

    expect(content).toEqual(completeLesson());
    expect(model.generateLesson).toHaveBeenCalledTimes(1);
    expect(model.regenerateLessonSection).not.toHaveBeenCalled();
    expect(knownWordCheck).toEqual({ knownWords: 3, leaks: 1, words: ["commute"] });

    await recordKnownWordCheck(42, 7, knownWordCheck);
    expect(inserts()).toHaveLength(1);
    expect(sqlValues(inserts()[0])).toEqual([42, 7, 3, 1, 1, "commute"]);
    expect(console.log).toHaveBeenCalledWith('[known-words] lesson=42 leaks_first=1 leaks_final=1 words="commute"');
  });

  it("counts idioms and phrasal verbs too, without removing them", async () => {
    const lesson = completeLesson();
    lesson.sections.push({
      type: "expressions",
      items: [{ expression: "looking forward to", kind: "phrasal verb", meaning: "m", example: "e", yourTurn: "q?" }],
    });
    const { content, knownWordCheck } = await writeLessonText(stubModel(lesson), PARAMS, KNOWN, "m", "job2");
    expect(content.sections.at(-1).items).toHaveLength(1);
    expect(knownWordCheck).toEqual({ knownWords: 3, leaks: 2, words: ["commute", "looking forward to"] });
  });

  it("records a clean lesson as a check with no repeats", async () => {
    const { knownWordCheck } = await writeLessonText(stubModel(), PARAMS, ["negotiate"], "m", "job3");
    expect(knownWordCheck).toEqual({ knownWords: 1, leaks: 0, words: [] });
    await recordKnownWordCheck(43, 7, knownWordCheck);
    expect(sqlValues(inserts()[0])).toEqual([43, 7, 1, 0, 0, null]);
    expect(console.log).toHaveBeenCalledWith("[known-words] lesson=43 leaks_first=0 leaks_final=0");
  });

  it("does not check or record a lesson with no words to avoid", async () => {
    const { knownWordCheck } = await writeLessonText(stubModel(), PARAMS, [], "m", "job4");
    expect(knownWordCheck).toBeNull();
    await recordKnownWordCheck(1, null, knownWordCheck);
    expect(execute).not.toHaveBeenCalled();
  });

  it("returns the lesson untouched when the reply has no sections to check", async () => {
    const odd = { title: "Odd", sections: "not a list" };
    const { content, knownWordCheck } = await writeLessonText(stubModel(odd), PARAMS, KNOWN, "m", "job5");
    expect(content).toBe(odd);
    expect(knownWordCheck).toEqual({ knownWords: 3, leaks: 0, words: [] });
  });

  it("passes still-learning practice words to generateLesson without inflating recorded known-word stats", async () => {
    const model = stubModel();
    const { knownWordCheck } = await writeLessonText(model, PARAMS, ["negotiate"], "test-model", "job6", ["commute"]);

    expect(model.generateLesson).toHaveBeenCalledWith(PARAMS, ["negotiate"], "test-model", {
      logPrefix: "[Job job6]",
      stillLearning: ["commute"],
    });
    expect(knownWordCheck).toEqual({ knownWords: 1, leaks: 0, words: [] });
  });
});

describe("studentHistoryForTeacher", () => {
  it("yields no words when studentId belongs to another teacher", async () => {
    storageMock.getStudent.mockResolvedValue({ id: 7, teacherId: 99 });

    const history = await studentHistoryForTeacher(7, 10, "[Job x]");

    expect(history).toEqual({ avoidWords: [], stillLearning: [] });
    expect(storageMock.getStudentVocabulary).not.toHaveBeenCalled();
    expect(storageMock.getPlannedLessonWords).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
  });

  it("loads avoid words and still-learning words for the teacher's own student", async () => {
    storageMock.getStudent.mockResolvedValue({ id: 7, teacherId: 10 });
    storageMock.getStudentVocabulary.mockResolvedValue([
      { word: "mitigate", source: "lesson", learnedAt: new Date("2026-11-20T10:00:00Z") },
    ]);
    storageMock.getPlannedLessonWords.mockResolvedValue(["deadline"]);
    execute.mockResolvedValueOnce({
      rows: [{ student_id: 7, word: "mitigate", practice_level: 0, again_count: 2 }],
    });

    const history = await studentHistoryForTeacher(7, 10, "[Job y]");

    expect(history).toEqual({ avoidWords: ["mitigate", "deadline"], stillLearning: ["mitigate"] });
  });
});

describe("recording", () => {
  it("never throws when the database is unavailable", async () => {
    execute.mockRejectedValue(new Error("db down"));
    await expect(recordKnownWordCheck(5, 1, { knownWords: 1, leaks: 1, words: ["commute"] })).resolves.toBeUndefined();
  });

  it("writes one plain log line per check", () => {
    expect(knownWordCheckLogLine(9, { knownWords: 4, leaks: 2, words: ['say "no"', "deal with"] })).toBe(
      `[known-words] lesson=9 leaks_first=2 leaks_final=2 words="say 'no', deal with"`,
    );
  });
});
