const segmenter = new Intl.Segmenter('en', {granularity: 'sentence'});
const stop = /[.!?][”’"'\])\s¹²³⁴⁵⁶⁷⁸⁹⁰]*$/u;
const cache = new Map();
const pending = new Map();

export function isBodyLine(line) {
  const text = line.text.trim();
  if (!/[A-Za-z]{2}/.test(text) || /^(?:figure|fig\.|table|map)\s*\d|^[•●▪]/i.test(text)) return false;
  if (line.box[1] > .76 && /^\d{1,2}\s+[A-Z]/.test(text) && !/^\d+\s+[A-Z]+(?:\s+[A-Z]+)*$/.test(text)) return false;
  const words = text.match(/[A-Za-z]+/g) || [];
  const titleCase = words.length <= 12 && words.length > 1 &&
    words.every(word => /^[A-Z]/.test(word) || /^(of|the|a|an|and|or|to|in|is|by|for|at|from|with|on|vs)$/.test(word));
  return !titleCase && !/^(?:chapter\s+\d|week\s+\d|discussion topics)/i.test(text) &&
    !/^[A-Z0-9\W]+$/.test(text);
}

function paragraphFromLines(block) {
  return block?.kind === 'paragraph' ? block.lines.filter(isBodyLine).map(line => line.text).join(' ') : '';
}

function paragraphRun(data, previous, next, blockIndex, lineIndex) {
  const block = data.blocks[blockIndex];
  const clicked = block?.lines[lineIndex];
  if (block?.kind !== 'paragraph' || !clicked || !isBodyLine(clicked)) return null;
  // An OCR block can include a subheading. Keep sentence boundaries on either side of it.
  let first = lineIndex;
  let last = lineIndex;
  while (first > 0 && isBodyLine(block.lines[first - 1])) first--;
  while (last + 1 < block.lines.length && isBodyLine(block.lines[last + 1])) last++;
  let text = '';
  let offset = 0;
  for (let index = first; index <= last; index++) {
    if (index > first) text += ' ';
    if (index === lineIndex) offset = text.length;
    text += block.lines[index].text;
  }
  const length = text.length;
  let prefix = 0;

  const firstBody = data.blocks.findIndex(item => paragraphFromLines(item));
  const lastBody = data.blocks.findLastIndex(item => paragraphFromLines(item));
  if (blockIndex === firstBody && first === 0 && /^[a-z]/.test(text)) {
    const preceding = paragraphFromLines(previous?.blocks.findLast(item => paragraphFromLines(item)));
    if (preceding && !stop.test(preceding)) {
      text = preceding + ' ' + text;
      prefix = preceding.length + 1;
    }
  }
  if (blockIndex === lastBody && last === block.lines.length - 1 && !stop.test(text)) {
    const following = paragraphFromLines(next?.blocks.find(item => paragraphFromLines(item)));
    if (following && /^[a-z]/.test(following)) text += ' ' + following;
  }
  return {text, last, offset: offset + prefix, prefix, length};
}

function sentenceSegments(text) {
  // Hide period ambiguity in common abbreviations without changing character offsets.
  const segmented = text.replace(/\b(?:Mr|Mrs|Dr|Prof|St|vs|Vol|No|Fig|p|pp)\.(?=\s)|\b(?:[A-Z]\.){2,}|\b[A-Z]\.(?=\s+[A-Z])/gu,
    match => match.replaceAll('.', '·'))
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰]/gu, ' ')
    .replace(/([.!?][”’"')\]]*\s+)\d(?=\d*(?:st|nd|rd|th)\b)/giu, '$1A');
  return Array.from(segmenter.segment(segmented), ({segment, index}) => ({
    start: index, end: index + segment.length, text: text.slice(index, index + segment.length).trim()
  })).filter(sentence => /[a-z]/i.test(sentence.text));
}

export function sentenceAt(data, previous, next, blockIndex, lineIndex, character) {
  const run = paragraphRun(data, previous, next, blockIndex, lineIndex);
  if (!run) return null;
  const offset = run.offset + Math.min(character, data.blocks[blockIndex].lines[lineIndex].text.length - 1);
  return sentenceSegments(run.text).find(sentence => offset >= sentence.start && offset < sentence.end)?.text ?? null;
}

export function pageSentences(data, previous, next) {
  const sentences = new Set();
  for (const [blockIndex, block] of data.blocks.entries()) {
    for (let lineIndex = 0; lineIndex < block.lines.length; lineIndex++) {
      const run = paragraphRun(data, previous, next, blockIndex, lineIndex);
      if (!run) continue;
      for (const sentence of sentenceSegments(run.text)) {
        if (sentence.end > run.prefix && sentence.start < run.prefix + run.length) sentences.add(sentence.text);
      }
      lineIndex = run.last;
    }
  }
  return [...sentences];
}

export function cachedTranslation(sentence) {
  if (cache.has(sentence)) return cache.get(sentence);
  const key = 'light-darkness:translation:' + sentence;
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      cache.set(sentence, saved);
      return saved;
    }
  } catch { /* Keep in-memory translations available. */ }
  return null;
}

async function fetchTranslation(sentence) {
  const response = await fetch('http://127.0.0.1:5176/sentence', {
    method: 'POST', body: sentence, signal: AbortSignal.timeout(42000)
  });
  if (!response.ok) throw new Error('Translation service unavailable');
  const {zh} = await response.json();
  if (!zh?.trim()) throw new Error('Empty translation');
  cache.set(sentence, zh);
  try { localStorage.setItem('light-darkness:translation:' + sentence, zh); } catch { /* Keep in-memory translations available. */ }
  return zh;
}

export function translateSentence(sentence) {
  const cached = cachedTranslation(sentence);
  if (cached) return Promise.resolve(cached);
  if (!pending.has(sentence)) {
    pending.set(sentence, fetchTranslation(sentence).finally(() => pending.delete(sentence)));
  }
  return pending.get(sentence);
}

export function primeTranslations(translations) {
  for (const [sentence, zh] of Object.entries(translations)) cache.set(sentence, zh);
}
