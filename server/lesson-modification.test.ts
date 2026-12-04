// @vitest-environment node
import { describe, expect, it } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import { lessonModification } from "./lesson-modification";

const dialect = new PgDialect();
describe("atomic lesson modification date guards", () => {
  it("ignores private metadata, assignments, link-sharing and read counters", () => {
    expect(lessonModification({ notes: "Teacher only", topic: "Private request",
      studentId: 12, teacherId: 9, category: "my folder", isShared: true,
      createdAt: new Date(), contentModifiedAt: new Date() })).toEqual({});
    expect(lessonModification({})).toEqual({});
  });

  it.each([
    ["title", "A new title"], ["cefrLevel", "C1"], ["grammarSpotlight", null],
    ["publicCategory", "travel"], ["isPublic", true],
    ["tags", ["travel", "work"]], ["tags", []], ["content", { sections: [] }],
  ])("dates real %s edits, while preserving the stored date on unchanged saves", (key, value) => {
    const guard = lessonModification({ [key]: value }).contentModifiedAt!;
    const query = dialect.sqlToQuery(guard);
    expect(query.sql).toContain("CASE WHEN");
    expect(query.sql).toContain("IS DISTINCT FROM");
    expect(query.sql).toContain('THEN CURRENT_TIMESTAMP ELSE "lessons"."content_modified_at" END');
    // The timestamp is database-managed, never bound to a request or view time.
    expect(query.params.some((p) => p instanceof Date)).toBe(false);
  });

  it("compares content as decoded JSON, not text encoding or object-key order", () => {
    const query = dialect.sqlToQuery(lessonModification({
      content: { title: "Trip", sections: [] },
    }).contentModifiedAt!);
    expect(query.sql).toContain("jsonb_typeof");
    expect(query.sql).toContain("#>> '{}'");
    expect(query.sql).toContain("::jsonb");
    expect(query.params).toEqual([JSON.stringify({ title: "Trip", sections: [] })]);
  });

  it("binds curated tag lists as a PostgreSQL array, not a tuple", () => {
    const query = dialect.sqlToQuery(lessonModification({ tags: ["travel", "work"] }).contentModifiedAt!);
    expect(query.sql).toContain('IS DISTINCT FROM $1::text[]');
    expect(query.params).toEqual(['{"travel","work"}']);
  });
});
