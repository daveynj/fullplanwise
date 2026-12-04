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

const studentDetail = read("client/src/pages/student-detail-page.tsx");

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

  it("hides teacher-only items in full screen, class mode and public views", () => {
    expect(page).toMatch(/isOwner && lesson\.studentId && (?:!isLibraryCopy\(lesson\) && )?!isFullScreen[^(]*\(\s*<StudentMemoryNoteBanner/);
    expect(page).toMatch(/isOwner && !lesson\.isPublic && \(lesson\.studentId \?\? attachedStudentId\) && !isFullScreen && showExtras && \(\s*<StudentLessonFinish[^>]*variant="lesson-bar"/);
    expect(page).toMatch(/isOwner && !lesson\.isPublic && \(lesson\.studentId \?\? attachedStudentId\) && !isFullScreen \?\s*\(\s*<StudentLessonFinish/);
    expect(page).toMatch(/user\?\.isAdmin && !isFullScreen/);
    expect(note).toMatch(/Only you see this/);
  });

  it("doesn't send a student with a private link to the login page", () => {
    expect(page).toMatch(/const showExit = !!user \|\| lesson\.isPublic;/);
  });

  it("returns authenticated teachers to /dashboard on Exit without hard-reloading /history", () => {
    expect(page).toMatch(/setLocation\("\/dashboard"\)/);
    expect(page).not.toMatch(/if \(user\) \{\s*window\.location\.replace\("\/history"\)/);
  });

  it("opens the student detail page on the lessons tab by default", () => {
    expect(studentDetail).toMatch(/useState\("lessons"\)/);
  });

  it("shows the save-to-student box, nudge and word sheet offer only on public library lessons (never private lessons, fullscreen, class mode, or the student page)", () => {
    expect(page).toMatch(/const isLibraryVisit = !!parsedContent && lesson\.isPublic && lesson\.teacherId !== user\?\.id;/);
    expect(page).toMatch(/intro=\{isLibraryVisit && showExtras \? \(\s*<PublicLessonStart/);
    expect(page).toMatch(/saveToStudentNudge=\{isLibraryVisit && showExtras && !isFullScreen \? \(\s*<SaveToStudentNudge/);
    expect(page).toMatch(/isLibraryVisit && showExtras && !isFullScreen && showWordSheetOffer && \(\s*<WordSheetStudentOffer/);
    expect(page).toMatch(/user && isLibraryVisit && showExtras && !isFullScreen && \(\s*<TeachFreeLessonDialog/);
    const studentLessonPage = read("client/src/pages/student-page-lesson.tsx");
    expect(studentLessonPage).not.toMatch(/PublicLessonStart|SaveToStudentNudge|WordSheetStudentOffer|TeachFreeLesson/);
  });

  it("keeps Download JSON restricted to admins only", () => {
    expect(page).toMatch(/user\?\.isAdmin && !isFullScreen && showExtras && \(\s*<Button[\s\S]*?data-testid="button-download-json"/);
  });
});
