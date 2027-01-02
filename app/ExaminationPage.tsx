"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import grammarData from "./examinationGrammar.json";
import wordData from "./examinationWords.json";

const articleTitles = [
  "I Become a Student", "Should the Robots Be Taxed?", "Roommates",
  "Never Trust Appearances", "Courage",
  "Reading", "What We Gain or Lose in Cities",
  "The Guide to Being a Foodie Without Being Culturally Appropriative",
  "Stop Telling Me to Travel like a Local, Okay?", "Two Ways of Seeing a River",
];
type Mode = "word" | "grammar";
type Selection = { mode: Mode; article: string; batch?: boolean };
type Question = (typeof grammarData)[number];
type WordCard = (typeof wordData)["01"][number];
const words: Record<string, WordCard[]> = wordData;
const articles = Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, "0"));
const labels = ["A", "B", "C", "D"];
const storageKey = "examination-grammar-v1";
// Keep this signature tied to question content so a future revision cannot
// display a saved answer against different options.
const signatures = Object.fromEntries(grammarData.map(q => [q.id, JSON.stringify([q.prompt, q.options, q.answer])]));
type SavedAnswers = Record<string, { selected: number; signature: string }>;

function readSelection(): Selection {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("article") ?? "01";
  return {
    mode: params.get("mode") === "grammar" ? "grammar" : "word",
    article: articles.includes(requested) ? requested : "01",
    batch: params.get("batch") === "1",
  };
}

function ExamHeader({ selection, onChoose }: { selection: Selection; onChoose: (selection: Selection) => void }) {
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <header className="site-header">
    <a className="wordmark" href="/">
      <span className="ink-mark" aria-hidden="true"><img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt="" /></span>
      <span className="brand-name">NegentropyLearning</span>
    </a>
    <nav aria-label="Global navigation">
      <a href="/">Home</a>
      <a href="/?open=library">Library</a>
      <a href="/?open=inquire">Inquire Lab</a>
      <a href="/writing-tasks">Writing</a>
      <button ref={trigger} type="button" className="is-current" popoverTarget="exam-articles"
        onClick={event => {
          const bottom = event.currentTarget.closest("header")!.getBoundingClientRect().bottom;
          menu.current?.style.setProperty("--exam-top", bottom + 8 + "px");
        }}>Examination</button>
      <a href="/ielts/the-book.html">The Book</a>
    </nav>
    <div id="exam-articles" popover="auto" ref={menu}>
      {(["word", "grammar"] as const).map(mode => {
        const label = mode === "word" ? "Words" : "Grammar";
        return <section key={mode} aria-label={label}>
          <strong>{label}</strong>
          {articles.map((article, index) => <a key={article}
            href={"/examination?mode=" + mode + "&article=" + article}
            title={articleTitles[index]} aria-label={label + " " + article + " · " + articleTitles[index]}
            aria-current={selection.mode === mode && selection.article === article ? "page" : undefined}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              menu.current?.hidePopover();
              trigger.current?.focus();
              onChoose({ mode, article });
            }}>{article}</a>)}
        </section>;
      })}
      <section aria-label="Vocabulary modes">
        <strong>Vocabulary modes</strong>
        {["01–05", "06–10", "01–10"].map(range => <a key={range}
          href={`/examination/vocabulary/${range}?level=one`}
          aria-label={`Vocabulary mode ${range}`}>{range}</a>)}
      </section>
    </div>
  </header>;
}

function Pager({ index, total, onChange, noun }: { index: number; total: number; onChange: (index: number) => void; noun: string }) {
  return <div className="exam-pager" aria-label={noun + " navigation"}>
    <button type="button" onClick={() => onChange(index - 1)} disabled={index === 0} aria-label={"Previous " + noun}>← <span>Previous</span></button>
    <output aria-live="polite" aria-label={noun + " progress"}>{index + 1} / {total}</output>
    <button type="button" onClick={() => onChange(index + 1)} disabled={index === total - 1} aria-label={"Next " + noun}><span>Next</span> →</button>
  </div>;
}

function WordPager({ index, total, onChange, onRandom }: { index: number; total: number; onChange: (index: number) => void; onRandom: () => void }) {
  return <div className="exam-pager" aria-label="card navigation">
    <button type="button" onClick={() => onChange(index - 1)} disabled={index === 0} aria-label="Previous card">← <span>Previous</span></button>
    <output aria-live="polite" aria-label="card progress">{index + 1} / {total}</output>
    <button type="button" onClick={() => onChange(index + 1)} disabled={index === total - 1} aria-label="Next card"><span>Next</span> →</button>
    <button type="button" className="exam-random-entry" onClick={onRandom} aria-label="Open random 20 word quiz">〄 <span>Random 20</span></button>
  </div>;
}

function WordQuiz({ card, index, total, article, onChange, onRandom }: { card: WordCard; index: number; total: number; article: string; onChange: (index: number) => void; onRandom: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const wordParts = [...card.word.matchAll(/\S+/g)];
  const phraseSize = {
    "--exam-letter-count": wordParts.reduce((count, part) => count + [...part[0]].length, 0),
    "--exam-space-count": wordParts.length - 1,
  } as CSSProperties;
  const blanks = card.missing;

  return <section className="exam-word-workspace" aria-label={"Word Quiz Article " + article}>
    <article className="exam-word-card" style={phraseSize} data-side={flipped ? "back" : "front"}>
      <header><h1>Word Quiz</h1><span>Article {article}</span></header>
      {flipped ? <div className="exam-word-back">
        <h2>{card.word}</h2>
        <p className="exam-word-meaning" lang="zh-CN"><i lang="en">{card.displayPartOfSpeech}</i> {card.meaning}</p>
        <blockquote>{card.targetRanges.map(([start, end], rangeIndex) => <Fragment key={start}>{card.sentence.slice(rangeIndex === 0 ? 0 : card.targetRanges[rangeIndex - 1][1], start)}<strong>{card.sentence.slice(start, end)}</strong></Fragment>)}{card.sentence.slice(card.targetEnd)}</blockquote>
        <p className="exam-source">Article {article} · {card.sentenceId === 0 ? "Title" : "Sentence " + card.sentenceId}</p>
      </div> : <div className="exam-word-front">
        <div className="exam-letters" aria-label={"Complete this word " + [...card.word].map((letter, position) => blanks.includes(position) ? "blank" : letter).join(" ")}>
          {wordParts.map(part => <span className="exam-letter-word" key={part.index}>{[...part[0]].map((letter, letterIndex) => { const position = part.index! + letterIndex; return blanks.includes(position)
            ? <button key={position} type="button"
              className={"exam-letter-blank" + (revealed.includes(position) ? " is-revealed" : "")}
              onClick={() => setRevealed(old => old.includes(position) ? old : [...old, position])}
              aria-label={revealed.includes(position)
                ? "Missing letter " + (blanks.indexOf(position) + 1) + ": " + letter
                : "Reveal missing letter " + (blanks.indexOf(position) + 1)}>
              {revealed.includes(position) ? letter : ""}
            </button>
            : <span key={position} aria-hidden="true">{letter}</span>; })}</span>)}
        </div>
      </div>}
      <button className="exam-flip" type="button" onClick={() => setFlipped(value => !value)}
        aria-label={flipped ? "Show word front" : "Flip card to reveal word"} aria-pressed={flipped}>
        <span aria-hidden="true">⟳</span> {flipped ? "Show front" : "Flip card"}
      </button>
    </article>
    <WordPager index={index} total={total} onChange={onChange} onRandom={onRandom} />
  </section>;
}

const WORD_BATCH_SIZE = 20;

function shuffle<T>(items: readonly T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function blankPositions(card: WordCard) {
  const chars = [...card.word];
  const valid = chars.map((char, index) => /[A-Za-z]/.test(char) ? index : -1).filter(index => index >= 0);
  const supplied = card.missing.filter(index => valid.includes(index));
  const needed = Math.max(2, Math.min(4, Math.ceil(valid.length * .24)));
  return shuffle([...new Set([...supplied, ...shuffle(valid)])]).slice(0, needed).sort((a, b) => a - b);
}

function createWordBatch(cards: WordCard[], article: string) {
  const size = Math.min(WORD_BATCH_SIZE, cards.length);
  const previousKey = "word-quiz-last-batch-" + article;
  let batch = shuffle(cards).slice(0, size);
  const signature = () => batch.map(card => card.id).join("|");
  try {
    const previous = sessionStorage.getItem(previousKey);
    if (previous && signature() === previous && cards.length > size) {
      batch = shuffle(cards).slice(0, size);
    }
    sessionStorage.setItem(previousKey, signature());
  } catch { /* Random batches still work when storage is unavailable. */ }
  return batch.map(card => ({ card, blanks: blankPositions(card) }));
}

function WordMask({ card, blanks, revealed, onReveal }: {
  card: WordCard; blanks: number[]; revealed: number[]; onReveal: (position: number) => void;
}) {
  return <span className="exam-batch-word" aria-label={"Complete " + card.word}>
    {[...card.word].map((letter, position) => {
      if (letter === " ") return <span key={position} className="exam-batch-space" aria-hidden="true" />;
      if (!blanks.includes(position)) return <span key={position} aria-hidden="true">{letter}</span>;
      const isRevealed = revealed.includes(position);
      return <button key={position} type="button" className={"exam-batch-blank" + (isRevealed ? " is-revealed" : "")}
        onClick={() => onReveal(position)} aria-label={isRevealed ? "Revealed letter " + letter : "Reveal this letter"}>
        {isRevealed ? letter : ""}
      </button>;
    })}
  </span>;
}

function WordBatchQuiz({ cards, article, onChange, onBack }: { cards: WordCard[]; article: string; onChange: (index: number) => void; onBack: () => void }) {
  const [batch, setBatch] = useState<{ card: WordCard; blanks: number[] }[]>([]);
  const [revealed, setRevealed] = useState<Record<string, number[]>>({});
  const articleIndex = Number(article) - 1;
  const layout = "layout-" + article;

  useEffect(() => {
    setBatch(createWordBatch(cards, article));
    setRevealed({});
  }, [cards, article]);

  function reveal(cardId: string, position: number) {
    setRevealed(old => ({ ...old, [cardId]: [...new Set([...(old[cardId] ?? []), position])] }));
  }

  function newBatch() {
    setBatch(createWordBatch(cards, article));
    setRevealed({});
  }

  return <section className={"exam-batch-workspace " + layout} aria-label={"Random word quiz Article " + article}>
    <article className="exam-word-card exam-batch-card">
      <header>
        <div><h1>Word Quiz</h1><p>20 random words · Article {article} only</p></div>
        <span>Article {article}</span>
      </header>
      <div className="exam-batch-instruction">Click each blank to reveal the answer.</div>
      <div className="exam-batch-grid">
        {batch.map(({ card, blanks }, index) => <div className="exam-batch-item" key={card.id}>
          <span className="exam-batch-number">{String(index + 1).padStart(2, "0")}</span>
          <WordMask card={card} blanks={blanks} revealed={revealed[card.id] ?? []} onReveal={position => reveal(card.id, position)} />
        </div>)}
      </div>
      <div className="exam-batch-actions">
        <button className="exam-flip" type="button" onClick={newBatch}><span aria-hidden="true">⟳</span> New random 20</button>
      </div>
    </article>
    <div className="exam-pager" aria-label="Article navigation">
      <button type="button" onClick={() => onChange(articleIndex - 1)} disabled={articleIndex === 0}>← <span>Previous article</span></button>
      <output aria-live="polite">Article {article} · 20 words</output>
      <button type="button" onClick={() => onChange(articleIndex + 1)} disabled={articleIndex === 9}><span>Next article</span> →</button>
      <button type="button" className="exam-full-list-entry" onClick={onBack} aria-label="Return to full word list">↩ <span>Full list</span></button>
    </div>
  </section>;
}

function GrammarQuiz({ question, index, total, article, selected, onAnswer, onChange }: {
  question: Question; index: number; total: number; article: string; selected: number | undefined;
  onAnswer: (value: number) => void; onChange: (index: number) => void;
}) {
  const [collapsedQuestion, setCollapsedQuestion] = useState<string | null>(null);
  const feedbackHidden = collapsedQuestion === question.id;
  const answered = selected !== undefined;
  const correct = selected === question.answer;
  return <section className="exam-grammar-workspace" aria-label={"Grammar Quiz Article " + article}>
    <header className="exam-grammar-header">
      <p>Grammar Quiz <span aria-hidden="true">·</span> Article {article}</p>
      {answered && <div className="exam-focus"><h2>{question.focus}</h2></div>}
    </header>
    <h1 className="exam-prompt">{question.prompt}</h1>
    <div className="exam-options" role="group" aria-label="Answer options">
      {question.options.map((option, optionIndex) => {
        const isCorrect = answered && optionIndex === question.answer;
        const isWrong = answered && optionIndex === selected && !correct;
        return <button type="button" key={labels[optionIndex]}
          className={"exam-option" + (isCorrect ? " is-correct" : "") + (isWrong ? " is-wrong" : "")}
          aria-pressed={selected === optionIndex} aria-disabled={answered}
          onClick={() => { if (!answered) onAnswer(optionIndex); }}>
          <span className="exam-option-label">{labels[optionIndex]}</span><span>{option}</span>
          {isCorrect && <small aria-label="Correct answer">✓</small>}{isWrong && <small aria-label="Your incorrect selection">×</small>}
        </button>;
      })}
    </div>
    {answered && <>
      {feedbackHidden && <button type="button" className="exam-show-feedback" aria-expanded={false} aria-controls={question.id + "-feedback"} onClick={() => setCollapsedQuestion(null)}>展开解析 ▾</button>}
      <section id={question.id + "-feedback"} hidden={feedbackHidden} className={"exam-feedback" + (correct ? " is-correct" : " is-wrong")} aria-label="Answer feedback">
      <header className="exam-feedback-result" lang="zh-CN"><span role="status">{correct ? "✓ 回答正确" : "× 回答错误"} · 正确答案 {labels[question.answer]}</span><button type="button" className="exam-hide-feedback" aria-expanded={true} aria-controls={question.id + "-feedback"} onClick={() => setCollapsedQuestion(question.id)}>收起解析 ▴</button></header>
      <p lang="zh-CN">{question.explanation}</p>
      <ol className="exam-option-reasons" aria-label="Option explanations">
        {question.optionExplanations.map((reason, i) => <li key={labels[i]} lang="zh-CN"><b>{labels[i]} {i === question.answer ? "✓" : "×"}</b><span>{reason}</span></li>)}
      </ol>
      <details className="exam-connection"><summary>查看对应文章考点</summary>
        <p>Article {question.connection.article} · {question.connection.location}</p>
        {question.connection.quote && <blockquote>{question.connection.quote}</blockquote>}
        {"topic" in question.connection && <p lang="zh-CN">{question.connection.topic}</p>}
        {question.references.map(reference => <p key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.title} ↗</a></p>)}
      </details>
    </section></>}
    <Pager index={index} total={total} onChange={onChange} noun="question" />
  </section>;
}

export function ExaminationPage() {
  const [selection, setSelection] = useState<Selection>({ mode: "word", article: "01" });
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<SavedAnswers>({});
  const [restored, setRestored] = useState(false);
  const workspace = useRef<HTMLDivElement>(null);
  const key = selection.mode + "-" + selection.article + (selection.batch ? "-batch" : "");
  const index = positions[key] ?? 0;
  const cards = words[selection.article] ?? [];
  const questions = grammarData.filter(q => q.article === selection.article);
  const available = selection.mode === "word" ? cards.length > 0 : questions.length > 0;
  const article = available ? selection.article : "01";

  useEffect(() => {
    const restoreUrl = () => setSelection(readSelection());
    restoreUrl();
    window.addEventListener("popstate", restoreUrl);
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "{}");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) {
        const valid = Object.entries(saved).filter(([id, value]) =>
          value && typeof value === "object" && Number.isInteger(value.selected) && value.selected >= 0 && value.selected < 4 && value.signature === signatures[id]);
        setAnswers(Object.fromEntries(valid));
      }
    } catch { /* A fresh quiz remains usable when session storage is unavailable. */ }
    setRestored(true);
    return () => window.removeEventListener("popstate", restoreUrl);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify(answers)); } catch { /* In-memory navigation still retains answers. */ }
  }, [answers, restored]);

  function choose(next: Selection) {
    if (next.mode !== selection.mode || next.article !== selection.article || Boolean(next.batch) !== Boolean(selection.batch)) {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", next.mode); url.searchParams.set("article", next.article);
      if (next.batch) url.searchParams.set("batch", "1"); else url.searchParams.delete("batch");
      window.history.pushState(null, "", url);
      setSelection(next);
      window.scrollTo({ top: 0 });
    }
  }

  function changePosition(next: number) {
    setPositions(old => ({ ...old, [key]: next }));
    if (workspace.current && window.scrollY > workspace.current.offsetTop) workspace.current.scrollIntoView({ block: "start" });
  }

  const question = questions[index];
  const answer = question && answers[question.id];
  return <main className={"examination-page exam-article-" + article}>
    <div className="exam-backdrop" aria-hidden="true"><img src={"/examination/article-" + article + (article === "07" ? "-cutout-complete.png" : Number(article) >= 6 ? "-cutout.png" : ".webp")} alt="" /></div>
    <ExamHeader selection={selection} onChoose={choose} />
    <div ref={workspace} className="exam-workspace">
      {available ? selection.mode === "word"
        ? selection.batch
          ? <WordBatchQuiz key={key} cards={cards} article={selection.article}
            onChange={next => choose({ mode: "word", article: articles[next], batch: true })}
            onBack={() => choose({ mode: "word", article: selection.article })} />
          : <WordQuiz key={key + "-" + index} card={cards[index]} index={index} total={cards.length} article={selection.article}
            onChange={changePosition}
            onRandom={() => choose({ mode: "word", article: selection.article, batch: true })} />
        : <GrammarQuiz question={question} index={index} total={questions.length} article={selection.article}
          selected={answer?.selected} onAnswer={selected => setAnswers(old => ({ ...old, [question.id]: { selected, signature: signatures[question.id] } }))}
          onChange={changePosition} />
        : <section className="exam-coming-soon"><p>{selection.mode === "word" ? "Word Quiz" : "Grammar Quiz"} · Article {selection.article}</p><h1>Coming soon</h1></section>}
    </div>
  </main>;
}
