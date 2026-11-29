// @vitest-environment node
//
// A lesson made for a student is checked for words the student already knows
// (server/services/known-word-repair.ts, called from writeLessonText in
// server/lesson-generation.ts) and the outcome is recorded once the lesson is
// saved (server/known-word-checks.ts). The model is a stub:
//  - first reply teaches a known word, the vocabulary retry is clean: the
//    lesson keeps the clean section and the record says 1 then 0;
//  - a retry that still repeats the word, or fails, keeps the lesson as it
//    was and records the repeat;
//  - a lesson for no student is not checked or recorded.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LessonGenerateParams } from "@shared/schema";

const execute = vi.fn(async (_query: unknown) => ({ rows: [] as unknown[] }));
vi.mock("./db", () => ({ db: { execute: (query: unknown) => execute(query) } }));
vi.mock("./storage", () => ({ storage: {} }));

import { writeLessonText } from "./lesson-generation";
import { knownWordCheckLogLine, recordKnownWordCheck } from "./known-word-checks";
import { checkKnownWords } from "./services/known-word-repair";
import { completeLesson, sectionOf, vocabularyWord } from "./services/lesson-check.fixture";
import { targetWordsOf } from "@shared/lesson-words";
import { knownWordLeaksIn } from "@shared/known-word-check";

const PARAMS = {
  cefrLevel: "B1",
  topic: "getting to work",
  focus: "general",
  lessonLength: 60,
  components: [],
  generateImages: true,
} as unknown as LessonGenerateParams;

/** The lesson's first reply teaches "commute", which the student knows as "commuting". */
const KNOWN = ["commuting", "negotiate", "look forward to"];
const CLEAN_WORDS = ["journey", "deadline", "flexible", "balance", "routine"];

function vocabularyReply(words: string[]) {
  return { type: "vocabulary", title: "New Words", words: words.map(vocabularyWord) };
}

/** Stands in for the OpenRouter service. */
function stubModel(vocabularyReplies: Array<unknown | Error>) {
  const calls: Array<{ type: string; targetWords: string[]; avoid: string[]; model?: string }> = [];
  const replies = [...vocabularyReplies];
  return {
    calls,
    service: {
      generateLesson: vi.fn(async () => completeLesson()),
      regenerateGrammarSpotlight: vi.fn(),
      async regenerateLessonSection(type: string, _params: unknown, lesson: { targetWords: string[] }, avoid: string[] = [], model?: string) {
        calls.push({ type, targetWords: [...lesson.targetWords], avoid: [...avoid], model });
        const reply = replies.shift();
        if (reply instanceof Error) throw reply;
        return reply;
      },
    },
  };
}

/** The values (not the SQL text) of a drizzle query. */
function sqlValues(query: unknown): unknown[] {
  const chunks = (query as { queryChunks?: unknown[] }).queryChunks ?? [];
  return chunks.filter((chunk) => !(chunk && typeof chunk === "object" && Array.isArray((chunk as { value?: unknown }).value)));
}

function sqlText(query: unknown): string {
  const chunks = (query as { queryChunks?: unknown[] }).queryChunks ?? [];
  return chunks
    .map((chunk) => (chunk && typeof chunk === "object" && Array.isArray((chunk as { value?: unknown }).value) ? (chunk as { value: string[] }).value.join("") : ""))
    .join("");
}

beforeEach(() => {
  execute.mockClear();
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("making a lesson for a student", () => {
  it("replaces a vocabulary section that teaches a known word, and records 1 then 0", async () => {
    const model = stubModel([vocabularyReply(CLEAN_WORDS)]);
    const { content, knownWordCheck } = await writeLessonText(model.service, PARAMS, KNOWN, "test-model", "job1");

    expect(model.calls).toEqual([
      {
        type: "vocabulary",
        // No target words, so the request chooses new ones...
        targetWords: [],
        // ...avoiding the student's words and the word the first reply repeated.
        avoid: [...KNOWN, "commute"],
        model: "test-model",
      },
    ]);
    expect(targetWordsOf(content)).toEqual(CLEAN_WORDS);
    expect(knownWordLeaksIn(content, KNOWN).vocabulary).toEqual([]);
    // Ready for pictures like the first reply's words, and the section keeps its own title.
    const words = sectionOf(content, "vocabulary").words;
    expect(words.every((w: any) => w.imageBase64 === null && typeof w.imagePrompt === "string")).toBe(true);
    expect(sectionOf(content, "vocabulary").title).toBe("New Words");

    expect(knownWordCheck).toEqual({
      knownWords: 3,
      leaksFirst: 1,
      leaksFinal: 0,
      wordsFirst: ["commute"],
      wordsFinal: [],
      retried: true,
    });

    await recordKnownWordCheck(42, 7, knownWordCheck);
    const insert = execute.mock.calls.map(([query]) => query).find((query) => /INSERT INTO known_word_checks/.test(sqlText(query)));
    expect(insert).toBeDefined();
    expect(sqlValues(insert)).toEqual([42, 7, 3, 1, 0, true, "commute", null]);
    expect(console.log).toHaveBeenCalledWith('[known-words] lesson=42 leaks_first=1 leaks_final=0 retried=true words="commute"');
  });

  it("keeps the lesson when the retry still teaches a known word, and records the repeat", async () => {
    const model = stubModel([vocabularyReply(["commutes", "deadline", "flexible", "balance", "routine"])]);
    const { content, knownWordCheck } = await writeLessonText(model.service, PARAMS, KNOWN, "test-model", "job2");

    expect(targetWordsOf(content)).toEqual(["commute", "deadline", "flexible", "balance", "routine"]);
    expect(knownWordCheck).toMatchObject({ leaksFirst: 1, leaksFinal: 1, wordsFinal: ["commute"], retried: true });
  });

  it("keeps the lesson when the retry fails or is incomplete", async () => {
    const failed = await writeLessonText(stubModel([new Error("timeout")]).service, PARAMS, KNOWN, "m", "job3");
    expect(targetWordsOf(failed.content)).toContain("commute");
    expect(failed.knownWordCheck).toMatchObject({ leaksFirst: 1, leaksFinal: 1 });

    const short = await writeLessonText(stubModel([vocabularyReply(["journey", "deadline"])]).service, PARAMS, KNOWN, "m", "job4");
    expect(targetWordsOf(short.content)).toContain("commute");
    expect(short.knownWordCheck).toMatchObject({ leaksFirst: 1, leaksFinal: 1 });

    const empty = await writeLessonText(stubModel([{ nothing: true }]).service, PARAMS, KNOWN, "m", "job5");
    expect(empty.knownWordCheck).toMatchObject({ leaksFirst: 1, leaksFinal: 1 });
  });

  it("asks nothing more when the lesson repeats no known word, and still records the check", async () => {
    const model = stubModel([]);
    const { knownWordCheck } = await writeLessonText(model.service, PARAMS, ["negotiate"], "m", "job6");
    expect(model.calls).toEqual([]);
    expect(knownWordCheck).toEqual({ knownWords: 1, leaksFirst: 0, leaksFinal: 0, wordsFirst: [], wordsFinal: [], retried: false });
  });

  it("does not check or record a lesson with no words to avoid", async () => {
    const model = stubModel([]);
    const { knownWordCheck } = await writeLessonText(model.service, PARAMS, [], "m", "job7");
    expect(knownWordCheck).toBeNull();
    await recordKnownWordCheck(1, null, knownWordCheck);
    expect(execute).not.toHaveBeenCalled();
  });
});

describe("idioms and phrasal verbs that repeat a known word", () => {
  const expressions = (names: string[]) => ({
    type: "expressions",
    title: "Idioms & Phrasal Verbs",
    items: names.map((expression) => ({ expression, kind: "phrasal verb", meaning: "m", example: "e", yourTurn: "q?" })),
  });

  it("are taken out of their section, which keeps the others", async () => {
    const lesson = completeLesson();
    lesson.sections.push(expressions(["looking forward to", "set off", "run into"]));
    const result = await checkKnownWords(lesson, { params: PARAMS, regenerator: stubModel([]).service, knownWords: KNOWN });
    expect(sectionOf(lesson, "expressions").items.map((i: any) => i.expression)).toEqual(["set off", "run into"]);
    expect(result).toMatchObject({ leaksFirst: 2, leaksFinal: 1, retried: true });
  });

  it("stay when they are the whole section, and are counted", async () => {
    const lesson = completeLesson();
    sectionOf(lesson, "vocabulary").words = CLEAN_WORDS.map(vocabularyWord);
    lesson.sections.push(expressions(["looking forward to"]));
    const result = await checkKnownWords(lesson, { params: PARAMS, regenerator: stubModel([]).service, knownWords: KNOWN });
    expect(sectionOf(lesson, "expressions").items).toHaveLength(1);
    expect(result).toMatchObject({ leaksFirst: 1, leaksFinal: 1, retried: false });
  });
});

describe("recording", () => {
  it("never throws when the database is unavailable", async () => {
    execute.mockRejectedValueOnce(new Error("db down"));
    await expect(
      recordKnownWordCheck(5, 1, { knownWords: 1, leaksFirst: 0, leaksFinal: 0, wordsFirst: [], wordsFinal: [], retried: false }),
    ).resolves.toBeUndefined();
  });

  it("writes one plain log line per check", () => {
    expect(
      knownWordCheckLogLine(9, { knownWords: 4, leaksFirst: 0, leaksFinal: 0, wordsFirst: [], wordsFinal: [], retried: false }),
    ).toBe("[known-words] lesson=9 leaks_first=0 leaks_final=0 retried=false");
  });
});
