# Sitemap lesson dates

The required migration adds one nullable `lessons.content_modified_at` timestamp
(see the adjacent SQL file). There is no default and no backfill: creation and
import dates do not establish when an existing lesson was last edited.

The server records real changes to title, CEFR level, lesson content, grammar
spotlight, public category, curated tags and public visibility. These writes
compare against the stored value in the same SQL update, so unchanged saves do
not advance the date. Teacher notes, private requests, student assignments,
link-sharing, reads and sitemap generation do not affect it. The field cannot
be supplied through the general update method.

Only individual lessons with a known modification date emit `lastmod`.
Lesson collections (including conversation questions) omit it:
the maximum date of their current children cannot describe deletions or changes
in membership. Individual blog posts retain their existing update/publish dates.

Run the additive SQL on the app's selected **development** database before
running this code. Do not run `drizzle-kit push` against the legacy database:
the project's existing rename-detection issue still applies. A managed
production database receives the nullable column via the usual schema diff;
an external production database needs the SQL applied through its existing
manual migration process before release. No deployment or production migration
is part of this task.

Maintenance tools which actually alter rendered lesson material should use
`lessonModification` in the same update. Representation-only image relocation
and URL reservation are not content changes and must not fabricate edit dates.
