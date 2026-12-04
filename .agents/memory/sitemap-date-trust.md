---
name: Sitemap date trust
description: Why unknown lesson modification dates and aggregate page dates should be omitted.
---

Do not backfill lesson modification dates from creation/import times, deployment
times, or the current date. Leave historical dates unknown unless there is
independent evidence of a genuine content edit.

**Why:** An investigation found most lesson sitemap dates clustered on a few
days; creation timestamps do not reliably describe later content changes.
Invented dates undermine search engines' trust in the sitemap.

**How to apply:** Future imports and maintenance changes must preserve this
distinction. Representation-only changes are not evidence of a public edit.
Collection pages need their own durable change history before they can report
reliable modification dates: a maximum of current child dates misses deleted
lessons and changes in membership. Omitting `lastmod` is intentional until that
history exists.
