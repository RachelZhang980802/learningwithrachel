"use client";

import { VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";
import { taylorCommencementArticle, taylorCommencementVocabulary, taylorCommencementVocabularyNotes } from "./taylor-commencement";

const surfaceForms: Partial<Record<(typeof taylorCommencementVocabulary)[number], string>> = {
  trustee: "trustees?",
  misstep: "missteps?",
  sacrifice: "sacrific(?:e|es|ed|ing)",
  navigate: "navigat(?:e|es|ed|ing)",
  perpetuate: "perpetuat(?:e|es|ed|ing)",
  ensnare: "ensnar(?:e|es|ed|ing)",
  songwriter: "songwriters?",
  chameleon: "chameleons?",
  apologize: "apologi[sz](?:e|es|ed|ing)"
};

const partsOfSpeech: Record<(typeof taylorCommencementVocabulary)[number], string> = {
  stadium: "n.", glittery: "adj.", leotard: "n.", trustee: "n.", alumni: "n.",
  insanely: "adv.", bazillion: "adj.", misstep: "n.", sacrifice: "n./v.", technically: "adv.",
  catchy: "adj.", cathartic: "adj.", breeds: "n.", glamorous: "adj.", imaginary: "adj.",
  pandemic: "n.", unsolicited: "adj.", navigate: "v.", cringe: "n./v.", retrospectively: "adv.",
  revolting: "adj.", hilarious: "adj.", stigma: "n.", ambivalence: "n.", perpetuate: "v.",
  ensnare: "v.", songwriter: "n.", chameleon: "n.", continuation: "n.", obsessed: "adj.",
  overwhelming: "adj.", ultimately: "adv.", embarrassed: "adj.", hometown: "n.", housewives: "n.",
  excruciatingly: "adv.", ridiculous: "adj.", likability: "n.", perfectionism: "n.", framework: "n.",
  apologize: "v."
};

const terms: VocabularyNoteTerm[] = taylorCommencementVocabulary.map((word) => ({
  key: word,
  pattern: surfaceForms[word] ?? word,
  label: word,
  pos: partsOfSpeech[word],
  ...taylorCommencementVocabularyNotes[word],
}));

export function TaylorVocabularyArticleBody() {
  return <VocabularyArticleBody
    paragraphs={taylorCommencementArticle.paragraphs}
    terms={terms}
    idPrefix="taylor-note"
    paragraphTranslations={taylorCommencementArticle.paragraphTranslations}
  />;
}
