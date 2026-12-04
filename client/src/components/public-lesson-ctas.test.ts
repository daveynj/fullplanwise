import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { TopRemixBanner, VocabFlashcardCTA, FreeLessonUseRightsNote, showFreeLessonUseRights } from "./public-lesson-ctas";
import { freeLessonUseRights } from "@shared/site-facts";

afterEach(cleanup);

describe("public lesson conversion calls to action", () => {
  it("shows the use rights only on public lessons with content in the normal view", () => {
    expect(showFreeLessonUseRights({ isPublic: true }, true, true)).toBe(true);
    expect(showFreeLessonUseRights({ isPublic: false }, true, true)).toBe(false);
    expect(showFreeLessonUseRights({ isPublic: null }, true, true)).toBe(false);
    expect(showFreeLessonUseRights({ isPublic: true }, false, true)).toBe(false);
    expect(showFreeLessonUseRights({ isPublic: true }, true, false)).toBe(false);
  });

  it("shows the use rights exactly as worded", () => {
    render(createElement(FreeLessonUseRightsNote));
    expect(screen.getByText(freeLessonUseRights)).toBeTruthy();
    expect(freeLessonUseRights).toBe("Free to screen-share, print and teach with your paying one-to-one students, and to share the link with other teachers. Please don't resell or republish it.");
  });

  it("shows a link to make this lesson for one student at the current level", () => {
    render(createElement(TopRemixBanner, {
      title: "Travel Plans",
      href: "/auth?register=true&redirect=%2Fgenerate",
    }));

    expect(screen.getByText(/Travel Plans/)).toBeTruthy();
    expect(screen.getByText(/type their first name, pick their level and a topic/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Make this lesson for your student" }).getAttribute("href"))
      .toContain("/auth?register=true");
  });

  it("explains when vocabulary is added to student flashcards", () => {
    render(createElement(VocabFlashcardCTA, { href: "/auth?register=true&source=vocab-cta" }));

    expect(screen.getByText(/Mark lessons complete from a student's page/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /Try PlanWise ESL free/ }).getAttribute("href"))
      .toBe("/auth?register=true&source=vocab-cta");
  });
});
