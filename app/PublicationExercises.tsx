import { AnswerBlank } from "./CommencementExercises";
import styles from "./CommencementExercises.module.css";
import { publicationPractice } from "./publicationPractice";

export function PublicationExercises({ article }: { article: { title: string } }) {
  const practice = publicationPractice.get(article);
  if (!practice) return null;
  const [before, after] = practice.sentence.split(practice.target);
  return <section className={styles.exercises} aria-labelledby="publication-exercises">
    <header className={styles.header}><h2 id="publication-exercises">Exercises</h2></header>
    <section className={styles.question}>
      <h3>1. Vocabulary in Context</h3>
      {practice.vocabulary.map(([word, definition], index) => <p key={word}>
        <AnswerBlank answer={word} label={`第 1 题第 ${index + 1} 空答案`} />: {definition}
      </p>)}
    </section>
    <section className={styles.question} data-choice-question>
      <h3>2. Word Meaning in Context</h3>
      <p>Which of the following underlined words is closest in meaning to the one in the sentence &quot;{before}<u>{practice.target}</u>{after}&quot;? <AnswerBlank variant="choice" answer={practice.answer} label="第 2 题答案" /></p>
      <ol className={styles.options} type="A">
        {practice.options.map(([example, meaning]) => {
          const [start, word, end] = example.split("*");
          return <li key={example}>{start}<u>{word}</u>{end} <span className={styles.optionMeaning} lang="zh-CN">（{meaning}）</span></li>;
        })}
      </ol>
    </section>
    <section className={styles.question}>
      <h3>3. Translate into English</h3>
      <p lang="zh-CN">{practice.chinese}</p>
      <AnswerBlank variant="translation" label="第 3 题参考译文" answer={practice.original} />
    </section>
  </section>;
}
