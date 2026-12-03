import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GRAMMAR_TOPIC_RULES, grammarTopicHint } from "../shared/topic-hints";

describe("grammar topic hint", () => {
  it.each([
    ["present perfect", "the present perfect"],
    ["Second conditional", "conditionals"],
    ["mixed conditionals", "conditionals"],
    ["past simple", "past tenses"],
    ["past simple vs past continuous", "past tenses"],
    ["irregular verbs", "past tenses"],
    ["Passive voice", "the passive"],
    ["comparatives and superlatives", "comparatives and superlatives"],
    ["modal verbs", "modal verbs"],
    ["must vs have to", "modal verbs"],
    ["Reported speech", "reported speech"],
    ["used to", '"used to"'],
    ["articles", "articles"],
    ["definite and indefinite articles", "articles"],
    ["a/an/the", "articles"],
    ["prepositions of time", "prepositions"],
    ["present simple", "present tenses"],
    ["will vs going to", "future forms"],
    ["verb tenses", "grammar"],
    ["English tenses", "grammar"],
    ["grammar rules", "grammar"],
  ])("recognises %s", (topic, grammar) => {
    expect(grammarTopicHint(topic)?.grammar).toBe(grammar);
    expect(grammarTopicHint(topic)?.suggestion.length).toBeGreaterThan(10);
  });

  it("suggests 'A trip you remember' for past simple", () => {
    expect(grammarTopicHint("past simple")).toEqual({
      grammar: "past tenses",
      suggestion: "A trip you remember",
    });
  });

  it("never flags any of its own suggested conversation topics", () => {
    for (const rule of GRAMMAR_TOPIC_RULES) {
      expect(grammarTopicHint(rule.suggestion), rule.suggestion).toBeNull();
    }
  });

  it.each([
    "",
    "Bucket lists",
    "The rise of luxury Chinese fashion brands",
    "Job interviews in tech",
    "Living your best life",
    "Travel",
    "Reading news articles",
    "Magazine articles about climate change",
    // A long request that already names a real topic is left alone.
    "A lesson about her trip to Japan last summer where she can practise the present perfect and past simple",
  ])("leaves the conversation topic %j alone", (topic) => {
    expect(grammarTopicHint(topic)).toBeNull();
  });
});

describe("first-lesson help and empty states explain what a lesson is", () => {
  it.each([
    "client/src/pages/lesson-generator-page.tsx",
    "client/src/pages/lesson-history-page.tsx",
    "client/src/pages/student-detail-page.tsx",
  ])("%s describes five new words, a reading and a deep conversation", (file) => {
    const text = readFileSync(file, "utf8");
    expect(text).toContain("five new words");
    expect(text).toContain("levelled reading");
    expect(text).toContain("deep conversation");
  });
});
