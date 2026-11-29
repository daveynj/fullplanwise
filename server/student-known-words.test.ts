// @vitest-environment node
//
// Words a teacher says a student already knows (server/student-known-words.ts):
//  - a paste becomes a clean list of words and phrases, each once;
//  - only words not already in the student's list are saved, marked "known";
//  - the lesson maker always gets them, however old, next to the newest
//    lesson words;
//  - they stay off the student's own page and flashcards.
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./storage", () => ({
  storage: {
    getStudentVocabulary: vi.fn(),
    addStudentVocabulary: vi.fn(async (rows: unknown[]) => rows),
  },
}));

import { storage } from "./storage";
import {
  KNOWN_WORD_SOURCE,
  MAX_KNOWN_WORDS_PER_PASTE,
  lessonWordsOnly,
  newKnownWordRows,
  parseKnownWords,
  saveKnownWords,
  saveKnownWordsSafely,
  wordsToAvoidFrom,
} from "./student-known-words";

const STUDENT = { id: 7, cefrLevel: "B2" };
const getVocab = storage.getStudentVocabulary as unknown as ReturnType<typeof vi.fn>;
const addVocab = storage.addStudentVocabulary as unknown as ReturnType<typeof vi.fn>;

beforeEach(() => {
  getVocab.mockReset();
  addVocab.mockClear();
});

describe("parseKnownWords", () => {
  it("splits on commas, semicolons, tabs and new lines, and keeps phrases whole", () => {
    expect(parseKnownWords("negotiate, look forward to;deadline\tcommute\r\nget on with"))
      .toEqual(["negotiate", "look forward to", "deadline", "commute", "get on with"]);
  });

  it("drops bullets, numbers, quotes, extra spaces and repeats", () => {
    expect(parseKnownWords("- budget\n2. Budget\n• “launch”\n  sign   off  \n\n,,\n3) deadline."))
      .toEqual(["budget", "launch", "sign off", "deadline"]);
  });

  it("ignores anything that isn't text, and very long lines", () => {
    expect(parseKnownWords(undefined)).toEqual([]);
    expect(parseKnownWords(42)).toEqual([]);
    expect(parseKnownWords("x".repeat(61))).toEqual([]);
  });

  it("takes at most 200 words from one paste", () => {
    const many = Array.from({ length: 250 }, (_, i) => `word${i}`).join(", ");
    expect(parseKnownWords(many)).toHaveLength(MAX_KNOWN_WORDS_PER_PASTE);
  });
});

describe("saving known words", () => {
  it("saves only new words, marked as known, with no lesson", () => {
    const rows = newKnownWordRows(STUDENT, ["Deadline", "negotiate"], [{ word: "deadline " }]);
    expect(rows).toEqual([
      { studentId: 7, lessonId: null, word: "negotiate", definition: null, cefrLevel: "B2", kind: null, source: KNOWN_WORD_SOURCE },
    ]);
  });

  it("writes nothing for an empty box", async () => {
    expect(await saveKnownWords(STUDENT, "  \n ")).toBe(0);
    expect(getVocab).not.toHaveBeenCalled();
    expect(addVocab).not.toHaveBeenCalled();
  });

  it("checks the student's list and adds the rest", async () => {
    getVocab.mockResolvedValue([{ word: "budget" }]);
    expect(await saveKnownWords(STUDENT, "budget, launch, sign off")).toBe(2);
    expect(getVocab).toHaveBeenCalledWith(7);
    expect(addVocab).toHaveBeenCalledWith([
      expect.objectContaining({ word: "launch", source: "known" }),
      expect.objectContaining({ word: "sign off", source: "known" }),
    ]);
  });

  it("never fails the student save: a database error counts as none added", async () => {
    getVocab.mockRejectedValue(new Error("db down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await saveKnownWordsSafely(STUDENT, "budget")).toBe(0);
    log.mockRestore();
  });
});

describe("words a new lesson avoids", () => {
  const at = (day: number) => new Date(Date.UTC(2026, 10, day));

  it("keeps a long-term student's whole word history, not just the newest 50", () => {
    // 17 weekly lessons of about 8 items: the oldest must still be avoided.
    const lessonWords = Array.from({ length: 136 }, (_, i) => ({ word: `lesson${i}`, source: "lesson", learnedAt: new Date(Date.UTC(2026, 0, 1) + i * 86_400_000) }));
    const words = wordsToAvoidFrom(lessonWords);
    expect(words).toHaveLength(136);
    expect(words[0]).toBe("lesson135");
    expect(words).toContain("lesson0");
  });

  it("stops at 400 lesson words (newest kept), and keeps every known word as well", () => {
    const lessonWords = Array.from({ length: 450 }, (_, i) => ({ word: `lesson${i}`, source: "lesson", learnedAt: new Date(Date.UTC(2025, 0, 1) + i * 86_400_000) }));
    const known = [
      { word: "commute", source: "known", learnedAt: at(1) },
      { word: "deadline", source: "known", learnedAt: at(1) },
    ];
    const words = wordsToAvoidFrom([...known, ...lessonWords]);
    expect(words).toHaveLength(402);
    expect(words).toContain("lesson449");
    expect(words).not.toContain("lesson49");
    expect(words).toEqual(expect.arrayContaining(["commute", "deadline"]));
  });

  it("lists a word once even if it is both known and taught", () => {
    const words = wordsToAvoidFrom([
      { word: "Deadline", source: "lesson", learnedAt: at(5) },
      { word: "deadline", source: "known", learnedAt: at(1) },
    ]);
    expect(words).toEqual(["Deadline"]);
  });

  it("treats old rows with no source as lesson words, as before", () => {
    expect(wordsToAvoidFrom([{ word: "strength", source: null, learnedAt: at(3) }])).toEqual(["strength"]);
  });
});

describe("the student's own page", () => {
  it("shows only words from lessons, not the ones the teacher said they knew", () => {
    const rows = [
      { word: "strength", source: "lesson" },
      { word: "commute", source: "known" },
      { word: "budget", source: "manual" },
      { word: "launch", source: null },
    ];
    expect(lessonWordsOnly(rows).map((r) => r.word)).toEqual(["strength", "budget", "launch"]);
  });
});
