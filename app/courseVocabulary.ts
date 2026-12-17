import first from "./article01Vocabulary.json";
import { article02PdfVocabulary } from "./article02PdfVocabulary";
import { article03to05PdfVocabulary } from "./article03to05PdfVocabulary";
import { article06to08PdfVocabulary } from "./article06to08PdfVocabulary";
import { article09PdfVocabulary } from "./article09PdfVocabulary";
import { article10PdfVocabulary } from "./article10PdfVocabulary";

// The same identifiers drive both the server index and the Analysis word picker.
type Word = { word: string; forms?: string[]; sourceRow: number; occurrences: number[] };
const words: Record<string, Word[]> = {
  "01": first.records.map(({ word, sourceRow, sentence }) => ({ word, sourceRow, occurrences: [sentence] })),
  "02": article02PdfVocabulary,
  ...article03to05PdfVocabulary,
  ...article06to08PdfVocabulary,
  "09": article09PdfVocabulary,
  "10": article10PdfVocabulary,
};

export function courseVocabulary(id: string) {
  return words[id] ?? [];
}
