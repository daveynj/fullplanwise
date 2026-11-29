// A lesson is often seen by the student: the teacher shares the browser tab,
// or sends the link and the student opens it and shares their own screen.
// So the lesson page must not show teacher-only material to whoever has the
// link. In particular, a lesson's `topic` field can describe a real student
// and must never appear on the lesson screen (privacy rule, 28 Nov 2026).
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";

// Windows checkouts may use CRLF line endings; compare as LF.
const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const page = read("client/src/pages/full-screen-lesson-page.tsx");
const content = read("client/src/components/lesson/lesson-content.tsx");
const note = read("client/src/components/lesson/student-memory-note.tsx");

describe("the shared lesson screen", () => {
  it("has no Teacher Notes tab on the page or inside the lesson", () => {
    expect(page).not.toMatch(/Teacher Notes/);
    expect(content).not.toMatch(/label: 'Teacher Notes'/);
  });

  it("never renders the lesson's private topic field (only the admin JSON export reads it)", () => {
    const withoutAdminExport = page.replace(/const downloadLessonJSON[\s\S]*?\n  };\n/, "");
    expect(withoutAdminExport).not.toMatch(/lesson\.topic/);
  });

  it("shows no placeholder or debug text to students", () => {
    expect(content).not.toMatch(/Examining data structure/);
    expect(content).not.toMatch(/Pronunciation practice integrated in vocabulary warm-up/);
  });

  it("hides teacher-only items in full screen", () => {
    expect(page).toMatch(/isOwner && lesson\.studentId && (?:!isLibraryCopy\(lesson\) && )?!isFullScreen[^(]*\(\s*<StudentMemoryNoteBanner/);
    expect(page).toMatch(/user\?\.isAdmin && !isFullScreen/);
    expect(note).toMatch(/Only you see this/);
  });

  it("doesn't send a student with a private link to the login page", () => {
    expect(page).toMatch(/const showExit = !!user \|\| lesson\.isPublic;/);
  });
});
