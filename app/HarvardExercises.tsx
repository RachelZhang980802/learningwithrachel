"use client";

import { AnswerBlank } from "./CommencementExercises";
import styles from "./CommencementExercises.module.css";

export function HarvardExercises() {
  return <section className={styles.exercises} aria-labelledby="harvard-exercises-title">
    <hr className={styles.divider} />
    <header className={styles.header}>
      <h2 id="harvard-exercises-title">Exercises </h2>
    </header>
    <section className={styles.question} aria-labelledby="harvard-vocabulary-title">
      <h3 id="harvard-vocabulary-title">1. Vocabulary in Context</h3>
      <p><AnswerBlank answer="acquiesce" label="第 1 题第 1 空答案" />: to do what sb. else wants, or allow sth. to happen, even though you do not really agree with it</p>
      <p><AnswerBlank answer="understate" label="第 1 题第 2 空答案" />: to describe sth. in a way that makes it seem less important, serious, or difficult than it really is</p>
    </section>
    <section className={styles.question} aria-labelledby="harvard-choice-title">
      <h3 id="harvard-choice-title">2. Word Meaning in Context</h3>
      <p>Which of the following underlined words is closest in meaning to the one in the sentence &quot;The development was a stunning <u>break</u> from the submission to government coercion that, in recent decades, I’d come to expect.&quot;? <AnswerBlank answer="C" label="第 2 题答案" variant="choice" /></p>
      <ol className={styles.options} type="A">
        <li>We took a short <u>break</u> after lunch. <span className={styles.optionMeaning} lang="zh-CN">（休息）</span></li>
        <li>Her first big <u>break</u> came at a local theatre. <span className={styles.optionMeaning} lang="zh-CN">（难得的机遇）</span></li>
        <li>The reform was a sharp <u>break</u> with tradition. <span className={styles.optionMeaning} lang="zh-CN">（与旧有做法的决裂）</span></li>
        <li>A <u>break</u> in the pipe caused a leak. <span className={styles.optionMeaning} lang="zh-CN">（破裂处）</span></li>
      </ol>
    </section>
    <section className={styles.question} aria-labelledby="harvard-translation-title">
      <h3 id="harvard-translation-title">3. Translate into English</h3>
      <p lang="zh-CN">许多学生希望学校通过终止校园军事招募来表示抗议，但联邦法律将资金接收与允许军方进入挂钩。</p>
      <AnswerBlank variant="translation" label="第 3 题参考译文" answer="Many students wanted the school to protest by ending military recruitment on campus, but a federal law conditioned the receipt of funding on military access." />
    </section>
  </section>;
}
