import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const json = async name => JSON.parse(await readFile(new URL("../" + name, import.meta.url), "utf8"));
const [words, grammar, audit, first, earlyLessons, coverage, laterLessons, bookQuizzes] = await Promise.all([
  json("app/examinationWords.json"), json("app/examinationGrammar.json"), json("docs/examination-grammar-audit.json"),
  json("app/article01Syntax.json"), json("app/article02to05Lessons.json"),
  json("docs/examination-coverage.json"), json("app/article06to10Lessons.json"), json("app/book2Quiz.json"),
]);

const lessons = { ...earlyLessons, ...laterLessons };

test("all 822 source vocabulary rows have a distinct card and exact article sentence", () => {
  assert.deepEqual(Object.keys(words).sort().map(article => words[article].length), [60, 51, 78, 62, 71, 138, 110, 87, 84, 81]);
  assert.equal(coverage.wordSourceRows.length, 822);
  assert.deepEqual(coverage.missingVocabularyRows, []);
  const seen = new Set();
  for (const [article, cards] of Object.entries(words)) {
    for (const card of cards) {
      assert.ok(!seen.has(card.id)); seen.add(card.id);
      const source = coverage.wordSourceRows.find(row => row.article === article && row.row === Number(card.sourceRow));
      assert.ok(source);
      assert.equal(source.cardId, card.id);
      assert.equal(source.word, card.sourceWord);
      assert.equal(source.meaning, card.meaning);
      assert.equal(source.partOfSpeech, card.partOfSpeech);
      const sentence = card.sentenceId === 0 ? lessons[article].title : article === "01" ? first[card.sentenceId].text : lessons[article].sentences.find(s => s.id === card.sentenceId).text;
      assert.equal(card.sentence, sentence);
      assert.ok(card.targetRanges.length > 0);
      let end = 0;
      for (const [start, next] of card.targetRanges) {
        assert.ok(start >= end && next > start && next <= sentence.length);
        assert.match(sentence.slice(start, next), /[a-z]/i);
        end = next;
      }
      assert.equal(end, card.targetEnd);
      assert.ok(card.missing.length >= 1 && card.missing.length <= 2);
      assert.equal(new Set(card.missing).size, card.missing.length);
      assert.ok(card.missing.every(position => position > 0 && position < card.word.length - 1 && /[a-z]/i.test(card.word[position])));
    }
  }
  assert.equal(seen.size, coverage.wordSourceRows.length);
});

test("all 128 spreadsheet grammar focus rows connect to a published question", () => {
  assert.equal(coverage.grammarFocusRows.length, 128);
  for (const row of coverage.grammarFocusRows) {
    const question = grammar.find(q => q.sourceNumber === row.questionNumber);
    assert.equal(question.article, row.article);
    assert.equal(question.sourceFocus.row, row.row);
    assert.equal(question.sourceFocus.topic, row.topic);
  }
  assert.deepEqual(coverage.missingGrammarNumbers, []);
});

test("grammar source numbers, article groups and the two final review questions stay intact", () => {
  assert.equal(grammar.length, 260);
  assert.deepEqual(grammar.map(q => q.sourceNumber), Array.from({ length: 260 }, (_, i) => i + 1));
  assert.deepEqual(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"].map(a => grammar.filter(q => q.article === a).length), [19, 27, 25, 28, 31, 26, 26, 26, 26, 26]);
  assert.deepEqual(grammar.slice(128, 130).map(q => [q.article, q.mixedReview]), [["05", true], ["05", true]]);
  assert.equal(grammar[128].connection.article, "05");
  assert.equal(grammar[128].connection.sentenceId, 3);
  assert.deepEqual(grammar[128].sourceFocus.supportingRows, [105, 128]);
  assert.equal(grammar[129].connection.article, "05");
  for (const question of grammar) {
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.answer >= 0 && question.answer < 4);
    assert.equal(question.optionExplanations.length, 4);
    assert.ok(question.optionExplanations.every(s => s.trim()));
    assert.match(question.focus, /^[A-Za-z][A-Za-z ’–+.-]+$/);
    assert.equal(question.status, "approved");
  }
});

test("the audit preserves each original question and the published revision", () => {
  for (const [index, entry] of audit.questions.entries()) {
    assert.equal(entry.sourceNumber, index + 1);
    assert.deepEqual(entry.published, grammar[index]);
    assert.equal(entry.original.options.length, 4);
    assert.equal(entry.original.sourceNumber, entry.sourceNumber);
    assert.ok(entry.changes.length > 0);
    assert.deepEqual(entry.unresolved, []);
    assert.equal(entry.uniquenessReview.result, "unique-in-stated-context");
    assert.deepEqual(entry.uniquenessReview.acceptedOptions, [String.fromCharCode(65 + grammar[index].answer)]);
    assert.equal(entry.uniquenessReview.optionDecisions.length, 4);
    assert.deepEqual(entry.uniquenessReview.optionDecisions.map(d => d.reason), grammar[index].optionExplanations);
    const connection = grammar[index].connection;
    if (connection.kind === "text") {
      const original = connection.article === "01" ? first[connection.sentenceId].text
        : lessons[connection.article].sentences.find(s => s.id === connection.sentenceId).text;
      assert.equal(connection.quote, original);
    } else if (Number(connection.article) >= 6) {
      const unit = bookQuizzes.find(u => u.articleNumber === connection.article);
      const ids = new Set(unit.categories.flatMap(c => c.exercises.map(e => e.id)));
      assert.ok(connection.exerciseIds.length > 0);
      assert.ok(connection.exerciseIds.every(id => ids.has(id)));
    }
  }
});

test("difficulty review covers every question and preserves its original focus mapping", () => {
  const review = audit.difficultyRecheck;
  assert.equal(review.reviewedQuestions, 130);
  assert.equal(review.revisedNumbers.length, 73);
  assert.equal(review.retainedNumbers.length, 57);
  assert.deepEqual([...review.revisedNumbers, ...review.retainedNumbers].sort((a, b) => a - b), grammar.slice(0, 130).map(q => q.sourceNumber));
  for (const entry of audit.questions.slice(0, 130)) {
    const revised = review.revisedNumbers.includes(entry.sourceNumber);
    assert.equal(entry.difficultyReview.decision, revised ? "revised" : "retained");
    assert.equal(entry.difficultyReview.focus, entry.published.focus);
    assert.ok(entry.difficultyReview.reason.trim());
    if (revised) assert.ok(entry.reviewHistory.length > 0);
  }
  assert.deepEqual(review.unresolved, []);
});

 test("new articles retain 130 DOCX source numbers and four-option reviews", () => {
  const review = audit.article06to10Review;
  assert.equal(review.reviewedQuestions, 130);
  assert.deepEqual(audit.additionalSources[0].sourceNumbers, Array.from({length:130},(_,i)=>i+131));
  for (const entry of audit.questions.slice(130)) {
    assert.equal(entry.original.answer, entry.published.answer);
    assert.equal(entry.difficultyReview.focus, entry.published.focus);
    assert.deepEqual(entry.unresolved, []);
  }
  assert.deepEqual(review.unresolved, []);
});

test("quiz links stay in their own article and include the full local grammar index", () => {
  const rows = new Set();
  for (const item of grammar) {
    assert.equal(item.connection.article, item.article, item.id);
    assert.ok(item.relatedArticles.includes(item.article), item.id);
    const { row, supportingRows = [] } = item.sourceFocus;
    if (row != null) rows.add(row);
    for (const n of supportingRows) rows.add(n);
    assert.equal(new Set(item.optionExplanations).size, 4, item.id);
  }
  assert.deepEqual([...rows].sort((a, b) => a - b), Array.from({ length: 285 }, (_, i) => i + 5));
  for (const [number, sentence] of [[189, 18], [212, 15], [213, 20]]) {
    assert.equal(grammar[number - 1].connection.sentenceId, sentence);
  }
  assert.ok(grammar[172].connection.exerciseIds.includes("b2-u3-Vocabulary 3-8"));
  assert.ok(grammar[231].connection.exerciseIds.includes("b2-u8-Grammar 3-passage"));
  assert.ok(grammar[231].connection.exerciseIds.includes("b2-u8-Grammar 4-5"));
});
