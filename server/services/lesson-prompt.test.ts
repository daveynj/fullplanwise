import { describe, it, expect } from "vitest";
import type { LessonGenerateParams } from "@shared/schema";
import { expressionsRulesFor } from "@shared/lesson-expressions";
import {
  buildLessonPrompt,
  studentContextNote,
  buildGrammarSpotlightPrompt,
  buildLessonSectionPrompt,
  buildExpressionsPrompt,
  getLevelGuidance,
  LESSON_SECTION_NAMES,
  LESSON_SECTION_TYPES,
  SPELLING_GUIDANCE,
  type LessonSectionContext,
} from "./lesson-prompt";
import { OpenRouterService } from "./openRouter";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

function params(cefrLevel: string, topic = "Daily routines"): LessonGenerateParams {
  return { cefrLevel, topic, focus: "general", lessonLength: 60, components: [], generateImages: true } as LessonGenerateParams;
}

const occurrences = (haystack: string, needle: string) => haystack.split(needle).length - 1;

describe("lesson prompt", () => {
  it.each(LEVELS)("%s prompt describes the class, the student and the level", (level) => {
    const prompt = buildLessonPrompt(params(level));
    const g = getLevelGuidance(level);

    expect(prompt).toContain("relaxed one-to-one conversation class");
    expect(prompt).toContain(`A ${level} student ${g.canUnderstand}`);
    expect(prompt).toContain("The five target words are the new language in this lesson");
    expect(prompt).toContain(`pitched at a ${level} student's level`);
    expect(prompt).toContain(g.languageNote);
    expect(prompt).toContain(g.vocabularyGuidance);
    expect(prompt).toContain(g.definitionGuidance);
    expect(prompt).toContain(`reading text of ${g.readingLength}`);
    expect(prompt).toContain(g.readingGuidance);
    expect(prompt).toContain(g.discussionGuidance);
    expect(prompt).toContain("Conversation style:");
  });

  it.each(LEVELS)("%s prompt keeps the structural rules the app depends on", (level) => {
    const prompt = buildLessonPrompt(params(level));

    expect(prompt).toContain("Return ONLY valid JSON");
    for (const type of ["warmup", "reading", "vocabulary", "comprehension", "sentenceFrames", "cloze", "sentenceUnscramble", "discussion", "quiz"]) {
      expect(prompt).toContain(`"type": "${type}"`);
    }
    expect(prompt).toContain("exactly 5 blanks");
    expect(prompt).toContain("Format blanks as [1:word], [2:word]");
    expect(prompt).toContain("never underscores");
    expect(prompt).toContain("The words array must contain every single word from the correctSentence");
    expect(prompt).toContain("The pedagogicalFrames array must contain all 3 frames");
    expect(occurrences(prompt, '"languageFunction"')).toBe(3);
    expect(prompt).toContain('ending with "No text visible"');
    expect(prompt).toContain(`"level": "${level}"`);
    expect(prompt.trimEnd().endsWith("BEGIN JSON:")).toBe(true);

    const scaffolding = prompt.includes('"lowerLevelScaffolding"');
    expect(scaffolding).toBe(getLevelGuidance(level).needsLowerLevelScaffolding);
  });

  it("no longer steers higher levels toward academic language", () => {
    for (const level of ["B2", "C1", "C2"]) {
      const prompt = buildLessonPrompt(params(level));
      expect(prompt).not.toContain("academic discussions");
      expect(prompt).not.toContain("argumentation");
      expect(prompt).not.toContain("analytical content");
      expect(prompt).not.toContain("sophisticated analysis");
    }
  });

  it("keeps advanced levels demanding", () => {
    expect(buildLessonPrompt(params("C1"))).toContain("Keep the lesson genuinely challenging");
    expect(buildLessonPrompt(params("C1"))).toContain("Avoid words a B2 student would already know");
    expect(buildLessonPrompt(params("C2"))).toContain("Make the lesson demanding");
    for (const level of ["C1", "C2"]) expect(buildLessonPrompt(params(level))).toContain("do not simplify");
    for (const level of ["A1", "A2", "B1", "B2"]) expect(buildLessonPrompt(params(level))).not.toContain("do not simplify");
  });

  it("tells beginner and intermediate lessons to choose the simpler option when unsure", () => {
    for (const level of ["A1", "A2", "B1"]) {
      expect(buildLessonPrompt(params(level))).toContain("use a simpler one");
    }
  });

  it("includes the teacher's request once and never as a title template", () => {
    const topic = "everyday heroes (this student is only 11 years old so no adult questions)";
    const prompt = buildLessonPrompt(params("A2", topic));

    expect(occurrences(prompt, topic)).toBe(1);
    expect(prompt).toContain(`The teacher's request: "${topic}"`);
    expect(prompt).toContain("do not repeat the notes themselves in the lesson");
    expect(prompt).toContain('"title": "Language Practice: [short topic name]"');
  });

  it("adds the student's vocabulary history and required words when given", () => {
    const prompt = buildLessonPrompt({ ...params("B1"), targetVocabulary: "commute, deadline" }, ["habit", "routine"]);
    expect(prompt).toContain("This student has already learned these words: habit, routine");
    expect(prompt).toContain("REQUIRED VOCABULARY: Include these specific words: commute, deadline");

    const plain = buildLessonPrompt(params("B1"));
    expect(plain).not.toContain("STUDENT'S PREVIOUS VOCABULARY");
    expect(plain).not.toContain("WORDS THE STUDENT IS STILL PRACTISING");
    expect(plain).not.toContain("REQUIRED VOCABULARY");
  });

  it("passes still-learning flashcard words as preferred reading reuse, never as target words", () => {
    const prompt = buildLessonPrompt(params("B2"), ["mitigate", "bottleneck", "habit"], ["mitigate", "bottleneck", "Mitigate", "  "]);
    const readingSection = prompt.slice(prompt.indexOf("WRITE THE READING TEXT"), prompt.indexOf("CREATE 5 VOCABULARY CHECK QUESTIONS"));

    expect(prompt).toContain("WORDS THE STUDENT IS STILL PRACTISING:");
    expect(prompt).toContain("In flashcard practice, this student is still working on: mitigate, bottleneck");
    expect(prompt).toContain("Do NOT choose any of these as the 5 new target words");
    expect(readingSection).toContain("Prefer reusing these earlier words the student is still practising only where they fit the topic naturally: mitigate, bottleneck");
    expect(readingSection).toContain("Never force them in, and never teach them as any of the 5 new target words.");
    expect(prompt.toLowerCase()).not.toContain("automatically");

    expect(buildLessonPrompt(params("B2"), ["habit"], [])).toBe(buildLessonPrompt(params("B2"), ["habit"]));
  });

  it("includes still-learning practice words when repairing the reading section or choosing missing vocabulary", () => {
    const lesson: LessonSectionContext = {
      title: "Getting to Work",
      targetWords: ["commute", "deadline", "flexible", "balance", "routine"],
      readingParagraphs: [],
      discussionQuestions: [],
    };
    const reading = buildLessonSectionPrompt("reading", params("B1"), lesson, ["habit"], ["mitigate", "bottleneck"]);
    expect(reading).toContain("Prefer reusing these earlier words the student is still practising only where they fit the topic naturally: mitigate, bottleneck");

    const choosingVocab = buildLessonSectionPrompt("vocabulary", params("B1"), { ...lesson, targetWords: [] }, ["habit"], ["mitigate"]);
    expect(choosingVocab).toContain("WORDS THE STUDENT IS STILL PRACTISING:");
    expect(choosingVocab).toContain("Do NOT choose any of these as the 5 new target words");

    const quiz = buildLessonSectionPrompt("quiz", params("B1"), lesson, ["habit"], ["mitigate"]);
    expect(quiz).not.toContain("WORDS THE STUDENT IS STILL PRACTISING");
  });

  it("falls back to B1 guidance for an unknown level", () => {
    expect(getLevelGuidance("Z9")).toEqual(getLevelGuidance("B1"));
  });

  it("is the prompt the OpenRouter service sends", () => {
    const service = new OpenRouterService("test-key") as unknown as {
      constructLessonPrompt(p: LessonGenerateParams, v: string[], s?: string[]): string;
    };
    expect(service.constructLessonPrompt(params("B2"), ["habit"])).toBe(buildLessonPrompt(params("B2"), ["habit"]));
    expect(service.constructLessonPrompt(params("B2"), ["habit"], ["mitigate"])).toBe(buildLessonPrompt(params("B2"), ["habit"], ["mitigate"]));
  });
});

describe("grammar spotlight prompt", () => {
  it.each(LEVELS)("%s spotlight prompt shares the class and level description", (level) => {
    const topic = "Fast food (this is for a 13 year old boy so no adult questions)";
    const prompt = buildGrammarSpotlightPrompt(topic, level);

    expect(prompt).toContain("relaxed one-to-one conversation lesson");
    expect(prompt).toContain(`A ${level} student ${getLevelGuidance(level).canUnderstand}`);
    expect(prompt).toContain(`natural English that a ${level} student can follow`);
    expect(prompt).toContain("do not repeat the notes themselves in the lesson");
    expect(occurrences(prompt, topic)).toBe(1);
    for (const key of ['"grammarType"', '"examples"', '"highlighted"', '"logicExplanation"', '"communicationImpact"']) {
      expect(prompt).toContain(key);
    }
  });
});

describe("lesson section prompt", () => {
  const lesson: LessonSectionContext = {
    title: "Getting to Work",
    targetWords: ["commute", "deadline", "flexible", "balance", "routine"],
    readingParagraphs: ["The first paragraph of the reading.", "The second paragraph of the reading."],
    discussionQuestions: ["How do you get to work?", "Would you like a flexible job?"],
  };
  const topic = "getting to work (she is a nurse, so avoid office examples)";

  it.each(LESSON_SECTION_TYPES)("asks for just the %s section, written for this lesson", (type) => {
    const prompt = buildLessonSectionPrompt(type, params("B1", topic), lesson);

    expect(prompt).toContain("relaxed one-to-one conversation class");
    expect(prompt).toContain("Return ONLY valid JSON");
    expect(occurrences(prompt, topic)).toBe(1);
    expect(prompt).toContain(`Write the ${LESSON_SECTION_NAMES[type]} section of this lesson.`);
    expect(occurrences(prompt, '"type": "')).toBe(1);
    expect(prompt).toContain(`"type": "${type}"`);
    expect(prompt).toContain('Lesson title: "Getting to Work"');
    expect(prompt).toContain("The 5 target words: commute, deadline, flexible, balance, routine");
    expect(prompt.trimEnd().endsWith("BEGIN JSON:")).toBe(true);
  });

  it("uses the lesson prompt's section templates", () => {
    const full = buildLessonPrompt(params("A2"));
    for (const type of LESSON_SECTION_TYPES) {
      const prompt = buildLessonSectionPrompt(type, params("A2"), lesson);
      const template = prompt.slice(prompt.indexOf("{\n"), prompt.indexOf("</json_schema>")).trim();
      const indented = template.split("\n").map((line) => `    ${line}`).join("\n");
      expect(full).toContain(indented);
    }
  });

  it("asks for all 3 sentence frames and shows the discussion questions they support", () => {
    const prompt = buildLessonSectionPrompt("sentenceFrames", params("A2"), lesson);
    expect(prompt).toContain("The pedagogicalFrames array must contain all 3 frames");
    expect(occurrences(prompt, '"languageFunction"')).toBe(3);
    expect(prompt).toContain("- How do you get to work?\n- Would you like a flexible job?");
    expect(prompt).toContain("The first paragraph of the reading.\n\nThe second paragraph of the reading.");
    expect(prompt).toContain('"lowerLevelScaffolding"');
  });

  it("gives the fill-in-the-blank the lesson's words", () => {
    const prompt = buildLessonSectionPrompt("cloze", params("B1"), lesson);
    expect(prompt).toContain("The wordBank must contain exactly these 5 words: commute, deadline, flexible, balance, routine.");
    expect(prompt).toContain("exactly 5 blanks");
    expect(prompt).toContain("never underscores");
  });

  it("writes vocabulary for the lesson's words, or chooses new words when no section names them", () => {
    const known = buildLessonSectionPrompt("vocabulary", params("B1"), lesson, ["habit"]);
    expect(known).toContain("Write the vocabulary entries for exactly these 5 words, in this order: commute, deadline, flexible, balance, routine.");
    expect(known).not.toContain("STUDENT'S PREVIOUS VOCABULARY");

    const unknown = buildLessonSectionPrompt("vocabulary", { ...params("B1"), targetVocabulary: "shift" }, { ...lesson, targetWords: [] }, ["habit"]);
    expect(unknown).toContain("Choose 5 words at B1 level");
    expect(unknown).toContain("This student has already learned these words: habit");
    expect(unknown).toContain("REQUIRED VOCABULARY: Include these specific words: shift");
    expect(unknown).not.toContain("The 5 target words");
  });

  it("does not show the old reading text when rewriting the reading", () => {
    const prompt = buildLessonSectionPrompt("reading", params("B1"), lesson);
    expect(prompt).not.toContain("The first paragraph of the reading.");
    expect(prompt).toContain("exactly 5 paragraphs");
  });
});

describe("idioms and phrasal verbs prompt", () => {
  const lesson: LessonSectionContext = {
    title: "Getting to Work",
    targetWords: ["commute", "deadline", "flexible", "balance", "routine"],
    readingParagraphs: ["Sam puts off small jobs until the evening.", "It is hard to switch off after work."],
    discussionQuestions: ["How do you relax after work?", "Do you put things off?"],
  };
  const withSwitch = (level: string, topic?: string) =>
    ({ ...params(level, topic), components: ["warm-up", "reading", "expressions"] }) as LessonGenerateParams;
  const readingNote = "phrasal verbs";
  const readingStep = (prompt: string) => prompt.slice(prompt.indexOf("WRITE THE READING TEXT"), prompt.indexOf("CREATE 5 VOCABULARY CHECK QUESTIONS"));

  it.each(LEVELS)("%s lesson prompt is unchanged without the switch", (level) => {
    const formComponents = { ...params(level), components: ["warm-up", "vocabulary", "reading", "comprehension", "sentences", "discussion", "quiz"] };
    expect(buildLessonPrompt(formComponents)).toBe(buildLessonPrompt(params(level)));
    expect(buildLessonPrompt(params(level))).not.toContain("as people do in everyday speech");
  });

  it("asks A2 and B1 readings for a few everyday phrasal verbs when the switch is on", () => {
    for (const level of ["A2", "B1"]) {
      expect(readingStep(buildLessonPrompt(withSwitch(level)))).toContain("as people do in everyday speech");
      expect(readingStep(buildLessonPrompt(withSwitch(level)))).toContain(readingNote);
      expect(buildLessonSectionPrompt("reading", withSwitch(level), lesson)).toContain("as people do in everyday speech");
    }
    expect(buildLessonPrompt(withSwitch("B1"))).toContain("Use a few common phrasal verbs and everyday expressions naturally");
  });

  it("leaves the lesson prompt as it is at levels that already invite idioms, and at A1", () => {
    for (const level of ["A1", "B2", "C1", "C2"]) {
      expect(buildLessonPrompt(withSwitch(level))).toBe(buildLessonPrompt(params(level)));
    }
  });

  it.each(["A2", "B1", "B2", "C1", "C2"])("%s asks for the level's expressions from this lesson's reading", (level) => {
    const rules = expressionsRulesFor(level)!;
    const g = getLevelGuidance(level);
    const prompt = buildExpressionsPrompt(withSwitch(level), lesson);

    expect(prompt).toContain("relaxed one-to-one conversation class");
    expect(prompt).toContain("Return ONLY valid JSON");
    expect(prompt).toContain(`Write the "${rules.title}" section of this lesson: ${rules.count} ${rules.noun}`);
    expect(prompt).toContain('Lesson title: "Getting to Work"');
    expect(prompt).toContain("The 5 target words: commute, deadline, flexible, balance, routine");
    expect(prompt).toContain("Sam puts off small jobs until the evening.\n\nIt is hard to switch off after work.");
    expect(prompt).toContain("- How do you relax after work?\n- Do you put things off?");
    expect(prompt).toContain(g.definitionGuidance);
    expect(prompt).toContain("Avoid old-fashioned, rare and cliché idioms");
    expect(prompt).toContain('with the expression marked like **this**');
    expect(occurrences(prompt, '"expression": ')).toBe(rules.count);
    expect(occurrences(prompt, '"quizQuestion"')).toBe(1);
    expect(prompt).toContain(`exactly ${rules.count} expressions`);
    expect(prompt.trimEnd().endsWith("BEGIN JSON:")).toBe(true);
  });

  it("shows only phrasal verbs at A2, and a mix of kinds from B2", () => {
    const template = (level: string) => {
      const prompt = buildExpressionsPrompt(withSwitch(level), lesson);
      return prompt.slice(prompt.indexOf("<json_schema>"));
    };
    expect(occurrences(template("A2"), '"kind": "phrasal verb"')).toBe(3);
    expect(template("A2")).not.toContain('"kind": "idiom"');
    expect(buildExpressionsPrompt(withSwitch("A2"), lesson)).toContain("No idioms.");
    expect(template("B1")).toContain('"kind": "expression"');
    for (const level of ["B2", "C1", "C2"]) {
      expect(occurrences(template(level), '"kind": "idiom"')).toBe(2);
      expect(occurrences(template(level), '"kind": "phrasal verb"')).toBe(2);
    }
  });

  it("keeps the teacher's request out of the JSON template", () => {
    const topic = "getting to work (she is a nurse called Ana, so avoid office examples)";
    const prompt = buildExpressionsPrompt(withSwitch("B2", topic), lesson);
    expect(occurrences(prompt, topic)).toBe(1);
    expect(prompt.slice(prompt.indexOf("<json_schema>"))).not.toContain("Ana");
    expect(prompt).toContain("do not repeat the notes themselves in the lesson");
  });

  it("tells the AI what the student has already learned", () => {
    expect(buildExpressionsPrompt(withSwitch("B1"), lesson, ["habit", "put off"])).toContain(
      "This student has already learned these words and expressions: habit, put off\n\nDo not choose any of them.",
    );
    expect(buildExpressionsPrompt(withSwitch("B1"), lesson)).not.toContain("STUDENT'S PREVIOUS VOCABULARY");
  });

  it("is not offered for A1", () => {
    expect(() => buildExpressionsPrompt(withSwitch("A1"), lesson)).toThrow("not offered for A1 lessons");
  });
});

// Faults found reading live lessons on 28 Nov 2026: silly wrong answers at B2,
// quiz trivia the lesson never taught, invented phrasal-verb "mistakes",
// mixed British and American spelling, and forced word families and opposites.
describe("lesson quality rules", () => {
  const lesson: LessonSectionContext = {
    title: "Getting to Work",
    targetWords: ["commute", "deadline", "flexible", "balance", "routine"],
    readingParagraphs: ["Sam puts off small jobs until the evening."],
    discussionQuestions: ["How do you relax after work?"],
  };
  const withSwitch = (level: string) =>
    ({ ...params(level), components: ["warm-up", "reading", "expressions"] }) as LessonGenerateParams;

  it.each(LEVELS)("%s lessons and their sections use one spelling standard", (level) => {
    expect(buildLessonPrompt(params(level))).toContain(SPELLING_GUIDANCE);
    expect(buildLessonSectionPrompt("quiz", params(level), lesson)).toContain(SPELLING_GUIDANCE);
    expect(buildGrammarSpotlightPrompt("Daily routines", level)).toContain(SPELLING_GUIDANCE);
  });

  it("asks for believable wrong answers in the vocabulary check from B1 up", () => {
    for (const level of ["B1", "B2", "C1", "C2"]) {
      expect(buildLessonPrompt(params(level))).toContain("Every wrong option must be believable");
      expect(buildLessonSectionPrompt("comprehension", params(level), lesson)).toContain("Every wrong option must be believable");
    }
    for (const level of ["A1", "A2"]) {
      expect(buildLessonPrompt(params(level))).toContain("never a silly one");
      expect(buildLessonPrompt(params(level))).not.toContain("Every wrong option must be believable");
    }
  });

  it("gives the quiz an explicit list of formats, without sentence-choice questions from B1 up", () => {
    for (const level of ["B1", "B2", "C1", "C2"]) {
      const quiz = buildLessonSectionPrompt("quiz", params(level), lesson);
      expect(quiz).toContain("Use only these question formats:");
      expect(quiz).toContain('- "Which word best completes the sentence?');
      expect(quiz).not.toContain('- "Which sentence uses [word] correctly?"');
    }
    for (const level of ["A1", "A2"]) {
      expect(buildLessonSectionPrompt("quiz", params(level), lesson)).toContain('- "Which sentence uses [word] correctly?"');
    }
  });

  it("rules out nonsense sentences in vocabulary checks and quizzes from B1 up", () => {
    for (const level of ["B1", "B2", "C1", "C2"]) {
      for (const prompt of [
        buildLessonPrompt(params(level)),
        buildLessonSectionPrompt("comprehension", params(level), lesson),
        buildLessonSectionPrompt("quiz", params(level), lesson),
      ]) {
        expect(prompt).toContain('Do not write "Which sentence uses [word] correctly?" questions');
      }
    }
    expect(buildLessonSectionPrompt("quiz", params("A2"), lesson)).toContain("never a silly one");
    expect(buildLessonPrompt(params("A2"))).toContain('- "Which sentence uses [word] correctly?"');
    expect(buildLessonPrompt(params("B2"))).not.toContain('- "Which sentence uses [word] correctly?"');
    expect(buildLessonPrompt(params("B2"))).toContain('- "Which word best completes the sentence?');
  });

  it("keeps the quiz to what the lesson taught", () => {
    for (const prompt of [buildLessonPrompt(params("B2")), buildLessonSectionPrompt("quiz", params("B2"), lesson)]) {
      expect(prompt).toContain("Every question must check something this lesson taught");
      expect(prompt).toContain("where a word comes from");
    }
  });

  it("does not force word families, opposites or splitting tips", () => {
    const prompt = buildLessonPrompt(params("C1"));
    expect(prompt).toContain("not the separate parts of a compound word");
    expect(prompt).toContain("Antonyms must be real opposites");
    expect(prompt).toContain("Only phrasal verbs can be \"split\"");
  });

  it("only asks for right and wrong forms when learners really make the mistake", () => {
    const prompt = buildExpressionsPrompt(withSwitch("C2"), lesson);
    expect(prompt).toContain("never invent a wrong form nobody would say");
    expect(prompt).toContain("Do not give tips about where the object goes or whether the verb can be split");
    expect(prompt).not.toContain("whether it can be split, or what the small word adds");
    expect(prompt).not.toContain("A short tip about a common mistake:");
    expect(prompt).toContain("Only if learners really make this mistake");
  });
});

describe("what the teacher saved about the student", () => {
  it("is given to the AI to fit the lesson, with the rule not to repeat it", () => {
    const prompt = buildLessonPrompt({ ...params("A2"), studentContext: "13-year-old boy from China, loves gaming" });
    expect(prompt).toContain('What the teacher has saved about this student: "13-year-old boy from China, loves gaming"');
    expect(prompt).toContain("Do not repeat or describe these notes in the lesson");
  });

  it("is left out when nothing is saved", () => {
    expect(buildLessonPrompt(params("B1"))).not.toContain("What the teacher has saved about this student");
    expect(studentContextNote("   ")).toBe("");
  });

  it("keeps the notes on one line, short, and without double quotes", () => {
    const note = studentContextNote('First lesson,\n"don\'t know her yet"  ' + "x".repeat(700));
    expect(note).toContain("First lesson, 'don't know her yet'");
    expect(note).not.toContain("\n\"");
    expect(note.length).toBeLessThan(1100);
  });
});
