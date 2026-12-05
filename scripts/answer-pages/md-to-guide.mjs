#!/usr/bin/env node
/**
 * Turns answer-page markdown drafts into entries of shared/answer-pages-data.ts.
 *
 *   node scripts/answer-pages/md-to-guide.mjs <page.md> [<page.md> ...]          print the entries as JSON
 *   node scripts/answer-pages/md-to-guide.mjs --write <page.md> [<page.md> ...]  add or replace them in the data file
 *
 * No dependencies. The expected draft format and the checks that run after
 * are described in scripts/answer-pages/README.md.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'shared', 'answer-pages-data.ts');
const START = '// BEGIN ENTRIES (written by scripts/answer-pages/md-to-guide.mjs)';
const END = '// END ENTRIES';

/** Literal site facts become placeholders; shared/answer-pages.ts fills them from shared/site-facts.ts. */
const PLACEHOLDERS = [
  [/\$19\.99/g, '{{price}}'],
  [/\$199\b/g, '{{yearlyPrice}}'],
  [/\b14-day free trial/g, '{{trial}}'],
  [/\b1-2 minutes\b/g, '{{generationTime}}'],
  [/\bover 190\b/g, 'over {{freeLessonCount}}'],
];

function clean(text) {
  let t = text.trim().replace(/\]\(https:\/\/planwiseesl\.com\/?([^)\s]*)\)/g, (_m, p) => `](/${p})`);
  for (const [re, to] of PLACEHOLDERS) t = t.replace(re, to);
  return t;
}

function splitRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => clean(c));
}

/** Blocks of a section body: paragraph, bullets, steps, table. */
function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  const isBlank = (l) => !l.trim();
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) { i++; continue; }
    if (line.startsWith('### ')) {
      // "### 1. Title" followed by text: one numbered step, "**Title.** text".
      const title = line.slice(4).replace(/^\d+\.\s*/, '').trim();
      i++;
      const text = [];
      while (i < lines.length && !lines[i].startsWith('### ')) { if (!isBlank(lines[i])) text.push(lines[i].trim()); i++; }
      // "### Name" followed only by "- " bullets: its own small section (heading plus list).
      if (text.length && text[0].startsWith('- ')) {
        const bullets = text.filter((l) => l.startsWith('- '));
        const rest = text.filter((l) => !l.startsWith('- '));
        blocks.push({ type: 'subsection', title: clean(title), items: bullets.map((l) => clean(l.slice(2))) });
        if (rest.length) blocks.push({ type: 'paragraph', text: clean(rest.join(' ')) });
        continue;
      }
      const item = clean(`**${title}.** ${text.join(' ')}`);
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'steps') last.items.push(item); else blocks.push({ type: 'steps', items: [item] });
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) { rows.push(lines[i]); i++; }
      const [head, , ...body] = rows;
      const headers = splitRow(head).map((h) => h || 'Feature');
      blocks.push({ type: 'table', table: { headers, rows: body.map(splitRow) } });
      continue;
    }
    if (/^- /.test(line)) {
      const items = [];
      while (i < lines.length && /^- /.test(lines[i])) { items.push(clean(lines[i].slice(2))); i++; }
      blocks.push({ type: 'bullets', items });
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(clean(lines[i].replace(/^\d+\.\s*/, ''))); i++; }
      blocks.push({ type: 'steps', items });
      continue;
    }
    const text = [];
    while (i < lines.length && !isBlank(lines[i]) && !/^(\||- |\d+\. |### )/.test(lines[i])) { text.push(lines[i].trim()); i++; }
    blocks.push({ type: 'paragraph', text: clean(text.join(' ')) });
  }
  return blocks;
}

/** MarketingSection renders paragraphs, then a list, then a table, then closing paragraphs; split where a draft's order differs. */
function buildSections(heading, blocks) {
  const sections = [];
  let cur = { heading };
  const start = () => { sections.push(cur); cur = { heading: '' }; };
  const hasList = () => cur.bullets || cur.steps;
  for (const b of blocks) {
    if (b.type === 'subsection') {
      start();
      cur.heading = b.title;
      cur.bullets = b.items;
      continue;
    }
    if (b.type === 'paragraph') {
      if (hasList() || cur.table || cur.after) (cur.after ||= []).push(b.text);
      else (cur.paragraphs ||= []).push(b.text);
    } else if (b.type === 'bullets' || b.type === 'steps') {
      if (hasList() || cur.table || cur.after) start();
      if (b.type === 'bullets') cur.bullets = b.items; else cur.steps = b.items;
    } else {
      if (cur.table || cur.after) start();
      cur.table = b.table;
    }
  }
  sections.push(cur);
  return sections;
}

const HOW_TO = /^how to |\bsteps?\b|\broutine\b|step by step/i;

export function parseDraft(markdown) {
  const text = markdown.replace(/\r\n/g, '\n').split(/\n## (?:Review notes \((?:private, )?never published\)|Claims\s+to\s+check)/)[0];
  const lines = text.split('\n');
  const title = (lines.find((l) => l.startsWith('# ')) || '').slice(2).trim();
  const slug = (text.match(/\*\*Slug:\*\*\s*`([^`]+)`/) || [])[1];
  const description = (text.match(/\*\*Meta description[^:]*:\*\*\s*(.+)/) || [])[1]?.trim();
  if (!title || !slug || !description) throw new Error(`Missing title, slug or meta description (${title || 'no title'})`);

  const parts = text.split(/\n(?=## )/).slice(1).map((p) => {
    const [h, ...rest] = p.split('\n');
    return { heading: h.replace(/^##\s*/, '').trim(), body: rest };
  });
  let intro = [];
  const sections = [];
  let faq;
  for (const part of parts) {
    if (/^direct answer$/i.test(part.heading)) {
      intro = parseBlocks(part.body).filter((b) => b.type === 'paragraph').map((b) => b.text);
    } else if (/^faq$/i.test(part.heading)) {
      faq = [];
      const body = part.body.filter((l) => l.trim());
      for (let k = 0; k < body.length; k += 2) {
        faq.push({ question: clean(body[k].replace(/^\*\*(.+)\*\*$/, '$1')), answer: clean(body[k + 1]) });
      }
    } else {
      const built = buildSections(part.heading, parseBlocks(part.body));
      if (HOW_TO.test(part.heading) && built[0].steps && /^(steps?|a |how to|the )/i.test(part.heading) && !/prompts|ideas|checks|things/i.test(part.heading)) built[0].howTo = true;
      sections.push(...built);
    }
  }
  if (!intro.length) throw new Error(`${slug}: no "Direct answer" section`);
  if (!faq?.length) throw new Error(`${slug}: no FAQ section`);
  // Only one HowTo per page.
  let seen = false;
  for (const s of sections) { if (s.howTo) { if (seen) delete s.howTo; seen = true; } }
  return {
    path: slug,
    title: clean(title),
    description: clean(description),
    navLabel: clean(title.split(/:| \(/)[0]),
    h1: clean(title),
    intro,
    sections,
    faq,
  };
}

function readEntries() {
  if (!existsSync(DATA_FILE)) return [];
  const src = readFileSync(DATA_FILE, 'utf8');
  const m = src.split(START)[1]?.split(END)[0];
  return m ? JSON.parse(m.trim().replace(/^export default /, '').replace(/;$/, '')) : [];
}

function main() {
  const args = process.argv.slice(2);
  const write = args[0] === '--write';
  const files = write ? args.slice(1) : args;
  if (!files.length) { console.error('Usage: md-to-guide.mjs [--write] <page.md> ...'); process.exit(1); }
  const parsed = files.map((f) => parseDraft(readFileSync(f, 'utf8')));
  if (!write) { console.log(JSON.stringify(parsed, null, 2)); return; }
  const entries = readEntries();
  for (const p of parsed) {
    const at = entries.findIndex((e) => e.path === p.path);
    if (at >= 0) entries[at] = p; else entries.push(p);
  }
  const src = readFileSync(DATA_FILE, 'utf8');
  const [head] = src.split(START);
  const tail = src.split(END)[1];
  writeFileSync(DATA_FILE, `${head}${START}\n${JSON.stringify(entries, null, 2)}\n${END}${tail}`);
  console.log(`Wrote ${parsed.length} page(s); the data file now holds ${entries.length}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
