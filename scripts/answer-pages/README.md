# Answer guides: adding pages

The answer guides are ordinary guides (`/guides/...`) rendered by the same page
template as the other guides (`shared/marketing-pages.ts`, the React page and
the server HTML in `server/marketing-prerender.ts`). Their text lives in
`shared/answer-pages-data.ts`; `shared/answer-pages.ts` adds the dates, byline
and call to action and fills in site facts from `shared/site-facts.ts`.

## One command per wave

```
node scripts/answer-pages/md-to-guide.mjs --write path/to/page-1.md path/to/page-2.md
```

Without `--write` it prints the entries as JSON instead of changing the file.
A page with a slug that is already in the data file replaces that entry.
No dependencies; needs only Node.

## Draft format

```
# Page title (also the H1)

- **Slug:** `/guides/the-slug`
- **Meta description (150 chars):** One or two sentences, 160 characters at most.

## Direct answer
Two sentences. Shown first, under the title.

## Any heading
Paragraphs, "- " bullets, "1. " numbered lists, "|" tables and
"### 1. Title" steps. A numbered section whose heading says "Steps",
"... routine", "Step by step" or starts "How to" is also published as HowTo
data; any other numbered list is shown as a list only.

## FAQ
**Question, word for word as shown?**
Answer on the next line.

### Name of a resource
- "### Name" followed by "- " bullets becomes its own small section: the name
  as the heading, the bullets as the list.

## Review notes (private, never published)
Everything from here down is dropped. The heading may also read
"Review notes (never published)". It is never published. (Older drafts that use a claims-table heading are dropped the same way.)
```

The script turns `https://planwiseesl.com/...` links into site paths and
swaps the price, yearly price, free-trial length, "1-2 minutes" and the free
lesson count for placeholders, so those facts always match `site-facts.ts`.

## After adding pages

1. Add each new route to `clientRoutePaths` in `shared/client-routes.ts` and a
   `<Route ... component={MarketingPage} />` line in `client/src/App.tsx`.
2. Add the pages to the list in `public/llms.txt` (under the other guides) and
   to `SLUGS` in `server/answer-pages.test.ts`.
3. Change `ANSWER_PAGES_DATE` in `shared/answer-pages.ts` when the text of any
   page changes. It is one fixed date used for the byline, `datePublished`,
   `dateModified` and the sitemap `lastmod`. It does not update by itself.
4. Run `npm run check` and `npx vitest run server/answer-pages.test.ts` in the
   Replit shell. The test checks banned words, internal links, FAQ questions
   shown word for word, the server HTML, the sitemap, llms.txt and a
   duplicate-text limit.

After the deploy, `server/indexnow.ts` sends the pages changed in the last
seven days to IndexNow once per server start (production only).
