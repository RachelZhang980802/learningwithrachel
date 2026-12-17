"""Export the editorial record, with every Library vocabulary row accounted for.

This validates identifiers and data coverage. It does not perform lexical review
or certify that an English form exists in a dictionary.
"""
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'app'
reviews = json.loads((APP / 'wordFamilyReview.json').read_text())
raw = (APP / 'article01WordFamilies.ts').read_text()
first = json.loads(raw.split('WordFamily> = ', 1)[1].rsplit(';', 1)[0])
records = {'01': {str(r['sourceRow']): r for r in json.loads((APP / 'article01Vocabulary.json').read_text())['records']}}
records.update(json.loads((APP / 'article02to05CuratedVocabulary.json').read_text()))
for article in ['06', '07', '08', '09', '10']:
    records.update(json.loads((APP / f'article{article}CuratedVocabulary.json').read_text()))
expected = [60, 50, 76, 61, 71, 138, 110, 87, 84, 81]
result = {}
for (article, rows), size in zip(sorted(records.items()), expected):
    assert len(rows) == size, (article, len(rows), size)
    result[article] = []
    assert set(reviews.get(article, {})) <= set(rows), article
    for row, source in rows.items():
        review = reviews.get(article, {}).get(row, {})
        assert not review or review['word'] == source['word'], (article, row)
        family = first.get(row, {}) if article == '01' else source
        root = review.get('root', family.get('root' if article == '01' else 'wordFamilyRoot', source['word']))
        entries = review.get('entries', family.get('entries' if article == '01' else 'family', []))
        distinctions = family.get('distinctions' if article == '01' else 'wordFamilyDistinctions', [])
        for entry in entries:
            assert re.search(r'\s(?:n|v|adj|adv|phr|prep)\.', entry), (article, row, entry)
        note = review.get('note', '')
        assert not any(s in note for s in ['建议把整组和原文搭配一起记忆', '这个语境义下优先记常用搭配', '主要作为语法或话语表达学习', '本词优先按原文搭配学习']), (article, row)
        result[article].append({
            'sourceRow': int(row), 'word': source['word'],
            'contextMeaning': source.get('definition', source.get('chinese', '')),
            'root': root, 'family': entries, 'distinctions': distinctions,
            'editorialNote': note,
            'existingUsage': source.get('usage', ''),
            'disposition': '补充或修正专项说明' if review else '保留已核对的词族与辨析',
        })
folder = ROOT / 'audits'
folder.mkdir(exist_ok=True)
(folder / 'library-word-family-818.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
lines = ['# Library 01–10 词族逐条审校记录', '',
         '审校范围是 818 个词汇卡词条；相同词在不同篇目分别保留语境。',
         '逐条对照现有词根、派生形式、词性、原文语境和同词性辨析。对有疑问的用法另查词典；并非声称 818 个词都逐一查阅了外部词典。',
         '此文件由数据导出，便于检查每条最终内容；导出脚本只验证记录完整性，不能代替语言审校。', '',
         '| 篇目 | 词条 | 有专项补充说明 |', '| --- | ---: | ---: |']
for article, rows in sorted(result.items()):
    lines.append(f'| {article} | {len(rows)} | {sum(bool(r["editorialNote"]) for r in rows)} |')
lines += ['', '本轮额外核对的词典条目包括：', '',
          '- [cinch — Cambridge](https://dictionary.cambridge.org/us/dictionary/english/cinch?topic=easiness-and-simplicity)',
          '- [sorely — Cambridge](https://dictionary.cambridge.org/us/dictionary/english/sorely)',
          '- [prosaic — Cambridge](https://dictionary.cambridge.org/us/dictionary/english/prosaic)',
          '- [flattery — Cambridge](https://dictionary.cambridge.org/dictionary/english/flattery)',
          '- [hipness — Cambridge](https://dictionary.cambridge.org/us/dictionary/english/hipness)',
          '- [enmity — Oxford](https://www.oxfordlearnersdictionaries.co.uk/us/definition/english/enmity)',
          '- [proportional — Cambridge](https://dictionary.cambridge.org/us/dictionary/english/proportional)', '']
for article, rows in sorted(result.items()):
    lines += [f'## 第 {article} 篇', '']
    for row in rows:
        lines += [f'### {row["sourceRow"]}. {row["word"]}', '',
                  f'语境：{row["contextMeaning"]}', '', f'展示根词：{row["root"]}', '',
                  '词形：' + ('；'.join(row['family']) or '不强制添加派生词；参见下方具体用法。'), '']
        for distinction in row['distinctions']:
            lines += [distinction['distinction'], '']
        if row['editorialNote']:
            lines += [row['editorialNote'], '']
        elif row['existingUsage']:
            lines += ['原有使用提示：' + row['existingUsage'], '']
(folder / 'library-word-family-818.md').write_text('\n'.join(lines))
print(json.dumps({'total': sum(map(len, result.values())), 'articles': {a: len(r) for a, r in result.items()}, 'specificNotes': sum(bool(r['editorialNote']) for rows in result.values() for r in rows)}, ensure_ascii=False))
