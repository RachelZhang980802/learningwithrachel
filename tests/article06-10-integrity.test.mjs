import test from 'node:test';
import assert from 'node:assert/strict';
import { register, grammar, read } from './reading-integrity.mjs';
const data = JSON.parse(read('app/article06to10Lessons.json'));
register(['06', '07', '08', '09', '10'], 238, [62, 43, 44, 53, 41], 140, 170);
test('repeated pronouns, adjacent that and contractions retain their actual grammatical boundaries', () => {
    assert.deepEqual(data['09'].sentences[3].functions.slice(0, 3), [
        ['条件从句', 'If you have researched a trip in, say, the past five to ten years or so, '],
        ['主语', 'you '], ['谓语', 'may have noticed '],
    ]);
    const warning = data['10'].sentences[18].functions;
    const connector = warning.findIndex(([label]) => label === '内容从句连接词');
    assert.deepEqual(warning.slice(connector, connector + 3), [
        ['内容从句连接词', 'that '], ['内容从句主语', 'that troublesome place '], ['内容从句谓语', 'is shoaling up '],
    ]);
    let contractions = 0;
    for (const lesson of Object.values(data))
        for (const sentence of lesson.sentences) {
            for (const [index, [label, text]] of sentence.functions.entries()) {
                assert.ok(!/主语与(?:谓语|系动词)/.test(label));
                if (/主语/.test(label) && /^[A-Za-z]+$/.test(text)) {
                    const next = sentence.functions[index + 1];
                    if (next && /^['’](s|ve|re|m|d|ll)\b/.test(next[1])) {
                        assert.equal(grammar.grammarRole(label), 'subject');
                        assert.equal(grammar.grammarRole(next[0]), 'predicate');
                        contractions++;
                    }
                }
            }
        }
    assert.ok(contractions >= 10);
    const supplement = data['10'].sentences[12].functions.find(([, text]) => text === 'black and conspicuous; ');
    assert.equal(grammar.grammarRole(supplement[0]), 'complement');
});
