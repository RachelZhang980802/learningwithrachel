const assert = require('node:assert/strict');
const { json, lessons, paragraphs, digest, audio } = require('./reading-data.cjs');
const original = json('tests/fixtures/reading-original.json');
// Never refresh this baseline from a build or a failing test.
assert.equal(digest(JSON.stringify(original)), 'bafd9c0a94c5560afff12541b95a4459effdda0a52f5f14e9519fe9b1753e153', 'Original reading baseline changed');
function verify(data = lessons, source = paragraphs) {
    assert.deepEqual(Object.keys(data).sort(), Object.keys(original).sort());
    let total = 0;
    for (const [i, base] of Object.entries(original)) {
        const syntax = json('app/article' + i + 'Syntax.json');
        const lines = data[i].sentences, texts = source[Number(i) - 1];
        assert.equal(lines.length, base.sentences.length, i + ' count');
        assert.deepEqual(texts.map(digest), base.paragraphs, i + ' paragraphs');
        lines.forEach((s, j) => {
            const label = i + '.' + (j + 1);
            assert.equal(s.id, j + 1, label + ' order');
            const location = [s.paragraph, s.paragraphStart, s.paragraphEnd];
            assert.deepEqual([...location, digest(s.text), audio(i, s)], base.sentences[j], label + ' original / location / audio');
            assert.equal(texts[s.paragraph - 1].slice(s.paragraphStart, s.paragraphEnd), s.text, label);
            const x = syntax[s.id];
            assert.equal(x.text, s.text, label + ' syntax');
            if (i === '01' || 'paragraph' in x)
                assert.deepEqual([x.paragraph, x.paragraphStart, x.paragraphEnd], location, label + ' syntax location');
            total++;
        });
    }
    assert.equal(total, 547);
    return total;
}
module.exports = verify;
if (require.main === module)
    console.log('Verified original sentences:', verify());
