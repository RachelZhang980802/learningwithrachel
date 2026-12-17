"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { findSource } from "./exerciseSource";
import glosses from "./exerciseGlosses.json";
import forms from "./exerciseForms.json";
import themeGlosses from "./themeGlosses.json";
import styles from "./CommencementExercises.module.css";

const meanings: Record<string, Record<string, string>> = glosses;
const surfaceForms: Record<string, Record<string, string>> = forms;
const themes: Record<string, string> = themeGlosses;

export function AnswerBlank({ answer, label, variant = "word", readingKey = "" }: {
  answer: ReactNode; label: string; variant?: "word" | "choice" | "translation"; readingKey?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const [feedback, setFeedback] = useState<{ host: Element; source: ReturnType<typeof findSource>; zh?: string }>();
  const [visiting, setVisiting] = useState(false);
  useLayoutEffect(() => {
    const button = ref.current;
    if (!button || !revealed) return;
    const word = button.textContent?.trim() ?? "";
    const group = button.closest("[data-choice-question]") ?? button.closest("section");
    let zh = (meanings[readingKey] ?? themes)[word];
    if (variant === "choice") {
      const index = word.match(/[A-D]/)?.[0]?.charCodeAt(0);
      if (index) zh = meanings[readingKey]?.choice ?? group?.querySelectorAll("ol li")[index - 65]?.querySelector('[lang="zh-CN"]')?.textContent?.replace(/^（|）$/g, "") ?? "";
    }
    if (variant === "translation") {
      const prompt = button.previousElementSibling;
      if (prompt?.matches('p[lang="zh-CN"]')) prompt.classList.add(styles.translated);
    }
    setFeedback({host: button.closest("p") ?? button.parentElement!, source: findSource(button, variant, surfaceForms[readingKey]?.[word]), zh});
    const prompt = button.previousElementSibling;
    return () => prompt?.classList.remove(styles.translated);
  }, [revealed, readingKey, variant]);
  useEffect(() => {
    const source = feedback?.source;
    if (!visiting || !source) return;
    const { el, range } = source;
    el.classList.add("inquire-source-paragraph");
    if (typeof Highlight !== "undefined") CSS.highlights.set("inquire-source", new Highlight(range));
    const rect = range.getBoundingClientRect();
    window.scrollBy({top: rect.top - Math.max(110, (window.innerHeight - rect.height) / 2), behavior:"instant"});
    const leave = () => setVisiting(false);
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") returnToExercise(); };
    document.addEventListener("inquire-source-change", leave);
    document.addEventListener("keydown", escape);
    return () => {
      el.classList.remove("inquire-source-paragraph");
      CSS.highlights?.delete("inquire-source");
      document.removeEventListener("keydown", escape);
      document.removeEventListener("inquire-source-change", leave);
    };
  }, [visiting, feedback]);

  function returnToExercise() {
    setVisiting(false);
    ref.current?.focus({preventScroll:true});
    ref.current?.scrollIntoView({block:"center", behavior:"instant"});
  }

  return <><button ref={ref}
    type="button"
    className={`${styles.blank} ${styles[variant]}`}
    aria-label={`${revealed ? "隐藏" : "显示"}${label}`}
    aria-expanded={revealed}
    data-editable-skip
    onClick={(event) => {
      setRevealed(!revealed);
      setFeedback(undefined);
      setVisiting(false);
      if (variant === "choice") {
        const group = event.currentTarget.closest("[data-choice-question]") ?? event.currentTarget.closest("section");
        group?.setAttribute("data-choice-answer-revealed", String(!revealed));
      }
    }}
  ><span aria-live="polite">{revealed ? answer : <span aria-hidden="true">{variant === "choice" ? "（　）" : "\u00a0"}</span>}</span></button>
  {revealed && feedback && createPortal(<span className={styles.feedback} lang="zh-CN" data-editable-skip>
    {feedback.zh && <span>（{feedback.zh}）</span>}
    {feedback.source ? <button type="button" className={styles.source}
      aria-label={feedback.source.termOnly ? "查看原词" : "查看原文"}
      onClick={() => { document.dispatchEvent(new Event("inquire-source-change")); setVisiting(true); }}><span aria-hidden="true">❄︎</span></button>
      : <small>当前摘录中未找到对应原句</small>}
  </span>, feedback.host)}
  {visiting && createPortal(<button type="button" className={styles.back} onClick={returnToExercise}>返回练习</button>, document.body)}
  </>;
}

export function CommencementExercises() {
  return <section className={styles.exercises} aria-labelledby="commencement-exercises-title">
    <hr className={styles.divider} />
    <header className={styles.header}>
      <h2 id="commencement-exercises-title">Exercises</h2>
    </header>
    <section className={styles.question} aria-labelledby="commencement-vocabulary-title">
      <h3 id="commencement-vocabulary-title">1. Vocabulary in Context</h3>
      <p><AnswerBlank answer="drop names" label="第 1 题第 1 空答案" />: to mention famous people you know or have met in order to impress others</p>
      <p><AnswerBlank answer="vicissitude" label="第 1 题第 2 空答案" />: one of the many changes and problems in a situation or in your life, that you have to deal with</p>
    </section>
    <section className={styles.question} aria-labelledby="commencement-choice-title">
      <h3 id="commencement-choice-title">2. Word Meaning in Context</h3>
      <p>Which of the following underlined words is closest in meaning to the one in the sentence &quot;Don&apos;t see this as a void; see it as a permission <u>slip</u>.&quot;? <AnswerBlank answer="A" label="第 2 题答案" variant="choice" /></p>
      <ol className={styles.options} type="A">
        <li>He checked the betting <u>slip</u> before the horse race. <span className={styles.optionMeaning} lang="zh-CN">（赛马下注单）</span></li>
        <li>There were a few <u>slips</u> in the translation. <span className={styles.optionMeaning} lang="zh-CN">（错误；疏漏）</span></li>
        <li>You will need a half <u>slip</u> for that dress. <span className={styles.optionMeaning} lang="zh-CN">（衬裙）</span></li>
        <li>One <u>slip</u> and you could fall to your death. <span className={styles.optionMeaning} lang="zh-CN">（失足；差错）</span></li>
      </ol>
    </section>
    <section className={styles.question} aria-labelledby="commencement-translation-title">
      <h3 id="commencement-translation-title">3. Translate into English</h3>
      <p lang="zh-CN">该理论认为，接触天才之作具有拓展意识的力量。若你常与天才（之作）为伴，你的思想终将比只接触平庸之物时更为宽广深邃。</p>
      <AnswerBlank variant="translation" label="第 3 题参考译文" answer="This theory is based on the idea that exposure to genius has the power to expand your consciousness. If you spend a lot of time with genius, your mind will end up bigger and broader than if you spend your time only with run-of-the-mill stuff." />
    </section>
  </section>;
}
