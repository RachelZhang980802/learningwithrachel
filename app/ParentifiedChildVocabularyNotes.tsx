"use client";

import { ParentifiedChildExercises } from "./ParentifiedChildExercises";
import { parentifiedChildArticle } from "./inquire-family-articles";
import { VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";

const terms: VocabularyNoteTerm[] = [
  {
    key: "tend_to", pattern: "tending to", label: "tend to", pos: "v. phr.", ipa: "/tend tuː/",
    definition: "To deal with the problems or needs of a person or thing.",
    zh: "照料，照顾；关心",
    example: {
      en: "Morals tend to be deeply ingrained.",
      zh: "道德观念往往是根深蒂固的。",
      note: "讲义例句中的 tend to 表示“往往”，正文中的 tending to 表示“照料”。"
    }
  },
  {
    key: "shade", pattern: "shades", label: "shade", pos: "n.", ipa: "/ʃeɪd/",
    definition: "A type or variation.", zh: "种类；差别",
    example: { en: "They are hoping to satisfy all shades of public opinion.", zh: "他们希望能让持各种不同意见的人们都满意。" }
  },
  {
    key: "pervasive", pattern: "pervasive", label: "pervasive", pos: "adj.", ipa: "/pəˈveɪsɪv/",
    definition: "Present or noticeable in every part of a thing or place.", zh: "弥漫的，遍布的",
    example: { en: "A sense of social change is pervasive in her novels.", zh: "她的小说里充斥着社会变化的意识。" }
  },
  {
    key: "discord", pattern: "discord", label: "discord", pos: "n.", ipa: "/ˈdɪskɔːd/",
    definition: "The state of not agreeing or sharing opinions.", zh: "看法不一致，缺乏共识",
    example: { en: "A note of discord has crept into relations between the two countries.", zh: "两国关系中悄然出现了不和谐的音符。" }
  },
  {
    key: "channel", pattern: "channelled", label: "channel", pos: "v.", ipa: "/ˈtʃænəl/",
    definition: "To direct something into a particular place or situation.", zh: "把……导入",
    example: { en: "If she could only channel all that energy into something useful.", zh: "要是她能把那些精力都倾注到有用的事情上就好了。" }
  },
  {
    key: "decimate", pattern: "decimated", label: "decimate", pos: "v.", ipa: "/ˈdesɪmeɪt/",
    definition: "To decimate something such as a group of people or animals means to destroy a very large number of them.",
    zh: "大批杀死，大量毁灭",
    example: { en: "The pollution could decimate the river’s thriving population of kingfishers…", zh: "污染可能会造成河边大量繁殖的翠鸟大批死亡。" }
  },
  {
    key: "inconceivable", pattern: "inconceivable", label: "inconceivable", pos: "adj.", ipa: "/ˌɪnkənˈsiːvəbl/",
    definition: "Impossible to imagine or think of.", zh: "不能想象的，不可思议的",
    example: { en: "The idea that they might not win was inconceivable to them.", zh: "他们可能赢不了的念头对他们来说是不可想象的。" }
  },
  {
    key: "misstep", pattern: "missteps", label: "misstep", pos: "n.", ipa: "/ˈmɪs.step/",
    definition: "A mistake, especially one that is caused by not understanding a situation correctly.",
    zh: "（尤指判断上的）错误；失策",
    example: { en: "A misstep here could cost millions of dollars.", zh: "这里的一个失误可能会造成数百万美元的损失。" }
  },
  {
    key: "indefinitely", pattern: "indefinitely", label: "indefinitely", pos: "adv.", ipa: "/ɪnˈdefɪnətli/",
    definition: "To an unlimited or unspecified degree or extent.", zh: "（程度）无限地；不确定地",
    example: { en: "The visit has now been postponed indefinitely.", zh: "这次访问现在已被无限期地推迟。" }
  },
  {
    key: "reciprocity", pattern: "reciprocity", label: "reciprocity", pos: "n.", ipa: "/ˌresɪˈprɒsəti/",
    definition: "A situation in which two people, countries, etc. provide the same help or advantages to each other.",
    zh: "互惠，互助；互换",
    example: { en: "They said they would press for reciprocity with Greece in the issuing of visas.", zh: "他们说，他们将会对希腊施压，以达成签证发放的互惠。" }
  },
  {
    key: "incur", pattern: "incurs", label: "incur", pos: "v.", ipa: "/ɪnˈkɜː(r)/",
    definition: "If you incur something unpleasant, it happens to you because of something you have done.", zh: "招致；遭受",
    example: { en: "She had incurred the wrath of her father by marrying without his consent.", zh: "她未经父亲同意就结婚，使父亲震怒。" }
  },
  {
    key: "mediate", pattern: "mediating", label: "mediate", pos: "v.", ipa: "/ˈmiːdieɪt/",
    definition: "To talk to two separate people or groups involved in a disagreement to try to help them to agree or find a solution to their problems.",
    zh: "调解，调停，斡旋",
    example: { en: "Negotiators were called in to mediate between the two sides.", zh: "请来了谈判人员为双方调解。" }
  },
  {
    key: "fit_the_bill", pattern: "fit the bill", label: "fit the bill", pos: "v. phr.", ipa: "/fɪt ðə bɪl/",
    definition: "To have the qualities that someone needs or has asked for.", zh: "满足要求，适合需要",
    example: { en: "We need a fast car, and this one fits the bill." }
  },
  {
    key: "weigh_down", pattern: "weighed down", label: "weigh down", pos: "v. phr.", ipa: "/weɪ daʊn/",
    definition: "If something that you are wearing or carrying weighs you down, it stops you moving easily by making you heavier.",
    zh: "使疲惫不堪；使苦恼；使焦虑",
    example: { en: "To be weighed down with cares", zh: "被忧虑压得心情沉重" }
  },
  {
    key: "conscientiousness", pattern: "conscientiousness", label: "conscientiousness", pos: "n.", ipa: "/ˌkɒnʃiˈenʃəsnəs/",
    definition: "The trait of being painstaking and careful.", zh: "尽责性",
    example: { en: "These include extraversion, agreeableness, conscientiousness, neuroticism, and openness to experience.", zh: "这些特质包括外向型、宜人型、尽责型、神经质型和开放型。" }
  },
  {
    key: "impoverished", pattern: "impoverished", label: "impoverished", pos: "adj.", ipa: "/ɪmˈpɒvərɪʃt/",
    definition: "Poor in quality, because something is missing.", zh: "贫乏的；贫瘠的",
    example: { en: "The division between the prosperous west and the impoverished east remains.", zh: "富裕的西部和贫穷的东部之间的对立依然存在。" }
  },
  {
    key: "run_on", pattern: "running on fumes", label: "run on fumes", pos: "idiom", ipa: "/rʌn ɑn fjumz/",
    definition: "To keep going when almost all of your energy or resources are gone.", zh: "精疲力尽仍在勉力支撑",
    example: { en: "After weeks of extra shifts, she was running on fumes.", zh: "连续加了几个星期的班，她已经精疲力尽，只能勉强撑下去。" }
  },
  {
    key: "persona", pattern: "persona", label: "persona", pos: "n.", ipa: "/pəˈsəʊnə/",
    definition: "The particular type of character that a person seems to have, which is often different from their real or private character.",
    zh: "（与本人真实品格不一致的）表面形象，外表性格",
    example: { en: "He had a shy, retiring side to his personality that was completely at odds with his public persona.", zh: "他性格里有害羞内向的一面，这和他的公众形象很不相符。" }
  },
  {
    key: "foreground", pattern: "foregrounding", label: "foreground", pos: "v.", ipa: "/ˈfɔːɡraʊnd/",
    definition: "To give the most importance to a particular subject, etc.", zh: "强调，突出（某事物的重要性）",
    example: { en: "The play foregrounds the relationship between father and daughter.", zh: "这部戏剧凸显了父女之间的关系。" }
  },
  {
    key: "psychopathology", pattern: "psychopathologies", label: "psychopathology", pos: "n.", ipa: "/ˌsaɪkəʊpəˈθɒlədʒi/",
    definition: "Features of people’s mental health considered collectively.", zh: "心理（不）健康状况",
    example: { en: "Ageism, family discord and psychopathology all play their part in abuse.", zh: "歧视老人、家庭不和以及心理不健康都会导致虐待行为。" }
  },
  {
    key: "masochistic", pattern: "masochistic", label: "masochistic", pos: "adj.", ipa: "/ˌmæsəˈkɪstɪk/",
    definition: "If you describe someone’s behaviour as masochistic, you mean that they seem to be trying to get into a situation which causes them suffering or great difficulty.",
    zh: "受虐狂的；自虐的",
    example: { en: "It seems masochistic, somehow.", zh: "不知道为什么，这看上去像受虐狂的样子。" }
  },
  {
    key: "break_away_from", pattern: "broken away from", label: "break away from", pos: "v. phr.", ipa: "/breɪk əˈweɪ frəm/",
    definition: "If you break away from something or someone that restricts you or controls you, you succeed in freeing yourself from them.",
    zh: "摆脱束缚或控制",
    example: { en: "The company wants to break away from its downmarket image.", zh: "这个公司想摆脱它面向低消费阶层的形象。" }
  },
  {
    key: "compliant", pattern: "compliant", label: "compliant", pos: "adj.", ipa: "/kəmˈplaɪənt/",
    definition: "Willing to do what other people want you to do.", zh: "顺从的",
    example: { en: "A compliant child", zh: "听话的孩子" }
  }
];

export function ParentifiedChildVocabularyArticleBody() {
  return <>
    <VocabularyArticleBody
      paragraphs={parentifiedChildArticle.paragraphs}
      terms={terms}
      idPrefix="parentified-child-note"
      paragraphTranslations={parentifiedChildArticle.paragraphTranslations}
    />
    <ParentifiedChildExercises />
  </>;
}
