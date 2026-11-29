"use client";

import { H1BVisaExercises } from "./H1BVisaExercises";

import { VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";
import type { InquireFeatureArticle } from "./inquire-feature-articles";
import { h1bVocabulary } from "./inquire-h1b-visa-article";

const patterns: Record<string, string> = {
  "ramp up": "ramp(?:ing)?\\s+up", deportation: "deportations?", overhaul: "overhaul(?:s|ed|ing)?",
  cornerstone: "cornerstones?", occupation: "occupations?", initiative: "initiatives?", facilitate: "facilitat(?:e|es|ed|ing)",
  sheepherder: "sheepherders?", agricultural: "agricultural", dearth: "dearths?", sponsor: "sponsor(?:s|ed|ing)?",
  residency: "residenc(?:y|ies)", petition: "petition(?:s|ed|ing)?", cap: "caps?|capped|capping", register: "register(?:s|ed|ing)?",
  prospective: "prospective", eligible: "eligible", "be subject to": "(?:be|is|are|was|were)\\s+subject\\s+to", modest: "modest(?:ly)?",
  fraud: "frauds?", incremental: "incremental(?:ly)?", curb: "curb(?:s|ed|ing)?", undertake: "undertak(?:e|es|en|ing)",
  undercut: "undercut(?:s|ting)?", block: "block(?:s|ed|ing)?", violation: "violations?", randomize: "randomiz(?:e|es|ed|ing)",
  allocate: "allocat(?:e|es|ed|ing)", steer: "steer(?:s|ed|ing)?", undermine: "undermin(?:e|es|ed|ing)",
  erupt: "erupt(?:s|ed|ing)?", merit: "merits?", appointment: "appointments?", backlog: "backlogs?", dire: "dire",
  "in favor of": "in\\s+favor\\s+of", flatten: "flatten(?:s|ed|ing)?", attribute: "attribut(?:e|es|ed|ing)",
  collude: "collud(?:e|es|ed|ing)", "bona fide": "bona\\s+fide", steep: "steep(?:er|est)?", outstrip: "outstrip(?:s|ped|ping)?", oversight: "oversight",
};

const terms: VocabularyNoteTerm[] = h1bVocabulary.map(([term, pos, definition, zh, ipa], index) => ({
  key: `h1b_${index}`,
  pattern: patterns[term] ?? term,
  label: term,
  pos,
  ipa,
  definition,
  zh,
}));

export function H1BVisaArticleBody({ article }: { article: InquireFeatureArticle }) {
  return <>
    <VocabularyArticleBody
      className="h1b-reading-body"
      paragraphs={article.paragraphs}
      terms={terms}
      idPrefix="h1b-vocab"
      sectionHeadings={article.sectionHeadings}
      paragraphTranslations={article.paragraphTranslations}
    />
    <H1BVisaExercises />
  </>;
}
