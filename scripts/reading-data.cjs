const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const app = path.join(root, 'app');
const json = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const digest = data => createHash('sha256').update(data).digest('hex');
const cache = new Map();
function load(name) {
    if (cache.has(name))
        return cache.get(name);
    const file = path.join(app, name + '.ts');
    const exports = {};
    cache.set(name, exports);
    const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }
    });
    function local(id) {
        if (!id.startsWith('.'))
            return require(id);
        if (id.endsWith('.json'))
            return require(path.resolve(app, id));
        return load(id.replace(/^\.\//, ''));
    }
    new Function('require', 'exports', outputText)(local, exports);
    return exports;
}
const lessons = { '01': load('article01Structure').article01ReadingLesson, ...load('articleLessons').articleLessons };
const paragraphs = { ...load('suppliedArticles').fullArticleParagraphs };
const page = ts.createSourceFile('page.tsx', fs.readFileSync(path.join(app, 'page.tsx'), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
for (const stmt of page.statements)
    if (ts.isVariableStatement(stmt)) {
        for (const decl of stmt.declarationList.declarations) {
            const index = ['steffensParagraphs', 'robotsParagraphs'].indexOf(decl.name.getText(page));
            if (index >= 0)
                paragraphs[index] = decl.initializer.elements.map(el => {
                    if (!ts.isStringLiteralLike(el))
                        throw Error('Expected literal paragraph');
                    return el.text;
                });
        }
    }
function practice(i, s) {
    if (i !== '01')
        return { paraphrase: s.paraphrase, paraphraseNote: s.paraphraseNote, reuse: s.reuse };
    const entry = load('article01Paraphrases').article01Paraphrases[s.text];
    return { paraphrase: entry.segments.map(p => p.text).join(''), paraphraseNote: entry.note,
        reuse: { pattern: load('article01Reuse').article01Reuse[s.text], ...load('article01ReuseExamples').article01ReuseExamples[s.text] } };
}
function audio(i, s) {
    return s.audioSrc || (i === '01' ? load('mediaUrl').toMediaUrl('/media/audio-sentences/sentence-' + String(s.id).padStart(2, '0') + '.mp3?v=20260827-audiofix') : '');
}
module.exports = { root, json, load, lessons, paragraphs, digest, practice, audio };
