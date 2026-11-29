// The presenter's teaching guide and the class link (shared/teaching-guide.ts).
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import {
  CLASS_LENGTHS,
  TEACHING_STAGES,
  classLink,
  readClassParams,
  routeMinutes,
  stagesInLesson,
  suggestedRoute,
} from "@shared/teaching-guide";

const fullLesson = {
  sections: [
    { type: "warmup" }, { type: "reading" }, { type: "vocabulary" }, { type: "comprehension" },
    { type: "expressions" }, { type: "sentenceFrames" }, { type: "cloze" },
    { type: "sentenceUnscramble" }, { type: "discussion" }, { type: "quiz" },
  ],
};

describe("teaching guide", () => {
  it("covers every lesson section id the lesson viewer can show", () => {
    const viewer = readFileSync("client/src/components/lesson/lesson-content.tsx", "utf8");
    const ids = [...viewer.matchAll(/^\s+id: '([A-Za-z]+)',$/gm)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(8);
    for (const id of ids) expect(TEACHING_STAGES.map((s) => s.id)).toContain(id);
  });

  it("suggests a route that fits each class length for a full lesson", () => {
    const stages = stagesInLesson(fullLesson);
    for (const length of CLASS_LENGTHS) {
      const route = suggestedRoute(stages, length);
      expect(routeMinutes(stages, route, length)).toBe(length);
      // the speaking core is always on the route
      for (const id of ["overview", "warmup", "reading", "discussion"]) expect(route).toContain(id);
    }
  });

  it("finds only the stages a lesson has", () => {
    const ids = stagesInLesson({ sections: [{ type: "warmup" }, { type: "reading" }, { type: "discussion" }] }).map((s) => s.id);
    expect(ids).toEqual(["overview", "warmup", "reading", "discussion"]);
    expect(stagesInLesson({ sections: [{ type: "grammar" }] }, true).map((s) => s.id)).toEqual(["overview", "grammarSpotlight"]);
  });

  it("builds and reads the class link", () => {
    const link = classLink("/lessons/2117", ["overview", "reading", "discussion"]);
    expect(link).toBe("/lessons/2117?class=1&stages=overview,reading,discussion");
    expect(readClassParams(link.split("?")[1] ? "?" + link.split("?")[1] : "")).toEqual({
      classMode: true,
      stages: ["overview", "reading", "discussion"],
    });
    expect(readClassParams("?class=1&stages=reading,<x>,,quiz")).toEqual({ classMode: true, stages: ["reading", "quiz"] });
    expect(readClassParams("")).toEqual({ classMode: false, stages: [] });
  });
});

describe("the class screen", () => {
  const page = readFileSync("client/src/pages/full-screen-lesson-page.tsx", "utf8").replace(/\r\n/g, "\n");
  it("hides everything but the lesson on a class link", () => {
    expect(page).toMatch(/const showExtras = !classMode;/);
    for (const guarded of [
      "<StudentMemoryNoteBanner", "<FreeLessonLicenceNote", "<RelatedPublicLessons",
    ]) {
      const i = page.indexOf(guarded);
      expect(page.slice(Math.max(0, i - 160), i)).toContain("showExtras");
    }
  });
  it("reports each stage so the presenter can follow", () => {
    expect(page).toMatch(/onSectionChange=\{classMode \? reportStage/);
    expect(page).toMatch(/\/api\/class\/\$\{lesson\.id\}\/stage/);
  });
});
