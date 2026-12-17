// Preserve offsets into the rendered paragraph, including inline vocabulary buttons.
const tokens = (text: string) => Array.from(text.matchAll(/[a-zA-Z0-9À-ž]+/g), m => ({
  word: m[0].toLowerCase(), start: m.index!, end: m.index! + m[0].length,
}));
const stem = (word: string) => word.length < 4 ? word : word
  .replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "").replace(/e$/, "").replace(/([b-dglmnprt])\1$/, "$1");

export function sourceMatch(lines: string[], query: string, vocabulary: boolean) {
  const paragraphs = lines.map(tokens);
  for (const part of vocabulary ? query.split("/") : [query]) {
    const words = tokens(vocabulary ? part.replace(/\b(s[bt]h?|someone|something|somebody)\b\.?/gi, "") : part).map(t => t.word);
    if (!words.length) continue;
    let best = 0;
    let hit: { index: number; start: number; end: number } | undefined;
    paragraphs.forEach((line, index) => {
      for (let i = 0; i < line.length; i++) {
        for (let j = 0; j < (vocabulary ? 1 : words.length); j++) {
          if (line[i].word !== words[j] && (!vocabulary || stem(line[i].word) !== stem(words[j]))) continue;
          let length = 1;
          while (i + length < line.length && j + length < words.length &&
            (line[i + length].word === words[j + length] ||
            (vocabulary && stem(line[i + length].word) === stem(words[j + length])))) length++;
          if (length < (vocabulary ? words.length : Math.min(4, words.length))) continue;
          const score = length + (line[i].word === words[j] ? .5 : 0);
          if (score > best) {
            best = score;
            hit = { index, start: line[i].start, end: line[i + length - 1].end };
          }
        }
      }
    });
    if (hit) return hit;
  }
}

export function findSource(button: HTMLElement, variant: string, form?: string) {
  const publication = button.closest("article");
  if (!publication) return;
  const elements = Array.from(publication.querySelectorAll<HTMLElement>(
    ".inquire-publication-body > p, .inquire-publication-body > h2, h1, .inquire-publication-dek, .inquire-publication-subtitle"
  ));
  const lines = elements.map(el => el.textContent ?? "");
  const prompt = button.closest("p");
  const answer = button.textContent ?? "";
  const query = variant === "choice"
    ? (prompt?.textContent ?? "").slice(0, -answer.length).replace(/^.*?(?:in the (?:sentence|phrase|passage)|[“"])/i, "")
    : variant === "translation" && !/[a-z]{3}/i.test(answer)
      ? button.previousElementSibling?.textContent ?? "" : form || answer;
  let hit = sourceMatch(lines, query, variant === "word");
  let termOnly = false;
  if (!hit && variant === "choice") {
    const term = prompt?.querySelector("u")?.textContent;
    if (term) {
      hit = sourceMatch(lines, term, true);
      termOnly = true;
    }
  }
  if (!hit) return;
  const el = elements[hit.index];
  let start = hit.start, end = hit.end;
  if (typeof Intl.Segmenter === "function") {
    const sentences = new Intl.Segmenter("en", { granularity: "sentence" }).segment(lines[hit.index]);
    const sentence = sentences.containing(start);
    const last = sentences.containing(end - 1);
    if (sentence) {
      start = sentence.index;
      if (last) end = last.index + last.segment.trimEnd().length;
    }
  }
  const range = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let offset = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const next = offset + (node.textContent?.length ?? 0);
    if (offset <= start && start < next) range.setStart(node, start - offset);
    if (offset < end && end <= next) {
      range.setEnd(node, end - offset);
      return { el, range, termOnly };
    }
    offset = next;
  }
}
