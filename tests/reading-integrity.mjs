import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const root = path.resolve(import.meta.dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const req = createRequire(import.meta.url);
// Execute the real components with a small deterministic hook harness; no browser is required.
function componentHarness() {
    const cache = new Map();
    let states = [], cursor = 0;
    const react = { ...React, useId: () => 'answer-test', useState(initial) {
            const index = cursor++;
            if (!(index in states))
                states[index] = typeof initial === 'function' ? initial() : initial;
            return [states[index], value => { states[index] = typeof value === 'function' ? value(states[index]) : value; }];
        } };
    function load(file) {
        if (cache.has(file))
            return cache.get(file).exports;
        const module = { exports: {} };
        cache.set(file, module);
        const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
                module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
            } }).outputText;
        const localRequire = name => {
            if (name === 'react')
                return react;
            if (name.endsWith('.css'))
                return {};
            if (!name.startsWith('.'))
                return req(name);
            const resolved = path.resolve(path.dirname(file), name);
            if (name.endsWith('.json'))
                return JSON.parse(fs.readFileSync(resolved));
            return load(['', '.tsx', '.ts'].map(suffix => resolved + suffix).find(candidate => fs.existsSync(candidate)));
        };
        vm.runInThisContext(`(function(require,module,exports){${code}\n})`, { filename: file })(localRequire, module, module.exports);
        return module.exports;
    }
    return { load, render(component, props) { cursor = 0; return component(props); }, reset() { states = []; } };
}
const harness = componentHarness();
const content = harness.load(path.join(root, 'app/ArticleLessonContent.tsx'));
const grammar = harness.load(path.join(root, 'app/GrammarLegend.tsx'));
function find(node, predicate) {
    if (!node || typeof node !== 'object')
        return;
    if (predicate(node))
        return node;
    for (const child of React.Children.toArray(node.props?.children)) {
        const result = find(child, predicate);
        if (result)
            return result;
    }
}
const htmlText = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
import model from '../scripts/reading-data.cjs';
import verify from '../scripts/verify-reading.cjs';
export { grammar, read };
const { lessons, paragraphs, digest, json } = model;
const notebook = harness.load(path.join(root, 'app/ArticleOneNotebook.tsx'));
const helpers = harness.load(path.join(root, 'app/articleLessons.ts'));
const workbook = json('tests/fixtures/reading-workbook.json');
const assets = json('tests/fixtures/reading-media.json');
const additions = json('app/readingSupplements.json');
export function register(ids, count, sizes, pages, notes) {
    const data = Object.fromEntries(ids.map(i => [i, lessons[i]]));
    test(count + ' original sentences with exact order, offsets and audio', () => {
        verify();
        assert.equal(Object.values(data).flatMap(l => l.sentences).length, count);
    });
    test(count + ' Reuse prompts reveal and hide their own English model, using the Article 01 contract', () => {
        for (const lesson of Object.values(data))
            for (const sentence of lesson.sentences) {
                assert.match(sentence.reuse.pattern, /___|\[V(?:-ing|-ed|-past)?…?\]/);
                assert.match(sentence.reuse.zh, /\p{Script=Han}/u);
                assert.ok(sentence.reuse.en);
                harness.reset();
                const render = () => harness.render(content.LessonReuse, { sentence });
                let tree = render();
                let button = find(tree, x => x.type === 'button');
                let answer = find(tree, x => x.props?.id === button.props['aria-controls']);
                assert.equal(button.props.children, sentence.reuse.zh);
                assert.equal(button.props['aria-expanded'], false);
                assert.equal(answer.props.hidden, true);
                assert.equal(answer.props.children, null);
                button.props.onClick();
                tree = render();
                button = find(tree, x => x.type === 'button');
                answer = find(tree, x => x.props?.id === button.props['aria-controls']);
                assert.equal(button.props['aria-expanded'], true);
                assert.equal(answer.props.hidden, false);
                assert.equal(answer.props.children, sentence.reuse.en);
                button.props.onClick();
                assert.equal(find(render(), x => x.props?.id === 'answer-test').props.hidden, true);
            }
    });
    test('each unit renders the same four-entry frame, its own cat, original audio and one clause entrance', () => {
        for (const lesson of Object.values(data)) {
            for (const [selected, sentence] of lesson.sentences.entries()) {
                const props = { articleId: lesson.articleId, title: lesson.title, catSrc: lesson.catSrc, audioSrc: sentence.audioSrc, sentenceClassification: sentence.classification,
                    sentences: lesson.sentences.map(x => x.text), selected, paragraph: sentence.paragraph-1, ranges: [{ start: 0, end: lesson.sentences.length - 1 }], onPanel() { }, onSelect() { }, onStep() { }, onExit() { } };
                const front = renderToStaticMarkup(React.createElement(notebook.ArticleOneNotebook, { ...props, panel: null }));
                assert.ok(front.includes(sentence.audioSrc.replace(/&/g, '&amp;')));
                assert.ok(front.includes(lesson.catSrc));
                assert.ok(front.includes('data-sentence-id="' + lesson.articleId + '-' + sentence.id + '"'));
                for (const panel of ['words', 'structure', 'translation', 'paraphrase']) {
                    const children = panel === 'words' ? React.createElement(content.LessonWords, { lesson, sentence })
                        : panel === 'structure' ? React.createElement(content.LessonStructure, { sentence })
                            : React.createElement(content.LessonActivities, { lesson, sentence, panel, onPanel() { } });
                    const back = renderToStaticMarkup(React.createElement(notebook.ArticleOneNotebook, { ...props, panel }, children));
                    for (const entry of ['Words', 'Structure', 'Translation', 'Practice'])
                        assert.ok(back.includes(`<span>${entry}</span>`));
                    assert.ok(back.includes('Back'));
                    assert.doesNotMatch(back, /句法.*待补充|词条、音标与中英释义待整理/);
                    if (panel === 'structure')
                        assert.equal((back.match(/class="clause-entry"/g) || []).length, 1);
                }
            }
        }
    });
    test('source vocabulary, bilingual data and dictionary references ' + ids.join(','), () => {
        const canonical = s => s.replace(/^pajama$/, 'pajamas').replace(/^void of sth\.$/, 'void of something').replace(/\s|[.。'’]/g, '').toLowerCase();
        assert.deepEqual(ids.map(i => data[i].vocabulary.length), sizes);
        for (const i of ids) {
            const words = data[i].vocabulary;
            assert.deepEqual(words.map(w => canonical(w.word)), workbook.words[i].map(canonical));
            for (const w of words) {
                assert.match(w.definition, / — .*\p{Script=Han}/u);
                assert.ok(w.ipa && w.partOfSpeech && w.usage && w.collocations.length && w.sources.length);
                assert.ok(Array.isArray(w.compare) && Array.isArray(w.family));
                for (const line of w.family)
                    assert.doesNotMatch(line, /^(noun|verb|adjective|adverb)[:\s]/);
                assert.equal(w.otherSensesReviewed, true);
                for (const [j, sense] of w.otherSenses.entries()) {
                    if (j && !/\p{Script=Han}/u.test(sense)) {
                        assert.ok(sense.startsWith(w.word + ' ') && w.otherSenses[j - 1].includes(w.word + ' '));
                    }
                    else
                        assert.match(sense, /\p{Script=Han}/u);
                }
                for (const { url } of w.sources) {
                    if (+i >= 6)
                        assert.ok(workbook.dictionary.includes(url), url);
                    else
                        assert.match(url, /^https:\/\/(dictionary\.cambridge\.org|www\.oxfordlearnersdictionaries\.com)\//);
                }
                assert.ok(w.sources.some(s => /cambridge\.org|oxfordlearnersdictionaries\.com/.test(s.url)));
            }
        }
    });
    test('visible paragraphs and vocabulary button destinations ' + ids.join(','), () => {
        for (const i of ids) {
            const lesson = data[i];
            for (const [j, text] of paragraphs[+i - 1].entries()) {
                const segments = helpers.paragraphSegments(lesson, j + 1, text);
                assert.equal(segments.map(x => x.text).join(''), text);
                const html = renderToStaticMarkup(React.createElement(content.LessonVocabularyParagraph, { articleId: i, paragraph: j + 1, text, onSelect() { } }));
                assert.equal(htmlText(html), text);
                for (const segment of segments) {
                    let selected;
                    const tree = content.LessonVocabularyText({ lesson, ...segment, onSelect(v) { selected = v; } });
                    for (const m of helpers.vocabularyMatches(lesson, segment.sentence, segment.text)) {
                        const button = find(tree, b => b.type === 'button' && b.props['data-source-row'] === m.sourceRow);
                        button.props.onClick();
                        assert.deepEqual(selected, { sourceRow: m.sourceRow, sentence: segment.sentence });
                        assert.ok(lesson.sentences[segment.sentence - 1].text.includes(segment.text.slice(m.start, m.end)));
                    }
                }
            }
            let target;
            const title = content.LessonVocabularyTitle({ articleId: i, text: lesson.title, onSelect(v) { target = v; } });
            assert.equal(htmlText(renderToStaticMarkup(title)), lesson.title);
            const button = find(title, b => b.type === 'button');
            if (button) {
                button.props.onClick();
                assert.ok(lesson.vocabulary.find(w => w.sourceRow === target.sourceRow).occurrences.includes(target.sentence));
            }
        }
    });
    test(pages + ' PDF pages and ' + notes + ' reviewed destinations', () => {
        const entries = workbook.notes.filter(([i]) => ids.includes(i));
        assert.equal(entries.length, notes);
        if (ids.includes('02'))
            assert.equal(entries.filter(n => n[5]).length, 44);
        assert.equal(ids.reduce((n, i) => n + assets.pdf[i][0], 0), pages);
        for (const i of ids)
            assert.equal(digest(fs.readFileSync(path.join(root, 'lesson-sources/article' + i + '.pdf'))), assets.pdf[i][1]);
        for (const [i, title, entry, numbers, refs] of entries)
            for (const number of numbers) {
                const sentence = data[i].sentences[number - 1];
                const note = sentence.pdfNotes.find(n => n.title === title && n.entry === entry);
                assert.ok(note, i + '.' + number + ' ' + title);
                for (const p of refs)
                    assert.ok(note.pages.includes(p));
                function links(panel, list) {
                    const html = renderToStaticMarkup(React.createElement(content.LessonPdfNotes, { sentence, entry: panel }));
                    for (const page of list) {
                        assert.ok(page > 0 && page <= assets.pdf[i][0]);
                        assert.ok(html.includes('https://assets.negentropylearning.com.cn/lesson-sources/article' + i + '.pdf#page=' + page + '"'));
                    }
                }
                links(entry, note.pages);
                const a = additions[title];
                if (a?.article === i && a.sentence === number)
                    links('translation', [...refs, ...(a.extraPages ?? [])]);
            }
    });
}
