/**
 * The idioms & phrasal verbs tab: one expression at a time, meaning hidden
 * until the teacher shows it. Only lessons generated with the switch have the
 * section; every other lesson keeps exactly the tabs it had.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, fireEvent } from "@testing-library/react";
import { createElement as h } from "react";
import { ExpressionsSection } from "@/components/lesson/expressions-section";
import { LessonContent } from "@/components/lesson/lesson-content";

const SECTION = {
  type: "expressions",
  title: "Idioms & Phrasal Verbs",
  items: [
    {
      expression: "put off",
      kind: "phrasal verb",
      fromText: "Some days he **puts off** small jobs.",
      meaning: "to decide to do something later",
      similar: "postpone",
      example: "I always **put off** going to the dentist.",
      notes: [{ text: "You can split it:", right: "put it off", wrong: "put off it" }],
      tone: "",
      yourTurn: "What do you often put off?",
    },
    {
      expression: "call it a day",
      kind: "idiom",
      fromText: "",
      meaning: "to stop working for the day",
      similar: "",
      example: "We were tired, so we **called it a day**.",
      notes: [],
      tone: "informal",
      yourTurn: "When do you usually call it a day?",
    },
  ],
};

beforeEach(() => {
  // The lesson page logs every step of reading a lesson.
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ExpressionsSection", () => {
  it("shows the sentence from the reading and keeps the meaning hidden until asked", () => {
    const { container } = render(h(ExpressionsSection, { section: SECTION }));

    expect(screen.getByRole("heading", { name: "Idioms & Phrasal Verbs" })).toBeTruthy();
    expect(screen.getByText("Expression 1 of 2")).toBeTruthy();
    expect(screen.getByText("From the reading")).toBeTruthy();
    expect(container.textContent).toContain("“Some days he puts off small jobs.”");
    expect(screen.getByText("puts off").className).toContain("text-pink-700");
    expect(screen.queryByText("to decide to do something later")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Show meaning" }));

    expect(screen.getByText("to decide to do something later")).toBeTruthy();
    expect(screen.getByText("postpone")).toBeTruthy();
    expect(container.textContent).toContain("I always put off going to the dentist.");
    expect(container.textContent).toContain("Correct: put it off");
    expect(container.textContent).toContain("Wrong: put off it");
    expect(screen.getByText("Your turn")).toBeTruthy();
    expect(screen.getByText("What do you often put off?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide meaning" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("hides the meaning again for the next expression, and uses the example when it is not in the reading", () => {
    const { container } = render(h(ExpressionsSection, { section: SECTION }));
    fireEvent.click(screen.getByRole("button", { name: "Show meaning" }));

    fireEvent.click(screen.getByRole("button", { name: "call it a day" }));

    expect(screen.getByText("Expression 2 of 2")).toBeTruthy();
    expect(screen.queryByText("to stop working for the day")).toBeNull();
    expect(screen.getByText("In a sentence")).toBeTruthy();
    expect(container.textContent).toContain("“We were tired, so we called it a day.”");
    expect(screen.getByText("Idiom")).toBeTruthy();
    expect(screen.getByText("Informal")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Next expression/ }) as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Show meaning" }));
    expect(screen.getByText("to stop working for the day")).toBeTruthy();
    expect(screen.queryByText("Example")).toBeNull();
    expect(screen.queryByText("Good to know")).toBeNull();
  });

  it("says so when the section has no usable expressions", () => {
    render(h(ExpressionsSection, { section: { type: "expressions", items: [{ expression: "put off" }] } }));
    expect(screen.getByText("No idioms or phrasal verbs available")).toBeTruthy();
  });
});

describe("lesson tabs", () => {
  const lesson = (extraSections: Record<string, unknown>[] = []) => ({
    title: "Getting to Work",
    level: "B2",
    focus: "general",
    estimatedTime: 60,
    sections: [
      { type: "warmup", questions: ["How do you get to work?"], targetVocabulary: ["commute"] },
      { type: "reading", paragraphs: ["Sam puts off small jobs."] },
      { type: "vocabulary", words: [{ term: "commute", partOfSpeech: "noun", definition: "a journey to work", example: "My commute is long." }] },
      { type: "comprehension", questions: [{ question: "What is a commute?", options: ["A trip", "A meal"], answer: "A trip", correctAnswer: "A trip" }] },
      ...extraSections,
      {
        type: "sentenceFrames",
        version: "v2_pedagogical",
        pedagogicalFrames: [
          {
            languageFunction: "Giving opinions",
            grammarFocus: ["present simple"],
            tieredFrames: { emerging: { frame: "I like ___." }, developing: { frame: "I like ___ because ___." }, expanding: { frame: "What I enjoy is ___." } },
            modelResponses: { emerging: ["I like trains."], developing: ["I like trains because they are fast."], expanding: ["What I enjoy is reading."] },
            teachingNotes: { modelingTips: "Model it", guidedPractice: "Practise", independentUse: "Use it", fadingStrategy: "Fade" },
          },
        ],
      },
      { type: "cloze", text: "My [1:commute] is long.", wordBank: ["commute"] },
      { type: "sentenceUnscramble", sentences: [{ words: ["My", "commute", "is", "long"], correctSentence: "My commute is long." }] },
      { type: "discussion", questions: [{ question: "Would you like a shorter commute?" }] },
      { type: "quiz", questions: [{ question: "Is a commute a journey?", options: ["True", "False"], answer: "True", correctAnswer: "True" }] },
    ],
  });

  const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent?.trim());

  const EXISTING_TABS = [
    "Warmup", "Vocab Intro", "Reading", "Vocabulary", "Comprehension",
    "Sentence Frames", "Fill in the Blanks", "Sentence Unscramble", "Discussion", "Quiz",
  ];

  it("keeps a lesson without the section exactly as it was", () => {
    render(h(LessonContent, { content: lesson() }));
    expect(tabNames()).toEqual(EXISTING_TABS);
    expect(screen.getByText("Section 1 of 10")).toBeTruthy();
  });

  it("adds the section's tab between Comprehension and Sentence Frames", () => {
    render(h(LessonContent, { content: lesson([SECTION]) }));
    expect(tabNames()).toEqual([
      "Warmup", "Vocab Intro", "Reading", "Vocabulary", "Comprehension", "Idioms & Phrasal Verbs",
      "Sentence Frames", "Fill in the Blanks", "Sentence Unscramble", "Discussion", "Quiz",
    ]);
    expect(screen.getByText("Section 1 of 11")).toBeTruthy();
  });

  it("names the next section, reports each section opened and shows the end-of-lesson panel last", () => {
    const seen: Array<{ id: string; index: number; total: number }> = [];
    render(h(LessonContent, {
      content: lesson(),
      intro: h("p", null, "Intro panel"),
      endOfLesson: h("p", null, "End panel"),
      onSectionChange: (s: { id: string; index: number; total: number }) => seen.push({ id: s.id, index: s.index, total: s.total }),
    } as any));
    expect(screen.getByText("Intro panel")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next Section" }).textContent).toContain("Next: Vocab Intro");
    expect(seen[seen.length - 1]).toMatchObject({ index: 0, total: 10 });
    for (let i = 0; i < 9; i++) fireEvent.click(screen.getByRole("button", { name: "Next Section" }));
    expect(screen.getByText("Section 10 of 10")).toBeTruthy();
    expect(seen[seen.length - 1]).toMatchObject({ index: 9, total: 10 });
    expect(screen.getByText("End panel")).toBeTruthy();
  });

  it("keeps all lesson sections mounted in the DOM while hiding inactive panels from view and keyboard focus", () => {
    const { container } = render(h(LessonContent, { content: lesson([SECTION]) }));

    // Every section's content is present in the hydrated DOM on initial load (Warmup active),
    // not only the warm-up questions.
    expect(container.textContent).toContain("How do you get to work?");
    expect(container.textContent).toContain("Sam puts off small jobs.");
    expect(container.textContent).toContain("a journey to work");
    expect(container.textContent).toContain("What is a commute?");
    expect(container.textContent).toContain("Some days he puts off small jobs.");
    expect(container.textContent).toContain("Would you like a shorter commute?");
    expect(container.textContent).toContain("Is a commute a journey?");

    const panels = [...container.querySelectorAll('[role="tabpanel"]')];
    expect(panels).toHaveLength(11);

    const activePanels = panels.filter((p) => p.getAttribute("data-state") === "active");
    const inactivePanels = panels.filter((p) => p.getAttribute("data-state") === "inactive");
    expect(activePanels).toHaveLength(1);
    expect(inactivePanels).toHaveLength(10);
    expect(activePanels[0].hasAttribute("hidden")).toBe(false);
    expect(activePanels[0].getAttribute("tabindex")).toBe("0");

    for (const panel of inactivePanels) {
      expect(panel.hasAttribute("hidden")).toBe(true);
      expect(panel.getAttribute("tabindex")).toBe("-1");
      expect(panel.className).toContain("data-[state=inactive]:hidden");
    }

    // Switching tabs unhides the newly active panel and hides the previous one.
    fireEvent.click(screen.getByRole("button", { name: "Next Section" }));
    const afterNext = [...container.querySelectorAll('[role="tabpanel"]')];
    expect(afterNext[0].getAttribute("data-state")).toBe("inactive");
    expect(afterNext[0].hasAttribute("hidden")).toBe(true);
    expect(afterNext[0].getAttribute("tabindex")).toBe("-1");
    expect(afterNext[1].getAttribute("data-state")).toBe("active");
    expect(afterNext[1].hasAttribute("hidden")).toBe(false);
    expect(afterNext[1].getAttribute("tabindex")).toBe("0");
  });

  it("lazy-loads images inside hidden force-mounted tabs while keeping the first visible tab's LCP image eager", () => {
    const lessonWithImages = {
      ...lesson(),
      sections: lesson().sections.map((s) => {
        if (s.type === "vocabulary") {
          return {
            ...s,
            words: [
              {
                term: "commute",
                partOfSpeech: "noun",
                definition: "a journey to work",
                example: "My commute is long.",
                imageUrl: "/api/images/lesson-images/1/commute.png",
              },
            ],
          };
        }
        if (s.type === "discussion") {
          return {
            ...s,
            questions: [
              { question: "Would you like a shorter commute?", imageUrl: "/api/images/lesson-images/1/d1.png" },
              { question: "Do you prefer trains or buses?", imageUrl: "/api/images/lesson-images/1/d2.png" },
            ],
          };
        }
        return s;
      }),
    };

    // Default load: Warmup overview is first (no images), so all hidden tab images are lazy.
    const defaultView = render(h(LessonContent, { content: lessonWithImages }));
    const defaultImgs = [...defaultView.container.querySelectorAll("img")];
    expect(defaultImgs).toHaveLength(4);
    for (const img of defaultImgs) {
      expect(img.getAttribute("loading"), img.getAttribute("alt") ?? "").toBe("lazy");
      expect(img.getAttribute("decoding"), img.getAttribute("alt") ?? "").toBe("async");
    }
    cleanup();

    // Class mode starting on Vocab Intro: Vocab Intro image is eager; hidden Discussion images stay lazy.
    const warmupFirst = render(h(LessonContent, { content: lessonWithImages, stageIds: ["warmup", "reading", "discussion"] }));
    const warmupImg = warmupFirst.container.querySelector('img[alt="Image for commute"]');
    const hiddenDiscussionImgs = [...warmupFirst.container.querySelectorAll('img[alt="Illustration for discussion question"]')];
    expect(warmupImg?.getAttribute("loading")).toBe("eager");
    expect(warmupImg?.getAttribute("decoding")).toBe("async");
    expect(hiddenDiscussionImgs).toHaveLength(2);
    for (const img of hiddenDiscussionImgs) {
      expect(img.getAttribute("loading")).toBe("lazy");
    }
    cleanup();

    // Class mode starting on Discussion: only the first discussion image is eager; subsequent ones stay lazy.
    const discussionFirst = render(h(LessonContent, { content: lessonWithImages, stageIds: ["discussion"] }));
    const discussionImgs = [...discussionFirst.container.querySelectorAll('img[alt="Illustration for discussion question"]')];
    expect(discussionImgs).toHaveLength(2);
    expect(discussionImgs[0].getAttribute("loading")).toBe("eager");
    expect(discussionImgs[0].getAttribute("decoding")).toBe("async");
    expect(discussionImgs[1].getAttribute("loading")).toBe("lazy");
    expect(discussionImgs[1].getAttribute("decoding")).toBe("async");
  });
});

