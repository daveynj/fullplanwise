import { describe, expect, it } from "vitest";
import {
  LIBRARY_INDEX_HEADING,
  LIBRARY_INDEX_TITLE,
  libraryIndexDescription,
  libraryIndexIntro,
  libraryLevelDescription,
  libraryLevelHeading,
  libraryLevelIntro,
  libraryLevelTitle,
  libraryTopicHeading,
  libraryTopicTitle,
} from "@shared/library-seo";
import { levelTopicTitle } from "@shared/library-browse";
import { PUBLIC_LESSON_TAGS, type PublicLessonTag } from "@shared/public-lesson-tags";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

describe("library hub wording", () => {
  it("uses the words teachers search with: lesson plans", () => {
    expect(LIBRARY_INDEX_TITLE).toContain("Lesson Plans");
    expect(LIBRARY_INDEX_HEADING).toContain("Lesson Plans");
    for (const level of LEVELS) {
      expect(libraryLevelTitle(level)).toContain(`${level} ESL Lesson Plans for Adults`);
      expect(libraryLevelHeading(level)).toContain(`${level} ESL Lesson Plans for Adults`);
    }
    expect(libraryTopicTitle("holidays" as PublicLessonTag)).toContain("ESL Lesson Plans");
    expect(levelTopicTitle("B1", "work" as PublicLessonTag)).toBe("Free B1 Work & careers ESL Lesson Plans (Intermediate)");
  });

  it("names the level the way the A1 searches do", () => {
    expect(libraryLevelHeading("A1")).toBe("Free A1 ESL Lesson Plans for Adults (Beginner)");
    expect(libraryLevelTitle("A1")).toBe("Free A1 ESL Lesson Plans for Adults (Beginner) | PlanWise ESL");
  });

  it("keeps every description short enough for a search result", () => {
    for (const level of LEVELS) {
      expect(libraryLevelDescription(level, 120).length).toBeLessThanOrEqual(160);
    }
    expect(libraryIndexDescription(250).length).toBeLessThanOrEqual(160);
  });

  it("never says '0 lessons' on an empty level", () => {
    expect(libraryLevelDescription("C2", 0)).not.toMatch(/\b0\b/);
    expect(libraryIndexDescription(0)).not.toMatch(/\b0\b/);
    expect(libraryLevelDescription("B1", 43)).toContain("43 ready-to-teach");
  });

  it("adds what lessons at that level look like to the level intro", () => {
    expect(libraryLevelIntro("A1")).toContain("A1 lessons use short, concrete sentences");
    expect(libraryIndexIntro()).toContain("A1 to C2");
  });

  it("builds a heading for every theme", () => {
    for (const tag of Object.keys(PUBLIC_LESSON_TAGS) as PublicLessonTag[]) {
      expect(libraryTopicHeading(tag)).toBe(`Free ${PUBLIC_LESSON_TAGS[tag]} ESL Lesson Plans (A1–C2)`);
    }
  });
});
