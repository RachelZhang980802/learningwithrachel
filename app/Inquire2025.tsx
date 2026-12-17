"use client";

import { headings, readingsByYear, topicFor, type ArchiveYear, type ReadingEntry, type SourceCard } from "./archive-catalog";
import { useEffect, useState } from "react";
import optionMeanings from "./inquire-2025-option-meanings.json";
import { VocabularyArticleBody, type VocabularyNoteTerm } from "./BrooksVocabularyNotes";
import { AnswerBlank } from "./CommencementExercises";
import exerciseStyles from "./CommencementExercises.module.css";
import "./inquire-2025.css";

type FocusTerm = string | string[];
type ExerciseFocus = { stem: FocusTerm; options: FocusTerm[] };
type ExerciseType = "vocabulary" | "choice" | "translation";
type ReadingText = { title: string; byline: string; kicker?: string; subtitle?: string; deck?: string; body: string[]; paragraphTranslations: string[]; sectionHeadings?: string[]; exercise: string; answers: string; vocabulary?: SourceCard[]; unanchoredVocabulary?: string[]; optionMeanings?: string[]; exerciseFocus?: ExerciseFocus; choiceNote?: string; figures?: Record<string, string[]>; figureAlt?: Record<string, string[]>; cover?: string; provenance?: { translation?: string }; exerciseTitles?: string[]; exerciseNotes?: Record<string, string>; exerciseTypes?: Record<string, ExerciseType>; exerciseFocusByQuestion?: Record<string, ExerciseFocus>; optionMeaningsByQuestion?: Record<string, string[]> };
const meaningsByReading: Record<string, string[]> = optionMeanings;

const escapePattern = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function InquireArchive({ year, period, onMonth, toolbar }: {
  year: ArchiveYear;
  period: string; onMonth: (period: string) => void; toolbar: React.ReactNode;
}) {
  const archiveReadings = readingsByYear[year].filter(reading => !reading.status);
  const months = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, "0"));
  const getHeading = (reading: ReadingEntry) => year === "2025" ? headings[reading.id]?.title : reading.englishTitle;
  const month = period.slice(4, 6) || "01";
  const monthKey = year + month;
  const readings = archiveReadings.filter(reading => reading.date.slice(5, 7) === month);
  const selected = readings.find(item => period === monthKey + "-" + item.id);
  const select = (reading: ReadingEntry) => onMonth(monthKey + "-" + reading.id);
  return <section className="inquire-workspace is-more-publication" aria-label={year + " 外刊"}>
    <nav className="inquire-more-navigation" aria-label={year + " 外刊月份"}>
      {toolbar}
      <div className="inquire-more-period-links">{months.map(item => <button type="button" className="inquire-more-period-link" key={item}
        aria-current={month === item ? "date" : undefined} onClick={() => onMonth(year + item)}>{year}{item}</button>)}</div>
    </nav>
    {readings.length > 0 && <aside className="inquire-more-periods" aria-label={monthKey + " 日期时间线"}>
      <p className="eyebrow">{monthKey}</p>
      <ol>{readings.map(reading => <li key={reading.id} className={selected?.id === reading.id ? "is-current" : undefined}>
        <button type="button" title={reading.title} aria-label={reading.date.replaceAll("-", ".") + " " + reading.title}
          aria-current={selected?.id === reading.id ? "page" : undefined} onClick={() => select(reading)}>
          <strong>{reading.date.replaceAll("-", ".")}</strong><span>{reading.topic ?? topicFor(reading.title)}</span>
        </button>
      </li>)}</ol>
    </aside>}
    <aside className="inquire-prompts is-reading-publication" aria-label="外刊阅读">
      {selected ? <Reading year={year} key={selected.id} reading={selected} onBack={() => onMonth(monthKey)} monthKey={monthKey}/> :
        <article className="inquire-publication">
          <h1>{monthKey}</h1>
          <div className="inquire-more-topics">{readings.map(reading => <button type="button" className="inquire-more-topic" key={reading.id} onClick={() => select(reading)}>
            <small>{reading.topic ?? topicFor(reading.title)}</small>
            <time dateTime={reading.date}>{reading.date.replaceAll("-", ".")}</time>
            <strong>{getHeading(reading) || reading.title}</strong>
            {getHeading(reading) && <em lang="zh-CN">{reading.title}</em>}
          </button>)}</div>
        </article>}
    </aside>
  </section>;
}

function makeTerms(cards: SourceCard[]): VocabularyNoteTerm[] {
  return cards.map(({ term, text, meaning: reviewedMeaning, forms: reviewedForms }, index) => {
    const [header, ...lines] = text.split("\n");
    const ipa = header.match(/\/[^/]+\//)?.[0] ?? "";
    const names = term.match(/^(.+?)\s*\(([^()]+)\)$/);
    const forms = (reviewedForms ?? (names ? [names[1], ...names[2].split(/[,;]/)] : [term])).map(word => word.trim()).filter(Boolean);
    const meaning = reviewedMeaning ?? header.match(/[\u3400-\u9fff].*/)?.[0] ?? "";
    const pos = header.match(/\b(?:adj|adv|prep|pron|conj|phr|n|v)\./)?.[0] ?? "";
    const exampleAt = lines.findIndex(line => /e\.g\./i.test(line));
    return {
      key: "term" + index, pattern: forms.map(escapePattern).join("|"), label: term, pos, ipa, zh: meaning,
      definition: (exampleAt < 0 ? lines : lines.slice(0, exampleAt)).join(" ").replace(/^[○●•\s]+/, ""),
      example: exampleAt < 0 ? undefined : { en: lines.slice(exampleAt).join(" ").replace(/^.*?e\.g\.\s*/i, "") },
    };
  }).filter(term => term.pattern);
}

function numbered(text: string) {
  return [...text.matchAll(/(?:^|\n)\s*([123])[.．、]\s*([\s\S]*?)(?=\n\s*[123][.．、]|$)/g)]
    .map(match => [match[1], match[2].trim()] as const);
}

const exerciseTitles = ["Vocabulary in Context", "Word Meaning in Context", "Translate into English"];
const joinLines = (text: string) => text.replace(/\u00ad/g, "").replace(/\s+/g, " ").replace(/([\u3400-\u9fff]) +(?=[\u3400-\u9fff])/gu, "$1").trim();
const blankPattern = /[_＿]{2,}/g;

function FocusWord({ text, term }: { text: string; term?: FocusTerm }) {
  if (!term) return <>{text}</>;
  const terms = (Array.isArray(term) ? term : [term]).filter(Boolean);
  if (!terms.length) return <>{text}</>;
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}_])(${terms.map(escapePattern).sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}\\p{N}_])`, "giu");
  return <>{text.split(pattern).map((part, index) => index % 2 ? <u key={index}>{part}</u> : part)}</>;
}

function ExerciseQuestion({ readingKey, number, prompt, answer, meanings, choiceNote, focus, type }: { readingKey: string; number: string; prompt: string; answer: string; meanings: string[]; choiceNote?: string; focus?: ExerciseFocus; type?: ExerciseType }) {
  const questionType = type ?? (number === "1" ? "vocabulary" : number === "2" ? "choice" : "translation");
  const cleaned = prompt.replace(/^(?:根据英文释义[^\n]*|一词多义|翻译[：:]?\s*根据给定中文回译英文|根据给定中文回译英文)\s*/u, "");
  if (questionType === "vocabulary") {
    const parts = cleaned.split(blankPattern);
    const words = answer.split(/[;；]/).map(joinLines);
    const intro = joinLines(parts[0]);
    return <>{intro && <p>{intro}</p>}{parts.slice(1).map((text, index) =>
      <p key={index}><AnswerBlank readingKey={readingKey} answer={words[index] ?? joinLines(answer)} label={`第 1 题第 ${index + 1} 空答案`} />{joinLines(text)}</p>
    )}{parts.length === 1 && <AnswerBlank readingKey={readingKey} answer={joinLines(answer)} label="第 1 题答案" />}</>;
  }
  if (questionType === "choice") {
    const options = [...cleaned.matchAll(/(?:^|\n)[ \t]*[A-D][.．、][ \t]*([\s\S]*?)(?=\n[ \t]*[A-D][.．、]|$)/g)];
    const stem = joinLines(cleaned.slice(0, options[0]?.index ?? cleaned.length).replace(blankPattern, ""));
    return <><p><FocusWord text={stem} term={focus?.stem} />{" "}<AnswerBlank readingKey={readingKey} answer={joinLines(answer)} label={`第 ${number} 题答案`} variant="choice" /></p>
      {options.length > 0 && <ol className={exerciseStyles.options} type="A">
        {options.map((option, index) => <li key={index}><FocusWord text={joinLines(option[1])} term={focus?.options[index]} />
          {meanings[index] && <span lang="zh-CN" className={`${exerciseStyles.optionMeaning} inquire25-option-meaning`}>（{meanings[index]}）</span>}
        </li>)}
      </ol>}{choiceNote && <p className={exerciseStyles.optionMeaning} lang="zh-CN">{choiceNote}</p>}</>;
  }
  return <><p lang={/[\u3400-\u9fff]/u.test(cleaned) ? "zh-CN" : "en"}>{joinLines(cleaned.replace(blankPattern, ""))}</p>
    <AnswerBlank readingKey={readingKey} answer={joinLines(answer)} label={`第 ${number} 题参考译文`} variant="translation" /></>;
}

function Reading({ year, reading, onBack, monthKey }: { year: ArchiveYear; reading: ReadingEntry; onBack: () => void; monthKey: string }) {
  const [data, setData] = useState<ReadingText | null>(() => reading.native ? {
    title: reading.englishTitle ?? "", byline: reading.byline ?? "", body: reading.native[0].split(/\n\s*\n/),
    paragraphTranslations: reading.translation ?? [], exercise: reading.native[2], answers: reading.native[3], vocabulary: reading.nativeCards,
  } : null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (reading.native || reading.status) return;
    const controller = new AbortController();
    fetch(`/inquire-${year}/text/${reading.id}.json`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Reading unavailable");
        return response.json();
      })
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [reading, year]);
  const questions = numbered(data?.exercise ?? "");
  const answers = Object.fromEntries(numbered(data?.answers ?? ""));
  const vocabularyTerms = makeTerms((data?.vocabulary ?? []).filter(card => !(data?.unanchoredVocabulary ?? []).includes(card.term)));
  return <article id="inquire-publication" className="inquire-publication is-reading-detail is-commencement-style">
    <button className="inquire-more-back" type="button" onClick={onBack}>← {monthKey}</button>
    <p className="eyebrow">EXTERNAL READING · {reading.date.replaceAll("-", ".")}</p>
    {year !== "2025" && data ? <VocabularyArticleBody paragraphs={[]} terms={vocabularyTerms}
      heading={{ title: data.title, byline: data.byline, kicker: data.kicker, subtitle: data.subtitle, deck: data.deck }} idPrefix={`archive-${year}-${reading.id}-heading`} unicodeWordBoundaries /> : <>
      <h1>{data?.title || (year === "2025" ? headings[reading.id]?.title : reading.englishTitle) || reading.title}</h1>
      {(data?.byline || (year === "2025" ? headings[reading.id]?.byline : undefined)) && <p className="inquire-publication-byline">{data?.byline || (year === "2025" ? headings[reading.id]?.byline : undefined)}</p>}
    </>}
    {!data && <p role="status">{reading.status ?? (failed ? "正文加载失败，请刷新重试。" : "正在加载原稿正文…")}</p>}
    {data && <>
      <VocabularyArticleBody paragraphs={data.body} terms={vocabularyTerms}
        paragraphTranslations={data.paragraphTranslations.map(joinLines)}
        sectionHeadings={data.sectionHeadings ?? []}
        afterParagraph={(year === "2023" || year === "2024" || year === "2025") && data.figures ? (index => data.figures?.[index]?.map((file, figureIndex) =>
          <img key={file} className="inquire-archive-figure" loading="lazy" src={`/inquire-${year}/${file}`} alt={data.figureAlt?.[index]?.[figureIndex] ?? data.body[index]} />
        )) : undefined}
        idPrefix={`archive-${year}-${reading.id}`} unicodeWordBoundaries />
      {data.unanchoredVocabulary?.length ? <section className="inquire-archive-extra-vocabulary" aria-label="词汇补充">
        <h2>词汇补充</h2>
        {data.unanchoredVocabulary.map((term) => {
          const card = data.vocabulary?.find((item) => item.term === term);
          return card ? <details key={term}>
            <summary>{card.term}{card.meaning ? ` · ${card.meaning}` : ""}</summary>
            <p>{card.text}</p>
          </details> : null;
        })}
      </section> : null}
      {questions.length > 0 && <section className={exerciseStyles.exercises} aria-label="练习">
        <hr className={exerciseStyles.divider} />
        <header className={exerciseStyles.header}><h2>Exercises</h2></header>
        {questions.map(([number, prompt]) => <section className={exerciseStyles.question} key={number}>
          <h3>{number}. {(data.exerciseTitles ?? exerciseTitles)[Number(number) - 1]}</h3>
          {data.exerciseNotes?.[number] && <p lang="zh-CN">{data.exerciseNotes[number]}</p>}
          <ExerciseQuestion readingKey={`${year}-${reading.id}-1`} number={number} type={data.exerciseTypes?.[number]} prompt={prompt} answer={answers[number] || (year !== "2025" ? "原稿答案待核实" : "")} choiceNote={number === "2" ? data.choiceNote : undefined} meanings={data.optionMeaningsByQuestion?.[number] ?? (number === "2" ? data.optionMeanings ?? (year === "2025" ? meaningsByReading[reading.id] : undefined) : undefined) ?? []} focus={data.exerciseFocusByQuestion?.[number] ?? (number === "2" ? data.exerciseFocus : undefined)} />
        </section>)}
      </section>}
    </>}
  </article>;
}
