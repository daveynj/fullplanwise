/**
 * Renders the real LessonContent component (not a mock) to verify that
 * saveToStudentNudge appears inside the Discussion and Quiz sections, and
 * does not appear in earlier sections like Warm-up or Reading.
 */
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { createElement as h } from "react";
import { LessonContent } from "@/components/lesson/lesson-content";
import { SaveToStudentNudge } from "@/components/lesson/public-lesson-start";

afterEach(cleanup);

const lesson = {
  title: "Robots at Work",
  level: "B1",
  estimatedTime: 60,
  sections: [
    { type: "warmup", title: "Warm-up", questions: ["Do you use automation?"] },
    { type: "reading", title: "Reading", paragraphs: ["Robots are changing offices."] },
    { type: "discussion", title: "Discussion", questions: [{ question: "Would you trust a robot manager?" }] },
    {
      type: "quiz",
      title: "Quiz",
      questions: [{ question: "What is the main topic?", options: ["Robots", "Food"], answer: "Robots" }],
    },
  ],
};

describe("SaveToStudentNudge placement inside real LessonContent", () => {
  it("renders inside both Discussion and Quiz panels, and not in Warm-up or Reading", () => {
    const { container } = render(
      h(LessonContent, {
        content: lesson as any,
        saveToStudentNudge: h(SaveToStudentNudge, {
          wordCount: 5,
          teach: h("button", { type: "button" }, "Save to my student"),
        }),
      }),
    );

    // Both Discussion and Quiz panels are force-mounted in the DOM; each carries one nudge.
    const nudges = screen.getAllByTestId("save-to-student-nudge");
    expect(nudges).toHaveLength(2);
    for (const nudge of nudges) {
      expect(nudge.textContent).toContain("Taught this? Save these 5 words to your student's flashcards.");
      const panel = nudge.closest('[role="tabpanel"]');
      expect(panel).toBeTruthy();
      expect(panel?.id).toMatch(/-(discussion|quiz)$/);
    }

    // Earlier tabs (Warm-up, Reading) do not contain the nudge.
    const allPanels = Array.from(container.querySelectorAll('[role="tabpanel"]'));
    const warmupPanel = allPanels.find((p) => p.id.endsWith("-warmup"));
    const readingPanel = allPanels.find((p) => p.id.endsWith("-reading"));
    expect(warmupPanel?.querySelector('[data-testid="save-to-student-nudge"]')).toBeNull();
    expect(readingPanel?.querySelector('[data-testid="save-to-student-nudge"]')).toBeNull();
  });
});
