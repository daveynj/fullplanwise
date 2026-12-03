/**
 * A free library lesson opens with one short panel (what's inside, "Start the
 * lesson", "Make it for my student", print the questions) instead of three
 * stacked banners, and ends with a next step once the visitor reaches the last
 * section. Every step is tracked so the daily report can show how far visitors get.
 */
import { describe, it, expect, afterEach, vi, beforeEach } from "vitest";
import { render, cleanup, screen, fireEvent } from "@testing-library/react";
import { createElement as h } from "react";

const analytics = vi.hoisted(() => ({ trackEvent: vi.fn(), trackCta: vi.fn() }));
vi.mock("@/lib/analytics", () => analytics);

import {
  PublicLessonStart,
  PublicLessonFinish,
  SaveToStudentNudge,
  WordSheetStudentOffer,
  publicLessonFacts,
} from "@/components/lesson/public-lesson-start";

const content = {
  title: "Robots at Work",
  estimatedTime: 60,
  sections: [
    { type: "warmup", questions: ["Q1"] },
    { type: "vocabulary", words: [{ term: "a" }, { term: "b" }, { term: "c" }, { term: "d" }, { term: "e" }] },
    { type: "reading", paragraphs: ["Text"] },
    { type: "comprehension", questions: [] },
    { type: "discussion", questions: [{ question: "D1" }, { question: "D2" }, { question: "D3" }] },
  ],
};
const tutorLink = { href: "https://speakwithdave.com/", linkText: "Learn with Dave", belowTaughtLevels: false } as any;

beforeEach(() => analytics.trackEvent.mockClear());
afterEach(cleanup);

describe("publicLessonFacts", () => {
  it("counts words, discussion questions and minutes from the lesson itself", () => {
    expect(publicLessonFacts(content)).toEqual({ words: 5, reading: true, questions: 3, minutes: 60 });
  });

  it("copes with a lesson that has no sections or time", () => {
    expect(publicLessonFacts({ sections: [] })).toEqual({ words: 0, reading: false, questions: 0, minutes: null });
    expect(publicLessonFacts(null)).toEqual({ words: 0, reading: false, questions: 0, minutes: null });
  });
});

describe("PublicLessonStart", () => {
  const props = {
    lessonId: 42, level: "B1", content, remixHref: "/auth?register=true&redirect=%2Fgenerate",
    questionsHref: "/esl-lessons/b1/robots-at-work/questions", tutorLink, onStart: vi.fn(),
  };

  it("shows what the lesson contains as short facts", () => {
    render(h(PublicLessonStart, props));
    for (const fact of ["Free · no login", "5 key words", "A reading", "3 discussion questions", "Printable PDF"]) {
      expect(screen.getByText(fact)).toBeTruthy();
    }
    // The lesson header already shows the time, so the panel doesn't repeat it.
    expect(screen.queryByText("About 60 min")).toBeNull();
  });

  it("starts the lesson and records it", () => {
    const onStart = vi.fn();
    render(h(PublicLessonStart, { ...props, onStart }));
    fireEvent.click(screen.getByTestId("public-lesson-start-button"));
    expect(onStart).toHaveBeenCalledOnce();
    expect(analytics.trackEvent).toHaveBeenCalledWith("public_lesson_started", { lesson_id: 42, cefr_level: "B1" });
  });

  it("links to making it for a student and to the printable questions with nofollow", () => {
    render(h(PublicLessonStart, props));
    const remix = screen.getByText("Make it for my student").closest("a");
    const questions = screen.getByText("Print the questions").closest("a");
    expect(remix?.getAttribute("href")).toBe(props.remixHref);
    expect(remix?.getAttribute("rel")).toBe("nofollow");
    expect(questions?.getAttribute("href")).toBe(props.questionsHref);
    expect(questions?.getAttribute("rel")).toBe("nofollow noopener noreferrer");
  });

  it("with the teach action, shows the 'Teaching this to a regular?' box with 'Save to my student' and says 'free' without 'forever'", () => {
    render(h(PublicLessonStart, { ...props, teach: h("a", { href: "/auth?register=true&source=library-teach" }, "Save to my student") }));
    expect(screen.queryByText("Make it for my student")).toBeNull();
    const box = screen.getByTestId("save-to-student-box");
    expect(box.textContent).toContain("Teaching this to a regular?");
    expect(box.textContent).toContain("Save it to their profile, free. After class, press 'We did this' and their 5 words are remembered.");
    expect(box.textContent).not.toMatch(/free for good|forever/i);
    expect(screen.getByText("Save to my student")).toBeTruthy();
    const remix = screen.getByTestId("public-lesson-remix-link");
    expect(remix.getAttribute("href")).toBe(props.remixHref);
    expect(remix.getAttribute("rel")).toBe("nofollow");
    expect(remix.textContent).toBe("Or make a new lesson on this topic");
  });

  it("leaves out the print link when the lesson has no public address", () => {
    render(h(PublicLessonStart, { ...props, questionsHref: null }));
    expect(screen.queryByText("Print the questions")).toBeNull();
  });
});

describe("SaveToStudentNudge", () => {
  it("shows the post-teaching nudge with the same action and hides in print", () => {
    render(h(SaveToStudentNudge, {
      wordCount: 5,
      teach: h("button", { type: "button" }, "Save to my student"),
    }));
    const nudge = screen.getByTestId("save-to-student-nudge");
    expect(nudge.className).toContain("print:hidden");
    expect(nudge.textContent).toContain("Taught this? Save these 5 words to your student's flashcards.");
    expect(screen.getByRole("button", { name: "Save to my student" })).toBeTruthy();
  });
});

describe("WordSheetStudentOffer", () => {
  it("offers the student page alongside the word sheet download and can be dismissed", () => {
    const onDismiss = vi.fn();
    render(h(WordSheetStudentOffer, {
      wordCount: 5,
      teach: h("button", { type: "button" }, "Save to my student"),
      onDismiss,
    }));
    const offer = screen.getByTestId("word-sheet-student-offer");
    expect(offer.className).toContain("print:hidden");
    expect(offer.textContent).toContain("their own page");
    expect(screen.getByRole("link", { name: "See a sample student page" }).getAttribute("href")).toBe("/student-experience");
    expect(screen.getByRole("button", { name: "Save to my student" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});

describe("PublicLessonFinish", () => {
  it("offers the next step and more lessons at the same level", () => {
    render(h(PublicLessonFinish, { lessonId: 42, level: "B1", remixHref: "/generate?topic=x", questionsHref: null }));
    expect(screen.getByText("Make it for my student").closest("a")?.getAttribute("href")).toBe("/generate?topic=x");
    expect(screen.getByText("Make it for my student").closest("a")?.getAttribute("rel")).toBeNull();
    expect(screen.getByText(/More free B1 lessons/).closest("a")?.getAttribute("href")).toBe("/esl-lessons/b1");
    fireEvent.click(screen.getByText("Make it for my student"));
    expect(analytics.trackEvent).toHaveBeenCalledWith("public_lesson_remix_clicked", { lesson_id: 42, cefr_level: "B1", location: "finish" });
  });

  it("marks /auth remix and /questions links nofollow", () => {
    render(h(PublicLessonFinish, {
      lessonId: 42,
      level: "B1",
      remixHref: "/auth?register=true&redirect=%2Fgenerate",
      questionsHref: "/esl-lessons/b1/robots-at-work/questions",
    }));
    expect(screen.getByText("Make it for my student").closest("a")?.getAttribute("rel")).toBe("nofollow");
    expect(screen.getByText("Print the questions").closest("a")?.getAttribute("rel")).toBe("nofollow noopener noreferrer");
  });
});

describe("conversation questions link", () => {
  it("links to the lesson's theme on the conversation-question pages, at the start and the end", () => {
    const topicQuestions = { href: "/conversation-questions/travel", label: "Travel" };
    render(h(PublicLessonStart, {
      lessonId: 1, level: "B1", content, remixHref: "/x", questionsHref: null, tutorLink, onStart: vi.fn(), topicQuestions,
    }));
    expect(screen.getByText("Conversation questions about travel").closest("a")?.getAttribute("href")).toBe("/conversation-questions/travel");
    cleanup();
    render(h(PublicLessonFinish, { lessonId: 1, level: "B1", remixHref: "/x", questionsHref: null, topicQuestions }));
    fireEvent.click(screen.getByText("Conversation questions about travel"));
    expect(analytics.trackEvent).toHaveBeenCalledWith("public_lesson_topic_questions_clicked", { lesson_id: 1, cefr_level: "B1", location: "finish" });
  });
});
