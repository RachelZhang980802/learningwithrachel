"use client";

import { AnswerBlank } from "./CommencementExercises";
import styles from "./CommencementExercises.module.css";

export function ParentifiedChildExercises() {
  return <section className={styles.exercises} aria-labelledby="parentified-child-exercises-title">
    <hr className={styles.divider} />
    <header className={styles.header}>
      <h2 id="parentified-child-exercises-title">Exercises</h2>
    </header>
    <section className={styles.question} aria-labelledby="parentified-child-vocabulary-title">
      <h3 id="parentified-child-vocabulary-title" lang="zh-CN">1. 根据英文释义写出文中出现的对应单词或词组</h3>
      <p><AnswerBlank answer="channel" label="第 1 题第 1 空答案" />: to direct something into a particular place or situation</p>
      <p><AnswerBlank answer="misstep" label="第 1 题第 2 空答案" />: a mistake, especially one that is caused by not understanding a situation correctly</p>
    </section>
    <section className={styles.question} aria-labelledby="parentified-child-choice-title">
      <h3 id="parentified-child-choice-title" lang="zh-CN">2. 一词多义</h3>
      <p>Which of the following underlined words is closest in meaning to the one in the sentence “Their childhood stories were dominated by watching one parent beat the other, or a parent with undiagnosed depression, or other <u>shades</u> of pervasive discord between their parents.”? <AnswerBlank answer="D" label="第 2 题答案" variant="choice" /></p>
      <ol className={styles.options} type="A">
        <li>I bought a new <u>shade</u> for the lamp. <span className={styles.optionMeaning} lang="zh-CN">（灯罩）</span></li>
        <li>The painting needs more light and <u>shade</u>. <span className={styles.optionMeaning} lang="zh-CN">（色彩的深浅浓淡）</span></li>
        <li>We sat down in the <u>shade</u> of the wall. <span className={styles.optionMeaning} lang="zh-CN">（背阴）</span></li>
        <li>The word has many <u>shades</u> of meaning. <span className={styles.optionMeaning} lang="zh-CN">（种类；差别）</span></li>
      </ol>
    </section>
    <section className={styles.question} aria-labelledby="parentified-child-translation-title">
      <h3 id="parentified-child-translation-title" lang="zh-CN">3. 翻译：根据给定中文回译英文</h3>
      <p lang="zh-CN">尽管兢兢业业，但此人的内心世界可能一片荒芜。如果你问她，她可能会说她正在拼尽最后一丝力气，或者她希望有一个像她一样的朋友。</p>
      <AnswerBlank variant="translation" label="第 3 题参考译文" answer="Despite her conscientiousness, this person’s inner world may be impoverished and, if you asked her, she might say she’s running on fumes, or that she wished she had a friend like her." />
    </section>
  </section>;
}
