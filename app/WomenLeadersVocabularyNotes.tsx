"use client";

import { womenLeadersArticle } from "./inquire-stereotype-articles";
import { VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";

const terms: VocabularyNoteTerm[] = [
  { key: "civil_rights", pattern: "civil rights", label: "civil rights", pos: "n. pl.", ipa: "/ˌsɪvəl ˈraɪts/", definition: "Citizens’ basic rights to equal treatment and freedom under the law.", zh: "公民权利" },
  { key: "head_of_state", pattern: "heads? of state", label: "head of state", pos: "n.", ipa: "/ˌhɛd əv ˈsteɪt/", definition: "The official leader of a country.", zh: "国家元首" },
  { key: "parliament", pattern: "parliaments?", label: "parliament", pos: "n.", ipa: "/ˈpɑrləmənt/", definition: "An elected group responsible for making a country’s laws.", zh: "议会" },
  { key: "corporate_sector", pattern: "corporate sector", label: "corporate sector", pos: "n.", ipa: "/ˈkɔrpɚət ˈsɛktɚ/", definition: "The part of the economy made up of companies.", zh: "企业界" },
  { key: "c_level", pattern: "C-level", label: "C-level", pos: "adj.", ipa: "/ˈsi ˌlɛvəl/", definition: "Relating to the highest-ranking executives in an organization.", zh: "企业最高管理层的" },
  { key: "board_seat", pattern: "board seats?", label: "board seat", pos: "n.", ipa: "/ˈbɔrd sit/", definition: "A position on an organization’s board of directors.", zh: "董事会席位" },
  { key: "top_out", pattern: "tops? out", label: "top out", pos: "v. phr.", ipa: "/tɑp aʊt/", definition: "To reach a maximum level.", zh: "达到上限" },
  { key: "fulfillment", pattern: "fulfill?ment", label: "fulfillment", pos: "n.", ipa: "/fʊlˈfɪlmənt/", definition: "A feeling of satisfaction from achieving something meaningful.", zh: "满足感；成就感" },
  { key: "pitch_a_deal", pattern: "pitching a deal", label: "pitch a deal", pos: "v. phr.", ipa: "/pɪtʃ ə dil/", definition: "To propose a business deal and try to persuade others to accept it.", zh: "推介一笔交易" },
  { key: "private_equity", pattern: "private equity", label: "private equity", pos: "n.", ipa: "/ˌpraɪvət ˈɛkwəti/", definition: "Investment in companies whose shares are not traded on public markets.", zh: "私募股权" },
  { key: "bio_break", pattern: "bio break", label: "bio break", pos: "n.", ipa: "/ˈbaɪoʊ breɪk/", definition: "A short break to use the bathroom.", zh: "上洗手间的短暂休息" },
  { key: "workforce", pattern: "workforce", label: "workforce", pos: "n.", ipa: "/ˈwɝkˌfɔrs/", definition: "The people who work or are available for work.", zh: "劳动力；就业人群" },
  { key: "systematically", pattern: "systematically", label: "systematically", pos: "adv.", ipa: "/ˌsɪstəˈmætɪkli/", definition: "In a recurring or consistent way.", zh: "系统地；一贯地" },
  { key: "underestimate", pattern: "underestimat(?:e|es|ed|ing)", label: "underestimate", pos: "v.", ipa: "/ˈʌndɚˈɛstəˌmeɪt/", definition: "To judge something as less capable or less important than it really is.", zh: "低估" },
  { key: "objective", pattern: "objective", label: "objective", pos: "adj.", ipa: "/əbˈdʒɛktɪv/", definition: "Based on facts rather than on personal feelings or opinions.", zh: "客观的" },
  { key: "criteria", pattern: "criteria", label: "criteria", pos: "n. pl.", ipa: "/kraɪˈtɪriə/", definition: "Standards used to make a judgment or decision.", zh: "判断标准（criterion 的复数）" },
  { key: "gpa", pattern: "GPAs?", label: "GPA", pos: "n.", ipa: "/ˌdʒi pi ˈeɪ/", definition: "A number representing a student’s average grades.", zh: "平均绩点" },
  { key: "negotiate", pattern: "negotiat(?:e|es|ed|ing)", label: "negotiate", pos: "v.", ipa: "/nɪˈɡoʊʃieɪt/", definition: "To discuss something in order to reach an agreement.", zh: "谈判；协商" },
  { key: "attribute", pattern: "attribut(?:e|es|ed|ing)", label: "attribute", pos: "v.", ipa: "/əˈtrɪbjut/", definition: "To regard someone or something as the cause of a result.", zh: "归因于" },
  { key: "likeability", pattern: "lik(?:e)?ability", label: "likeability", pos: "n.", ipa: "/ˌlaɪkəˈbɪləti/", definition: "The quality of being pleasant and easy to like.", zh: "讨人喜欢的程度" },
  { key: "correlated", pattern: "correlated", label: "correlated", pos: "adj.", ipa: "/ˈkɔrəleɪtɪd/", definition: "Connected so that a change in one thing is associated with a change in another.", zh: "相关的" },
  { key: "venture_capitalist", pattern: "venture capitalists?", label: "venture capitalist", pos: "n.", ipa: "/ˈvɛntʃɚ ˈkæpətəlɪst/", definition: "An investor who puts money into young companies with high growth potential.", zh: "风险投资人" },
  { key: "promotion", pattern: "promotions?", label: "promotion", pos: "n.", ipa: "/prəˈmoʊʃən/", definition: "A move to a higher position or rank at work.", zh: "晋升" },
  { key: "childcare", pattern: "childcare", label: "childcare", pos: "n.", ipa: "/ˈtʃaɪldˌkɛr/", definition: "The care and supervision of children.", zh: "照顾孩子；育儿" },
  { key: "drop_out", pattern: "drops? out", label: "drop out", pos: "v. phr.", ipa: "/drɑp aʊt/", definition: "To stop taking part, here by leaving paid employment.", zh: "退出（此处指离开职场）" },
  { key: "divorce_rate", pattern: "divorce rate", label: "divorce rate", pos: "n.", ipa: "/dɪˈvɔrs reɪt/", definition: "A measure of how often marriages end in divorce.", zh: "离婚率" },
  { key: "household", pattern: "households?", label: "household", pos: "n.", ipa: "/ˈhaʊsˌhoʊld/", definition: "All the people who live together in one home.", zh: "一户人家；家庭" },
  { key: "irony", pattern: "irony", label: "irony", pos: "n.", ipa: "/ˈaɪrəni/", definition: "A situation in which the result is very different from what is intended or expected.", zh: "具有讽刺意味的反差" },
  { key: "maternity_leave", pattern: "maternity leave", label: "maternity leave", pos: "n.", ipa: "/məˈtɝnɪti liv/", definition: "Time away from work before and after giving birth.", zh: "产假" },
  { key: "gas_pedal", pattern: "gas pedal", label: "gas pedal", pos: "n.", ipa: "/ˈɡæs ˌpɛdəl/", definition: "A vehicle’s accelerator, used here as an image for keeping up one’s effort.", zh: "油门；此处比喻持续努力" },
];

export function WomenLeadersVocabularyArticleBody() {
  return <VocabularyArticleBody
    paragraphs={womenLeadersArticle.paragraphs}
    terms={terms}
    idPrefix="women-leaders-note"
    leadParagraph={womenLeadersArticle.dek}
    paragraphTranslations={womenLeadersArticle.paragraphTranslations}
  />;
}
