import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';

const read = name => fs.readFileSync(new URL('../app/' + name, import.meta.url), 'utf8');
const source = ts.transpileModule(read('suppliedArticles.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
const data = {};
new Function('exports', source)(data);
const lessons = JSON.parse(read('article06to10Lessons.json'));
for (const [id, count] of [['09', 50], ['10', 26]]) {
  const paragraphs = data.fullArticleParagraphs[Number(id) - 1];
  const sentences = lessons[id].sentences;
  const syntax = JSON.parse(read('article' + id + 'Syntax.json'));
  assert.equal(sentences.length, count);
  for (const [index, s] of sentences.entries()) {
    test(id + '.' + s.id + ' includes all original punctuation in its half-open range', () => {
      const paragraph = paragraphs[s.paragraph - 1];
      const prev = sentences[index - 1];
      const cursor = prev?.paragraph === s.paragraph ? prev.paragraphEnd : 0;
      assert.ok(s.paragraphStart >= cursor);
      assert.equal(paragraph.slice(cursor, s.paragraphStart).trim(), '');
      assert.equal(paragraph.slice(s.paragraphStart, s.paragraphEnd), s.text);
      assert.equal(s.text, syntax[s.id].text);
      if (sentences[index + 1]?.paragraph !== s.paragraph)
        assert.equal(paragraph.slice(s.paragraphEnd).trim(), '');
    });
  }
}
