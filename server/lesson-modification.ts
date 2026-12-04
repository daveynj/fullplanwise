import { sql, type SQL } from "drizzle-orm";
import { lessons, type Lesson } from "@shared/schema";
import { encodeLessonContent } from "@shared/lesson-content";

/**
 * Record real edits atomically with the write, not on reads or no-op saves.
 * Compare in SQL so concurrent writes cannot race an earlier application read.
 * Private fields (notes, topic, assignments, sharing) are deliberately excluded.
 */
export function lessonModification(updates: Partial<Lesson>): { contentModifiedAt?: SQL } {
  const changes: SQL[] = [];
  for (const key of ["title", "cefrLevel", "grammarSpotlight", "publicCategory", "isPublic"] as const) {
    if (updates[key] !== undefined) {
      changes.push(sql`${lessons[key]} IS DISTINCT FROM ${updates[key]}`);
    }
  }
  if (updates.tags !== undefined) {
    // Explicit cast keeps an empty array unambiguous to PostgreSQL.
    changes.push(sql`${lessons.tags} IS DISTINCT FROM ${sql.param(updates.tags, lessons.tags)}::text[]`);
  }
  if (updates.content !== undefined) {
    // Encoding normalization and JSON object-key order are not content edits.
    const stored = sql`CASE WHEN jsonb_typeof(${lessons.content}::jsonb) = 'string'
      THEN (${lessons.content}::jsonb #>> '{}')::jsonb ELSE ${lessons.content}::jsonb END`;
    changes.push(sql`${stored} IS DISTINCT FROM ${encodeLessonContent(updates.content)}::jsonb`);
  }
  if (!changes.length) return {};
  return {
    contentModifiedAt: sql`CASE WHEN ${sql.join(changes, sql` OR `)}
      THEN CURRENT_TIMESTAMP ELSE ${lessons.contentModifiedAt} END`,
  };
}
