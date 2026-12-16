import reviewed from "./reviewedLiteraryDevices.json";

type Passage = {
  n: number;
  start: number;
  end: number;
  quote: string;
  readings: Record<string, string>;
  notable: boolean;
  discussion?: Record<string, string>;
  chinese?: Record<string, string>;
  sentence?: string;
};

export function reviewedLiteraryPassages(
  id: string,
  story: readonly string[],
  original: Passage[],
  palette: Record<string, string>,
) {
  const cases = reviewed[id as keyof typeof reviewed];
  if (!cases) return { passages: original, counts: undefined };

  const counts: Record<string, number> = {};
  const annotations: Passage[] = original.flatMap(p => {
    const readings = Object.fromEntries(Object.entries(p.readings).filter(([term]) => !(term in palette)));
    return p.notable || Object.keys(readings).length ? [{ ...p, readings }] : [];
  });
  for (const { n, quote, technique, analysis, english, confirmed } of cases) {
    const start = story[n - 1].indexOf(quote);
    if (start < 0) throw new Error(`Missing reviewed evidence in ${id} §${n}: ${quote}`);
    if (confirmed) counts[technique] = (counts[technique] ?? 0) + 1;
    annotations.push({ n, start, end: start + quote.length, quote, notable: false, readings: { [technique]: confirmed ? english : "Possible reading (not counted). " + english }, chinese: { [technique]: analysis } });
  }

  const passages = story.flatMap((text, i) => {
    const n = i + 1;
    const notes = annotations.filter(note => note.n === n);
    const boundaries = [...new Set(notes.flatMap(note => [note.start, note.end]))].sort((a, b) => a - b);
    const sentences = [...new Intl.Segmenter("en", { granularity: "sentence" }).segment(text)];
    return boundaries.slice(0, -1).flatMap((start, j) => {
      const end = boundaries[j + 1];
      const covering = notes.filter(note => note.start <= start && note.end >= end);
      if (!covering.length) return [];
      const entries = covering.flatMap(note => Object.entries(note.readings));
      entries.sort(([a], [b]) => Number(b in palette) - Number(a in palette));
      const sentence = sentences.find(({ index, segment }) => index <= start && start < index + segment.length);
      const related = sentence ? notes.filter(note => note.start < sentence.index + sentence.segment.length && note.end > sentence.index) : covering;
      const discussion = Object.fromEntries([...new Set(related.flatMap(note => Object.keys(note.readings)))].map(term => [
        term, [...new Set(related.flatMap(note => note.readings[term] ? [note.readings[term]] : []))].join("\n\n"),
      ]));
      const chinese = Object.fromEntries(Object.keys(discussion).map(term => [
        term, [...new Set(related.flatMap(note => note.chinese?.[term] ? [note.chinese[term]] : []))].join("\n\n"),
      ]));
      return [{
        n, start, end, quote: text.slice(start, end), discussion, chinese, sentence: sentence?.segment.trim(),
        notable: covering.some(note => note.notable),
        readings: Object.fromEntries(entries),
      }];
    });
  });
  return { passages, counts };
}
