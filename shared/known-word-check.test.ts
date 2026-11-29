// @vitest-environment node
//
// The check that a lesson made for a student doesn't teach a word they
// already know (shared/known-word-check.ts): the same word in another regular
// form counts, a different word that merely starts the same way never does.
import { describe, expect, it } from "vitest";
import {
  findKnownWordLeaks,
  isSameWord,
  knownWordLeaksIn,
  lessonWordsToCheck,
  measureKnownWords,
  normaliseWord,
  regularFormsOf,
} from "./known-word-check";

describe("normaliseWord", () => {
  it("ignores capitals, punctuation, quote marks, bold marks, notes in brackets and extra spaces", () => {
    expect(normaliseWord("  **Negotiate** ")).toBe("negotiate");
    expect(normaliseWord("“Deal  with”.")).toBe("deal with");
    expect(normaliseWord("commute (v.)")).toBe("commute");
    expect(normaliseWord("make up one’s mind!")).toBe("make up ones mind");
  });

  it("reads hyphens as spaces", () => {
    expect(normaliseWord("well-being")).toBe("well being");
    expect(normaliseWord("long–term")).toBe("long term");
  });
});

describe("isSameWord: forms that match", () => {
  const pairs: Array<[string, string]> = [
    // the same word
    ["deadline", "Deadline"],
    ["look forward to", "Look  forward to."],
    ["well-being", "well being"],
    ["to negotiate", "negotiate"],
    // plurals and third person
    ["deadline", "deadlines"],
    ["commute", "commutes"],
    ["box", "boxes"],
    ["watch", "watches"],
    ["tomato", "tomatoes"],
    ["bus", "buses"],
    ["city", "cities"],
    ["opportunity", "opportunities"],
    ["play", "plays"],
    // past tense
    ["negotiate", "negotiated"],
    ["agree", "agreed"],
    ["free", "freed"],
    ["need", "needed"],
    ["study", "studied"],
    ["stop", "stopped"],
    ["travel", "travelled"],
    ["visit", "visited"],
    ["open", "opened"],
    ["play", "played"],
    // -ing, with the e dropped, the last letter doubled, or ie made y
    ["negotiate", "negotiating"],
    ["commute", "commuting"],
    ["run", "running"],
    ["set", "setting"],
    ["plan", "planning"],
    ["travel", "travelling"],
    ["fall", "falling"],
    ["study", "studying"],
    ["lie", "lying"],
    ["see", "seeing"],
    ["agree", "agreeing"],
    ["procrastinate", "procrastinating"],
    // two forms of the same word, neither of them the base form
    ["negotiating", "negotiated"],
    ["studies", "studied"],
    ["stopped", "stopping"],
    // comparatives and superlatives with a clear ending
    ["happy", "happier"],
    ["easy", "easiest"],
    ["cheap", "cheapest"],
    ["big", "biggest"],
    // phrases: each word may take its own form
    ["deal with", "deals with"],
    ["deal with", "dealing with"],
    ["look forward to", "looking forward to"],
    ["get on with", "gets on with"],
    ["take off", "taking off"],
    ["run out of", "running out of"],
    ["carry on", "carried on"],
    ["cut corners", "cutting corners"],
    ["burn the midnight oil", "burning the midnight oil"],
  ];

  for (const [known, lesson] of pairs) {
    it(`"${known}" and "${lesson}"`, () => {
      expect(isSameWord(known, lesson)).toBe(true);
      expect(isSameWord(lesson, known)).toBe(true);
    });
  }
});

describe("isSameWord: different words that must not match", () => {
  const pairs: Array<[string, string]> = [
    // starts the same, is a different word
    ["pro", "process"],
    ["process", "progress"],
    ["for", "forest"],
    ["even", "event"],
    ["car", "career"],
    ["deal", "dealer"],
    // -er usually makes a different word
    ["manage", "manager"],
    ["teach", "teacher"],
    ["flow", "flower"],
    ["let", "letter"],
    ["corn", "corner"],
    ["use", "user"],
    // -e + -st and -e + -d that make a different word
    ["hone", "honest"],
    ["mode", "modest"],
    ["see", "seed"],
    ["fee", "feed"],
    // the doubling rule for short words
    ["hop", "hoping"],
    ["hope", "hopping"],
    ["hop", "hope"],
    ["plan", "plane"],
    // plural-looking words with their own meaning
    ["new", "news"],
    ["mean", "means"],
    ["good", "goods"],
    ["saving", "savings"],
    ["even", "evening"],
    // one or two letters
    ["go", "goes"],
    ["be", "bed"],
    // phrases need the same number of words
    ["deal", "deal with"],
    ["get on", "get on with"],
    ["look forward", "look forward to"],
    ["break the ice", "break the rules"],
    // irregular forms are not matched (a known limit)
    ["go", "went"],
    ["bring", "brought"],
  ];

  for (const [a, b] of pairs) {
    it(`"${a}" and "${b}"`, () => {
      expect(isSameWord(a, b)).toBe(false);
      expect(isSameWord(b, a)).toBe(false);
    });
  }

  it("never matches empty text", () => {
    expect(isSameWord("", "")).toBe(false);
    expect(isSameWord("  ", "word")).toBe(false);
    expect(isSameWord("**", "**")).toBe(false);
  });
});

describe("regularFormsOf", () => {
  it("makes the regular forms of a verb", () => {
    expect([...regularFormsOf("negotiate")]).toEqual(expect.arrayContaining(["negotiates", "negotiated", "negotiating"]));
    expect([...regularFormsOf("stop")]).toEqual(expect.arrayContaining(["stops", "stopped", "stopping"]));
  });

  it("makes no forms for short words, odd text or exact-only words", () => {
    expect(regularFormsOf("go").size).toBe(0);
    expect(regularFormsOf("café").size).toBe(0);
    expect(regularFormsOf("news").size).toBe(0);
  });
});

describe("findKnownWordLeaks", () => {
  const known = ["negotiate", "deal with", "Deadline", "commute", "look forward to"];

  it("finds lesson words that repeat a known word, in the lesson's order, with both spellings", () => {
    expect(findKnownWordLeaks(["budget", "Negotiating", "deadlines", "flexible", "deals with"], known)).toEqual([
      { word: "Negotiating", known: "negotiate" },
      { word: "deadlines", known: "Deadline" },
      { word: "deals with", known: "deal with" },
    ]);
  });

  it("finds nothing in a lesson of new words", () => {
    expect(findKnownWordLeaks(["budget", "flexible", "routine", "balance", "process"], known)).toEqual([]);
  });

  it("counts a word the lesson lists twice once", () => {
    expect(findKnownWordLeaks(["commute", "Commute ", "commuting"], known)).toEqual([
      { word: "commute", known: "commute" },
      { word: "commuting", known: "commute" },
    ]);
  });

  it("copes with an empty list and things that are not text", () => {
    expect(findKnownWordLeaks([], known)).toEqual([]);
    expect(findKnownWordLeaks(["negotiate"], [])).toEqual([]);
    expect(findKnownWordLeaks([42 as unknown as string, "", "commute"], ["", null as unknown as string, "commute"])).toEqual([
      { word: "commute", known: "commute" },
    ]);
  });
});

describe("a lesson's words", () => {
  const lesson = {
    title: "Asking for a pay rise",
    sections: [
      { type: "reading", paragraphs: ["…"] },
      {
        type: "vocabulary",
        words: [{ term: "Negotiating" }, { term: "salary" }, { word: "raise" }, { term: "" }, { term: "budget" }],
      },
      {
        type: "expressions",
        items: [
          { expression: "deals with", kind: "phrasal verb", meaning: "m", example: "e", yourTurn: "q?" },
          { expression: "bring up", kind: "phrasal verb", meaning: "m", example: "e", yourTurn: "q?" },
          { expression: "no meaning", kind: "idiom" },
        ],
      },
    ],
  };

  it("are its target words and its usable idioms and phrasal verbs", () => {
    expect(lessonWordsToCheck(lesson)).toEqual({
      vocabulary: ["Negotiating", "salary", "raise", "budget"],
      expressions: ["deals with", "bring up"],
    });
  });

  it("reads stored (JSON text) content too, and a lesson without sections", () => {
    expect(lessonWordsToCheck(JSON.stringify(lesson)).vocabulary).toHaveLength(4);
    expect(lessonWordsToCheck({ title: "x" })).toEqual({ vocabulary: [], expressions: [] });
    expect(lessonWordsToCheck(null)).toEqual({ vocabulary: [], expressions: [] });
  });

  it("are measured without changing the lesson", () => {
    const before = JSON.stringify(lesson);
    expect(measureKnownWords(lesson, ["negotiate", "deal with", " "])).toEqual({
      knownWords: 2,
      leaks: 2,
      words: ["Negotiating", "deals with"],
    });
    expect(JSON.stringify(lesson)).toBe(before);
    expect(measureKnownWords(lesson, [])).toBeNull();
  });

  it("are checked separately for leaks", () => {
    expect(knownWordLeaksIn(lesson, ["negotiate", "deal with"])).toEqual({
      vocabulary: [{ word: "Negotiating", known: "negotiate" }],
      expressions: [{ word: "deals with", known: "deal with" }],
    });
  });
});
