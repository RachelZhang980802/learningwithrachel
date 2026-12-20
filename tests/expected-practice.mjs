import assert from 'node:assert/strict';
import data from '../scripts/reading-data.cjs';
const reviews = data.json('app/reviewedPractice.json');
export function expectedPractice(article, base) {
    const update = reviews[article + '.' + base.id] ?? {};
    for (const key of Object.keys(update))
        assert.ok(['reuse', 'paraphrase', 'paraphraseNote'].includes(key), key);
    return { ...base, ...update, reuse: { ...base.reuse, ...update.reuse } };
}
