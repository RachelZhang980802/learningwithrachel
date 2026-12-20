import test from 'node:test';
import assert from 'node:assert/strict';
import { grammar, read } from './reading-integrity.mjs';
test('grammar roles use eight distinct colours and classify nested roles by their local function', () => {
    const cases = { '主语': 'subject', '定语从句主语': 'subject', '后置不定式·真正主语': 'subject', '谓语': 'predicate', '宾语从句谓语': 'predicate', '定语从句宾语': 'object', '主语的定语从句': 'modifier', '宾补（含定语从句）': 'complement', '原因状语': 'adverbial', '主语＋谓语': 'clause', '连接词': 'linker' };
    for (const [label, role] of Object.entries(cases))
        assert.equal(grammar.grammarRole(label), role, label);
    const theme = read('app/grammar-theme.css');
    const colours = [...theme.matchAll(/--grammar-colour:(#[0-9a-f]+)/g)].map(match => match[1]);
    assert.equal(colours.length, 8);
    assert.equal(new Set(colours).size, 8);
    assert.ok(read('app/page.tsx').includes('return grammarRole(label)'));
    assert.ok(read('app/ArticleLessonContent.tsx').includes('return grammarRole(label)'));
});
import model from '../scripts/reading-data.cjs';
import fs from 'node:fs';
import path from 'node:path';
test('600 verified media keys, including 597 local audio files and three archived aliases', () => {
    const { media } = model.json('tests/fixtures/reading-media.json');
    const keys = new Set(model.json('app/r2VerifiedMediaKeys.json'));
    assert.equal(Object.keys(media).length, 600);
    for (const [file, hash] of Object.entries(media)) {
        assert.ok(keys.has(file), file);
        let name = path.join(model.root, file);
        if (/^audio\/article-01-words-native\/row-(28|29|32)\.mp3$/.test(file) && !fs.existsSync(name)) {
            assert.equal(hash, '1de0421a91d3cf8dad3dce9701da3d8b0bce30b6112cd24610abe1979ad841b3');
            if (!process.env.READING_ARCHIVE) {
                console.info('Archive key only, set READING_ARCHIVE for byte verification', file);
                continue;
            }
            name = path.join(process.env.READING_ARCHIVE, file);
        }
        assert.equal(model.digest(fs.readFileSync(name)), hash, file);
    }
});
