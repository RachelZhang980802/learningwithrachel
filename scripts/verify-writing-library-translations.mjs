#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const directory = path.join(root, 'public/narrative-course/books/library');
const expected = new Map([
  ['descriptosaurus-grammar', 447], ['plot-twists', 56],
  ['great-american-short-stories', 193], ['dialogue-thesaurus', 175],
  ['strong-verb-thesaurus', 76], ['writing-great-fiction', 186],
  ['just-enough-grammar', 146],
]);
let complete = true;
for (const [id, count] of expected) {
  const file = path.join(directory, id, 'book.json');
  if (!fs.existsSync(file)) {
    console.log(`${id}: translation pending`);
    complete = false;
    continue;
  }
  const book = JSON.parse(fs.readFileSync(file, 'utf8'));
  const sentences = Object.entries(book.sentences ?? {});
  const missing = sentences.filter(([, item]) => !item.en?.trim() || !item.zh?.trim());
  const pages = book.pages ?? [];
  const images = pages.filter(page => !fs.existsSync(path.join(directory, id, page.image)));
  const linked = new Set(pages.flatMap(page => page.units.map(unit => unit.id)));
  const orphaned = sentences.filter(([key]) => !linked.has(key));
  const brokenLinks = [...linked].filter(key => !book.sentences[key]);
  const ok = book.id === id && pages.length === count && !missing.length && !images.length && !orphaned.length && !brokenLinks.length;
  console.log(`${id}: ${pages.length}/${count} pages, ${sentences.length} translated entries, ${missing.length} missing translations, ${images.length} missing pages, ${orphaned.length} unlinked entries, ${brokenLinks.length} broken links${ok ? ' — OK' : ' — INCOMPLETE'}`);
  complete &&= ok;
}
process.exitCode = complete ? 0 : 1;
