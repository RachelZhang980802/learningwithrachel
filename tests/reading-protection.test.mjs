import test from 'node:test';
import assert from 'node:assert/strict';
import verify from '../scripts/verify-reading.cjs';
import data from '../scripts/reading-data.cjs';
const { lessons, paragraphs, json, practice, digest } = data;
test('all 547 originals match independent fingerprints and exact paragraph slices', () => {
    assert.equal(verify(), 547);
});
for (const [name, change] of Object.entries({
    punctuation: rows => { rows[0].text += '!'; },
    order: rows => rows.reverse(),
    deletion: rows => rows.pop(),
    position: rows => rows[0].paragraphStart++,
    audio: rows => { rows[0].audioSrc = 'wrong.mp3'; }
})) {
    test('guard rejects ' + name, () => {
        const copy = structuredClone(lessons['10']);
        change(copy.sentences);
        assert.throws(() => verify({ ...lessons, '10': copy }), /10[. ]/);
    });
}
test('guard rejects a paragraph-only whitespace change', () => {
    const source = structuredClone(paragraphs);
    source[9][0] += ' ';
    assert.throws(() => verify(lessons, source), /10 paragraphs/);
});
test('reviewed practice, translations and teaching notes remain intact', () => {
    const expected = json('tests/fixtures/reading-teaching.json');
    for (const [i, lesson] of Object.entries(lessons))
        for (const s of lesson.sentences) {
            assert.equal(digest(JSON.stringify([practice(i, s), s.translation, s.note, s.pdfNotes])), expected[i][s.id - 1], i + '.' + s.id);
        }
});
