"use client";
import { ArchiveToolbar, useArchiveTarget } from "./ArchiveToolbar";
import { allMoreArticles } from "./archive-catalog";
import type { JanuaryMoreArticle } from "./january-more-articles";
import { InquireArchive } from "./Inquire2025";
import { article01ReadingLesson } from "./article01Structure";

import { CSSProperties, Fragment, useContext, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { taylorCommencementArticle } from "./taylor-commencement";
import { TaylorVocabularyArticleBody } from "./TaylorVocabularyNotes";
import { BrooksVocabularyArticleBody, VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";
import { AnswerBlank } from "./CommencementExercises";
import { CrawfordVocabularyArticleBody } from "./CrawfordVocabularyNotes";
import { HarvardVocabularyArticleBody } from "./HarvardVocabularyNotes";
import { ColumbiaVocabularyArticleBody } from "./ColumbiaVocabularyNotes";
import { DeepSeekVocabularyArticleBody } from "./DeepSeekVocabularyNotes";
import { CarHandlesVocabularyArticleBody } from "./CarHandlesVocabularyNotes";
import { AiMathVocabularyArticleBody } from "./AiMathVocabularyNotes";
import { DictionaryVocabularyArticleBody } from "./DictionaryVocabularyNotes";
import { ParentifiedChildVocabularyArticleBody } from "./ParentifiedChildVocabularyNotes";
import { RaiseABullyVocabularyArticleBody } from "./RaiseABullyVocabularyNotes";
import { CatLadiesVocabularyArticleBody } from "./CatLadiesVocabularyNotes";
import { StereotypesVocabularyArticleBody } from "./StereotypesVocabularyNotes";
import { DiversityVocabularyArticleBody } from "./DiversityVocabularyNotes";
import { WomenLeadersVocabularyArticleBody } from "./WomenLeadersVocabularyNotes";
import { LoveJointVocabularyArticleBody } from "./LoveJointVocabularyNotes";
import { HealthyLoveVocabularyArticleBody } from "./HealthyLoveVocabularyNotes";
import { GaslightVocabularyArticleBody } from "./GaslightVocabularyNotes";
import { CaseAgainstTravelVocabularyArticleBody, FoxEyeVocabularyArticleBody, HanKangVocabularyArticleBody, LiZiqiVocabularyArticleBody, OrientalismVocabularyArticleBody, SlateVocabularyArticleBody, TokyoVocabularyArticleBody, ViceVocabularyArticleBody } from "./ReadingVocabularyNotes";
import { liZiqiArticle } from "./inquire-li-ziqi-article";
import { tokyoArticle } from "./inquire-tokyo-article";
import { livingCityArticle } from "./inquire-living-city-article";
import { orientalismArticle } from "./inquire-orientalism-article";
import { hanKangArticle } from "./inquire-han-kang-article";
import { caseAgainstTravelArticle } from "./inquire-case-against-travel-article";
import { foxEyeArticle } from "./inquire-fox-eye-article";
import { LivingCityArticleBody } from "./LivingCityArticleBody";
import { columbiaArticle, harvardArticle, individualismArticle } from "./inquire-feature-articles";
import { aiMathArticle, carHandlesArticle, deepSeekArticle, dictionaryArticle } from "./inquire-technology-articles";
import { parentifiedChildArticle, raiseABullyArticle } from "./inquire-family-articles";
import { catLadiesArticle, diversityArticle, stereotypesArticle, womenLeadersArticle } from "./inquire-stereotype-articles";
import { loveJointArticle, gaslightArticle } from "./inquire-love-articles";
import { healthyUnhealthyLoveArticle } from "./inquire-healthy-love-article";
import { h1bVisaArticle } from "./inquire-h1b-visa-article";
import { railroadWorkersArticle } from "./inquire-railroad-workers-article";
import { chinaClimateLeaderArticle } from "./inquire-china-climate-article";
import { ChinaClimateVocabularyArticleBody } from "./ChinaClimateVocabularyNotes";
import { ArticleSyntaxReading } from "./ArticleSyntaxReading";
import { AnalysisReadingWords, AnalysisTitleWords, readingWordHref } from "./ArticleReadingWords";
import { H1BVisaArticleBody } from "./H1BVisaArticleBody";
import { malaysiaHistoryTranscript, singaporeExpulsionTranscript, singaporeHistoryTranscript } from "./inquire-urban-history-transcripts";
import { chinaTransitPolicyTranscript, shanghaiTransitVlogTranscript, threeCupChickenTranscript } from "./inquire-video-transcripts";
import type { InquireFeatureArticle } from "./inquire-feature-articles";

import { articleStudioConfigs } from "./article04StudioConfig";
import { article05StudioConfig } from "./article05StudioConfig";
import { articleStudioConfigs0610 } from "./article06to10StudioConfig";
import { fullArticleParagraphs } from "./suppliedArticles";
import { MuckRakeIntro } from "./MuckRakeIntro";
import { AuthorProfilePage, hasAuthorProfile } from "./AuthorProfilePage";
import { article01StructureData } from "./article01StructureData";
import { StructureDiagram } from "./ClauseMemo";
import { ClauseEntry } from "./ClauseEntry";
import { VocabularyParagraph, vocabularyMatches as article01VocabularyMatches, type VocabularyTarget } from "./ArticleVocabulary";
import { ArticleOneWords } from "./ArticleOneWords";
import { LessonVocabularyParagraph, LessonVocabularyTitle, LessonWords, LessonStructure, LessonActivities } from "./ArticleLessonContent";
import { getLesson, paragraphSegments, vocabularyMatches as lessonVocabularyMatches } from "./articleLessons";
import { GrammarLegend, grammarRole } from "./GrammarLegend";
import { PendingWordWorkspace } from "./WordFileDesk";
import { ArticleOneParaphrase } from "./ArticleOneParaphrase";
import { ArticleOneReuse } from "./ArticleOneReuse";
import { article01Translations } from "./article01Translations";
import { ArticleOneNotebook, SentenceBadge } from "./ArticleOneNotebook";
import { notebookPanelsForSentence } from "./notebookPanels";
import { ArticleOneQuiz } from "./ArticleOneQuiz";
import { articles02to05QuizData } from "./articles02to05QuizData";
import { articles06to10QuizData } from "./articles06to10QuizData";
import { TextImageLetterHero } from "./TextImageLetterHero";
import { isNarrativeCourseHash, NarrativeWritingCourse } from "./NarrativeWritingCourse";
import { XiumiArticleShelf } from "./XiumiArticleShelf";
import { toMediaUrl } from "./mediaUrl";
import { ArticleMindmap } from "./ArticleMindmap";
import { WritingEntry, writingTaskUrl } from "./writing-tasks/entry";
import { WritingGallery } from "./WritingGallery";
import { writingTaskCards } from "./writingTaskCards";
import { ArticleOneCloze } from "./ArticleOneCloze";
import { ArticleClozeExercise } from "./ArticleClozeExercise";
import { writingSampleAnswers } from "./writingSampleAnswers";
import { writingSampleTranslations } from "./writingSampleTranslations";

type View = "library" | "guide" | "index" | "about" | "reading";
type Section = "home" | "reading" | "writing" | "culture";
type WritingTrack = "narrative" | "expository";

type Article = {
  number: string;
  title: string;
  author: string;
  theme: string;
  image: string;
};

const writingSteps = ["point", "explanation", "example", "evaluation", "link"] as const;
const writingStepLabels = { point: "Point", explanation: "Explanation", example: "Example", evaluation: "Evaluation", link: "Link" };

const writingThesisHighlights: Partial<Record<string, readonly [string, string]>> = {
  "05": ["emotional fulfilment", "a more congenial family atmosphere"],
  "01": ["deepen understanding of a major", "applies beyond the classroom"],
  "02": ["dangerous", "more time for tasks that need care and judgement"],
};

type WritingReadingPart = {
  english: string;
  chinese: string | readonly string[];
  step?: typeof writingSteps[number];
  practice?: string;
  citations?: readonly { label: string; href: string }[];
};

function WritingReadingParagraph({ parts, highlights, argument, className }: {
  parts: readonly WritingReadingPart[];
  highlights?: readonly string[];
  argument?: number;
  className: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const sentences = parts.flatMap(({ english, chinese, step, practice, citations }) => {
    const sentences = practice ? [""] : english.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [english];
    const translations = typeof chinese === "string" ? [chinese] : chinese;
    return sentences.map((sentence, index) => ({
      english: sentence.trim(),
      chinese: translations[index],
      step: index === 0 ? step : undefined,
      practice,
      citations: index === sentences.length - 1 ? citations : undefined,
    }));
  });
  const escaped = highlights?.map(text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const highlightPattern = escaped?.length ? new RegExp(`(${escaped.join("|")})`, "ig") : null;
  const select = (index: number) => setActive(current => current === index ? null : index);

  return (
    <>
      <p className={className} lang="en">
        {sentences.map(({ english, chinese, step, practice, citations }, index) => {
          const punctuation = citations?.length ? english.match(/[.!?]+$/)?.[0] ?? "" : "";
          const copy = punctuation ? english.slice(0, -punctuation.length) : english;

          return <Fragment key={index}>
            {index > 0 && " "}
            {step && <><span className="writing-reading-step" data-step={step}>{writingStepLabels[step]}</span>{"\u00a0"}</>}
            {practice && step ? (
              <input
                type="text"
                className="writing-practice-draft"
                aria-label={practice}
              />
            ) : <>
              <span
                className="writing-sentence-trigger"
                role="button"
                tabIndex={0}
                aria-pressed={active === index}
                title="Click to show or hide the Chinese translation"
                onClick={() => select(index)}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    select(index);
                  }
                }}
              >
                {step === "point" && argument ? (
                  <mark className={`writing-thesis-anchor argument-${argument}`}>{copy}</mark>
                ) : highlightPattern && index === sentences.length - 1
                  ? copy.split(highlightPattern).map((part, partIndex) => {
                      const anchor = (highlights ?? []).findIndex(text => text.toLowerCase() === part.toLowerCase());
                      return anchor < 0 ? part : <mark className={`writing-thesis-anchor argument-${anchor + 1}`} key={partIndex}>{part}</mark>;
                    })
                  : copy}
              </span>
              {citations?.length ? (
                <span className="writing-inline-citation">
                  {" ("}
                  {citations.map(({ label, href }, citationIndex) => (
                    <Fragment key={label}>
                      {citationIndex > 0 && " · "}
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Read source: ${label}`}>{label}</a>
                    </Fragment>
                  ))}
                  {")"}
                </span>
              ) : null}
              {punctuation}
              <span className="writing-reading-translation" lang="zh-CN" aria-live="polite">{active === index ? chinese : null}</span>
            </>}
          </Fragment>;
        })}
      </p>
    </>
  );
}

function WritingArgumentCards({ anchors }: { anchors: readonly string[] }) {
  return (
    <div className="writing-sample-anchors" role="group" aria-label="Argument keywords">
      <p>ARGUMENT KEYWORDS · THE RESPONSE</p>
      {anchors.map((anchor, index) => <span className={`argument-${index + 1}`} key={anchor}><b>0{index + 1}</b>{anchor}</span>)}
    </div>
  );
}

function canUseEditorialDropCap(articleId: string, paragraph: string) {
  const firstVisibleCharacter = paragraph.search(/\S/);
  if (firstVisibleCharacter < 0) return false;
  if (articleId === "01") {
    return !article01VocabularyMatches(paragraph, 1).some(match => match.start <= firstVisibleCharacter && match.end > firstVisibleCharacter);
  }
  const lesson = getLesson(articleId);
  if (!lesson) return true;
  const firstSentence = paragraphSegments(lesson, 1, paragraph)[0];
  if (!firstSentence) return true;
  return !lessonVocabularyMatches(lesson, firstSentence.sentence, firstSentence.text).some(match => match.start <= firstVisibleCharacter && match.end > firstVisibleCharacter);
}


const articles: Article[] = [
  { number: "01", title: "I Become a Student", author: "Lincoln Steffens", theme: "Education", image: "https://assets.negentropylearning.com.cn/media/covers/01-student.webp" },
  { number: "02", title: "Should the Robots Be Taxed?", author: "Kumar Sachidanandam", theme: "Technology", image: "https://assets.negentropylearning.com.cn/media/covers/02-taxed.webp" },
  { number: "03", title: "Roommates", author: "Max Apple", theme: "Family Bonds", image: "https://assets.negentropylearning.com.cn/media/covers/03-roommates.webp" },
  { number: "04", title: "Never Trust Appearances", author: "Author forthcoming", theme: "Stereotypes", image: "https://assets.negentropylearning.com.cn/media/covers/04-appearances.webp" },
  { number: "05", title: "Courage", author: "Lydia Minatoya", theme: "Love", image: "https://assets.negentropylearning.com.cn/media/covers/05-courage.webp" },
  { number: "06", title: "Reading", author: "Benjamin Franklin", theme: "Discovery", image: "https://assets.negentropylearning.com.cn/media/covers/06-reading.webp" },
  { number: "07", title: "What We Gain or Lose in Cities", author: "Jared Diamond", theme: "Urbanization", image: "https://assets.negentropylearning.com.cn/media/covers/07-cities.webp" },
  { number: "08", title: "The Guide to Being a Foodie Without Being Culturally Appropriative", author: "Rachel Kuo", theme: "Culture", image: "https://assets.negentropylearning.com.cn/media/covers/08-foodie.webp" },
  { number: "09", title: "Stop Telling Me to Travel like a Local, Okay?", author: "Mari Uyehara", theme: "Travel", image: "https://assets.negentropylearning.com.cn/media/covers/09-travel.webp" },
  { number: "10", title: "Two Ways of Seeing a River", author: "Mark Twain", theme: "Perspective", image: "https://assets.negentropylearning.com.cn/media/covers/10-river.webp" },
];

const steffensParagraphs = [
  `It is possible to get an education at a university. It has been done; not often, but the fact that a proportion, however small, of college students do get a start in interested, methodical study, proves my thesis, and the following personal experience I have to offer illustrates it and shows how to get around the faculty, the other students, and the whole college system of mind-fixing. My method might lose a boy his degree, but a degree is not worth so much as the capacity and the drive to learn.`,
  `My method was hit on by accident and some instinct. I specialized. With several courses prescribed, I concentrated on the one or two that interested me most and worked intensively on my favorites. In my first two years, for example, I worked at English and political economy and read philosophy. At the beginning of my junior year I had several cinches in history. Now I liked history; I had neglected it partly because I rebelled at the way it was taught, as positive knowledge unrelated to politics, art, life, or anything else. The professors gave us chapters out of a few books to read and be quizzed on. Blessed as I was with a "bad memory," I could not commit to it anything that I did not understand and intellectually need. The bare record of the story of man, with names, dates, and irrelative events, bored me. But I had discovered in my readings of literature, philosophy, and political economy that history had light to throw upon unhistorical questions. So I proposed in my junior and senior years to specialize in history, taking all the courses required and those also that I had failed. With this in mind I listened attentively to the first introductory talk of Professor William Cary Jones on American constitutional history. He was a dull lecturer, but I noticed that, after telling us what pages of what books we must be prepared in, he listed off some other references "for those that may care to dig deeper."`,
  `When the rest of the class rushed out into the sunshine, I went up to the professor and, to his surprise, asked for this memorandum. He gave it to me. Up in the library I ran through the required chapters in the two different books, and they differed on several points. Turning to the other authorities, I saw that they disagreed on the same facts and also on others. The librarian, appealed to, helped me search the bookshelves till the library closed, and then I called on Professor Jones for more references. He was astonished, invited me in, and began to approve my industry, which astonished me. I was not trying to be a good boy; I was better than that: I was a curious boy. He lent me a couple of his books, and I went off to my club to read them. They only deepened the mystery, clearing up the historical question, but leaving the answer to be dug for and written.`,
  `The historians did not know! History was not a science, but a field for research, a field for me, for any young man, to explore, to make discoveries in and write a scientific report about. I was fascinated. As I went on from chapter to chapter, day after day, finding frequently essential differences of opinion and of fact, I saw more and more work to do. In this course, American constitutional history, I hunted far enough to suspect that the Fathers of the Republic who wrote our sacred Constitution of the United States not only did not, but did not want to, establish a democratic government, and I dreamed for a while—as I used as a child to play I was Napoleon or a trapper—I promised myself to write a true history of the making of the American Constitution. I did not do it; that chapter has been done or well begun since by two men: Smith of the University of Washington and Beard of Columbia. I found other events, men, and eras waiting for students. In all my other courses, in ancient, in European, and in modern history, the disagreeing authorities carried me back to the need of a fresh search for the original documents or other clinching evidence. Of course I did well in my classes. The history professors soon knew me as a student and seldom put a question to me except when the class didn't know the answer. Then Professor Jones would say, "Well, Steffens, tell them about it."`,
  `Fine. But vanity wasn't my ruling passion then. What I had was a quickening sense that I was learning a method of studying history and that every chapter of it, from the beginning of the world to the end, is crying out to be rewritten. There was something for Youth to do.`,
];
const splitStudioSentences = (paragraph: string, includeTerminalColons = false) =>
  paragraph.replaceAll("Ph.D.", "Ph§D§").match(includeTerminalColons ? /[^.!?:]+(?:[.!?]+(?:["”])?|:)/g : /[^.!?]+[.!?]+(?:["”])?/g)
    ?.map((sentence) => sentence.replace(/§/g, ".").replace(/\s+/g, " ").trim()) ?? [];

const studioSentences = steffensParagraphs.flatMap((paragraph) => splitStudioSentences(paragraph));

const robotsParagraphs = [
  `A video of Bill Gates suggesting that robots should be taxed is going viral in the news and social media.`,
  `This idea of universal income and taxing robots is gaining ground. Sometime in June, a draft report was submitted to the European Parliament that states:\n\nIf advanced robots start replacing human workers in large numbers, the report recommends the European Commission force their owners to pay taxes or contribute to social security. The establishment of a basic income, or guaranteed welfare program, is also suggested as a protection against human unemployment.`,
  `I see robots as tools that make a job easier or do things much faster or much better or much cheaper. Throughout human history, we have used various forms of tools, from stone to metal to water to air to wood to coal to oil, and to electricity to achieve transformations in our lives. During each of these stages, there were a lot of people who lost their jobs and the next generation learned new skills to stay relevant. A case in point is below:\n\nTextile factories organized workers' lives much differently from craft production. Handloom weavers worked at their own pace, with their own tools, and within their own cottages. Factories set hours of work, and the machinery within them shaped the pace of work. Factories brought workers together within one building to work on machinery that they did not own. Factories also increased the division of labor. They narrowed the number and scope of tasks. They included children and women within a common production process.`,
  `While weavers lost their jobs, their kids and families got their jobs in factories and in other firms. Now that the factories are getting closed and replaced with robots, factory workers' kids might become knowledge workers. But there will always be a lag and some population will be left behind.`,
  `The side effect of automation was the number of families and kids in our families. When muscle power was strength, the number of kids in a family, and the number of men in particular, was a sign of prosperity. However, as we went through this progress, the birth rate plummeted and it is worth watching other social trends like more single people, lower marriage rates, more married couples with no kids, etc.`,
  `The world is also seeing another trend! It is getting older. But an older population may not be as bad as we think. One theory is that our future generation will live in a resource-constrained world and therefore learn to conserve resources.`,
  `As Bill Gates argues, spare human capacity has already been put to better use to provide education and research leading to even better knowledge, health care and wealth for all of us. However, this has not been uniform as the per capita income growth has been skewed toward developed nations.`,
  `The biggest argument Bill Gates makes is on the taxes. As machines are replacing human workers, these robots don't get paid and this leads to the lower taxes for the government. But what we fail to see is that, this also leads to higher profits for corporations, which pay higher taxes. Also, there is a cost to making robots and investing in such technologies. This creates a different kind of job, different levels of salaries and different taxes, maybe in a different part of the country or in different parts of the world altogether. Now, that's a flashpoint. But this too shall pass. We have seen the era of boycotting machine-made fabric and automobiles when they were seen as a threat at some point. Today, they have become an essential part of our lives.`,
  `I hear people complaining about the speed at which these changes happen and that we are unable to provide jobs or create newer skills. But, think of the speed at which horses were replaced by rail roads, cars and trucks; the speed at which passenger ships were replaced by airlines. They must have been pretty dramatic changes in those days! These were huge job destroyers and also job creators of the other type. In all cases, those who lost their jobs did not find work in the new industry. It was a new breed of skills that found these jobs. But it took some time. These are very visible today because of the speed at which information travels today, amplifying these causes and effects.`,
  `In summary, I would argue that we have always been automating. I see the world as a system and when the system gets disrupted, it takes a while to get to the equilibrium and that is painful. We are going through that painful phase now and it needs empathy, compassion and social responsibility.`,
];
const robotStudioSentences = robotsParagraphs.flatMap((paragraph) => splitStudioSentences(paragraph, true));

const roommatesParagraphs = fullArticleParagraphs[2];
const roommatesStudioSentences = roommatesParagraphs.flatMap((paragraph) => splitStudioSentences(paragraph));
const suppliedAudio: Record<number, string> = {
  2: "https://assets.negentropylearning.com.cn/media/audio-roommates.mp3",
  3: "https://assets.negentropylearning.com.cn/media/audio-never-trust-appearances.mp3",
  4: "https://assets.negentropylearning.com.cn/media/audio-courage.mp3",
  5: "https://assets.negentropylearning.com.cn/media/audio-reading-benjamin-franklin.mp3",
  6: "https://assets.negentropylearning.com.cn/media/audio-cities-jared-diamond.mp3",
  7: "https://assets.negentropylearning.com.cn/media/audio-foodie-rachel-kuo.mp3",
  8: "https://assets.negentropylearning.com.cn/media/audio-travel-mari-uyehara.mp3",
  9: "https://assets.negentropylearning.com.cn/media/audio-river-mark-twain.mp3",
};
const courageParagraphs = [
  "Akira came directly, breaking all tradition. Was that it? Had he followed form—had he asked his mother to speak to his father to approach a go-between—would Chie have been more receptive?",
  "He came on a winter's eve. He pounded on the door while a cold rain beat on the shuttered veranda, so at first Chie thought him only the wind. The maid knew better. Chie heard her soft scuttling footsteps, the creak of the door. Then the maid brought a calling card to the drawing room, for Chie.",
  "Chie was reluctant to go to her guest; perhaps she was feeling too cozy. She and Naomi were reading at a low table set atop a charcoal brazier. A thick quilt spread over the sides of the table so their legs were tucked inside with the heat.",
  "\"Who is it at this hour, in this weather?\" Chie questioned as she picked the name card off the maid's lacquer tray.",
  "\"Shinoda, Akira. Kobe Dental College,\" she read.",
  "Naomi recognized the name. Chie heard a soft intake of air.",
  "\"I think you should go,\" said Naomi.",
  "Akira was waiting in the entry. He was in his early twenties, slim and serious, wearing the black military-style uniform of a student. As he bowed—his hands hanging straight down, a black cap in one, a yellow oil-paper umbrella in the other—Chie glanced beyond him. In the glistening surface of the courtyard's rain-drenched paving stones, she saw his reflection like a dark double.",
  "\"Madame,\" said Akira, \"forgive my disruption, but I come with a matter of urgency.\"",
  "His voice was soft, refined. He straightened and stole a deferential peek at her face.",
  "In the dim light his eyes shone with sincerity. Chie felt herself starting to like him.",
  "\"Come inside, get out of this nasty night. Surely your business can wait for a moment or two.\"",
  "\"I don't want to trouble you. Normally I would approach you more properly but I've received word of a position. I've an opportunity to go to America, as dentist for Seattle's Japanese community.\"",
  "\"Congratulations,\" Chie said with amusement. \"That is an opportunity, I'm sure. But how am I involved?\"",
  "Even noting Naomi's breathless reaction to the name card, Chie had no idea. Akira's message, delivered like a formal speech, filled her with maternal amusement. You know how children speak so earnestly, so hurriedly, so endearingly about things that have no importance in an adult's mind? That's how she viewed him, as a child.",
  "It was how she viewed Naomi. Even though Naomi was eighteen and training endlessly in the arts needed to make a good marriage, Chie had made no effort to find her a husband.",
  "Akira blushed.",
  "\"Depending on your response, I may stay in Japan. I've come to ask for Naomi's hand.\"",
  "Suddenly Chie felt the dampness of the night.",
  "\"Does Naomi know anything of your…ambitions?\"",
  "\"We have an understanding. Please don't judge my candidacy by the unseemliness of this proposal. I ask directly because the use of a go-between takes much time. Either method comes down to the same thing: a matter of parental approval. If you give your consent, I become Naomi's yoshi. We'll live in the House of Fuji. Without your consent, I must go to America, to secure a new home for my bride.\"",
  "Eager to make his point, he'd been looking her full in the face. Abruptly, his voice turned gentle. \"I see I've startled you. My humble apologies. I'll take no more of your evening. My address is on my card. If you don't wish to contact me, I'll reapproach you in two weeks' time. Until then, good night.\"",
  "He bowed and left. Taking her ease, with effortless grace, like a cat making off with a fish.",
  "\"Mother?\" Chie heard Naomi's low voice and turned from the door. \"He has asked you?\"",
  "The sight of Naomi's clear eyes, her dark brows gave Chie strength. Maybe his hopes were preposterous.",
  "\"Where did you meet such a fellow? Imagine! He thinks he can marry the Fuji heir and take her to America all in the snap of his fingers!\"",
  "Chie waited for Naomi's ripe laughter.",
  "Naomi was silent. She stood a full half minute looking straight into Chie's eyes. Finally, she spoke. \"I met him at my literary meeting.\"",
  "Naomi turned to go back into the house, then stopped.",
  "\"Mother.\"",
  "\"Yes?\"",
  "\"I mean to have him.\"",
];

function relativePosition(index: number, active: number) {
  let distance = index - active;
  const half = articles.length / 2;
  if (distance > half) distance -= articles.length;
  if (distance < -half) distance += articles.length;
  return distance;
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return <span aria-hidden="true">{direction === "left" ? "←" : "→"}</span>;
}

function Header({ view, onNavigate, onHome }: { view: View; onNavigate: (view: View) => void; onHome?: () => void }) {
  const Brand = view === "index" ? "a" : "button";
  const writingNav = [
    ["Home", "/"], ["Library", "/?open=library"], ["Inquire Lab", "/?open=inquire"],
    ["Writing", "/writing-tasks"], ["Examination", "/examination"],
  ];
  return (
    <header className="site-header">
      <Brand className="wordmark" href={view === "index" ? "/" : undefined} onClick={view === "index" ? undefined : onHome ?? (() => onNavigate("library"))} aria-label="Learning with Rachel home">
        <span className="ink-mark" aria-hidden="true">
          <img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt="" />
        </span>
        <span className="brand-name">NegentropyLearning</span>
      </Brand>
      <nav aria-label="Global navigation">
        {view === "index" ? writingNav.map(([label, href]) => (
          <a key={href} href={href} className={label === "Writing" ? "is-current" : undefined}>{label}</a>
        )) : <>
        <button onClick={onHome ?? (() => onNavigate("library"))}>Home</button>
        <a href="/course-introductions/integrated/index.html">Course Introduction</a>
        {(["library", "guide", "index", "about"] as View[]).map((item) => (
          <button key={item} className={view === item ? "is-current" : ""} onClick={() => item === "about" ? window.location.assign("/examination") : onNavigate(item)}>
            {item === "about" ? "Examination" : item === "guide" ? "Inquire Lab" : item === "index" ? "Writing" : item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
        </>}
      </nav>
    </header>
  );
}

const primarySections: Array<{ id: Section; label: string }> = [
  { id: "home", label: "Home" },
  { id: "reading", label: "Reading" },
  { id: "writing", label: "Writing" },
  { id: "culture", label: "Culture" },
];

function PrimaryNavigation({ current, onNavigate }: { current: Section; onNavigate: (section: Section) => void }) {
  return (
    <nav className="learning-primary-nav" aria-label="Primary navigation">
      <span className="learning-primary-brand" aria-label="NegentropyLearning">
        <img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt="" />
        <span>NegentropyLearning</span>
      </span>
      {primarySections.map((item) => (
        <button
          key={item.id}
          type="button"
          className={current === item.id ? "is-current" : ""}
          onClick={() => onNavigate(item.id)}
          aria-current={current === item.id ? "page" : undefined}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

const homeCourses = [
  {
    id: "narrative",
    title: ["Narrative", "Writing"],
    image: "https://assets.negentropylearning.com.cn/home/narrative-writing.jpg",
    paper: "#bcc6ad",
    ink: "#233b55",
  },
  {
    id: "expository",
    title: ["Expository", "Writing"],
    image: "https://assets.negentropylearning.com.cn/home/expository-writing.jpg",
    paper: "#dfaaa1",
    ink: "#4c3036",
  },
  {
    id: "integrated",
    title: ["Integrated", "English"],
    image: "https://assets.negentropylearning.com.cn/home/integrated-english.jpg",
    paper: "#e8c97b",
    ink: "#3c3b34",
  },
  {
    id: "culture",
    title: ["Western", "Culture"],
    image: "https://assets.negentropylearning.com.cn/home/western-culture.webp",
    paper: "#bdcbd7",
    ink: "#26394c",
  },
] as const;

const courseUrls = {
  narrative: "/#cover",
  expository: "/?open=expository",
  integrated: "/?open=library",
  culture: "/western-culture/index.html",
} as const;

type HomeCourse = keyof typeof courseUrls;

function HomeLanding({ onNavigate, onOpenCourse }: {
  onNavigate: (section: Section) => void;
  onOpenCourse: (course: HomeCourse) => void;
}) {
  return (
    <main className="learning-home">
      <PrimaryNavigation current="home" onNavigate={onNavigate} />
      <section className="learning-home-hero" aria-labelledby="learning-home-title">
        <h1 id="learning-home-title" className="learning-brand-title">Learning with Rachel</h1>
        <div className="learning-course-grid" aria-label="Learning paths">
          {homeCourses.map((course, index) => (
            <a
              key={course.id}
              href={courseUrls[course.id]}
              onClick={(event) => {
                // Keep native new-tab/window behavior, but do not reload all
                // course data for an ordinary click within the learning app.
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                onOpenCourse(course.id);
              }}
              className="learning-course-card"
              style={{ "--card-paper": course.paper, "--card-ink": course.ink, "--card-index": index } as CSSProperties}
              aria-label={`Open ${course.title.join(" ")}`}
            >
              <span className="learning-course-image">
                <img src={course.image} alt="" draggable="false" decoding="async" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} />
              </span>
              <span className="learning-course-meta">
                <span className="learning-card-dots" aria-hidden="true" />
                <strong className="learning-course-title">
                  <span>{course.title[0]}</span>
                  <span>{course.title[1]}</span>
                </strong>
              </span>
            </a>
          ))}
        </div>
      </section>

    </main>
  );
}

function LearningSectionPage({
  section,
  writingTrack,
  onNavigate,
}: {
  section: "writing" | "culture";
  writingTrack: WritingTrack;
  onNavigate: (section: Section) => void;
}) {
  const isWriting = section === "writing";
  const title = isWriting
    ? writingTrack === "narrative" ? "Narrative Writing" : "Expository Writing"
    : "Western Culture";

  return (
    <main className="learning-secondary">
      <PrimaryNavigation current={section} onNavigate={onNavigate} />
      <section className="learning-secondary-panel" aria-labelledby="learning-section-title">
        <p>{isWriting ? "WRITING STUDIO" : "CULTURE ARCHIVE"}</p>
        <h1 id="learning-section-title">{title}</h1>
        <span>Learning with Rachel</span>
        {isWriting && <a href="/narrative-course/books/landing.html">Browse writing books →</a>}
        <button type="button" className="learning-secondary-back" onClick={() => onNavigate("home")}>← Back home</button>
      </section>
    </main>
  );
}

export default function Home() {
  const writingEntry = useContext(WritingEntry);
  const [active, setActive] = useState(0);
  const [view, setView] = useState<View>(writingEntry ? "index" : "library");
  const [section, setSection] = useState<Section>(writingEntry ? "reading" : "home");
  const [writingTrack, setWritingTrack] = useState<WritingTrack>("narrative");
  const [firstIntroOpen, setFirstIntroOpen] = useState(false);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const restoreLocation = () => {
      const params = new URLSearchParams(window.location.search);
      const open = params.get("open");
      const requestedIndex = articles.findIndex((article) => article.number === params.get("article"));
      setFirstIntroOpen(false);
      if (open === "expository") {
        setWritingTrack("expository");
        setSection("writing");
      } else if (["library", "writing-tasks", "inquire", "reading"].includes(open ?? "")) {
        setSection("reading");
        setView(open === "writing-tasks" ? "index" : open === "inquire" ? "guide" : open === "reading" && requestedIndex >= 0 ? "reading" : "library");
        if (requestedIndex >= 0) setActive(requestedIndex);
      } else if (isNarrativeCourseHash(window.location.hash)) {
        setWritingTrack("narrative");
        setSection("writing");
      } else {
        setSection(writingEntry ? "reading" : "home");
        setView(writingEntry ? "index" : "library");
      }
    };
    try {
      const saved = Number(sessionStorage.getItem("close-reading-active"));
      if (Number.isInteger(saved) && saved >= 0 && saved < articles.length) setActive(saved);
    } catch { /* Course navigation also works when browser storage is unavailable. */ }
    restoreLocation();
    window.addEventListener("popstate", restoreLocation);
    window.addEventListener("hashchange", restoreLocation);
    return () => {
      window.removeEventListener("popstate", restoreLocation);
      window.removeEventListener("hashchange", restoreLocation);
    };
  }, [writingEntry]);

  useEffect(() => {
    try { sessionStorage.setItem("close-reading-active", String(active)); }
    catch { /* Remembering a text is optional. */ }
  }, [active]);

  useEffect(() => {
    if (section !== "reading" || view !== "library") return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") setActive((value) => (value - 1 + articles.length) % articles.length);
      if (event.key === "ArrowRight") setActive((value) => (value + 1) % articles.length);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [section, view]);

  const navigate = (destination: View) => {
    setView(destination);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCourse = (course: HomeCourse) => {
    const url = courseUrls[course];
    if (course === "culture" || window.location.pathname !== "/") {
      window.location.assign(url);
      return;
    }
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== url) {
      window.history.pushState(null, "", url);
    }
    setFirstIntroOpen(false);
    if (course === "integrated") {
      setSection("reading");
      setView("library");
    } else {
      setWritingTrack(course);
      setSection("writing");
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openSection = (destination: Section) => {
    if (destination !== "home") {
      openCourse(destination === "reading" ? "integrated" : destination === "culture" ? "culture" : writingTrack);
      return;
    }
    if (window.location.pathname !== "/") {
      window.location.assign("/");
      return;
    }
    if (window.location.search || window.location.hash) window.history.pushState(null, "", "/");
    setSection("home");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const openReading = (index: number) => {
    setActive(index);
    setFirstIntroOpen(false);
    navigate("reading");
  };

  const changeReadingArticle = (index: number) => {
    setActive(index);
    setFirstIntroOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (section === "home") {
    return <HomeLanding onNavigate={openSection} onOpenCourse={openCourse} />;
  }

  if (section === "writing" && writingTrack === "narrative") {
    return <NarrativeWritingCourse onHome={() => openSection("home")} />;
  }

  if (section === "writing" || section === "culture") {
    return <LearningSectionPage section={section} writingTrack={writingTrack} onNavigate={openSection} />;
  }

  if (view === "reading") {
    return <ReadingPage article={articles[active]} index={active} showMuckRakeIntro={firstIntroOpen} onOpenMuckRakeIntro={() => setFirstIntroOpen(true)} onDismissMuckRakeIntro={() => setFirstIntroOpen(false)} onBack={() => navigate("library")} onPrevious={active > 0 ? () => changeReadingArticle(active - 1) : undefined} onNext={active < articles.length - 1 ? () => changeReadingArticle(active + 1) : undefined} />;
  }

  if (view === "guide") {
    return <InquireLab onNavigate={navigate} onHome={() => openSection("home")} />;
  }

  if (view !== "library") {
    return <SimplePage view={view} onNavigate={navigate} onHome={() => openSection("home")} />;
  }

  const previous = () => setActive((value) => (value - 1 + articles.length) % articles.length);
  const next = () => setActive((value) => (value + 1) % articles.length);
  const current = articles[active];

  return (
    <main className="library-page">
      <div className="library-embroidery" aria-hidden="true">
        <img className="library-embroidery-flower library-embroidery-flower-left" src="https://assets.negentropylearning.com.cn/media/library-background/embroidery-left.png" alt="" draggable={false} />
        <img className="library-embroidery-flower library-embroidery-flower-right" src="https://assets.negentropylearning.com.cn/media/library-background/embroidery-right.png" alt="" draggable={false} />
      </div>
      <Header view={view} onNavigate={navigate} onHome={() => openSection("home")} />

      <section className="hero" aria-labelledby="library-title">
        <TextImageLetterHero lines={["Read", "between the lines"]} />
      </section>

      <section className="carousel-section" aria-roledescription="carousel" aria-label="Ten close-reading texts">
        <div
          className="carousel-shell"
          onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
          onTouchEnd={(event) => {
            if (touchStart.current === null) return;
            const delta = event.changedTouches[0].clientX - touchStart.current;
            if (Math.abs(delta) > 48) delta > 0 ? previous() : next();
            touchStart.current = null;
          }}
        >
          <svg className="clip-defs" width="0" height="0" aria-hidden="true">
            <defs>
              <clipPath id="continuousArc" clipPathUnits="objectBoundingBox">
                <path d="M0,0 C0.18,0.18 0.82,0.18 1,0 L1,1 C0.82,0.82 0.18,0.82 0,1 Z" />
              </clipPath>
            </defs>
          </svg>
          <div className="arc-window">
            {articles.map((article, index) => {
              const position = relativePosition(index, active);
              const visible = Math.abs(position) <= 3;
              return (
                <button
                  key={article.number}
                  className={`cover-card ${position === 0 ? "is-active" : ""}`}
                  style={{ "--offset": position, "--depth": Math.abs(position) } as CSSProperties}
                  onClick={() => openReading(index)}
                  tabIndex={visible ? 0 : -1}
                  aria-label={`Enter ${article.title}`}
                  aria-hidden={!visible}
                >
                  <img src={article.image} alt="" draggable="false" />
                  <span className="wash" aria-hidden="true" />
                  <span className="cover-number">{article.number}</span>
                  <span className="cover-copy">
                    <strong>{article.title}</strong>
                    <em>{article.author}</em>
                    {position === 0 && <small>ENTER TEXT</small>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="carousel-meta" aria-live="polite">
          <div className="article-caption">
            <span>{current.number} / 10</span>
            <p>{current.theme}</p>
          </div>
          <div className="carousel-controls">
            <button onClick={previous} aria-label="Previous text"><Arrow direction="left" /></button>
            <button onClick={next} aria-label="Next text"><Arrow direction="right" /></button>
          </div>
          <div className="number-index" aria-label="Jump to a text">
            {articles.map((article, index) => (
              <button key={article.number} className={index === active ? "is-active" : ""} onClick={() => setActive(index)} aria-label={`Text ${article.number}: ${article.title}`}>
                {article.number}
              </button>
            ))}
          </div>
        </div>
      </section>
      <XiumiArticleShelf />


    </main>
  );
}

type InquiryResource = { title: string; source: string; url?: string; referenceOnly?: boolean };
type InquiryPrompt = { en: string; zh: string; resources: InquiryResource[]; details?: string[] };
type MoreReadingKey = string;
type MoreReadingTopic = {
  key: MoreReadingKey;
  date: string;
  en: string;
  zh: string;
  articleEn: string;
  articleZh: string;
  url?: string;
};

const inquirySets: InquiryPrompt[][] = [
  [
    { en: "What if I were the valedictorian four years from now?", zh: "四年后如果我是毕业生代表，会怎样呢？", resources: [{ title: "NYU's 2022 Commencement Speaker Taylor Swift", source: "YouTube", url: "https://www.youtube.com/watch?v=OBG50aoUwlI" }, { title: "A Commencement Address Too Honest to Deliver in Person", source: "The Atlantic", url: "https://www.theatlantic.com/ideas/archive/2020/05/commencement-address-too-honest-have-been-delivered-person/611572/" }] },
    { en: "Is learning better guided by critical reasoning or by traditional authority?", zh: "学习更应由批判性思考，还是由传统权威来引导？", resources: [{ title: "Why Individualism Fails to Create Individuals", source: "The Hedgehog Review", url: "https://hedgehogreview.com/web-features/thr/posts/why-individualism-fails-to-create-individuals" }] },
    { en: "What kind of person do you hope your university will shape you into?", zh: "你希望大学把你塑造成怎样的人？", resources: [{ title: "Why Harvard Decided to Challenge Donald Trump", source: "The New Yorker", url: "https://www.newyorker.com/news/the-lede/why-harvard-decided-to-challenge-donald-trump" }, { title: "First They Came for Columbia", source: "The Crimson", url: "https://www.thecrimson.com/article/2025/3/14/enos-levitsky-harvard-columbia-trump/" }] },
  ],
  [
    { en: "What do you know about DeepSeek?", zh: "你对 DeepSeek 了解多少？", resources: [{ title: "The Real Reason the Tech Bros Fear DeepSeek", source: "The Guardian", url: "https://www.theguardian.com/commentisfree/2025/feb/02/deepseek-ai-veil-of-mystique-tech-bros-fear" }] },
    { en: "When does technological invention become a problem rather than progress? Is innovation always a force for good?", zh: "技术发明何时不再代表进步？创新总是向善的吗？", resources: [{ title: "Gulliver's Travels", source: "Jonathan Swift", url: "https://standardebooks.org/ebooks/jonathan-swift/gullivers-travels", referenceOnly: true }, { title: "What Is Up with Car Door Handles These Days?", source: "The Guardian", url: "https://www.theguardian.com/commentisfree/2025/apr/05/tech-car-driving-government" }] },
    { en: "How can we adapt to the age of AI?", zh: "在人工智能时代，我们如何自处？", resources: [{ title: "A.I. Killed the Math Brain", source: "The Straits Times", url: "https://www.straitstimes.com/opinion/ai-killed-the-maths-brain" }, { title: "Don't Throw Your Dictionary Away", source: "The New York Times", url: "https://www.nytimes.com/2025/07/20/opinion/dictionary-ai-spelling-writing.html" }] },
  ],
  [
    { en: "Which film or book about family bonds has stayed with you most?", zh: "哪一部关于亲情或家庭纽带的电影、书籍最让你难忘？", resources: [{ title: "Modern Family", source: "TV series", url: "https://abc.com/show/d72316e9-c889-494b-bb3c-a48266fb326d", referenceOnly: true }] },
    { en: "Have you ever seen or experienced the pressures of being a parentified child?", zh: "你是否见过或经历过“被迫早熟的孩子”所承受的压力？", resources: [{ title: "The Parentified Child", source: "Aeon", url: "https://aeon.co/essays/how-can-adults-undo-the-harm-of-being-parentified-as-children" }] },
    { en: "How can families nurture empathy instead of bullying?", zh: "家庭如何培养同理心，而不是助长霸凌？", resources: [{ title: "How Not to Raise a Bully: The Early Roots of Empathy", source: "TIME", url: "https://time.com/archive/6934307/how-not-to-raise-a-bully-the-early-roots-of-empathy/" }] },
  ],
  [
    { en: "What are your thoughts on gender stereotypes?", zh: "你如何看待性别刻板印象？", resources: [{ title: "JD Vance Isn't the First Man to Resent Cat Ladies — They've Always Been Politicized", source: "HuffPost", url: "https://www.huffpost.com/entry/jd-vance-cat-lady-symbol-meaning_l_66a7f022e4b07ad170d02010" }] },
    { en: "Can stereotypes ever be helpful?", zh: "刻板印象可能有益吗？", resources: [{ title: "Can Stereotypes Ever Be Good?", source: "TED Talk", url: "https://www.youtube.com/watch?v=aFXmyNUaXFo" }] },
    { en: "How can we respond when others stereotype us?", zh: "当他人用刻板印象看待我们时，我们该如何回应？", resources: [{ title: "The Power of Diversity Within Yourself", source: "TED Talk", url: "https://www.youtube.com/watch?v=ovKqmRyOGcg" }, { title: "Why We Have Too Few Women Leaders?", source: "TED Talk", url: "https://www.ted.com/talks/sheryl_sandberg_why_we_have_too_few_women_leaders" }] },
  ],
  [
    { en: "What does a healthy relationship look like?", zh: "健康的亲密关系是什么样的？", resources: [{ title: "Love Is a Joint Project", source: "Aeon", url: "https://aeon.co/essays/simone-de-beauvoirs-authentic-love-is-a-project-of-equals" }] },
    { en: "What are the signs of an unhealthy relationship?", zh: "不健康的亲密关系有哪些信号？", resources: [{ title: "The Difference Between Healthy and Unhealthy Love", source: "YouTube", url: "https://www.youtube.com/watch?v=ON4iy8hq2hM" }, { title: "Turn Off the Gaslight", source: "Aeon", url: "https://aeon.co/essays/what-gaslighting-does-in-exploiting-trust-therapy-can-repair" }] },
    { en: "What is your favorite film about love, and why?", zh: "你最喜欢哪部关于爱的电影？为什么？", resources: [{ title: "Love Actually", source: "Film", url: "https://www.universalpicturesathome.com/movies/love-actually", referenceOnly: true }] },
  ],
  [
    { en: "Task One: Book Sharing", zh: "任务一：好书分享", resources: [
      { title: "Essays", source: "Francis Bacon · 1888 · New York City: WL Allison", url: "https://en.wikisource.org/wiki/The_Essays_of_Francis_Bacon", referenceOnly: true },
      { title: "Ten Novels and Their Authors", source: "W. Somerset Maugham · 2020 · New York City: Random House", url: "https://www.penguin.co.uk/books/355512/ten-novels-and-their-authors-by-w-somerset-maugham/9781409058427", referenceOnly: true },
      { title: "《不被大风吹倒》", source: "莫言 · 2024 · 北京：北京日报出版社", url: "https://e.dangdang.com/touch/products/1901382992.html", referenceOnly: true },
    ] },
    { en: "Task Two: Introducing Benjamin Franklin and W. Somerset Maugham", zh: "任务二：介绍本杰明·富兰克林与威廉·萨默塞特·毛姆", resources: [
      { title: "Poor Richard's Almanack ·《穷理查智慧书》", source: "Benjamin Franklin · 2020 · 王正林、王权译 · 北京：中国青年出版社", url: "https://spacelib.njxzc.edu.cn/space/searchDetailLocal/m791d7cc5f404b670f7e09cfdab83053e", referenceOnly: true },
      { title: "Ten Novels and Their Authors", source: "W. Somerset Maugham · 2020 · New York City: Random House", url: "https://www.penguin.co.uk/books/355512/ten-novels-and-their-authors-by-w-somerset-maugham/9781409058427", referenceOnly: true },
      { title: "《美国文学选读》", source: "陶洁 · 2011 · 北京：高等教育出版社 · pp. 1–9", url: "https://xuanshu.hep.com.cn/front/h5Mobile/bookDetails?bookId=59cda0aaba9eb884cf81b85c", referenceOnly: true },
    ] },
    { en: "Task Three: How to Avoid Being a Shallow Reader?", zh: "任务三：如何应对数字阅读与碎片化信息，避免浅阅读？", resources: [
      { title: "Just Read the Book Already", source: "Laura Miller · Slate · 2018", url: "https://slate.com/culture/2018/08/reader-come-home-by-maryanne-wolf-reviewed.html" },
      { title: "Reading Is a Vice", source: "Adam Kirsch · The Atlantic · 2026", url: "https://www.theatlantic.com/ideas/2026/01/reading-crisis-solution-literature-personal-passion/685461/" },
    ] },
  ],
  [
    { en: "Task One: The History of Singapore, Malaysia, and Indonesia", zh: "任务一：新加坡、马来西亚与印度尼西亚的历史", resources: [
      { title: "History of Singapore Explained in 5 Minutes", source: "Epimetheus · YouTube", url: "https://www.youtube.com/watch?v=69Fdgv2ZQQs" },
      { title: "Why Was Singapore Kicked Out of Malaysia?", source: "History Matters · YouTube", url: "https://www.youtube.com/watch?v=sSI0WSCVHnU" },
      { title: "A Super Quick History of Malaysia", source: "YouTube", url: "https://www.youtube.com/watch?v=JyzGus2bB08" },
    ] },
    { en: "Task Two: The Pros and Cons of City and Countryside Living", zh: "任务二：讨论城市与乡村生活的利弊", resources: [
      { title: "Li Ziqi's Online Pastoral Poetics", source: "O. Schwartz · 2023 · The New Yorker", url: "https://www.newyorker.com/culture/rabbit-holes/li-ziqis-online-pastoral-poetics" },
      { title: "Living in a Big City: Advantages and Disadvantages (2025)", source: "E. Long · Renovated", url: "https://renovated.com/living-in-a-big-city/" },
      { title: "Tokyo Became a Megacity by Reinventing Itself", source: "N. Shea · 2019 · National Geographic", url: "https://www.nationalgeographic.com/magazine/article/how-tokyo-japan-became-megacity-by-rebuilding-after-earthquake-war" },
    ] },
    { en: "Task Three: Women, Nature, and Ecofeminism", zh: "任务三：讨论女性与自然／生态女性主义", resources: [
      { title: "Tess of the D'Urbervilles", source: "Thomas Hardy · 2008 · Oxford University Press", url: "https://standardebooks.org/ebooks/thomas-hardy/tess-of-the-durbervilles", referenceOnly: true },
      { title: "Sister Carrie", source: "Theodore Dreiser · 1994 · London: Penguin Classics", url: "https://www.penguinrandomhouse.com/books/321032/sister-carrie-by-theodore-dreiser/9780140188288/", referenceOnly: true },
    ] },
  ],
  [
    { en: "Task One: How to Make My Favorite Food / What Is Cultural Appropriation?", zh: "任务一：介绍一道我最喜欢的食物及其做法／何为文化挪用？", resources: [
      { title: "Taiwanese Three Cup Chicken Recipe", source: "Souped Up Recipes · YouTube", url: "https://www.youtube.com/watch?v=pETnrudTSkw&list=PLaBxSZfJwNOF1qhCCgayr9uND89ODgxQs" },
      { title: "Is the fox-eye makeup trend racially insensitive? Here’s what Asian cosmetic experts had to say", source: "Jenna Ryu · USA Today · Aug. 19, 2020" },
    ] },
    { en: "Task Two: Food and Culture — Patriarchy", zh: "任务二：食物与文化——父权制", resources: [
      { title: "The Vegetarian: A Novel", source: "Han Kang · 2016 · London: Hogarth", url: "https://www.penguinrandomhouse.com/books/250333/the-vegetarian-by-han-kang/", referenceOnly: true },
      { title: "This year’s Nobel-winning writer shows the dark power of dictatorship", source: "Jake Kerridge · 2024 · The Telegraph", url: "https://www.telegraph.co.uk/books/what-to-read/nobel-prize-han-kang-reveals-dark-power-dictatorship-korea/" },
      { title: "Willed Arboreality: Feminist Worldmaking in Han Kang's The Vegetarian", source: "R. Casey · 2021 · Critique: Studies in Contemporary Fiction, 62(3), 347–360", url: "https://doi.org/10.1080/00111619.2020.1841725", referenceOnly: true },
      { title: "Eating and Suffering in Han Kang's The Vegetarian", source: "Won-Chung Kim · 2019 · CLC Web: Comparative Literature and Culture, 21(5), 1–10", url: "https://docs.lib.purdue.edu/clcweb/vol21/iss5/9/", referenceOnly: true },
    ] },
    { en: "Task Three: Food and Culture — Colonization and Appropriation", zh: "任务三：食物与文化——殖民与文化挪用", resources: [
      { title: "Reviews: Food Fears; Worlds of Food; Coping with Distances; Contentious Geographies", source: "R. Slocum, A. A. Lehtinen & K. Schlosser · 2009 · pp. 250–254", url: "https://doi.org/10.1068/a4101rvw", referenceOnly: true },
      { title: "‘Let's Eat Chinese!’: Reflections on Cultural Food Colonialism", source: "L. Heldke · 2001 · Gastronomica, 1(2), 76–79", url: "https://doi.org/10.1525/gfc.2001.1.2.76", referenceOnly: true },
      { title: "Orientalism by Edward Said (1978)", source: "Edward W. Said · 1978 · Routledge", url: "https://www.penguin.co.uk/books/57454/orientalism-by-edward-w-said/9780141187426" },
    ] },
  ],
  [
    { en: "Task One: Introduce a Place or Share a Travel Plan", zh: "任务一：介绍一个地方，或分享旅行计划与感想", details: [
      "Make a recommendation through culture, history, literature, or another lens.",
      "Present your travel plan for the next holiday.",
    ], resources: [] },
    { en: "Task Two: The Meaning of Travel", zh: "任务二：旅行的意义", details: [
      "Consider what travel means to us and whether visiting new places can change how we see our lives.",
      "Discuss whether travel brings us closer to other people and cultures, or turns us into spectators.",
      "Respond to Agnes Callard’s argument in “The Case Against Travel.”",
    ], resources: [
      { title: "The Case Against Travel", source: "Agnes Callard · The New Yorker · June 24, 2023", url: "https://www.newyorker.com/culture/the-weekend-essay/the-case-against-travel" },
    ] },
    { en: "Task Three: The Positive Effects of China's 72/144-Hour Visa-Free Transit", zh: "任务三：中国72／144小时过境免签政策的积极影响", resources: [
      { title: "Our First Day in Shanghai, China — 144 Hours Transit Visa", source: "YouTube", url: "https://www.youtube.com/watch?v=9bqFjcDeVIg" },
      { title: "Unboxing China's Visa-Free Transit Policy", source: "YouTube", url: "https://www.youtube.com/watch?v=g9SHJtl8UGA" },
    ] },
  ],
  [
    { en: "Task One: Reading Mark Twain and Nature", zh: "任务一：阅读马克·吐温与自然", resources: [
      { title: "The Adventures of Tom Sawyer", source: "Mark Twain · 1876 · Chicago: The American Publishing Co.", url: "https://standardebooks.org/ebooks/mark-twain/the-adventures-of-tom-sawyer", referenceOnly: true },
      { title: "The Adventures of Huckleberry Finn", source: "Mark Twain · 2005 · San Diego: ICON Group International, Inc.", url: "https://standardebooks.org/ebooks/mark-twain/the-adventures-of-huckleberry-finn", referenceOnly: true },
    ] },
    { en: "Task Two: Mark Twain, China, and Chinese Immigrants in American History", zh: "任务二：介绍马克·吐温、吐温与中国，或华人移民对美国历史的贡献", resources: [
      { title: "Mark Twain in China", source: "S. Lai-Henderson · 2015 · Stanford University Press", url: "https://www.jstor.org/stable/j.ctvqsdkmg", referenceOnly: true },
      { title: "3 Reasons Why Chinese Workers Were the MVP’s on the Transcontinental Railroad", source: "Jeffrey Bolognese · SASEprints · May 20, 2016", url: "https://medium.com/saseprints/3-reasons-why-chinese-workers-were-the-mvps-on-the-transcontinental-railroad-6fba195f7ea1" },
      { title: "Why Trump Is Charging a $100,000 Fee for H-1B Visas", source: "Andrew Kreighbaum · Bloomberg Law · September 22, 2025", url: "https://news.bloomberglaw.com/immigration/why-trump-is-charging-a-100-000-fee-for-h-1b-visas-quicktake" },
    ] },
    { en: "Task Three: The Relationship Between Nature and Humans in the Modern Age", zh: "任务三：现代社会中自然与人的关系", resources: [
      { title: "Silent Spring", source: "Rachel Carson · 1962 · Boston: Houghton Mifflin Harcourt Company", url: "https://www.rachelcarson.org/silent-spring", referenceOnly: true },
      { title: "Americans and the Land", source: "John Steinbeck · 1966 · Anthology contribution", url: "https://www.penguinrandomhouse.com/books/286582/america-and-americans-and-selected-nonfiction-by-john-steinbeck/", referenceOnly: true },
      { title: "Walden", source: "Henry David Thoreau · 1854 · Boston: Ticknor and Fields", url: "https://standardebooks.org/ebooks/henry-david-thoreau/walden", referenceOnly: true },
      { title: "China: The reluctant climate leader", source: "Louise Osborne & Yuchen Li · DW · November 17, 2025", url: "https://www.dw.com/en/china-the-reluctant-climate-leader/a-74775403" },
    ] },
  ],
];

const moreReadingTopics: MoreReadingTopic[] = allMoreArticles.map((article) => ({
  key: article.key,
  date: article.date,
  en: article.topicEn,
  zh: article.topicZh,
  articleEn: article.title,
  articleZh: article.titleZh,
  url: article.url,
}));

const periodKeyForTopic = (topic: MoreReadingTopic) => topic.date.slice(0, 7).replace(".", "");
const availableMorePeriods = Array.from(new Set(moreReadingTopics.map(periodKeyForTopic))).sort();
const moreArchiveYears = ["2020", "2021", "2022", "2023", "2024", "2025", "2026"];

const commencementArticle = {
  title: "A Commencement Address Too Honest to Deliver in Person",
  byline: "By David Brooks, The Atlantic, Published May 13, 2020",
  dek: "I couldn’t say these things during a traditional ceremony, but these aren’t traditional times.",
  paragraphs: [
    "You bastards stood me up! You invited me to give this commencement address months ago. You never told me it was canceled. The speech I was intending to give fully lives up to the extremely mediocre norms of this genre. You invited me because I’m a person who has achieved some career success. You wanted me to open with some heartwarming jokes, and to drop the names of some obscure bands to prove that I’m hip to youth culture. Then you wanted me to conclude with inspiring stories about how moments of failure taught me valuable life lessons—especially about the need to give generously to your college’s alumni association.",
    "But since you didn’t show up, I’m going to give a different talk. First, here’s what I can’t say to you in front of your parents. Your parents are proud of you, and a little surprised that you’ve made it to graduation. They are eager for you to launch yourself off into a successful life. Screw that. The next few years are going to be a terrible time to start a career. So don’t do it. Put off launching your career until 2023. You happened to have graduated into a global emergency that has interrupted everything. That whole career-track thing you’ve been worrying about? Fundamentally interrupted. Don’t see this as a void; see it as a permission slip.",
    "Now let me tell you what I can’t tell you in front of the faculty and administrators. Graduation day is a good day to step back and reflect on all the things you’ve learned during college. It’s also a good day to step back and reflect on all the ways your college failed you. The biggest way most colleges fail is this: They don’t plant the intellectual and moral seeds students are going to need later, when they get hit by the vicissitudes of life. If you didn’t study Jane Austen while you were here, you probably lack the capacity to think clearly about making a marriage decision. If you didn’t read George Eliot, then you missed a master class on how to judge people’s character. If you didn’t read Nietzsche, you are probably unprepared to handle the complexities of atheism—and if you didn’t read Augustine and Kierkegaard, you’re probably unprepared to handle the complexities of faith. The list goes on. If you didn’t read de Tocqueville, you probably don’t understand your own country. If you didn’t study Gibbon, you probably lack the vocabulary to describe the rise and fall of cultures and nations.",
    "The wisdom of the ages is your inheritance; it can make your life easier. These resources often fail to get shared because universities are too careerist, or because faculty members are more interested in their academic specialties or politics than in teaching undergraduates, or because of a host of other reasons. But to get through life, you’re going to want to draw on that accumulated wisdom. Today is a good day to figure out where your college left gaps, and to start filling them.",
    "Finally, students, let me say the thing I can’t say to you in front of yourselves. It’s about your diet. No, I don’t mean your physical diet. I’m talking about your mental diet. What are you putting into your mind? My worry is that, especially now that you’re out of college, you won’t put enough really excellent stuff into your brain. I’m talking about what you might call the “theory of maximum taste.” This theory is based on the idea that exposure to genius has the power to expand your consciousness. If you spend a lot of time with genius, your mind will end up bigger and broader than if you spend your time only with run-of-the-mill stuff.",
    "In college, you get assigned hard things. You’re taught to look at paintings and think about science in challenging ways. After college, most of us resolve to keep doing this kind of thing, but we’re busy and our brains are tired at the end of the day. Months and years go by. We get caught up in stuff, settle for consuming Twitter and, frankly, journalism. Our maximum taste shrinks. Have you ever noticed that 70 percent of the people you know are more boring at 30 than they were at 20? Here’s what I can’t say to you in front of your face: I’m worried about the future of your maximum taste. People in my and earlier generations, at least those lucky enough to get a college education, got some exposure to the classics, which lit a fire that gets rekindled every time we sit down to read something really excellent. I worry that it’s possible to grow up now not even aware that those upper registers of human feeling and thought exist."
  ]
};

const slateArticle: InquireFeatureArticle = {
  title: "Just Read the Book Already",
  eyebrow: "EXTERNAL READING · SLATE",
  byline: "Laura Miller · Pocket · August 16, 2018",
  dek: "Digital culture doesn't have to make you a shallow reader. But you have to do something about it.",
  paragraphs: [
    "Not long ago, a cognitive neuroscientist decided to perform an experiment on herself. Maryanne Wolf, an expert on the science of reading, was worried that she might be losing the knack for sustained, deep reading. She still bought books, she writes in Reader, Come Home: The Reading Brain in a Digital World, ‘but more and more I read in them rather than being whisked away by them. At some time impossible to pinpoint, I had begun to read more to be informed than to be immersed, much less to be transported.’ Wolf told herself that it wasn't the style of her reading that had changed, only the amount of time she could set aside for it. Nevertheless, she felt she owed the question more rigorous scrutiny. Hence the informal experiment.",
    "Wolf resolved to allot a set period every day to reread a novel she had loved as a young woman, Hermann Hesse's Magister Ludi. It was exactly the sort of demanding text she'd once reveled in. But now she discovered to her dismay that she could not bear it. ‘I hated the book,’ she writes. ‘I hated the whole so-called experiment.’ She had to force herself to wrangle the novel's ‘unnecessarily difficult words and sentences whose snakelike constructions obfuscated, rather than illuminated, meaning for me.’ The narrative action struck her as intolerably slow. She had, she concluded, ‘changed in ways I would never have predicted. I now read on the surface and very quickly.’ She had lost the ‘cognitive patience’ that once sustained her in reading such books. She blamed the internet.",
    "Wolf's goal, she insists, is not to bemoan the lost idylls of print reading, but to build ‘biliterate’ brains in children who are ‘expert, flexible code-switchers,’ with ‘parallel levels of fluency’ in both the skimming, ‘grasshopper’ style of reading fostered by digital media and the immersive, deep, reflective reading associated with print books. But if Wolf is impassioned about the importance of deep reading, she doesn't always seem fully cognizant of the forces arrayed against it. She seems to be responding to the digital culture of nearly a decade ago, when parents still thought it was cutting-edge for schools to issue tablets to students, not the 2018 in which parents worry that their kids have become ‘addicted’ to digital devices. Concentration had become more difficult even for me, a professional reader and lifelong lover of books. Now it seems utterly nuts that someone could insist both that technology is an unstoppable force that cannot be directed or corrected and also that everything will work out great in the end, but that was standard operating procedure among the tech commentariat as recently as eight years ago. Forget War and Peace—nothing could be as uninteresting as 99 percent of the stuff people post online. The medium remains the message, and in the case of the wide-open internet, that means the medium is ever more cacophonous and indiscriminate, its democratic qualities as much a bug as a feature.",
    "Wolf arrives bearing a bit more evidence in defense of deep reading, and specifically the reading of fiction, which some researchers have found to increase empathy. The reader of a novel imagines herself into the psyche of a person who may be very different from herself, and this offers a qualitatively different experience from watching a visual, dramatic medium like film, where she witnesses the character's experience from the outside. Most of us, like Wolf, will have to resort to more ad hoc investigations. Wolf, struggling through Magister Ludi, found that she did eventually get her groove back, falling into the rhythms of Hesse's prose. This made her feel that she was ‘home again,’ hence the title of her book.",
    "Perhaps the answer to Wolf's worries is neither so complicated nor so apocalyptic as technology's champions have made it out to be, but largely a matter of willpower and common sense. Most adults do know what's good for them. Like hitting the gym instead of the couch or having the salade niçoise instead of fries, you pick the less tempting option because in the long run it will make you feel better. As the programmers put it, garbage in, garbage out."
  ]
};

const readingIsAViceArticle: InquireFeatureArticle = {
  title: "Reading Is a Vice",
  eyebrow: "EXTERNAL READING · THE ATLANTIC",
  byline: "By Adam Kirsch · The Atlantic · Published January 2, 2026",
  dek: "Being a reader means cultivating a relationship with the world that, by most standards, can seem pointless and counterproductive.",
  paragraphs: [
    "If you read a book in 2025—just one book—you belong to an endangered species. Like honeybees and red wolves, the population of American readers has been declining for decades. The most recent survey found that fewer than half of Americans had read a single book in the previous 12 months; only 38 percent had read a novel or short story. This decline is only getting steeper. Educators and policy makers have been agonizing about this trend line for decades, but they haven’t managed to change it. Now some are trying a new tactic: If people won’t read books because they enjoy it, perhaps they can be persuaded to do it to save democracy. The International Publishers Association has spent the past year promoting the slogan “Democracy depends on reading,” arguing that “ambitious, critical, reflective reading remains one of the few spaces where citizens can rehearse complexity, recover attention and cultivate the inner freedoms that public freedoms require.”",
    "The problem with these kinds of arguments isn’t that they are wrong; it’s that they don’t actually persuade anyone to read more, because they misunderstand why people become readers in the first place. Telling someone to love literature because reading is good for society is like telling someone to believe in God because religion is good for society. It’s a utilitarian argument for what should be a personal passion. It would be better to describe reading not as a public duty but as a private pleasure, sometimes even a vice. This would be a more effective way to attract young people, and it also happens to be true. When literature was considered transgressive, moralists couldn’t get people to stop buying and reading dangerous books. Now that books are considered virtuous and edifying, moralists can’t persuade anyone to pick one up.",
    "Being a reader means cultivating a relationship with the world that, by most standards, can seem pointless and counterproductive. Reading is not profitable; it doesn’t teach you any transferable skills or offer any networking opportunities. On the contrary, it is an antisocial activity in the most concrete sense: To do it you have to be alone, or else pretend you’re alone by tuning out other people. Reading teaches you to be more interested in what’s going on inside your head than in the real world. As a rule, if you’re looking for evidence that reading makes you a better world citizen, the last place you’ll find it is the work of great writers. They know too much about literature to idealize it the way educators do. In fact, some of the greatest novels are about how reading ruins lives—starting with the book often considered the first modern novel, Don Quixote. Cervantes’s comic hero is addicted to “reading books of chivalry,” until “his fancy grew full of what he used to read about in his books, enchantments, quarrels, battles, challenges, wounds, wooings, loves, agonies, and all sorts of impossible nonsense.” Convinced that he is a character in a novel—which, of course, he is—he embarks on a series of knightly adventures that go laughably and pathetically wrong.",
    "Centuries later, the heroine of Gustave Flaubert’s novel Madame Bovary makes the same mistake, with more tragic consequences. Emma Bovary is addicted to reading—Flaubert writes that, as a teenager, she “made her hands dirty with books from old lending libraries.” When she gets married and finds that she doesn’t love her husband the way novels had led her to expect, she turns to adultery “to find out what one meant exactly in life by the words felicity, passion, rapture, that had seemed to her so beautiful in books.” But what is beautiful in books turns out to be ugly in life, and Emma’s attempt to live like the heroine of a romance ends in ruin and suicide. After Madame Bovary was published, in 1856, its frank depiction of sexual immorality got Flaubert prosecuted in Paris for obscenity. He was acquitted, and the attempt to censor the novel only made it more popular, just as would happen in the 20th century with Ulysses and Lady Chatterley’s Lover. Today, all of these books are considered classics, which means that most of us encounter them only in the classroom, as objects of dutiful study.",
    "If we want to keep reading from going extinct, then the best thing we could do is tell young people what so many great writers readily admit: Literature doesn’t make you a better citizen or a more successful person. A passion for reading can even make life more difficult. And you don’t cultivate a passion for the sake of democracy. You do it for the thrill of staying up late to read under the covers by flashlight, unable to stop and hoping no one finds out."
  ]
};

function InquireLab({ onNavigate, onHome }: { onNavigate: (view: View) => void; onHome: () => void }) {
  const [selected, setSelected] = useState(0);
  const [frontQuestion, setFrontQuestion] = useState(0);
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [selectedResource, setSelectedResource] = useState<number | null>(null);
  const [archiveYearsOpen, setArchiveYearsOpen] = useState(true);
  const [selectedMoreArchiveKey, setSelectedMoreArchiveKey] = useState<string | null>(null);
  const [selectedMoreArticle, setSelectedMoreArticle] = useState<InquireFeatureArticle | null>(null);
  const [selectedJanuaryArticle, setSelectedJanuaryArticle] = useState<JanuaryMoreArticle | null>(null);
  const [selectedMoreArticleUrl, setSelectedMoreArticleUrl] = useState<string | null>(null);
  const [readingTarget, setReadingTarget] = useState<string | null>(null);
  const januaryArticleFor = (key: MoreReadingKey) => allMoreArticles.find((article) => article.key === key);
  const selectedMorePeriod = selectedMoreArchiveKey !== null;
  const selectedMoreYear = selectedMoreArchiveKey?.slice(0, 4);
  const yearPeriods = availableMorePeriods.filter((key) => key.slice(0, 4) === selectedMoreYear);
  const selectedMorePeriodKey = selectedMoreArchiveKey?.length === 6 ? selectedMoreArchiveKey : yearPeriods[0] ?? null;
  const periodLabel = selectedMorePeriodKey
    ? `${selectedMorePeriodKey.slice(0, 4)}年${selectedMorePeriodKey.slice(4)}月`
    : `${selectedMoreYear}年`;
  const periodTopics = moreReadingTopics.filter((topic) => periodKeyForTopic(topic) === selectedMorePeriodKey);
  const featureArticleFor = (article: JanuaryMoreArticle): InquireFeatureArticle => ({
    title: article.title,
    byline: article.byline,
    dek: "",
    eyebrow: `EXTERNAL READING · ${article.date}`,
    paragraphs: article.paragraphs,
  });
  useEffect(() => {
    function restoreArchive() {
      const params = new URLSearchParams(window.location.search);
      if (params.get("open") !== "inquire") return;
      const moreKey = params.get("more");
      const topic = moreReadingTopics.find((item) => item.key === moreKey);
      const article = topic && januaryArticleFor(topic.key);
      const isArchive = moreKey && moreArchiveYears.includes(moreKey.slice(0, 4))
        && (moreKey.length === 4 || /^\d{4}(?:0[1-9]|1[0-2])$/.test(moreKey) || /^202[0-5](?:0[1-9]|1[0-2])-(?:0[1-9]|1[0-2])-\d{2}(?:-b)?$/.test(moreKey));
      setSelectedMoreArchiveKey(topic ? periodKeyForTopic(topic) : isArchive ? moreKey : null);
      setSelectedJanuaryArticle(article ?? null);
      setSelectedMoreArticle(article ? featureArticleFor(article) : null);
      setSelectedMoreArticleUrl(topic?.url ?? null);
      if (article) setReadingTarget("inquire-reading");
      if (!isArchive && !topic && params.get("task") === "travel") {
        setSelected(8);
        setSelectedQuestion(1);
      }
    }
    restoreArchive();
    window.addEventListener("popstate", restoreArchive);
    return () => window.removeEventListener("popstate", restoreArchive);
  }, []);
  const isTaskTopic = selected >= 5;
  const questions = inquirySets[selected] ?? [];
  const activeQuestion = selectedQuestion === null ? null : questions[selectedQuestion];
  const frontQuestionIndex = selectedQuestion ?? frontQuestion;
  const selectedResourceData = selectedResource === null ? undefined : activeQuestion?.resources[selectedResource];
  const isTaylorArticle = !selectedMoreArticle && selected === 0 && selectedQuestion === 0 && selectedResource === 0;
  const isCommencementArticle = !selectedMoreArticle && selected === 0 && selectedQuestion === 0 && selectedResource === 1;
  const mappedFeatureArticle: InquireFeatureArticle | undefined = selected === 0 && selectedQuestion === 1 && selectedResource === 0
    ? individualismArticle
    : selected === 0 && selectedQuestion === 2 && selectedResource === 0
      ? harvardArticle
      : selected === 0 && selectedQuestion === 2 && selectedResource === 1
        ? columbiaArticle
        : selected === 1 && selectedQuestion === 0 && selectedResource === 0
          ? deepSeekArticle
          : selected === 1 && selectedQuestion === 1 && selectedResource === 1
            ? carHandlesArticle
            : selected === 1 && selectedQuestion === 2 && selectedResource === 0
              ? aiMathArticle
              : selected === 1 && selectedQuestion === 2 && selectedResource === 1
                ? dictionaryArticle
                : selected === 2 && selectedQuestion === 1 && selectedResource === 0
                  ? parentifiedChildArticle
                  : selected === 2 && selectedQuestion === 2 && selectedResource === 0
                    ? raiseABullyArticle
                    : selected === 3 && selectedQuestion === 0 && selectedResource === 0
                      ? catLadiesArticle
                      : selected === 3 && selectedQuestion === 1 && selectedResource === 0
                        ? stereotypesArticle
                        : selected === 3 && selectedQuestion === 2 && selectedResource === 0
                          ? diversityArticle
                          : selected === 3 && selectedQuestion === 2 && selectedResource === 1
                            ? womenLeadersArticle
                            : selected === 4 && selectedQuestion === 0 && selectedResource === 0
                              ? loveJointArticle
                              : selected === 4 && selectedQuestion === 1 && selectedResource === 0
                                ? healthyUnhealthyLoveArticle
                              : selected === 4 && selectedQuestion === 1 && selectedResource === 1
                                ? gaslightArticle
                                : selected === 5 && selectedQuestion === 2 && selectedResource === 0
                                  ? slateArticle
                                : selected === 5 && selectedQuestion === 2 && selectedResource === 1
                                  ? readingIsAViceArticle
                                : selected === 6 && selectedQuestion === 0 && selectedResource === 0
                                  ? singaporeHistoryTranscript
                                  : selected === 6 && selectedQuestion === 0 && selectedResource === 1
                                    ? singaporeExpulsionTranscript
                                : selected === 6 && selectedQuestion === 1 && selectedResource === 0
                                  ? liZiqiArticle
                                : selected === 6 && selectedQuestion === 1 && selectedResource === 2
                                  ? tokyoArticle
                                : selected === 6 && selectedQuestion === 1 && selectedResource === 1
                                  ? livingCityArticle
                                : selected === 7 && selectedQuestion === 2 && selectedResource === 2
                                  ? orientalismArticle
                                : selected === 7 && selectedQuestion === 1 && selectedResource === 1
                                  ? hanKangArticle
                                : selected === 7 && selectedQuestion === 0 && selectedResource === 0
                                  ? threeCupChickenTranscript
                                : selected === 8 && selectedQuestion === 1 && selectedResource === 0
                                  ? caseAgainstTravelArticle
                                : selected === 8 && selectedQuestion === 2 && selectedResource === 0
                                  ? shanghaiTransitVlogTranscript
                                : selected === 8 && selectedQuestion === 2 && selectedResource === 1
                                  ? chinaTransitPolicyTranscript
                                : selected === 6 && selectedQuestion === 0 && selectedResource === 2
                                  ? malaysiaHistoryTranscript
                                : selected === 9 && selectedQuestion === 1 && selectedResource === 2
                                  ? h1bVisaArticle
                                : selected === 9 && selectedQuestion === 1 && selectedResource === 1
                                  ? railroadWorkersArticle
                                : selected === 9 && selectedQuestion === 2 && selectedResource === 3
                                  ? chinaClimateLeaderArticle
                                : selected === 7 && selectedQuestion === 0 && selectedResource === 1
                                  ? foxEyeArticle
                                : undefined;
  const selectedFeatureArticle = selectedMorePeriod ? selectedMoreArticle : (selectedMoreArticle ?? mappedFeatureArticle);
  const clearMoreReading = () => {
    setSelectedMoreArchiveKey(null);
    setSelectedMoreArticle(null);
    setSelectedJanuaryArticle(null);
    setSelectedMoreArticleUrl(null);
    const url = new URL(window.location.href);
    if (url.searchParams.has("more")) {
      url.searchParams.delete("more");
      window.history.replaceState({}, "", url.toString());
    }
  };
  const swayReadingPhoto = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const photo = event.currentTarget;
    const bounds = photo.getBoundingClientRect();
    const direction = event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    photo.getAnimations().find((animation) => animation.id === "inquire-wind")?.cancel();
    const swing = photo.animate([0, 8, -5.5, 3, -1.5, 0].map((angle) => ({
      transform: `rotate(${angle * direction}deg)`,
      easing: "ease-in-out",
    })), { duration: 920 });
    swing.id = "inquire-wind";
  };
  const selectReadingPath = (index: number) => {
    if (selected === index && selectedResource === null) return;
    clearMoreReading();
    setSelected(index);
    setFrontQuestion(0);
    setSelectedQuestion(null);
    setSelectedResource(null);
  };
  const openMoreArchive = (archiveKey: string) => {
    setSelectedMoreArchiveKey(archiveKey);
    setSelectedResource(null);
    setSelectedMoreArticle(null);
    setSelectedJanuaryArticle(null);
    setSelectedMoreArticleUrl(null);
    const url = new URL(window.location.href);
    url.searchParams.set("open", "inquire");
    url.searchParams.set("more", archiveKey);
    if (url.href !== window.location.href) window.history.pushState(window.history.state, "", url);
    window.scrollTo({ top: 0 });
  };
  const openMoreReading = (topic: MoreReadingTopic) => {
    const moreArticle = januaryArticleFor(topic.key);
    if (!moreArticle) return;
    setSelectedMoreArchiveKey(periodKeyForTopic(topic));
    setSelectedJanuaryArticle(moreArticle);
    setSelectedMoreArticle(featureArticleFor(moreArticle));
    setSelectedMoreArticleUrl(topic.url ?? null);
    const url = new URL(window.location.href);
    url.searchParams.set("open", "inquire");
    url.searchParams.set("more", topic.key);
    if (url.href !== window.location.href) window.history.pushState(window.history.state, "", url);
    setReadingTarget("inquire-reading");
  };
  useEffect(() => {
    if (!readingTarget) return;
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(readingTarget);
      if (target instanceof HTMLElement) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setReadingTarget(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [readingTarget]);
  const isCommencementStyle = isTaylorArticle || isCommencementArticle || Boolean(selectedFeatureArticle);
  const isArchiveOverview = Boolean(selectedMorePeriod && !selectedFeatureArticle);
  const publicationSource = selectedMoreArticleUrl ?? selectedResourceData?.url;
  const opensPublication = Boolean(selectedMorePeriod || (selectedResourceData && !selectedResourceData.referenceOnly && (isTaylorArticle || selectedFeatureArticle || isTaskTopic || !["YouTube", "TED Talk", "TV series", "Film"].includes(selectedResourceData.source))));
  const resourceImages: Record<string, string> = {
    "0-0-0": "https://assets.negentropylearning.com.cn/media/inquire-taylor.png", "0-0-1": "https://assets.negentropylearning.com.cn/media/inquire-clock.png", "0-1-0": "https://assets.negentropylearning.com.cn/media/inquire-individualism.png", "0-2-0": "https://assets.negentropylearning.com.cn/media/inquire-harvard.png", "0-2-1": "https://assets.negentropylearning.com.cn/media/inquire-columbia.png",
    "1-0-0": "https://assets.negentropylearning.com.cn/media/inquire-deepseek.png", "1-1-0": "https://assets.negentropylearning.com.cn/media/inquire-gulliver.png", "1-1-1": "https://assets.negentropylearning.com.cn/media/inquire-cybertruck.png", "1-2-0": "https://assets.negentropylearning.com.cn/media/inquire-ai.png", "1-2-1": "https://assets.negentropylearning.com.cn/media/inquire-dictionary.png",
    "2-0-0": "https://assets.negentropylearning.com.cn/media/inquire-modern-family.png", "2-1-0": "/inquire-assets/parentified-original.png", "2-2-0": "/inquire-assets/bully-original.png",
    "3-0-0": "https://assets.negentropylearning.com.cn/media/inquire-catlady.png", "3-1-0": "https://assets.negentropylearning.com.cn/media/inquire-stereotypes.png", "3-2-0": "https://i.ytimg.com/vi/ovKqmRyOGcg/maxresdefault.jpg", "3-2-1": "/inquire-assets/women-leaders-original.png",
    "4-0-0": "https://assets.negentropylearning.com.cn/media/inquire-love-joint.png", "4-1-0": "https://assets.negentropylearning.com.cn/media/inquire-healthy-love.png", "4-1-1": "https://assets.negentropylearning.com.cn/media/inquire-gaslight.png", "4-2-0": "https://assets.negentropylearning.com.cn/media/inquire-love-actually.png",
    "5-0-0": "/inquire-assets/06-bacon-essays-cover.png", "5-0-1": "/inquire-assets/06-maugham-io-cover.png", "5-0-2": "https://popular.com.sg/cdn/shop/files/download_80143a2c-3370-4041-aceb-5e98cd40ecd9.jpg?v=1758770652",
    "5-1-0": "/inquire-assets/06-poor-richards-almanack-cover.jpg", "5-1-1": "/inquire-assets/06-maugham-io-cover.png", "5-1-2": "/inquire-assets/06-american-literature-cover.png",
    "5-2-0": "/inquire-assets/06-slate-reader-illustration.png", "5-2-1": "/inquire-assets/06-reading-is-a-vice-illustration.png",
    "6-0-0": "https://i.ytimg.com/vi/69Fdgv2ZQQs/maxresdefault.jpg", "6-0-1": "https://i.ytimg.com/vi/sSI0WSCVHnU/maxresdefault.jpg", "6-0-2": "https://i.ytimg.com/vi/JyzGus2bB08/maxresdefault.jpg",
    "6-1-0": "/inquire-assets/07-li-ziqi-pastoral-poetics.jpg", "6-1-1": "/inquire-assets/07-living-in-a-big-city.jpg", "6-1-2": "/inquire-assets/07-tokyo-megacity-national-geographic.jpg",
    "6-2-0": "/inquire-assets/07-tess-of-the-durbervilles-cover.jpg", "6-2-1": "/inquire-assets/07-sister-carrie-cover.jpg",
    "7-1-0": "/inquire-assets/08-vegetarian-cover.png", "7-1-1": "/inquire-assets/08-han-kang-portrait.png", "7-1-2": "/inquire-assets/08-willed-arboreality.png", "7-1-3": "/inquire-assets/08-eating-suffering.png",
    "7-2-0": "/inquire-assets/08-food-reviews.png", "7-2-1": "/inquire-assets/08-food-colonialism.png", "7-2-2": "/inquire-assets/08-orientalism-said.png",
    "7-0-1": "/inquire-assets/08-fox-eye-usa-today.png",
    "7-0-0": "https://i.ytimg.com/vi/pETnrudTSkw/maxresdefault.jpg",
    "8-1-0": "/inquire-assets/09-the-case-against-travel.png",
    "8-2-0": "https://i.ytimg.com/vi/9bqFjcDeVIg/maxresdefault.jpg", "8-2-1": "https://i.ytimg.com/vi/g9SHJtl8UGA/maxresdefault.jpg",
    "9-0-0": "/inquire-assets/09-tom-sawyer-cover.png", "9-0-1": "/inquire-assets/09-huckleberry-finn-cover.png",
    "9-1-0": "/inquire-assets/09-mark-twain-in-china-cover.png", "9-1-1": "/inquire-assets/09-chinese-railroad-workers.png", "9-1-2": "/inquire-assets/09-h1b-visas-cover.png",
    "9-2-0": "/inquire-assets/09-silent-spring-cover.png", "9-2-1": "/inquire-assets/09-americans-and-the-land-cover.png", "9-2-2": "/inquire-assets/09-walden-cover.png", "9-2-3": "/inquire-assets/09-china-climate-leader.jpg",
  };

  const renderQuestionResources = (questionIndex: number, hidden = false) => (
    <div id={`inquire-resources-${questionIndex + 1}`} className="inquire-materials" role="group" hidden={hidden}
      aria-label={`Supplementary readings for ${isTaskTopic ? "task" : "question"} ${questionIndex + 1}`}>
      {!hidden && questions[questionIndex].resources.map((resource, index) => {
        const image = resourceImages[`${selected}-${questionIndex}-${index}`];
        const isBookCover = (selected === 5 && questionIndex < 2) || (selected === 6 && questionIndex === 2) || (selected === 7 && questionIndex === 1 && index === 0) || (selected === 9 && (questionIndex === 0 || (questionIndex === 1 && index === 0) || (questionIndex === 2 && (index === 0 || index === 2))));
        const isWideBookCover = selected === 9 && ((questionIndex === 0 && index === 1) || (questionIndex === 1 && index > 0) || (questionIndex === 2 && (index === 1 || index === 3)));
        const isCurrentResource = selectedQuestion === questionIndex && selectedResource === index;
        const imageClass = `inquire-resource-image${isBookCover ? " is-book-cover" : ""}${isWideBookCover ? " is-wide-book-cover" : ""}`;
        const label = `EXTERNAL ${String(index + 1).padStart(2, "0")}`;
        const cardClass = `inquire-external-card${isCurrentResource ? " is-selected" : ""}`;
        const cardContents = <>
          {image ? <img className={imageClass} src={image} alt={isBookCover ? `Cover of ${resource.title}` : ""} loading="lazy" />
            : <span className="inquire-resource-image is-placeholder" aria-hidden="true" />}
          <span>{label}</span>
          <strong>{resource.title}</strong>
          <em>{resource.source}</em>
        </>;
        if (resource.referenceOnly) {
          return <a key={resource.title} className={cardClass} href={resource.url} target="_blank" rel="noreferrer">
            {cardContents}
          </a>;
        }
        return (
          <button type="button" key={resource.title} className={cardClass} aria-pressed={isCurrentResource} onClick={() => {
            setSelectedQuestion(questionIndex);
            setSelectedResource(index);
            setReadingTarget("inquire-publication");
          }}>
            {cardContents}
          </button>
        );
      })}
      {!hidden && questions[questionIndex].resources.length === 0 && (
        <p className="inquire-empty-materials">No supplementary reading has been assigned yet.</p>
      )}
    </div>
  );

  const setArchiveTarget = useArchiveTarget(selectedJanuaryArticle?.key ?? selectedMoreArchiveKey);
  const archiveToolbar = <ArchiveToolbar onBack={() => { clearMoreReading(); window.scrollTo({ top: 0 }); }}
    onSelect={hit => {
      const topic = moreReadingTopics.find(item => item.key === hit.key);
      if (topic) openMoreReading(topic);
      else openMoreArchive(hit.key);
      setReadingTarget(null);
      setArchiveTarget(hit);
    }} />;

  if ((selectedMoreYear === "2020" || selectedMoreYear === "2021" || selectedMoreYear === "2022" || selectedMoreYear === "2023" || selectedMoreYear === "2024" || selectedMoreYear === "2025") && selectedMoreArchiveKey) {
    return <main className="inquire-page is-more-page inquire25-page" data-archive-year={selectedMoreYear}>
      <Header view="guide" onNavigate={onNavigate} onHome={onHome} />
      <InquireArchive year={selectedMoreYear} period={selectedMoreArchiveKey} onMonth={openMoreArchive} toolbar={archiveToolbar} />
    </main>;
  }

  return (
    <main className={`inquire-page${selectedMorePeriod ? " is-more-page" : ""}`} data-archive-year={selectedMoreYear}>
      <Header view="guide" onNavigate={onNavigate} onHome={onHome} />
      {!selectedMorePeriod && <section className="inquire-picker" aria-label="Inquire Lab resources">
        <nav className="inquire-more-inline" aria-label="External reading archives">
          <button type="button" className="inquire-more-toggle" aria-expanded={archiveYearsOpen} aria-controls="inquire-archive-years"
            onClick={() => setArchiveYearsOpen(open => !open)}>MORE</button>
          <div id="inquire-archive-years" className="inquire-more-period-links" hidden={!archiveYearsOpen}>
            {moreArchiveYears.map((year) => <button type="button" className="inquire-more-period-link" key={year} onClick={() => openMoreArchive(year)}>{year}</button>)}
          </div>
        </nav>
        <nav className="inquire-path" aria-label="Reading path">
          <div className="inquire-path-heading">
            <button type="button" className="inquire-path-jump" onClick={() => setReadingTarget("inquire-reading")}>
              {opensPublication ? "Continue reading" : isTaskTopic ? "View tasks" : "View questions"} <span aria-hidden="true">↓</span>
            </button>
          </div>
          <div className="inquire-photo-scroll">
            <ol className="inquire-photo-line">
              {articles.map((article, index) => (
                <li key={article.number} className={selected === index ? "is-current" : undefined}>
                  <button type="button" className="inquire-path-card" aria-current={selected === index ? "true" : undefined}
                    aria-label={`Unit ${article.number}, ${article.theme}. ${article.title}`}
                    onPointerEnter={swayReadingPhoto} onClick={() => selectReadingPath(index)}>
                    <img className="inquire-path-cover" src={article.image} alt="" loading="lazy" draggable={false} />
                    <span className="inquire-path-topic">{article.theme === "Family Bonds" ? "Family" : article.theme}</span>
                    <span className="inquire-path-unit">{article.number}</span>
                    <strong className="inquire-path-title">{article.title}</strong>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      </section>}

      <section className={`inquire-workspace${selectedMorePeriod ? " is-more-publication" : ""}`} aria-label={selectedMorePeriod ? "More external reading" : "Inquire Lab workspace"}>
        {selectedMorePeriod && <nav className="inquire-more-navigation" aria-label="More archive navigation">
          {archiveToolbar}
          {yearPeriods.length > 0 && <div className="inquire-more-period-links" aria-label={`${selectedMoreYear}年月份导航`}>
            {yearPeriods.map((periodKey) => <button type="button" className="inquire-more-period-link" key={periodKey}
              aria-current={selectedMorePeriodKey === periodKey ? "date" : undefined}
              onClick={() => openMoreArchive(periodKey)}>{periodKey}</button>)}
          </div>}
        </nav>}
        {selectedMorePeriod && periodTopics.length > 0 && <aside className="inquire-more-periods" aria-label={`${periodLabel}外刊导航`}>
          <p className="eyebrow">{selectedMorePeriodKey}</p>
          <ol>
            {periodTopics.map((topic) => <li key={topic.key} className={selectedJanuaryArticle?.key === topic.key ? "is-current" : undefined}>
              <button type="button" onClick={() => openMoreReading(topic)}>
                <strong>{topic.date}</strong>
                <span>{topic.en}</span>
              </button>
            </li>)}
          </ol>
        </aside>}
        {!selectedMorePeriod && opensPublication && selectedQuestion !== null && (
          <div className="inquire-resource-rail">
            {renderQuestionResources(selectedQuestion)}
          </div>
        )}

        <aside id="inquire-reading" tabIndex={-1} className={`inquire-prompts${opensPublication ? " is-reading-publication" : " is-question-panel"}`} aria-label={opensPublication ? "External reading" : isTaskTopic ? "Tasks" : "Guiding questions"}>
          {opensPublication ? (
            <article id="inquire-publication" tabIndex={-1} className={`inquire-publication${isArchiveOverview ? "" : " is-reading-detail"}${isCommencementStyle ? " is-commencement-style" : ""}`}>
              {!selectedMorePeriod && selectedQuestion !== null && (
                <button type="button" className="inquire-more-back" onClick={() => {
                  setSelectedResource(null);
                  setReadingTarget(`inquire-question-${selectedQuestion + 1}`);
                }}>← BACK TO {isTaskTopic ? "TASKS" : "QUESTIONS"}</button>
              )}
              {isTaylorArticle ? <>
                <p className="eyebrow">EXTERNAL READING · NEW YORK UNIVERSITY</p>
                <h1><a href={selectedResourceData?.url} target="_blank" rel="noreferrer">{taylorCommencementArticle.title}</a></h1>
                <p className="inquire-publication-byline">{taylorCommencementArticle.byline}</p>
                <TaylorVocabularyArticleBody />
              </> : isCommencementArticle ? <>
                <p className="eyebrow">EXTERNAL READING · THE ATLANTIC · EXCERPT</p>
                <h1><a href={selectedResourceData?.url} target="_blank" rel="noreferrer">{commencementArticle.title}</a></h1>
                <p className="inquire-publication-byline">{commencementArticle.byline}</p>
                <p className="inquire-publication-dek">{commencementArticle.dek}</p>
                <BrooksVocabularyArticleBody paragraphs={commencementArticle.paragraphs} />
              </> : isArchiveOverview ? <>
                <h1>{selectedMorePeriodKey ?? selectedMoreYear}</h1>
                <div className="inquire-more-topics" aria-label={`${periodLabel}外刊文章`}>
                  {periodTopics.map((topic) => <button type="button" className="inquire-more-topic" key={topic.key} onClick={() => openMoreReading(topic)}>
                    <small>{topic.en}</small>
                    <time dateTime={topic.date}>{topic.date}</time>
                    <strong>{topic.articleEn}</strong>
                    <em lang="zh-CN">{topic.articleZh}</em>
                  </button>)}
                </div>
              </> : selectedFeatureArticle ? <>
                {selectedMorePeriodKey && <button type="button" className="inquire-more-back" onClick={() => openMoreArchive(selectedMorePeriodKey)}>← {selectedMorePeriodKey}</button>}
                <p className="eyebrow">{selectedFeatureArticle.eyebrow}</p>
                {selectedFeatureArticle !== catLadiesArticle && !selectedJanuaryArticle?.highlightTitle && <>
                  <h1>{publicationSource ? <a href={publicationSource} target="_blank" rel="noreferrer">{selectedFeatureArticle.title}</a> : selectedFeatureArticle.title}</h1>
                  <p className="inquire-publication-byline">{selectedFeatureArticle.byline}</p>
                </>}
                {selectedJanuaryArticle ? <JanuaryExternalArticleBody key={selectedJanuaryArticle.key} article={selectedJanuaryArticle} /> : selectedFeatureArticle === h1bVisaArticle ? <H1BVisaArticleBody article={selectedFeatureArticle} /> : selectedFeatureArticle === chinaClimateLeaderArticle ? <ChinaClimateVocabularyArticleBody /> : selectedFeatureArticle === foxEyeArticle ? <FoxEyeVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === caseAgainstTravelArticle ? <CaseAgainstTravelVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === hanKangArticle ? <HanKangVocabularyArticleBody paragraphs={[selectedFeatureArticle.dek, ...selectedFeatureArticle.paragraphs]} /> : selectedFeatureArticle === orientalismArticle ? <OrientalismVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === livingCityArticle ? <LivingCityArticleBody article={selectedFeatureArticle} /> : selectedFeatureArticle === loveJointArticle ? <LoveJointVocabularyArticleBody /> : selectedFeatureArticle === healthyUnhealthyLoveArticle ? <HealthyLoveVocabularyArticleBody /> : selectedFeatureArticle === gaslightArticle ? <GaslightVocabularyArticleBody /> : selectedFeatureArticle === catLadiesArticle ? <CatLadiesVocabularyArticleBody sourceUrl={publicationSource} /> : selectedFeatureArticle === stereotypesArticle ? <StereotypesVocabularyArticleBody /> : selectedFeatureArticle === diversityArticle ? <DiversityVocabularyArticleBody /> : selectedFeatureArticle === womenLeadersArticle ? <WomenLeadersVocabularyArticleBody /> : selectedFeatureArticle === raiseABullyArticle ? <RaiseABullyVocabularyArticleBody /> : selectedFeatureArticle === parentifiedChildArticle ? <>{selectedFeatureArticle.dek && <p className="inquire-publication-dek">{selectedFeatureArticle.dek}</p>}<ParentifiedChildVocabularyArticleBody /></> : selectedFeatureArticle === dictionaryArticle ? <DictionaryVocabularyArticleBody /> : selectedFeatureArticle === aiMathArticle ? <AiMathVocabularyArticleBody /> : selectedFeatureArticle === carHandlesArticle ? <>{selectedFeatureArticle.dek && <p className="inquire-publication-dek">{selectedFeatureArticle.dek}</p>}<CarHandlesVocabularyArticleBody /></> : selectedFeatureArticle === deepSeekArticle ? <DeepSeekVocabularyArticleBody /> : selectedFeatureArticle === columbiaArticle ? <ColumbiaVocabularyArticleBody /> : selectedFeatureArticle === harvardArticle ? <HarvardVocabularyArticleBody dek={selectedFeatureArticle.dek} /> : <>{selectedFeatureArticle.dek && <p className="inquire-publication-dek">{selectedFeatureArticle.dek}</p>}{selectedFeatureArticle === individualismArticle ? <CrawfordVocabularyArticleBody /> : selectedFeatureArticle === slateArticle ? <SlateVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === readingIsAViceArticle ? <ViceVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === liZiqiArticle ? <LiZiqiVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} /> : selectedFeatureArticle === tokyoArticle ? <TokyoVocabularyArticleBody paragraphs={selectedFeatureArticle.paragraphs} sectionHeadings={selectedFeatureArticle.sectionHeadings} /> : <div className="inquire-publication-body">{selectedFeatureArticle.paragraphs.map((paragraph, paragraphIndex) => selectedFeatureArticle.sectionHeadings?.includes(paragraph)
                  ? <Fragment key={paragraphIndex}><h2 className="inquire-publication-section-title">{paragraph}</h2>{selectedFeatureArticle.paragraphTranslations?.[paragraphIndex] && <details className="supplementary-translation"><summary aria-label="展开或收起本段中文翻译" title="点击 ☞ 查看本段中文翻译"><span aria-hidden="true">☞</span></summary><p lang="zh-CN">{selectedFeatureArticle.paragraphTranslations[paragraphIndex]}</p></details>}</Fragment>
                  : <Fragment key={paragraphIndex}><p className={selectedFeatureArticle.quoteParagraphIndexes?.includes(paragraphIndex) ? "inquire-publication-quote" : undefined}>{paragraph}</p>{selectedFeatureArticle.paragraphTranslations?.[paragraphIndex] && <details className="supplementary-translation"><summary aria-label="展开或收起本段中文翻译" title="点击 ☞ 查看本段中文翻译"><span aria-hidden="true">☞</span></summary><p lang="zh-CN">{selectedFeatureArticle.paragraphTranslations[paragraphIndex]}</p></details>}</Fragment>)}</div>}</>}
              </> : <>
                <p className="eyebrow">EXTERNAL READING</p>
                <h1>{selectedResourceData?.url ? <a href={selectedResourceData.url} target="_blank" rel="noreferrer">{selectedResourceData.title}</a> : selectedResourceData?.title}</h1>
                <p className="inquire-publication-byline">{selectedResourceData?.source}</p>
              </>}
            </article>
          ) : <>
            <div className="inquire-question-deck">
              {questions.map((question, index) => {
                const relativeIndex = (index - frontQuestionIndex + questions.length) % questions.length;
                const position = relativeIndex === 0 ? "front" : relativeIndex === 1 ? "right" : "left";
                return (
                  <button type="button" key={question.en} id={`inquire-question-${index + 1}`}
                    className="inquire-question" data-position={position}
                    aria-expanded={selectedQuestion === index} aria-controls={`inquire-resources-${index + 1}`}
                    onKeyDown={(event) => {
                      if (position !== "front" || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
                      const copy = event.currentTarget.querySelector(".inquire-question-copy");
                      if (!copy) return;
                      const step = event.key === "ArrowDown" ? 32 : -32;
                      const last = copy.scrollHeight - copy.clientHeight;
                      const next = Math.max(0, Math.min(last, copy.scrollTop + step));
                      if (next !== copy.scrollTop) {
                        event.preventDefault();
                        copy.scrollTo({ top: next, behavior: "instant" });
                      }
                    }}
                    onClick={() => {
                      setFrontQuestion(index);
                      setSelectedQuestion(selectedQuestion === index ? null : index);
                      setSelectedResource(null);
                    }}>
                    <span className="inquire-question-number">{String(index + 1).padStart(2, "0")}</span>
                    <div className="inquire-question-copy">
                      <h2>{question.en}</h2>
                      <p className="inquire-question-translation" lang="zh-CN">{question.zh}</p>
                      {question.details && <ul className="inquire-task-details">{question.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>}
                    </div>
                    <span className="inquire-question-toggle" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div className="inquire-deck-readings">
              {questions.map((question, index) => <Fragment key={question.en}>{renderQuestionResources(index, selectedQuestion !== index)}</Fragment>)}
            </div>
          </>}
        </aside>
      </section>

    </main>
  );
}

const januaryVocabularyZhByArticle: Record<string, Record<string, string>> = {
  jan0104: { cryptic: "神秘的；晦涩难懂的", logline: "（影视）剧情梗概；宣传语", expository: "说明性的；阐释性的", elaborate: "详细说明；详述", epic: "史诗般的；宏大的", poignant: "令人心酸的；沉痛的", spawn: "引发；催生", franchise: "特许经营系列；系列品牌", inhabit: "居住于；存在于", reboot: "重启；重新启动", staunchly: "坚定地；坚决地", permeate: "渗透；遍及", morbid: "病态的；对死亡感兴趣的", evade: "逃避；躲避" },
  jan0106: { cap: "达到上限；限制", aggressive: "激进的；雄心勃勃的", acquire: "收购；获得", "general-purpose": "通用的；多用途的", execute: "执行；实施", scoop: "抢先获得；搜罗", accelerate: "加速；促进", token: "（计算机）词元；令牌", integrate: "整合；融入", automation: "自动化", enterprise: "企业；公司" },
  jan0107: { resolve: "解决；决定", tactically: "在战术上；策略性地", extract: "提取；使脱离", embassy: "大使馆", herald: "预示；宣布", amid: "在……之中；在……期间", legality: "合法性", rationale: "理由；理论依据", clandestine: "秘密的；暗中的", "narco-terrorist": "毒品恐怖分子", intelligence: "情报；情报信息", anonymity: "匿名；不具名", trafficking: "贩运；非法交易", congressional: "国会的" },
  jan0108: { emulate: "仿效；努力赶上", exemplary: "模范的；可作榜样的", pinnacle: "顶峰；顶点", sew: "缝制；缝合", conformist: "墨守成规的人；循规蹈矩的", benevolent: "仁慈的；行善的", retreat: "退回；撤退", praiseworthy: "值得称赞的" },
  jan0109: { optimal: "最佳的；最优的", civilian: "平民；文职人员", personnel: "人员；职员", unseasonably: "反常地；不合时令地", pathway: "途径；路径", whereabouts: "下落；行踪", patio: "露台；庭院", operator: "操作人员；特工", cabinet: "内阁", aide: "助手；副官", whisk: "迅速带走；快速移动", swath: "长条区域；大片", fortify: "加固；加强防御", shroud: "遮蔽；笼罩" },
  jan0112: { scrutiny: "仔细审查；细查", memo: "备忘录", fatal: "致命的", imminent: "迫在眉睫的；即将发生的", deportation: "驱逐出境", undocumented: "无合法证件的", subsidiary: "附属的；子公司的", encompass: "包含；涵盖", detain: "拘留；扣押", harassment: "骚扰；侵扰", leniency: "宽大；仁慈", "non-partisan": "无党派的", hindsight: "事后之见" },
  jan0113: { misconception: "误解；错误看法", cortex: "大脑皮层", deficit: "缺陷；不足", hyperactivity: "活动过度；多动", disciplined: "自律的；训练有素的", lid: "盖子；限制", dopamine: "多巴胺", executive: "执行的；行政的", underlying: "潜在的；根本的", norepinephrine: "去甲肾上腺素" },
  jan0114: { oust: "驱逐；罢黜", setback: "挫折；阻碍", crude: "原油；粗制的", creditor: "债权人", sanction: "制裁；批准", forge: "建立；伪造", recalibrate: "重新调整；重新校准", ironclad: "牢不可破的；坚固的", template: "模板；范例", breakaway: "脱离的；分离的", top: "超过；高于", upgrade: "提升；升级", lender: "贷款方；出借人" },
  jan0115: { trove: "宝库；大量珍贵物品", licensed: "获官方许可的", animated: "动画的；活跃的", franchise: "特许经营系列", hit: "热门作品；成功之作", scramble: "争抢；仓促完成", underway: "正在进行的", mural: "壁画", agility: "敏捷性；灵活性", avatar: "化身；虚拟形象", supercharge: "使更强大；增强", consolidate: "合并；巩固", premium: "高端的；优质的", portfolio: "作品集；产品组合" },
  jan0116: { cripple: "严重损害；削弱", buffer: "缓冲；缓冲物", plunder: "掠夺；抢劫", consultancy: "咨询公司", rivalry: "竞争；对抗", address: "处理；应对", revive: "恢复；重新振兴", hostile: "敌对的；怀有敌意的", incursion: "入侵；侵犯", heighten: "加剧；提高", wobble: "摇摆；动摇", havoc: "严重破坏；混乱", aggression: "侵略；敌对行为" },
  jan0119: { assertion: "断言；主张", "dog-eat-dog": "竞争残酷的；损人利己的", governing: "统治的；治理的", bluster: "虚张声势；咄咄逼人", monologue: "独白；长篇讲话", vicious: "恶毒的；残酷的", converge: "汇聚；趋于一致", portray: "描绘；刻画", dominate: "支配；控制", bully: "恐吓；欺凌", toothless: "无权威的；不起作用的" },
  jan0120: { enlist: "争取（帮助、支持）", bin: "储物箱；垃圾箱", stack: "整齐堆放；一摞", fib: "说小谎" },
  jan0121: { obsess: "使痴迷；使念念不忘", harshness: "严酷；严厉", malaise: "不适；萎靡不振；隐忧", perilous: "危险的；充满风险的", combatant: "参战者；战斗人员", morgue: "太平间；停尸房", eliminate: "消除；淘汰", migrate: "迁徙；转移", agitprop: "宣传鼓动；政治宣传", cast: "把……描绘成", shorthand: "速记；简略说法", resonate: "引起共鸣", edgy: "前卫刺激的；尖锐的" },
  jan0122: { unfold: "逐渐发生；展开", crackdown: "严厉打击；镇压", spark: "引发；触发", ammunition: "弹药；军火", custody: "拘留；监护权", intervene: "介入；干预", degrade: "使恶化；降低", compound: "加重；使恶化", bazaar: "集市；市场", project: "投射；规划；项目", conduct: "开展；实施；举止", precedent: "先例", momentum: "势头；动力" },
  jan0123: { fade: "逐渐消失；褪色", aphorism: "格言；警句", partially: "部分地；不完全地", exempt: "免除；豁免", asymmetrically: "不对称地；不均衡地", accommodate: "迁就；容纳", rigour: "严谨；严格", compliance: "顺从；遵守", greengrocer: "果蔬商；果蔬店店主", rupture: "破裂；决裂", persist: "继续存在；坚持", ritual: "仪式；例行公事", coercion: "胁迫；强制", illusion: "幻觉；错觉" },
  jan0126: { novella: "中篇小说", exploitation: "利用；开发；开采", grime: "污垢；积垢", "ripple effect": "连锁反应", relish: "享受；乐于", expendable: "可牺牲的；可消耗的", heady: "令人陶醉的；令人激动的", enchant: "使陶醉；使着迷", surreal: "超现实的；梦幻般的", trestle: "支架；栈桥", redemption: "救赎；拯救", intricately: "错综复杂地", "up-close": "近距离地；在近处" },
  jan0127: { surplus: "盈余；过剩", tropical: "热带的", lure: "吸引；诱惑", importer: "进口商", signal: "表明；标志", tariff: "关税", dairy: "乳制品；奶牛场", vow: "发誓；郑重宣布", dogma: "教条；信条", trumpet: "大力宣传；吹捧", safeguard: "保护；防护措施", unrivaled: "无与伦比的", alter: "改变；修改", gargantuan: "巨大无比的" },
  jan0128: { verifiable: "可验证的", signature: "标志性的；签名的", spontaneously: "自发地；自然地", "fed up": "厌烦；受够了", gullibility: "轻信；易受骗", materialize: "实现；发生", breakout: "一炮走红的；突破性的", malicious: "恶意的；恶毒的", egregious: "极坏的；令人震惊的", credential: "凭据；身份认证信息" },
  jan0129: { fawn: "讨好；奉承", spontaneously: "自发地；不由自主地", epidemic: "（问题的）泛滥；流行", combust: "燃烧；点燃", reclaim: "收回；重新获得", dedication: "献词；奉献；投入", detached: "冷漠的；超然的", "stand-offish": "冷淡的；疏远的", blazing: "极其强烈的；怒不可遏的", resentment: "怨恨；不满", volatile: "易变的；不稳定的", ruminate: "反复思考；沉思", patronise: "以高人一等的态度对待", articulate: "清晰表达；阐明" },
  jan0130: { purge: "清洗；清除异己", spur: "激励；刺激", succession: "继任；继承", probe: "探查；深入调查", watcher: "观察者；观察家", ally: "盟友；支持者", stunning: "令人震惊的；极不寻常的", implication: "可能的影响；含义", turmoil: "混乱；动荡", sworn: "宣誓的；不共戴天的", sibling: "兄弟姐妹", oust: "罢免；驱逐", downfall: "垮台；衰败", stark: "严酷的；赤裸裸的" },
};

const januaryOptionMeanings: Record<string, readonly string[]> = {
  nov1120: ["称重量", "权衡；考虑", "使心情沉重", "对……不利"],
  nov1123: ["叙述；描述", "考虑到", "银行账户", "由于"],
  nov1124: ["照射；照到", "突然发生；袭来", "使想到；给人以印象", "弹奏（和弦）"],
  nov1125: ["引发讨论", "迸出火花；燃起", "引燃火灾", "电火花"],
  nov1126: ["循环；流动", "传阅；分发", "在人群中走动", "流通"],
  nov1127: ["突然晕倒", "（价格）暴跌", "倒塌", "垮台；崩溃"],
  jan0104: ["密谋；阴谋", "一小块土地", "小说情节", "菜地；地块"],
  jan0106: ["刮去鳞片", "给牙齿洁治", "攀登；爬上", "扩大（生产规模）"],
  jan0107: ["病情危重的", "至关重要的", "批判性的；分析性的", "批评；指责"],
  jan0108: ["退回到", "（价格）回落", "撤退", "退潮"],
  jan0109: ["抚养权", "监护权；抚养权", "共同监护权", "警方羁押"],
  jan0112: ["代理者；促进者", "清洁剂", "特工；探员", "经纪人"],
  jan0113: ["缺陷；不足", "贸易逆差", "落后分数", "亏损"],
  jan0114: ["曝光；公众关注", "海外风险敞口", "暴露于阳光", "接触；了解"],
  jan0115: ["直线式的", "线性关系", "线性叙事", "线性电视渠道"],
  jan0116: ["缓冲器", "老家伙", "缓冲区；缓冲存储", "缓冲储备"],
  jan0119: ["与……衔接", "（骨骼）连接", "清晰发音；表达", "清晰阐述"],
  jan0120: ["一段楼梯", "逃离", "长途航班途中", "航班"],
  jan0121: ["消灭；清除", "消除（需要）", "淘汰", "排除（嫌疑）"],
  jan0122: ["带领参观", "指挥；演奏", "开展（行动）", "举止；行事"],
  jan0123: ["容纳（博物馆）", "容纳乘客", "迁就媒体", "迁就；适应（意见）"],
  jan0126: ["提交（账目）", "演奏；呈现", "使……无法通行", "渲染（图像）"],
  jan0127: ["摒弃旧习惯", "将飞机迫降在水面", "逃课", "挖沟；开沟"],
  jan0128: ["房地产经纪人", "清洁剂", "特工", "人工智能体"],
  jan0129: ["奉献；投入", "题词；献词", "全心投入", "献礼；落成典礼"],
  jan0130: ["宣誓效忠的盟友", "死敌", "世代死敌", "不共戴天的竞争对手"],
};

const januaryVocabularyEnglishByArticle: Record<string, Record<string, string>> = {
  jan0107: {
    resolve: "To find a solution to a problem or make a firm decision.",
    tactically: "In a way that relates to a particular strategy or plan.",
    extract: "To remove or obtain something from a source.",
    embassy: "The official offices and residence of an ambassador.",
    herald: "To announce or signal that something is coming.",
    amid: "In the middle of or surrounded by something.",
    legality: "The quality or condition of being lawful.",
    rationale: "The underlying reason or explanation for an action or idea.",
    clandestine: "Kept secret; done secretly, especially because it is unauthorized.",
    "narco-terrorist": "A person who uses drug trafficking to support terrorist activity.",
    intelligence: "Information gathered about an enemy, place, or situation.",
    anonymity: "The condition of being unknown or not identified by name.",
    trafficking: "The illegal trade or movement of people or goods.",
    congressional: "Relating to a national legislature or Congress."
  },
  jan0108: {
    emulate: "To imitate or copy someone or something, usually as a model.",
    exemplary: "Serving as an excellent example of a quality or behavior.",
    pinnacle: "The highest point or most successful stage of something.",
    sew: "To join or repair pieces of fabric with a needle and thread.",
    conformist: "A person who follows established customs or opinions.",
    benevolent: "Kind, generous, and concerned with other people's welfare.",
    retreat: "To move back or withdraw from a place or situation.",
    praiseworthy: "Deserving approval, admiration, or praise."
  }
};

const januaryVocabularyIpaByArticle: Record<string, Record<string, string>> = {
  jan0106: { cap: "/kæp/", aggressive: "/əˈɡresɪv/", acquire: "/əˈkwaɪər/", "general-purpose": "/ˌdʒenərəl ˈpɜːrpəs/", execute: "/ˈeksɪkjuːt/", scoop: "/skuːp/", accelerate: "/əkˈseləreɪt/", token: "/ˈtoʊkən/", integrate: "/ˈɪntəɡreɪt/", automation: "/ˌɔːtəˈmeɪʃən/", enterprise: "/ˈentərpraɪz/" },
  jan0107: { resolve: "/rɪˈzɑːlv/", tactically: "/ˈtæktɪkli/", extract: "/ɪkˈstrækt/", embassy: "/ˈembəsi/", herald: "/ˈherəld/", amid: "/əˈmɪd/", legality: "/lɪˈɡæləti/", rationale: "/ˌræʃəˈnæl/", clandestine: "/klænˈdestɪn/", "narco-terrorist": "/ˌnɑːrkoʊ ˈterərɪst/", intelligence: "/ɪnˈtelɪdʒəns/", anonymity: "/ˌænəˈnɪməti/", trafficking: "/ˈtræfɪkɪŋ/", congressional: "/kənˈɡreʃənəl/" },
  jan0108: { emulate: "/ˈemjuleɪt/", exemplary: "/ɪɡˈzempləri/", pinnacle: "/ˈpɪnəkəl/", sew: "/soʊ/", conformist: "/kənˈfɔːrmɪst/", benevolent: "/bəˈnevələnt/", retreat: "/rɪˈtriːt/", praiseworthy: "/ˈpreɪzwɜːrði/" }
};

function vocabularySurfacePattern(form: string) {
  const escaped = form.replace(/[.*+?^${}()|[\[\]\\]/g, "\\$&")
    .replace(/['’‘]/g, "['’‘]")
    .replace(/[-‐‑–]/g, "[-‐‑–]")
    .replace(/\s+/g, "\\s+");
  if (!/^\p{L}[\p{L}'’‘‐‑–-]*$/u.test(form)) return escaped;
  const variants = new Set([escaped]);
  if (form.endsWith("y")) variants.add(`${escaped.slice(0, -1)}(?:ies|ied)`);
  variants.add(`${escaped}(?:s|es|ed|ing|ly)`);
  if (form.endsWith("e")) variants.add(`${escaped.slice(0, -1)}(?:ed|ing)`);
  if (/[bcdfghjklmnpqrstvwxyz]$/i.test(form)) variants.add(`${escaped}${form.slice(-1)}(?:ed|ing)`);
  return `(?:${Array.from(variants).join("|")})`;
}

function renderExerciseUnderlines(text: string, marked: readonly string[]) {
  const marks = marked.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(\\b(?:${marks.join("|")})\\b)`, "gi");
  const remaining = new Set(marked.map((word) => word.toLowerCase()));
  return text.split(pattern).map((part, index) =>
    index % 2 && remaining.delete(part.toLowerCase()) ? <u key={index}>{part}</u> : part
  );
}

function JanuaryExternalArticleBody({ article }: { article: JanuaryMoreArticle }) {
  const terms: VocabularyNoteTerm[] = [...article.vocabulary].sort((a, b) => b.form.length - a.form.length).map((term, index) => ({
    key: `${article.key.replace(/[^A-Za-z0-9_$]/g, "_")}_${index}`,
    pattern: vocabularySurfacePattern(term.form),
    label: term.headword ?? term.form,
    pos: term.pos,
    ipa: term.ipa || januaryVocabularyIpaByArticle[article.key]?.[term.form] || "",
    definition: term.definition || januaryVocabularyEnglishByArticle[article.key]?.[term.form] || "",
    zh: term.zh || januaryVocabularyZhByArticle[article.key]?.[term.form] || term.meaning,
  }));
  return <div className="more-external-article">
    <VocabularyArticleBody
      paragraphs={article.paragraphs}
      paragraphTranslations={article.paragraphTranslations}
      sectionHeadings={article.sectionHeadings}
      terms={terms}
      heading={article.highlightTitle ? { title: article.title, byline: article.byline, sourceUrl: article.url, highlightTitle: true } : undefined}
      idPrefix={`${article.key}-note`}
      unicodeWordBoundaries
    />
    <section className="january-exercises" aria-labelledby={`${article.key}-exercises-title`}>
      <hr />
      <h2 id={`${article.key}-exercises-title`}>Exercises</h2>
      <section className="january-exercises-question">
        <h3>1. Vocabulary in Context</h3>
        {article.exerciseVocabularyPrompts.map((prompt, index) => <p key={`${article.key}-vocab-${index}`}><AnswerBlank answer={article.answerVocabularyList[index]} label={`第 1 题第 ${index + 1} 空答案`} />: {prompt}</p>)}
      </section>
      <section className="january-exercises-question" data-choice-question>
        <h3>2. Word Meaning in Context</h3>
        <p>{renderExerciseUnderlines(article.exerciseChoicePrompt, article.exerciseChoiceMarked)} <AnswerBlank answer={article.answerChoice} label="第 2 题答案" variant="choice" /></p>
        {article.exerciseOptions.length > 0 && <ol className="january-exercise-options" type="A">{article.exerciseOptions.map((option, optionIndex) => {
          const optionMeaning = option.zh || januaryOptionMeanings[article.key]?.[optionIndex];
          return <li key={option.label}>{renderExerciseUnderlines(option.text, option.marked)}{optionMeaning && <span className="january-option-meaning" lang="zh-CN">（{optionMeaning}）</span>}</li>;
        })}</ol>}
      </section>
      <section className="january-exercises-question">
        <h3>3. Translate into English</h3>
        <p lang="zh-CN">{article.exerciseTranslationPrompt}</p>
        <AnswerBlank variant="translation" label="第 3 题参考译文" answer={article.answerTranslation} />
      </section>
    </section>
  </div>;
}

function SimplePage({ view, onNavigate, onHome }: { view: Exclude<View, "library" | "reading">; onNavigate: (view: View) => void; onHome: () => void }) {
  const writingEntry = useContext(WritingEntry);
  const [selectedCard, setSelectedCard] = useState<number | null>(writingEntry?.index ?? null);
  const [showSample, setShowSample] = useState(writingEntry?.sample ?? false);
  const navigateFromPage = (destination: View) => {
    setSelectedCard(null);
    setShowSample(false);
    onNavigate(destination);
  };
  const content = useMemo(() => ({
    guide: { kicker: "HOW TO READ", title: "Read first.\nAsk second.", body: ["Choose a text", "Read without analysis", "Follow the margins", "Reveal what you need", "Go deeper"] },
    index: { kicker: "TEN WRITING PROMPTS", title: "Writing Tasks", body: [] },
    about: { kicker: "ABOUT THE ARCHIVE", title: "Attention is\na form of inquiry.", body: ["This archive treats close reading as a sequence of choices. The page begins quietly; vocabulary, syntax, rhetoric, and context appear only when the reader asks."] },
  }[view]), [view]);

  if (view === "index" && selectedCard !== null) {
    const article = articles[selectedCard];
    const card = writingTaskCards[selectedCard];
    const answer = writingSampleAnswers[selectedCard];
    const answerTranslation = writingSampleTranslations[selectedCard];
    const wordCount = [answer.introduction, ...answer.body.flatMap(paragraph => writingSteps.map(step => paragraph[step])), answer.conclusion].join(" ").trim().split(/\s+/).length;
    return (
      <main className="simple-page writing-task-page" data-sample={showSample}>
        <Header view={view} onNavigate={navigateFromPage} onHome={onHome} />
        <section className="writing-task-view" aria-label={article.title}>
          <a className="writing-task-back" href="/writing-tasks">← All writing tasks</a>
          {!showSample && <a className="writing-task-open-sample" href={writingTaskUrl(article.number, true)}>Read sample answer →</a>}
          {showSample ? (
            <article className="writing-sample" data-reading-layout aria-labelledby="writing-sample-title">
              <div className="writing-sample-topline">
                <div>
                  <p className="writing-sample-kicker">MODEL ANSWER · {wordCount} WORDS</p>
                  <h2 id="writing-sample-title">{"title" in card ? card.title : article.title}</h2>
                </div>
                <a className="writing-sample-switch" href={writingTaskUrl(article.number)}>← View question</a>
              </div>
              <p className="writing-sample-intro-guide">Click an English sentence to see its Chinese translation.</p>
              <h3 className="writing-reading-section-label">Introduction</h3>
              <WritingReadingParagraph className="writing-sample-intro" parts={[{ english: answer.introduction, chinese: answerTranslation.introduction }]} highlights={writingThesisHighlights[article.number] ?? answer.anchors} />
              <WritingArgumentCards anchors={answer.anchors} />
              {answer.body.map((paragraph, index) => {
                const isConcession = paragraph.role === "concession";
                const argument = isConcession ? undefined
                  : answer.body.slice(0, index + 1).filter(item => item.role !== "concession").length;
                const translations = answerTranslation.body[index];
                const exercise = paragraph.practiceElement;
                const label = writingStepLabels[exercise];
                const parts = writingSteps.map(step => ({
                  step,
                  english: paragraph[step],
                  chinese: translations[step],
                  citations: paragraph.citations?.[step]?.flatMap(({ source, label, passage }) => {
                    const base = source === "inquire" ? answer.inquireSource?.url : `/?open=reading&article=${article.number}`;
                    if (!base) return [];
                    return [{ label, href: passage ? `${base}#:~:text=${encodeURIComponent(passage)}` : base }];
                  }),
                }));
                const model = parts[writingSteps.indexOf(exercise)];

                return (
                  <div className={`writing-reading-body ${isConcession ? "writing-reading-counterpoint" : `argument-${argument}`}`} key={index}>
                    {isConcession && <h3 className="writing-reading-section-label">Counterpoint{paragraph.heading && ` · ${paragraph.heading}`}</h3>}
                    <WritingReadingParagraph
                      className="writing-sample-paragraph-copy"
                      parts={parts.map(part => ({ ...part, practice: part.step === exercise ? `Write your own ${label.toLowerCase()} sentence for body paragraph ${index + 1}` : undefined }))}
                      argument={argument}
                    />
                    <details className="writing-reading-practice">
                      <summary>Model sentence · {label}</summary>
                      <WritingReadingParagraph className="writing-sample-paragraph-copy" parts={[model]} argument={argument} />
                    </details>
                  </div>
                );
              })}
              <section className="writing-reading-conclusion">
                <h3 className="writing-reading-section-label">Conclusion</h3>
                <WritingReadingParagraph className="writing-sample-paragraph-copy" parts={[{ english: answer.conclusion, chinese: answerTranslation.conclusion }]} />
              </section>
              <aside className="writing-sample-reading-link">
                <h3>Reading references</h3>
                <WritingReadingParagraph className="writing-reading-source-note" parts={[{ english: answer.readingConnection, chinese: answerTranslation.readingConnection }]} />
                <ul>
                  <li><a href={`/?open=reading&article=${article.number}`}>{article.author === "Author forthcoming" ? article.title : `${article.author} · ${article.title}`} ↗</a></li>
                  {answer.inquireSource && <li><a href={answer.inquireSource.url} target="_blank" rel="noopener noreferrer">{answer.inquireSource.label} ↗</a></li>}
                </ul>
              </aside>
              {"title" in card ? (
                <details className="writing-sample-sources">
                  <summary>Brainstorming · 审题与写作框架</summary>
                  <p>Keywords · marriage, love, money<br />Micro-keywords · in an uncertain world</p>
                  <p>审题 · 题目问的是择偶时该把什么放在首位。为什么经济不确定性会让人更看重金钱？这足以让金钱成为结婚的首要理由吗？</p>
                  <p>立场 · 爱是婚姻的首要基础，但无视经济现实是不负责任的，也会削弱关系。</p>
                  <p>1 · Introduction（3 句）<br />背景 → 概括双方观点 → 表明立场<br />As for me, although …, I support …</p>
                  <p>2 · Financial security（6 句）<br />[💡当下财务考量—未来风险评估]<br />住房、交通和日常开支 → 疾病、失业与意外。还可以从保险、育儿和养老规划切入。</p>
                  <p>3 · Marrying for love（6 句）<br />[💡个人—家庭层面]<br />理解、接纳与归属感 → 在相处中学会耐心与体谅，让孩子也学会关爱他人。</p>
                  <p>两个主体段各用六句展开。主题句预告两点 → 解释第一点 → 举例 → 解释第二点 → 举例 → 回扣主题。</p>
                  <p>4 · Conclusion（2 句）<br />总结金钱的作用与局限 → 从夫妻、子女延伸到社会。</p>
                </details>
              ) : (<p className="writing-sample-sources">Written for this study card. <a href={answer.sampleSource.url} target="_blank" rel="noopener noreferrer">Compare a published sample ↗</a> <a href={card.url} target="_blank" rel="noopener noreferrer">Question source ↗</a></p>)}
              <a className="writing-sample-switch writing-sample-bottom-switch" href={writingTaskUrl(article.number)}>← View question</a>
            </article>
          ) : (
            <>
              <a className="writing-task-question-button" href={writingTaskUrl(article.number, true)} aria-label={`Read sample answer for ${article.title}`}>
                <img className="writing-task-image" src={card.image} alt={`Writing Task 2 study card ${article.number} for ${article.title}`} />
              </a>
              {"title" in card ? <p className="writing-task-source">{card.source} · <a href={writingTaskUrl(article.number, true)}>{card.title} →</a></p> : (<p className="writing-task-source">Question paraphrased for study · <a href={card.url} target="_blank" rel="noopener noreferrer">View source: {card.source} ↗</a></p>)}
            </>
          )}
        </section>

      </main>
    );
  }

  if (view === "index") {
    return (
      <main className="simple-page writing-gallery-page">
        <Header view={view} onNavigate={navigateFromPage} onHome={onHome} />
        <WritingGallery articles={articles} />
      </main>
    );
  }

  return (
    <main className="simple-page">
      <Header view={view} onNavigate={navigateFromPage} onHome={onHome} />
      <section className="simple-intro">
        <p className="eyebrow">{content.kicker}</p>
        <h1>{content.title.split("\n").map((line) => <span key={line}>{line}<br /></span>)}</h1>
      </section>
      {view === "guide" ? (
        <ol className="guide-list">
          {content.body.map((item, index) => <li key={item}><span>0{index + 1}</span><strong>{item}</strong><p>{["Explore the curved library and bring one text to the center.", "Let the language arrive before the explanation.", "Handwritten prompts mark places worth noticing.", "Open vocabulary, syntax, rhetoric, or context one at a time.", "Technical analysis waits until you explicitly request it."][index]}</p></li>)}
        </ol>
      ) : <p className="about-copy">{content.body[0]}</p>}

    </main>
  );
}

function ReadingPage({ article, index, showMuckRakeIntro, onOpenMuckRakeIntro, onDismissMuckRakeIntro, onBack, onPrevious, onNext }: { article: Article; index: number; showMuckRakeIntro: boolean; onOpenMuckRakeIntro: () => void; onDismissMuckRakeIntro: () => void; onBack: () => void; onPrevious?: () => void; onNext?: () => void }) {
  const [panel, setPanel] = useState<"education" | "syntax" | "irony" | "why" | null>(null);
  const [syntaxLevel, setSyntaxLevel] = useState(1);
  const [notesOpen, setNotesOpen] = useState(false);
  const [analysisMode, setAnalysisMode] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [clozeOpen, setClozeOpen] = useState(false);
  const [authorProfileOpen, setAuthorProfileOpen] = useState(false);
  const authorProfileAvailable = hasAuthorProfile(article.number);
  const clozeReturnScroll = useRef(0);
  const [vocabularyTarget, setVocabularyTarget] = useState<VocabularyTarget | undefined>();
  const readingWordJump = useRef<string | null>(null);
  useEffect(() => {
    const readLocation = () => {
      const url = new URL(window.location.href);
      const hash = url.hash.slice(1);
      if (hash.startsWith("text-word-")) readingWordJump.current = hash;
      setNotesOpen(url.searchParams.get("panel") === "mindmap" && url.searchParams.get("article") === article.number);
    };
    readLocation();
    window.addEventListener("popstate", readLocation);
    return () => window.removeEventListener("popstate", readLocation);
  }, [article.number]);
  useEffect(() => {
    if (analysisMode || notesOpen || quizOpen || readingWordJump.current === null) return;
    const word = document.getElementById(readingWordJump.current);
    readingWordJump.current = null;
    if (!word) return;
    word.focus({ preventScroll: true });
    word.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  }, [analysisMode, notesOpen, quizOpen]);
  const jumpToReadingWord = (id: string) => {
    readingWordJump.current = id;
    window.history.replaceState(window.history.state, "", readingWordHref(article.number, id));
    setVocabularyTarget(undefined);
    setAnalysisMode(false);
  };
  const showMindmap = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("open", "reading");
    url.searchParams.set("article", article.number);
    url.searchParams.set("panel", "mindmap");
    url.hash = "";
    window.history.pushState({ ...window.history.state, readingMindmap: article.number }, "", url);
    setAnalysisMode(false);
    setQuizOpen(false);
    setNotesOpen(true);
  };
  const closeMindmap = () => {
    if (window.history.state?.readingMindmap === article.number) window.history.back();
    else {
      const url = new URL(window.location.href);
      url.searchParams.delete("panel");
      window.history.replaceState(window.history.state, "", url);
    }
    setNotesOpen(false);
    window.requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".reading-nav-mindmap")?.focus({ preventScroll: true }));
  };
  const navigation = (active: "text" | "analysis" | "quizzes") => <nav className="reading-nav" aria-label="Article navigation">
    <button onClick={onBack}>← Library</button>
    <a className={`reading-nav-tab${active === "text" ? " is-active" : ""}`} href="#text" aria-current={active === "text" ? "location" : undefined} onClick={() => { setAnalysisMode(false); setQuizOpen(false); setNotesOpen(false); setVocabularyTarget(undefined); }}>Text</a>
    <button className={`reading-nav-tab${active === "analysis" ? " is-active" : ""}`} onClick={() => { if (!analysisMode) setVocabularyTarget(undefined); setQuizOpen(false); setAnalysisMode(true); setNotesOpen(false); }}>Analysis</button>
    <button className={`reading-nav-tab${active === "quizzes" ? " is-active" : ""}`} onClick={() => { setAnalysisMode(false); setQuizOpen(true); setNotesOpen(false); }}>Quizzes</button>
    <button className="reading-nav-tab reading-nav-mindmap" onClick={showMindmap}>Mindmap</button>
    <span className="reading-nav-count">{article.number} / 10</span>
    {onPrevious && <button className="reading-nav-previous" onClick={() => { setVocabularyTarget(undefined); onPrevious(); }} aria-label="Previous article">← Previous</button>}
    {onNext && <button onClick={() => { setVocabularyTarget(undefined); onNext(); }} aria-label="Next article">Next →</button>}
  </nav>;
  if (clozeOpen && index <= 9) {
    const onClozeBack = () => { setClozeOpen(false); window.requestAnimationFrame(() => window.scrollTo(0, clozeReturnScroll.current)); };
    return index === 0 ? <ArticleOneCloze onBack={onClozeBack} /> : <ArticleClozeExercise key={article.number} articleId={article.number} onBack={onClozeBack} />;
  }
  if (notesOpen) {
    return <ArticleMindmap articleId={article.number} title={article.title} onClose={closeMindmap} />;
  }

  if (analysisMode && index <= 9) {
    return <div className="article-learning-shell">{navigation("analysis")}<SentenceStudio key={article.number} articleId={article.number} initialVocabulary={vocabularyTarget} onJumpToText={jumpToReadingWord} onExit={() => { setAnalysisMode(false); setVocabularyTarget(undefined); }} /></div>;
  }

  if (quizOpen) {
    if (index === 0) return <ArticleOneQuiz onBack={() => setQuizOpen(false)} articleId={article.number} />;
    const suppliedQuiz = [...articles02to05QuizData, ...articles06to10QuizData].find((item) => item.articleNumber === article.number);
    if (suppliedQuiz) return <ArticleOneQuiz key={article.number} onBack={() => setQuizOpen(false)} articleId={article.number} categories={[...suppliedQuiz.categories]} unitLabel={suppliedQuiz.unitLabel} articleTitle={suppliedQuiz.articleTitle} />;
    return <div className="article-learning-shell">{navigation("quizzes")}<QuizWorkspace article={article} onExit={() => setQuizOpen(false)} /></div>;
  }

  if (index === 0 && showMuckRakeIntro) {
    return <MuckRakeIntro onBack={onBack} onReadText={onDismissMuckRakeIntro} />;
  }

  if (authorProfileOpen && authorProfileAvailable) {
    return <AuthorProfilePage articleId={article.number} onBackToText={() => { setAuthorProfileOpen(false); window.requestAnimationFrame(() => window.scrollTo(0, 0)); }} />;
  }

  return (
    <main className="reading-page">
      {navigation("text")}
      <header className="article-header">
        <p className="eyebrow">TEXT {article.number} · {article.theme}</p>
        <h1>{index >= 5 && getLesson(article.number) ? <LessonVocabularyTitle articleId={article.number} text={article.title} onSelect={(target) => { setVocabularyTarget(target); setAnalysisMode(true); window.scrollTo(0, 0); }}/> : article.title}</h1>
        {index === 0 ? (
          <button
            type="button"
            className="article-author-intro-trigger"
            onClick={onOpenMuckRakeIntro}
            aria-label="Open the Lincoln Steffens author introduction"
          >
            {article.author}
          </button>
        ) : authorProfileAvailable ? (
          <button
            type="button"
            className="article-author-intro-trigger"
            onClick={() => { setAuthorProfileOpen(true); window.scrollTo(0, 0); }}
            aria-label={`Open the ${article.author} author introduction`}
          >
            {article.author}
          </button>
        ) : <p>{article.author}</p>}
      </header>

      {index >= 2 && index <= 9 ? (
        <article id="text" className="reading-column"><div className="audio-dock"><span>LISTEN TO THE READING</span><audio controls preload="metadata" src={suppliedAudio[index]} /></div><div className="article-cloze-entry"><p className="chapter-label">THE ORIGINAL TEXT · READ FIRST</p><button type="button" className="article-cloze-trigger" aria-label="Open a 20-gap vocabulary exercise for this text" title="20-gap word-family exercise" onClick={() => { clozeReturnScroll.current = window.scrollY; setClozeOpen(true); window.scrollTo(0, 0); }}>☺︎</button></div>{(article.number === "03" || article.number === "04" || article.number === "05" || article.number === "06" || article.number === "07" || article.number === "08" || article.number === "09" || article.number === "10") ? <ArticleSyntaxReading articleId={article.number} paragraphs={fullArticleParagraphs[index]} onSelect={(target) => { setVocabularyTarget(target); setAnalysisMode(true); window.scrollTo(0, 0); }}/> : (<div className="original-text">{fullArticleParagraphs[index].map((paragraph, paragraphIndex) => <p className={`prose${paragraphIndex === 0 && canUseEditorialDropCap(article.number, paragraph) ? " prose-opening" : ""}`} key={paragraphIndex}><span className="paragraph-number">{String(paragraphIndex + 1).padStart(2, "0")}</span><span className="prose-copy">{getLesson(article.number) ? <LessonVocabularyParagraph articleId={article.number} paragraph={paragraphIndex + 1} text={paragraph} onSelect={(target) => { setVocabularyTarget(target); setAnalysisMode(true); window.scrollTo(0, 0); }}/> : paragraph}</span></p>)}</div>)} </article>
      ) : index > 9 ? (
        <section className="placeholder-text"><span className="ink-orbit" aria-hidden="true" /><p>The complete text has not yet been supplied.</p><small>This place is held without invented commentary.</small></section>
      ) : index === 1 ? (
        <article id="text" className="reading-column">
          <div className="audio-dock"><span>LISTEN TO THE READING</span><audio controls preload="metadata" src="https://assets.negentropylearning.com.cn/media/audio-should-the-robots-be-taxed.mp3" /></div>
          <div className="article-cloze-entry"><p className="chapter-label">THE ORIGINAL TEXT · READ FIRST</p><button type="button" className="article-cloze-trigger" aria-label="Open a 20-gap vocabulary exercise for this text" title="20-gap word-family exercise" onClick={() => { clozeReturnScroll.current = window.scrollY; setClozeOpen(true); window.scrollTo(0, 0); }}>☺︎</button></div>
          <ArticleSyntaxReading articleId="02" paragraphs={robotsParagraphs} onSelect={(target) => { setVocabularyTarget(target); setAnalysisMode(true); window.scrollTo(0, 0); }}/>
        </article>
      ) : (
        <article id="text" className="reading-column">
          <div className="audio-dock"><span>LISTEN TO THE READING</span><audio controls preload="metadata" src="https://assets.negentropylearning.com.cn/media/audio-i-become-a-student.mp3" /></div>
          <div className="article-cloze-entry"><p className="chapter-label">THE ORIGINAL TEXT · READ FIRST</p><button type="button" className="article-cloze-trigger" aria-label="Open a 20-gap vocabulary exercise for this text" title="20-gap word-family exercise" onClick={() => { clozeReturnScroll.current = window.scrollY; setClozeOpen(true); window.scrollTo(0, 0); }}>☺︎</button></div>
          <ArticleSyntaxReading articleId="01" paragraphs={steffensParagraphs} onSelect={(target) => { setVocabularyTarget(target); setAnalysisMode(true); window.scrollTo(0, 0); }}/>
          {analysisMode && <section className="sentence-atlas" aria-label="Sentence analysis cards">
            <p className="chapter-label">SENTENCE ATLAS · SELECT A CARD</p>
            <div className="sentence-grid">
              {["It is possible to get an education at a university.", "It has been done; not often, but the fact that a proportion, however small, of college students do get a start in interested, methodical study, proves my thesis.", "My method was hit on by accident and some instinct.", "I specialized.", "The historians did not know!", "History was not a science, but a field for research, a field for me.", "I was fascinated.", "There was something for Youth to do."].map((sentence, sentenceIndex) => <div className={`sentence-card ${sentenceIndex === 0 ? "featured" : ""}`} key={sentence}><span className="card-index">SENTENCE {String(sentenceIndex + 1).padStart(2, "0")}</span><p>{sentence}</p><div className="card-actions">{sentenceIndex === 0 ? <><button onClick={() => setPanel(panel === "syntax" ? null : "syntax")}>syntax?</button><button onClick={() => setPanel(panel === "education" ? null : "education")}>word?</button><button onClick={() => setPanel(panel === "irony" ? null : "irony")}>rhetoric?</button></> : <button>open a note ↗</button>}</div></div>)}
            </div>
          </section>}
          {analysisMode && <div className="annotated-sentence">
            <p>It is possible to get an education at a university.</p>
            <div className="annotation-triggers" aria-label="Annotations for this sentence">
              <button aria-expanded={panel === "why"} onClick={() => setPanel(panel === "why" ? null : "why")}>↖ why “it”?</button>
              <button aria-expanded={panel === "education"} onClick={() => setPanel(panel === "education" ? null : "education")}>education? ↗</button>
              <button aria-expanded={panel === "syntax"} onClick={() => { setPanel(panel === "syntax" ? null : "syntax"); setSyntaxLevel(1); }}>syntax? ↘</button>
              <button aria-expanded={panel === "irony"} onClick={() => setPanel(panel === "irony" ? null : "irony")}>irony? ↘</button>
            </div>
          </div>}

          {panel && <AnnotationReveal panel={panel} syntaxLevel={syntaxLevel} setSyntaxLevel={setSyntaxLevel} />}

        </article>
      )}

      {notesOpen && <aside className="notes-panel" aria-label="Revealed notes"><button onClick={() => setNotesOpen(false)} aria-label="Close notes">×</button><p className="eyebrow">YOUR NOTES</p><h2>What you noticed</h2>{panel ? <p><strong>{panel}</strong><br />Sentence 01 · revealed</p> : <p>Nothing revealed yet.<br /><small>Open a marginal note and it will appear here.</small></p>}</aside>}
    </main>
  );
}

type QuizLane = "Vocabulary" | "Structure" | "Reading";

const quizQuestions: Record<QuizLane, { eyebrow: string; prompt: string; options: string[]; answer: number; explanation: string }> = {
  Vocabulary: {
    eyebrow: "VOCABULARY · 01 / 08",
    prompt: "In the sentence “I was a curious boy,” what does curious emphasize?",
    options: ["A desire to find out and understand", "A habit of behaving well", "A strange or unusual appearance", "A talent for memorising facts"],
    answer: 0,
    explanation: "Here curious means “eager to know.” The contrast with a good boy shows that curiosity, rather than obedience, drives the speaker."
  },
  Structure: {
    eyebrow: "STRUCTURE · 01 / 08",
    prompt: "What is the role of “a field for research” in “History was not a science, but a field for research”?",
    options: ["The second predicative complement after but", "The direct object of was", "An adverbial of purpose", "A relative clause"],
    answer: 0,
    explanation: "It is the second predicative complement. The copula was is omitted after but: History was not a science, but [was] a field for research."
  },
  Reading: {
    eyebrow: "READING · 01 / 08",
    prompt: "Why does the narrator turn to other authorities?",
    options: ["The assigned books differ on important points", "He wants to avoid reading the required chapters", "The librarian refuses to help him", "The professor has cancelled the course"],
    answer: 0,
    explanation: "After quickly reading the assigned chapters, he notices that the books differ on several points and seeks further authorities."
  }
};

function QuizWorkspace({ article, onExit }: { article: Article; onExit: () => void }) {
  const [lane, setLane] = useState<QuizLane>("Vocabulary");
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const question = quizQuestions[lane];
  const chooseLane = (next: QuizLane) => { setLane(next); setSelected(null); setChecked(false); };
  const correct = selected === question.answer;

  return <main className="quiz-workspace">
    <header className="quiz-topbar">
      <button onClick={onExit}>← Full text</button>
      <span>QUIZZES</span>
      <b>TEXT {article.number}</b>
    </header>
    <section className="quiz-shell" aria-label="Quiz practice">
      <aside className="quiz-sidebar">
        <p className="quiz-kicker">PRACTICE DESK</p>
        <h1>{article.title}</h1>
        <p>Choose a practice lane. Each set keeps vocabulary, sentence structure, and reading inference separate.</p>
        <nav aria-label="Quiz categories">
          {(Object.keys(quizQuestions) as QuizLane[]).map((item, index) => <button key={item} aria-pressed={lane === item} onClick={() => chooseLane(item)}><span>0{index + 1}</span>{item}<small>8 questions</small></button>)}
        </nav>
        <div className="quiz-progress"><span>SESSION</span><strong>00 / 24</strong><i aria-hidden="true"><b /></i><small>Answers are checked one at a time.</small></div>
      </aside>
      <section className="quiz-paper">
        <div className="quiz-paper-heading"><p>{question.eyebrow}</p><span>▣</span></div>
        <h2>{question.prompt}</h2>
        <div className="quiz-options" role="radiogroup" aria-label="Answer choices">
          {question.options.map((option, index) => <button key={option} role="radio" aria-checked={selected === index} className={`${selected === index ? "is-selected" : ""}${checked && index === question.answer ? " is-correct" : ""}${checked && selected === index && !correct ? " is-incorrect" : ""}`} onClick={() => { if (!checked) setSelected(index); }}><b>{String.fromCharCode(65 + index)}</b><span>{option.replace(/^[A-D] /, "")}</span></button>)}
        </div>
        {checked ? <aside className={`quiz-feedback${correct ? " is-correct" : ""}`}><b>{correct ? "Correct" : "Review the clue"}</b><p>{question.explanation}</p><button onClick={() => { setSelected(null); setChecked(false); }}>Try another</button></aside> : <button className="quiz-check" disabled={selected === null} onClick={() => setChecked(true)}>Check answer →</button>}
      </section>
    </section>
  </main>;
}

type StudioPanel = "words" | "structure" | "meaning" | "voice" | "context" | "translation" | "paraphrase" | "reuse";
type StudioPanelItem = { id: StudioPanel; number: string; label: string };

function primaryStudioPanel(panel: StudioPanel): StudioPanel {
  if (["meaning", "translation", "voice", "context"].includes(panel)) return "translation";
  if (panel === "reuse") return "paraphrase";
  return panel;
}

const analysisPanels: StudioPanelItem[] = [
  { id: "words", number: "01", label: "Words" },
  { id: "structure", number: "02", label: "Structure" },
  { id: "meaning", number: "03", label: "Meaning" },
  { id: "voice", number: "04", label: "Voice" },
  { id: "context", number: "05", label: "Context" },
];

const practicePanels: StudioPanelItem[] = [
  { id: "translation", number: "A", label: "Translate" },
  { id: "paraphrase", number: "B", label: "Paraphrase" },
  { id: "reuse", number: "C", label: "Reuse" },
];

const studioPanels = [...analysisPanels, ...practicePanels];
const learningPanels: StudioPanelItem[] = [
  { id: "words", number: "01", label: "Words" },
  { id: "structure", number: "02", label: "Structure" },
  { id: "meaning", number: "03", label: "Meaning" },
  { id: "paraphrase", number: "04", label: "Practice" },
];

function clauseClass(label: string) {
  if (/MAIN/.test(label)) return "main";
  if (/INFINITIVE|PARTICIPIAL|GERUND|NON-FINITE|WITH-PHRASE/.test(label)) return "nonfinite";
  if (/PHRASE|MODIFIER|APPOSITIVE|COMMENT|VOCATIVE|FRAGMENT/.test(label)) return "supplement";
  return "subordinate";
}

function clauseChinese(label: string) {
  const labels: Record<string, string> = {
    "MAIN CLAUSE": "主句",
    "COORDINATE MAIN CLAUSE": "并列主句",
    "EXPLANATORY MAIN CLAUSE": "主句",
    "RELATIVE CLAUSE": "定语从句",
    "NON-RESTRICTIVE RELATIVE CLAUSE": "非限制性定语从句",
    "CONTENT CLAUSE": "宾语从句",
    "NOUN CONTENT CLAUSE": "名词内容从句（同位语从句）",
    "INTERROGATIVE CONTENT CLAUSE": "间接疑问内容从句",
    "FUSED RELATIVE SUBJECT": "主语从句／融合关系结构",
    "TIME CLAUSE": "时间状语从句",
    "REASON CLAUSE": "原因状语从句",
    "AS FRONTING CLAUSE": "表语前置的 as 从句",
    "CONCESSIVE AS-CLAUSE WITH FRONTED PREDICATIVE COMPLEMENT": "让步状语从句·前置表语（分词）",
    "EMBEDDED WH-INTERROGATIVE CLAUSE": "嵌入式 wh-疑问从句",
    "ELLIPTICAL CONCESSIVE CLAUSE": "省略式让步从句",
    "INFINITIVE COMPLEMENT": "不定式补语",
    "INFINITIVE MODIFIER": "不定式后置修饰语",
    "POSTPONED INFINITIVE SUBJECT": "后置不定式·真正主语",
    "PURPOSE INFINITIVE": "目的不定式",
    "FOR-INFINITIVE MODIFIER": "带逻辑主语的不定式后置修饰语",
    "PASSIVE INFINITIVE COMPLEMENT": "被动不定式补语",
    "INTERROGATIVE INFINITIVE CLAUSE": "疑问不定式结构",
    "SUPPLEMENTARY PARTICIPIAL CLAUSE": "补充性分词结构",
    "PARTICIPIAL MODIFIER": "分词后置定语",
    "PARTICIPIAL OBJECT COMPLEMENT": "分词宾语补足语",
    "NON-FINITE TIME CLAUSE": "非限定时间结构",
    "GERUND COMPLEMENT": "动名词补语",
    "BACKGROUND WITH-PHRASE": "with 复合结构·背景状语",
    "ADVERBIAL PHRASE": "状语短语",
    "APPOSITIVE NOUN PHRASE": "同位名词短语",
    "ADJECTIVAL MODIFIER": "形容词后置修饰语",
    "PREPOSITIONAL MODIFIER": "介词结构",
    "EXCEPTION ADVERBIAL": "例外状语",
    "PARENTHETICAL COMPARISON": "插入性比较从句",
    "ELLIPTICAL COMMENT": "省略式补充语",
    "DIRECT-SPEECH IMPERATIVE": "直接引语·祈使句",
    "VOCATIVE": "称呼语",
    "DISCOURSE FRAGMENT": "独立评语／片段",
  };
  return labels[label] ?? label;
}

function functionClass(label: string) {
  return grammarRole(label);
}

function functionLabelEnglish(label: string) {
  if (/形式主语/.test(label)) return "Formal subject";
  if (/真正主语/.test(label)) return "Postposed subject";
  if (/真正宾语/.test(label)) return "Object";
  if (/主语/.test(label)) return "Subject";
  if (/谓语|系动词|助动词|情态动词|中心动词/.test(label)) return "Predicate";
  if (/宾语/.test(label)) return "Object";
  if (/表语|补足|补语|介词补/.test(label)) return "Complement";
  if (/定语|修饰|同位|限定/.test(label)) return "Modifier";
  if (/状语|频率|背景|目的|地点|时间|原因|让步|伴随/.test(label)) return "Adverbial";
  if (/连词|连接|引导词|转折|关联|话语|礼貌|称呼|告别|回应|介词/.test(label)) return "Linker / discourse marker";
  if (/从句|引语|主句|组合|句子|片段|分句/.test(label)) return "Clause";
  if (/不定式|分词|动名词|非谓语/.test(label)) return "Non-finite structure";
  return "Function";
}

function findStructureEntry<T extends { key: string }>(entries: readonly T[], sentence: string) {
  return entries.find((entry) => sentence === entry.key);
}

function SentenceStructure({ sentence, articleId, existingFunctions, notebook = false }: { sentence: string; articleId: string; existingFunctions?: ReactNode; notebook?: boolean }) {
  const [clausesOpen, setClausesOpen] = useState(false);
  const [functionsOpen, setFunctionsOpen] = useState(false);
  useEffect(() => { setClausesOpen(false); setFunctionsOpen(false); }, [sentence]);
  const clauseEntry = articleId === "01" ? findStructureEntry(article01StructureData.clauses, sentence) : undefined;
  const functionEntry = articleId === "01" ? findStructureEntry(article01StructureData.functions, sentence) : undefined;
  const reviewNote = articleId === "01" ? findStructureEntry(article01StructureData.reviewNotes, sentence)?.note : undefined;
  const clauses = clauseEntry?.rows;
  const functions = functionEntry?.parts;

  const reviewedSentence = articleId === "01" ? article01ReadingLesson.sentences.find(item => item.text === sentence) : undefined;
  if (notebook && reviewedSentence) return <LessonStructure sentence={reviewedSentence}/>;

  if (notebook) return <div className="notebook-structure">
    <section className={`notebook-analysis-card${clausesOpen ? " is-open" : ""}`}>
      <div className="notebook-analysis-card-inner">
        <div className="notebook-analysis-card-face notebook-analysis-card-front" aria-hidden={clausesOpen}>
          <ClauseEntry onOpen={() => setClausesOpen(true)} disabled={clausesOpen}/>
        </div>
        <div className="notebook-analysis-card-face notebook-analysis-card-back" aria-hidden={!clausesOpen}>
          <header><div><h2>CLAUSE ARCHITECTURE</h2><p>Main and Subordinate Units</p></div><button type="button" aria-expanded={clausesOpen} tabIndex={clausesOpen ? 0 : -1} onClick={() => setClausesOpen(false)}>Back to prompt</button></header>
          <div className="notebook-analysis-answer">
            <StructureDiagram parts={functions ?? []} clauses={clauses ?? []} clauseChinese={clauseChinese} functionEnglish={functionLabelEnglish} functionClass={functionClass} />
            {reviewNote && <aside className="notebook-analysis-note"><strong className="analysis-note-heading">Grammar note · 句法批注</strong>{reviewNote}</aside>}
          </div>
        </div>
      </div>
    </section>
  </div>;

  return <div className="lexi-structure">
    <section className={`lexi-module clause-module ${clausesOpen ? "is-open" : ""}`}>
      {!clausesOpen ? <div className="lexi-turn">
        <p className="lexi-step">STEP 1 · CLAUSE ARCHITECTURE · 分句层级</p>
        <h2>Main and Subordinate Units <span>· 主句与从属结构</span></h2>
        <p>{notebook ? "先找主句，再判断哪些结构从属于它。" : "Identify the clause boundaries and dependency relations."}</p>
        <button aria-expanded={false} onClick={() => setClausesOpen(true)}>{notebook ? "点击翻面查看 · 主从结构" : "Reveal sentence analysis →"}</button>
      </div> : <>
        <header className="clause-module-head">
          <div><p className="lexi-step">STEP 1 · CLAUSE ARCHITECTURE · 分句层级</p><h2>Main and Subordinate Units <span>· 主句与从属结构</span></h2><small>Identify the clause boundaries and dependency relations.</small></div>
          <div className="lexi-legend clause-legend"><i className="main">Main · 主句</i><i className="subordinate">Subordinate · 从句</i><i className="nonfinite">Non-finite · 非限定</i><i className="supplement">Supplement · 补充</i></div>
        </header>
        <div className="clause-units">{clauses ? clauses.map(([label, text], index) => <div className={`clause-unit ${clauseClass(label)}`} key={`${label}-${index}`}><em>{String(index + 1).padStart(2, "0")}</em><b>{label}<small>{clauseChinese(label)}</small></b><span>{text}</span></div>) : <p className="study-pending">本句分句讲解待补充。</p>}</div>
        {reviewNote && <p className="structure-review-note">{reviewNote}</p>}
        <button className="return-turn" aria-expanded={true} onClick={() => setClausesOpen(false)}>{notebook ? "翻回题面 · 主从结构" : "CLAUSE MODEL · Click again to return"}</button>
      </>}
    </section>

    <section className={`lexi-module functions-module ${functionsOpen ? "is-open" : ""}`}>
      {!functionsOpen ? <div className="lexi-turn">
        <h2>Grammatical Functions <span>· 句法成分</span></h2>
        <p>{notebook ? "试着标出主语、谓语、补足语、修饰语和连接成分。" : "Mark the subject, predicate, complements, modifiers, and links before opening the model."}</p>
        <button aria-expanded={false} onClick={() => setFunctionsOpen(true)}>{notebook ? "点击翻面查看 · 句法成分" : "Reveal Grammatical Functions →"}</button>
      </div> : <div className="functions-answer">
        <h2>Grammatical Functions <span>· 句法成分</span></h2>
        <p className="analysis-purpose">STEP 2 · Read from left to right; each label sits directly above the words it analyses · 按原文顺序阅读，标签与对应词块上下对齐</p>
        <GrammarLegend/>
        {functions ? <div className="function-model"><div className="function-line"><b>COMPLETE SENTENCE · 完整句子</b><div>{functions.map(([label, text], index) => <span className={`function-unit ${functionClass(label)}`} key={`${label}-${index}`}><small>{label}</small><strong>{text}</strong></span>)}</div></div></div> : existingFunctions ?? <p className="study-pending">本句成分讲解待补充。</p>}
        {reviewNote && <p className="structure-review-note">{reviewNote}</p>}
        <button className="return-turn" aria-expanded={true} onClick={() => setFunctionsOpen(false)}>{notebook ? "翻回题面 · 句法成分" : "← Return"}</button>
      </div>}
    </section>
  </div>;
}

function AnalysisContent({ panel, depth, setDepth }: { panel: StudioPanel; depth: number; setDepth: (depth: number) => void }) {
  if (panel === "structure") {
    return (
      <>
        <p className="analysis-kicker">02 · CLAUSE ARCHITECTURE</p>
        {depth === 1 && <>
          <h2>Begin with four working parts.</h2>
          <dl className="function-list">
            <div><dt>It</dt><dd>formal / anticipatory subject</dd></div>
            <div><dt>is</dt><dd>copular verb</dd></div>
            <div><dt>possible</dt><dd>predicative complement</dd></div>
            <div><dt>to get an education at a university</dt><dd>logical content</dd></div>
          </dl>
          <button className="deeper-link" onClick={() => setDepth(2)}>Explore the structure →</button>
        </>}
        {depth === 2 && <>
          <h2>One sentence, two clause layers.</h2>
          <p className="marked-sentence">It is possible <mark>[to get an education at a university]</mark>.</p>
          <div className="clause-key"><span>outer clause / sentence frame</span><span>non-finite infinitival structure · 非限定不定式结构</span></div>
          <p className="ink-equation">clause <b>≠</b> independent sentence</p>
          <button className="deeper-link" onClick={() => setDepth(3)}>Inside the infinitival clause →</button>
        </>}
        {depth === 3 && <>
          <h2>Inside the infinitival clause.</h2>
          <div className="part-strips">
            <span><b>to</b><small>infinitival marker</small></span>
            <span><b>get</b><small>non-finite verb</small></span>
            <span><b>an education</b><small>object</small></span>
            <span><b>at a university</b><small>adverbial / adjunct</small></span>
          </div>
          <button className="deeper-link" onClick={() => setDepth(2)}>← Back to clause architecture</button>
        </>}
      </>
    );
  }
  if (panel === "words") return <><p className="analysis-kicker">01 · WORDS IN CONTEXT</p><h2>“Get an education” is not a credential.</h2><p>In this essay, the phrase gradually means developing the curiosity, method, capacity, and drive to keep learning—not simply attending a university.</p><p className="ink-equation">go to university <b>≠</b> get a degree <b>≠</b> get an education</p></>;
  if (panel === "meaning") return <><p className="analysis-kicker">03 · PROPOSITION</p><h2>Education is presented as a possibility, not a guarantee.</h2><p>The sentence makes a deliberately modest claim: a university can be the place where real education happens, but the institution alone does not ensure it.</p></>;
  if (panel === "voice") return <><p className="analysis-kicker">04 · VOICE &amp; EFFECT</p><h2>The next sentence activates the irony.</h2><div className="context-pair"><span>It is <em>possible</em> to get an education at a university.</span><b>↓</b><span>It has been done; <em>not often</em>…</span></div><p>The sentence is not automatically ironic in isolation. The dry follow-up turns the weak word “possible” into understatement—and then into deadpan criticism.</p></>;
  if (panel === "context") return <><p className="analysis-kicker">05 · EDUCATIONAL CONTEXT</p><h2>University attendance and education are not treated as synonyms.</h2><p>Steffens frames college as an institution that may provide access to learning without guaranteeing intellectual curiosity. The opening prepares the essay&apos;s central opposition: credentials and prescribed study on one side, independent inquiry on the other.</p><p className="context-note">Context is included here because it changes how we read the apparently ordinary word <em>university</em>—not simply to add background facts.</p></>;
  if (panel === "translation") return <><p className="analysis-kicker">A · TRANSLATE</p><h2>在大学里真正获得教育，是有可能的。</h2><p>译文保留了 <em>possible</em> 的克制语气，并用“真正”提示这里的 education 不只是上大学或取得文凭。</p></>;
  if (panel === "paraphrase") return <><p className="analysis-kicker">B · PARAPHRASE</p><h2>A university can give someone a genuine education, but that result is not guaranteed.</h2><p>The paraphrase makes the implication explicit while preserving the contrast between institutional attendance and actual learning.</p></>;
  return <><p className="analysis-kicker">C · REUSE</p><h2>It + be + adjective + to-infinitive</h2><div className="before-after-note"><span>To get an education at a university is possible.</span><b>→</b><span>It is possible to get an education at a university.</span></div><p>English often uses anticipatory <em>it</em> to move longer information to the end. This is <strong>extraposition</strong>, supported by the <strong>end-weight principle</strong>.</p></>;
}

function RobotAnalysisContent({ panel }: { panel: StudioPanel }) {
  if (panel === "words") return <><h2>go viral</h2><p className="word-definition">The phrase means that Gates&apos;s proposal is spreading rapidly through news and social media, becoming part of a wider public debate.</p><p className="word-muted">“Going viral” describes circulation, not illness.</p></>;
  if (panel === "structure") return <><p className="structure-review-note">A long noun phrase carries the claim.</p><div className="function-model"><div className="function-line"><b>SENTENCE PARTS · 句子词块</b><div>{[
    ["subject", "head of the subject noun phrase", "A video"],
    ["modifier", "postmodifier identifying the video", "of Bill Gates suggesting…"],
    ["predicate", "present progressive verb phrase", "is going viral"],
    ["adverbial", "adverbial of sphere / channel", "in the news and social media"],
  ].map(([role, label, text]) => <span className={`function-unit ${role}`} key={role}><small>{label}</small><strong>{text}</strong></span>)}</div></div></div></>;
  if (panel === "meaning") return <><p className="analysis-kicker">03 · PROPOSITION</p><h2>The debate arrives before the argument.</h2><p>The opening does not yet judge robot taxation. It first establishes that the proposal is circulating widely and is therefore worth examining.</p></>;
  if (panel === "voice") return <><p className="analysis-kicker">04 · VOICE &amp; EFFECT</p><h2>A topical, report-like opening.</h2><p>The sentence names a recognizable public figure, a controversial proposal, and its rapid spread. That compact news frame creates immediacy while postponing the writer&apos;s own position.</p></>;
  if (panel === "context") return <><p className="analysis-kicker">05 · DEBATE CONTEXT</p><h2>Automation links work, taxation, and social protection.</h2><p>The opening prepares the essay&apos;s central question: when machines replace paid labor, how should governments respond to changes in employment and tax revenue?</p></>;
  if (panel === "translation") return <><p className="student-sentence-translation" lang="zh-CN">比尔·盖茨建议对机器人征税的一段视频，正在新闻和社交媒体上迅速传播。</p><p className="student-paraphrase-note">“迅速传播”保留了 <em>going viral</em> 的网络语境，也避免把它误解为字面意义上的“病毒式感染”。</p></>;
  if (panel === "paraphrase") return <div className="student-paraphrase"><p className="student-paraphrase-sentence" lang="en">A video in which Bill Gates proposes a robot tax is spreading rapidly across news outlets and social platforms.</p><details className="student-paraphrase-comparison"><summary>改写思路</summary><p className="student-paraphrase-note">The paraphrase makes the relationship between the video and Gates&apos;s proposal explicit.</p></details></div>;
  return <div className="student-reuse"><p className="student-reuse-pattern">A/An + noun + of + noun + -ing…</p><div className="before-after-note"><span>Bill Gates suggests taxing robots in a video.</span><b>→</b><span>A video of Bill Gates suggesting that robots should be taxed…</span></div><p className="student-paraphrase-note">This pattern packages an event inside a noun phrase so it can function as the sentence subject.</p></div>;
}

function PendingStudyContent({ panel }: { panel: StudioPanel }) {
  if (panel === "translation") return <p className="student-sentence-translation study-pending">本句译文待补充。</p>;
  if (panel === "paraphrase") return <div className="student-paraphrase"><p className="student-paraphrase-sentence study-pending">本句改写待补充。</p><details className="student-paraphrase-comparison"><summary>改写思路</summary><p className="student-paraphrase-note study-pending">改写说明待补充。</p></details></div>;
  if (panel === "reuse") return <div className="student-reuse"><p className="student-reuse-pattern study-pending">句式待整理。</p><div className="student-reuse-practice"><p className="student-sentence-translation study-pending">仿写练习待补充。</p></div></div>;
  const titles: Partial<Record<StudioPanel, string>> = { meaning: "Meaning · 句意", voice: "Voice · 表达效果", context: "Context · 语境" };
  return <section className="study-note"><h2>{titles[panel]}</h2><p className="study-pending">本句讲解待补充。</p></section>;
}

function SentenceStudio({ onExit, articleId, initialVocabulary, onJumpToText }: {
  onExit: () => void; articleId: string; initialVocabulary?: VocabularyTarget; onJumpToText: (id: string) => void;
}) {
  const isRobots = articleId === "02";
  const isRoommates = articleId === "03";
  const isAppearances = articleId === "04";
  const isCourage = articleId === "05";
  const isSetup = articleId >= "06" && articleId <= "10";
  const appearancesConfig = isAppearances ? articleStudioConfigs["04"] : null;
  const courageConfig = isCourage ? article05StudioConfig : null;
  const setupConfig = isSetup ? articleStudioConfigs0610[articleId] : null;
  const paragraphs = isRobots ? robotsParagraphs : isRoommates ? roommatesParagraphs : isAppearances ? fullArticleParagraphs[3] : isCourage ? fullArticleParagraphs[4] : setupConfig ? fullArticleParagraphs[Number(articleId) - 1] : steffensParagraphs;
  const sentences = isRobots ? robotStudioSentences : isRoommates ? roommatesStudioSentences : isAppearances ? appearancesConfig!.sentences.map((sentence) => sentence.text) : isCourage ? courageConfig!.sentences.map((sentence) => sentence.text) : setupConfig ? setupConfig.sentences.map((sentence) => sentence.text) : studioSentences;
  const [selected, setSelected] = useState(initialVocabulary ? initialVocabulary.sentence - 1 : 0);
  const isStudent = articleId === "01";
  const [canvasOpen, setCanvasOpen] = useState(true);
  const [studentId, setStudentId] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [catThinking, setCatThinking] = useState(false);
  const [activePanel, setActivePanel] = useState<StudioPanel | null>(initialVocabulary ? "words" : null);
  const [structureDepth, setStructureDepth] = useState(1);
  const catTimer = useRef<number | null>(null);
  const protectedDraws = useRef<number[]>([]);
  const sentenceBoardRef = useRef<HTMLDivElement | null>(null);
  const paragraphRanges = useMemo(() => {
    const counts = isAppearances || isCourage || isSetup
      ? paragraphs.map((_, paragraphIndex) => (isAppearances ? appearancesConfig!.sentences : isCourage ? courageConfig!.sentences : setupConfig!.sentences).filter((sentence) => sentence.paragraphId === `a${articleId}-p${String(paragraphIndex + 1).padStart(2, "0")}`).length)
      : paragraphs.map((paragraph) => splitStudioSentences(paragraph, isRobots).length);
    return counts.map((count, paragraphIndex) => {
      const start = counts.slice(0, paragraphIndex).reduce((total, item) => total + item, 0);
      return { start, end: start + count - 1 };
    });
  }, [appearancesConfig, courageConfig, isAppearances, isCourage, isRobots, isSetup, articleId, paragraphs, setupConfig]);
  const activeParagraph = paragraphRanges.findIndex(({ start, end }) => selected >= start && selected <= end);
  const chooseSentence = (index: number) => { setSelected(index); setActivePanel(null); setStructureDepth(1); };
  const stepAnalysisSentence = (direction: -1 | 1) => {
    const next = selected + direction;
    if (next < 0 || next >= sentences.length) return;
    setSelected(next);
    setActivePanel((current) => {
      const available = notebookPanelsForSentence(articleId, next + 1);
      return current && available && !available.includes(current) ? null : current;
    });
    setStructureDepth(1);
    window.requestAnimationFrame(() => {
      sentenceBoardRef.current?.querySelector(".student-detail-paper")?.scrollIntoView({ block: "start" });
    });
  };
  const draw = () => {
    const recentSeven = protectedDraws.current.slice(-7);
    const available = Array.from({ length: 50 }, (_, index) => index + 1).filter((number) => !recentSeven.includes(number));
    const next = available[Math.floor(Math.random() * available.length)];
    protectedDraws.current = [...recentSeven, next];
    setStudentId(next);
    setHistory((items) => [...items, next]);
    if (catTimer.current) window.clearTimeout(catTimer.current);
    setCatThinking(false);
    window.requestAnimationFrame(() => setCatThinking(true));
    catTimer.current = window.setTimeout(() => setCatThinking(false), 720);
  };
  useEffect(() => () => {
    if (catTimer.current) window.clearTimeout(catTimer.current);
  }, []);
  useEffect(() => {
    if (isStudent && (activePanel === "meaning" || activePanel === "voice" || activePanel === "context")) setActivePanel("translation");
  }, [activePanel, isStudent]);
  const togglePanel = (panel: StudioPanel) => {
    setActivePanel((current) => current === panel ? null : panel);
    if (panel === "structure") setStructureDepth(1);
  };
  const toggleCanvas = () => {
    setCanvasOpen((current) => {
      if (current) setActivePanel(null);
      return !current;
    });
  };
  const analysisReady = selected === 0 && (isStudent || isRobots);
  const currentAppearanceSentence = isAppearances ? appearancesConfig!.sentences[selected] : null;
  const currentCourageSentence = isCourage ? courageConfig!.sentences[selected] : null;
  const currentSetupSentence = isSetup ? setupConfig!.sentences[selected] : null;
  const lesson = getLesson(articleId);
  const readingLesson = isStudent ? article01ReadingLesson : lesson;
  const readingSentence = readingLesson?.sentences[selected];
  const originalContent = readingLesson && readingSentence ? {
    originalSentence: <AnalysisReadingWords lesson={readingLesson} sentence={readingSentence} onJump={onJumpToText}/>,
    titleVocabulary: <AnalysisTitleWords lesson={readingLesson} sentence={readingSentence} onJump={onJumpToText}/>,
  } : {};
  const article01SentenceNumber = selected + 1;
  const article01AvailablePanels = notebookPanelsForSentence("01", article01SentenceNumber) ?? [];
  const article01FrontOnly = false;
  const article01ActivePanel = activePanel === null || article01AvailablePanels.includes(activePanel) ? activePanel : null;

  useEffect(() => {
    if (!isStudent || activePanel === null) return;
    if (!article01AvailablePanels.includes(activePanel)) {
      setActivePanel(null);
    }
  }, [activePanel, article01AvailablePanels, isStudent]);

  if (isStudent) return <ArticleOneNotebook {...originalContent} sentences={sentences} selected={selected} paragraph={activeParagraph} ranges={paragraphRanges} panel={article01ActivePanel} onPanel={setActivePanel} onSelect={chooseSentence} onStep={stepAnalysisSentence} onExit={onExit} sentenceClassification={article01ReadingLesson.sentences[article01SentenceNumber - 1]?.classification} showClassificationBadge suppressClassificationLabel availablePanels={article01AvailablePanels} frontOnly={article01FrontOnly}>
    {article01ActivePanel === "words" ? <ArticleOneWords key={selected} initialSourceRow={initialVocabulary?.sentence === selected + 1 ? initialVocabulary.sourceRow : undefined} sentence={selected + 1} text={sentences[selected]} contextAdornment={<SentenceBadge sentence={selected + 1} compact entry={article01ReadingLesson.sentences[selected]?.classification} hideClassificationLabel/>}/>
      : article01ActivePanel === "structure" ? <SentenceStructure key={`01-${selected}`} sentence={sentences[selected]} articleId="01" notebook/>
      : article01ActivePanel && <div className="student-existing-content">
        <nav className="student-subtabs" aria-label="Activities">{(["meaning", "translation", "voice", "context"].includes(article01ActivePanel) ? studioPanels.filter((item) => item.id === "translation") : practicePanels.filter((item) => item.id !== "translation")).map((item) => <button key={item.id} aria-pressed={item.id === article01ActivePanel} onClick={() => setActivePanel(item.id)}>{item.label}</button>)}</nav>
        {article01ActivePanel === "translation" ? <p className="student-sentence-translation" lang="zh-CN">{article01Translations[sentences[selected]]}</p>
          : article01ActivePanel === "paraphrase" ? <ArticleOneParaphrase key={selected} sentence={sentences[selected]}/>
          : article01ActivePanel === "reuse" ? <ArticleOneReuse key={selected} sentence={sentences[selected]}/>
          : analysisReady ? <AnalysisContent panel={article01ActivePanel} depth={structureDepth} setDepth={setStructureDepth}/>
          : <PendingStudyContent panel={article01ActivePanel}/>} 
      </div>}
  </ArticleOneNotebook>;

  if (lesson) {
    const sentence = lesson.sentences[selected];
    const availableSentencePanels = notebookPanelsForSentence(articleId, sentence.id);
    const notebookPanel = availableSentencePanels && activePanel && !availableSentencePanels.includes(activePanel) ? null : activePanel;
    return <ArticleOneNotebook {...originalContent} sentences={sentences} selected={selected} paragraph={activeParagraph} ranges={paragraphRanges} panel={notebookPanel} onPanel={setActivePanel} onSelect={chooseSentence} onStep={stepAnalysisSentence} onExit={onExit} articleId={articleId} title={lesson.title} audioSrc={sentence.audioSrc} catSrc={lesson.catSrc} sentenceClassification={activePanel === "structure" ? sentence.structureClassification ?? sentence.classification : sentence.classification} availablePanels={availableSentencePanels}>
      {activePanel === "words" ? <LessonWords key={`${articleId}-${selected}`} lesson={lesson} sentence={sentence} initialSourceRow={initialVocabulary?.sentence === sentence.id ? initialVocabulary.sourceRow : undefined}/>
        : activePanel === "structure" ? <LessonStructure key={`${articleId}-${selected}`} sentence={sentence}/>
        : activePanel && <LessonActivities key={`${articleId}-${selected}`} lesson={lesson} sentence={sentence} panel={activePanel} onPanel={setActivePanel}/>}
    </ArticleOneNotebook>;
  }

  return (
    <main className="sentence-studio student-workspace-v2 student-studio" data-article-id={articleId}>
      <header className="studio-top">
        <button onClick={onExit}>← Full text</button>
        <span>SENTENCE STUDIO</span>
        <b>{String(selected + 1).padStart(2, "0")} / {sentences.length}</b>
      </header>

      <section className="studio-navigation">
        <nav className="paragraph-tabs" aria-label="Paragraph navigation">
          {paragraphRanges.map(({ start, end }, paragraphIndex) => <button className={paragraphIndex === activeParagraph ? "active" : ""} onClick={() => chooseSentence(start)} key={paragraphIndex}><span>Para {String(paragraphIndex + 1).padStart(2, "0")}</span><small>{String(start + 1).padStart(2, "0")}–{String(end + 1).padStart(2, "0")}</small></button>)}
        </nav>
        <nav className="sentence-nav" aria-label={`Paragraph ${activeParagraph + 1} sentence navigation`}>
          <span className="sentence-nav-label">SENTENCES</span>
          {paragraphRanges[activeParagraph] && sentences.slice(paragraphRanges[activeParagraph].start, paragraphRanges[activeParagraph].end + 1).map((_, localIndex) => {
            const sentenceIndex = paragraphRanges[activeParagraph].start + localIndex;
            return <button className={sentenceIndex === selected ? "active" : ""} onClick={() => chooseSentence(sentenceIndex)} key={sentenceIndex}>{String(sentenceIndex + 1).padStart(2, "0")}</button>;
          })}
        </nav>
      </section>

      <section className="archive-canvas">
        <button
          className={`archive-ink-gate ${isRobots ? "robot-ink-gate" : isRoommates ? "roommates-ink-gate" : isAppearances ? "appearances-ink-gate" : isCourage ? "courage-ink-gate" : ""} ${canvasOpen ? "is-open" : ""}`}
          style={isAppearances ? { backgroundImage: `url("${appearancesConfig!.lineArtSrc}")` } : isCourage ? { backgroundImage: `url("${courageConfig!.lineArtSrc}")` } : isSetup ? { backgroundImage: `url("${setupConfig!.lineArtSrc}")` } : undefined}
          onClick={toggleCanvas}
          aria-label={canvasOpen ? "Hide the sentence card" : "Open the sentence card"}
          aria-expanded={canvasOpen}
        />

        {canvasOpen && <div ref={sentenceBoardRef} className="sentence-board">
          <section className="cat-surgeon-stage" aria-label={isRobots ? "Who will debug today's sentence?" : isAppearances ? "Who will look twice at today's sentence?" : isCourage ? "Who will face today's sentence with courage?" : isSetup ? "Who will accompany today's sentence?" : "Who will be today's sentence surgeon?"}>
            <div className="surgeon-question" aria-hidden="true">
              <span>{isRobots ? "who will debug today&apos;s" : isRoommates ? "who will remember today&apos;s" : isAppearances ? "who will look twice at today's" : isCourage ? "who will meet today&apos;s" : isSetup ? "who will accompany today&apos;s" : "who will be today&apos;s"}</span>
              <strong>{isRobots ? "robot sentence?" : isRoommates ? "roommate story?" : isAppearances ? "first impression?" : isCourage ? "brave sentence?" : isSetup ? "new sentence?" : "sentence surgeon?"}</strong>
            </div>
            <button
              className={`cat-draw-button ${catThinking ? "is-thinking" : ""}`}
              onClick={draw}
              aria-label="点击小猫抽取学号"
            >
              <img src={isAppearances ? appearancesConfig!.catSrc : isCourage ? courageConfig!.catSrc : isSetup ? setupConfig!.catSrc : isRobots ? "https://assets.negentropylearning.com.cn/media/cat-robot-dream-mascot.png?v=1" : isRoommates ? "https://assets.negentropylearning.com.cn/media/cat-roommates-mascot.png?v=1" : "https://assets.negentropylearning.com.cn/media/cat-blackwhite-extended-doctoral.png?v=1"} alt={isAppearances ? "Gray-and-white tabby cat holding a worn leather briefcase and gripping the sentence card" : isCourage ? "Gray-and-white tabby cat holding a small yellow oil-paper umbrella beside the sentence card" : isSetup ? "Gray-and-white tabby cat in a theme-specific reading pose beside the sentence card" : isRobots ? "Black-and-white illustrated cat with subtle retro robot-dream details gripping the sentence card" : isRoommates ? "Light line-art cat in a knitted cardigan and reading glasses holding a small book" : "Black-and-white illustrated cat wearing a doctoral cap and gripping the sentence card"} />
            </button>
            <button className={`student-number-bubble ${studentId ? "has-number" : ""}`} onClick={() => setStudentId(null)} disabled={!studentId} aria-label={studentId ? "Clear the current student number" : "No student drawn yet; tap the cat to draw"}>
              <span><strong>{studentId ? String(studentId).padStart(2, "0") : "?"}</strong> / 50</span>
              <em>{studentId ? "tap to clear" : "tap the cat"}</em>
            </button>
            {history.length > 0 && <div className="cat-draw-memory">
              <span>last seven · <b aria-label={`Last seven draws: ${history.slice(-7).join(", ")}`}>{history.slice(-7).map((item) => String(item).padStart(2, "0")).join(" · ")}</b></span>
              <button onClick={() => { setHistory([]); setStudentId(null); }}>clear history</button>
            </div>}
          </section>
          {activePanel ? <article className="student-detail-paper" aria-label="Sentence learning card">
            <button type="button" className="sentence-step sentence-step-prev" aria-label="上一句" title="上一句" disabled={selected === 0} onClick={() => stepAnalysisSentence(-1)}>‹</button>
            <button type="button" className="sentence-step sentence-step-next" aria-label="下一句" title="下一句" disabled={selected === sentences.length - 1} onClick={() => stepAnalysisSentence(1)}>›</button>
            <header className="student-detail-header"><button onClick={() => setActivePanel(null)}>← 返回句子</button><span>SENTENCE {String(selected + 1).padStart(2, "0")} · PARA {String(activeParagraph + 1).padStart(2, "0")}</span></header>
            <nav className="student-detail-tabs" aria-label="Learning categories">
              {learningPanels.map((item) => <button key={item.id} aria-pressed={item.id === activePanel || (item.id === "meaning" && ["translation", "voice", "context"].includes(activePanel)) || (item.id === "paraphrase" && activePanel === "reuse")} onClick={() => setActivePanel(item.id)}>{item.label}</button>)}
            </nav>
            {activePanel !== "words" && <div className="word-context">{sentences[selected]}</div>}
            {activePanel === "words" ? (isStudent ? <ArticleOneWords key={selected} initialSourceRow={initialVocabulary?.sentence === selected + 1 ? initialVocabulary.sourceRow : undefined} sentence={selected + 1} text={sentences[selected]}/> : <PendingWordWorkspace key={`${articleId}-${selected}`} text={sentences[selected]} word={isRobots && analysisReady ? "go viral" : undefined} meaning={isRobots && analysisReady ? <RobotAnalysisContent panel="words"/> : undefined}/>) : activePanel === "structure" ? <SentenceStructure key={`${articleId}-${selected}`} sentence={sentences[selected]} articleId={articleId} existingFunctions={isRobots && analysisReady ? <RobotAnalysisContent panel="structure"/> : undefined}/> : <div className="student-existing-content">
              <nav className="student-subtabs" aria-label="Activities">{(["meaning", "translation", "voice", "context"].includes(activePanel) ? studioPanels.filter((item) => ["meaning", "translation", "voice", "context"].includes(item.id)) : practicePanels.filter((item) => item.id !== "translation")).map((item) => <button key={item.id} aria-pressed={item.id === activePanel} onClick={() => setActivePanel(item.id)}>{item.label}</button>)}</nav>
              {isStudent && activePanel === "translation" ? <p className="student-sentence-translation" lang="zh-CN">{article01Translations[sentences[selected]]}</p>
                : isStudent && activePanel === "paraphrase" ? <ArticleOneParaphrase key={selected} sentence={sentences[selected]}/>
                : isStudent && activePanel === "reuse" ? <ArticleOneReuse key={selected} sentence={sentences[selected]}/>
                : analysisReady ? (isRobots ? <RobotAnalysisContent panel={activePanel}/> : <AnalysisContent panel={activePanel} depth={structureDepth} setDepth={setStructureDepth}/>)
                : <PendingStudyContent panel={activePanel}/>}
            </div>}
          </article> : <article className="sentence-paper" data-sentence-id={currentAppearanceSentence?.sentenceId ?? currentCourageSentence?.sentenceId ?? currentSetupSentence?.sentenceId ?? `${articleId}-${selected + 1}`}>
            <span className="paper-index">SENTENCE {String(selected + 1).padStart(2, "0")} · PARA {String(activeParagraph + 1).padStart(2, "0")}</span>
            <div className="sentence-audio">
              <span>LISTEN · {String(selected + 1).padStart(2, "0")}</span>
              <audio key={currentAppearanceSentence?.sentenceId ?? currentCourageSentence?.sentenceId ?? currentSetupSentence?.sentenceId ?? selected} controls preload="metadata" src={toMediaUrl(isAppearances ? currentAppearanceSentence!.audioSrc : isCourage ? currentCourageSentence!.audioSrc : isSetup ? currentSetupSentence!.audioSrc ?? "" : isRobots ? `/media/audio-robots-sentences/robot-sentence-${String(selected + 1).padStart(2, "0")}.mp3?v=20260827-robots` : isRoommates ? `/media/audio-roommates-sentences-v6/roommates-sentence-${String(selected + 1).padStart(2, "0")}.mp3?v=20260828-forced-alignment` : `/media/audio-sentences/sentence-${String(selected + 1).padStart(2, "0")}.mp3?v=20260827-audiofix`)} />
            </div>
            <p>{sentences[selected]}</p>
            <nav className="analysis-tabs" aria-label="Sentence analysis categories">
              {learningPanels.map((item) => <button key={item.id} className={activePanel === item.id ? "active" : ""} aria-expanded={activePanel === item.id} onClick={() => togglePanel(item.id)}><small>{item.number}</small><span>{item.label}</span></button>)}
            </nav>
            <div className="student-entry-hint">☞ 点击入口，切换到对应学习卡片</div>
          </article>}
        </div>}

        {canvasOpen && !activePanel && <p className="canvas-prompt">Begin with a note. Practise only when you are ready.</p>}
      </section>
    </main>
  );
}

function AnnotationReveal({ panel, syntaxLevel, setSyntaxLevel }: { panel: "education" | "syntax" | "irony" | "why"; syntaxLevel: number; setSyntaxLevel: (level: number) => void }) {
  if (panel === "education") return <section className="annotation-reveal"><p className="reveal-label">VOCABULARY</p><h2>“Get an education”</h2><p>Here, education gradually means more than attending university or obtaining a credential.</p><div className="contrast">go to university <b>≠</b> get a degree <b>≠</b> get an education</div><button>Explore usage →</button></section>;
  if (panel === "irony") return <section className="annotation-reveal"><p className="reveal-label">RHETORIC</p><h2>The context turns the key.</h2><div className="irony-pair"><span>It is <i>possible</i> to get an education at a university.</span><b>↓</b><span>It has been done; <i>not often</i>…</span></div><p>The irony is activated by the next sentence. An expected certainty becomes a rare possibility: understatement with a deadpan edge.</p></section>;
  if (panel === "why") return <section className="annotation-reveal"><p className="reveal-label">WHY THIS STRUCTURE?</p><h2>The heavy idea arrives last.</h2><div className="before-after"><span>To get an education at a university <b>is possible.</b></span><i>→</i><span><b>It is possible</b> to get an education at a university.</span></div><p>English often places longer information near the end: <strong>extraposition</strong> and the <strong>end-weight principle</strong>.</p></section>;
  return <section className="annotation-reveal syntax-reveal"><p className="reveal-label">SYNTAX · LEVEL {syntaxLevel}</p>{syntaxLevel === 1 && <><h2>A simple overview</h2><dl><div><dt>It</dt><dd>formal / anticipatory subject</dd></div><div><dt>is</dt><dd>copular verb</dd></div><div><dt>possible</dt><dd>predicative complement</dd></div><div><dt>to get an education at a university</dt><dd>logical content</dd></div></dl><button onClick={() => setSyntaxLevel(2)}>Explore the structure →</button></>}{syntaxLevel === 2 && <><h2>Clause architecture</h2><p className="architecture">It is possible <mark>[to get an education at a university]</mark>.</p><div className="clause-note"><span>sentence / outer clause</span><span>non-finite infinitival clause</span></div><p className="equation">clause <b>≠</b> independent sentence</p><button onClick={() => setSyntaxLevel(3)}>Inside the infinitival clause →</button></>}{syntaxLevel === 3 && <><h2>Inside the clause</h2><div className="syntax-parts"><span><b>to</b><small>infinitival marker</small></span><span><b>get</b><small>non-finite verb</small></span><span><b>an education</b><small>object</small></span><span><b>at a university</b><small>adverbial / adjunct</small></span></div><button onClick={() => setSyntaxLevel(2)}>← Clause architecture</button></>}</section>;
}
