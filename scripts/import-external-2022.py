"""Import 2022 Tiger Times handouts; source PDFs remain read-only.

Run with the bundled Python (pdfplumber, pypdfium2, Pillow), from the repo:
  python scripts/import-external-2022.py --month 01
The user requests text-only reading pages; source figures stay in local audit storage.
Translations and reviewed exercise notes live in review.json, separately from
repeatable extraction. An inventory covers all twelve months without publishing
unreviewed later months.
"""
from pathlib import Path
from collections import Counter
from statistics import median
import argparse
import datetime
import json
import re
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path('/Users/mac/Downloads/2022虎哥外刊（完结）')
AUDIT = ROOT.parent / '2022'
OUT = ROOT / 'public/inquire-2022'
POPPLER = Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/poppler/bin'
HAN = re.compile(r'[\u3400-\u9fff]')
HEADINGS = {'词汇', '重点词汇', '今日习题', '习题答案', '背景一点点', '背景知识', '参考译文'}
JANUARY = {
    '01-04': ('E.O. Wilson, a Pioneer of Evolutionary Biology', 'A Harvard professor', 'Science'),
    '01-06': ("The Charles Lieber case reveals America's scientific rivalry with China", 'Prosecuting scientists', 'Education & Politics'),
    '01-10': ('Is the fox-eye makeup trend racially insensitive?', "Here's what Asian", 'Society'),
    '01-11': ('Working From Orbit', 'VR Productivity', 'Technology'),
    '01-13': ('Why We Make Resolutions (and Why They Fail)', 'In "The Picture', 'Psychology'),
    '01-14': ("Ukraine Is Only One Small Part of Putin's Plans", 'MOSCOW', 'International Relations'),
    '01-17': ('The Crude Demagogy of "Don\'t Look Up"', "Adam McKay's star-studded", 'Film & Culture'),
    '01-18': ('Horror and Hormones, Grief and Gore, in "Yellowjackets"', 'The Showtime survival drama', 'Film & Culture'),
    '01-19': ("Ukraine Is Only One Small Part of Putin's Plans", "Russia's rebellion", 'International Relations'),
    '01-20': ('We honor Martin Luther King Jr. not for his victories but for his vision', 'At the time of his murder', 'History & People'),
    '01-21': ("China's slowing growth will have a global impact", 'By most international standards', 'Economics'),
    '01-24': ('Remembering what you read', 'What you read can give', 'Literature & Reading'),
    '01-25': ('Tonga eruption: we are watching for ripples of it in space', 'The ongoing volcanic eruption', 'Environment & Science'),
    '01-26': ('The Joys (and Challenges) of Sex After 70', 'Sex can drop off', 'Health & Relationships'),
    '01-27': ('Why gold has lost some of its investment allure', 'It has been less reliable', 'Economics'),
    '01-28': ('The Joys (and Challenges) of Sex After 70', "It's not surprising", 'Health & Relationships'),
    '01-29': ('The Making of Modern Cynicism', 'Modern cynicism traps', 'Philosophy & Life'),
    '01-30': ('How to Love: Legendary Zen Buddhist Teacher Thich Nhat Hanh on Mastering the Art of "Interbeing"', 'To love without knowing', 'Philosophy & Life'),
}


def save(file, value):
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def candidates(directory):
    return sorted((f for f in directory.glob('*.pdf') if f.stat().st_size and not re.search(r'补充|拓展|英文全文|原文', f.name)), key=lambda f: ('讲义' not in f.name, f.name))


def inventory():
    rows, skipped = [], []
    for month in sorted(SOURCE.iterdir()):
        if not month.is_dir():
            continue
        for directory in sorted(month.iterdir()):
            if not directory.is_dir():
                continue
            if re.search(r'无课|无外刊|放假|新老师试听', directory.name):
                skipped.append(str(directory.relative_to(SOURCE)))
                continue
            match = re.match(r'^(\d{2})(\d{2})', directory.name)
            if not match:
                skipped.append(str(directory.relative_to(SOURCE)))
                continue
            key = '-'.join(match.groups())
            datetime.date(2022, int(match[1]), int(match[2]))
            files = candidates(directory)
            rows.append(dict(id=key, date='2022-'+key, title=re.sub(r'^\d{4}\s*', '', directory.name), directory=str(directory),
                             sources=[str(f) for f in files], unfinished=[f.name for f in directory.glob('*.downloading')],
                             status='可提取' if files else '原稿下载未完成' if list(directory.glob('*.downloading')) else '主讲义待补齐'))
    duplicates = [key for key, count in Counter(r['id'] for r in rows).items() if count > 1]
    save(AUDIT/'inventory.json', dict(year=2022, sourceRoot=str(SOURCE), entries=rows, excluded=skipped, duplicateDates=duplicates))
    if duplicates:
        raise ValueError(f'Duplicate dates require review: {duplicates}')
    return rows


def page_lines(page):
    lines = []
    for line in page.findall('.//{*}line'):
        words = line.findall('{*}word')
        text = ' '.join(w.text or '' for w in words).strip()
        if not text or (float(line.get('yMin')) < 61 and text not in HEADINGS) or re.search(r'虎课外刊精读|上线日期|Tiger Times|扫码听课|听课笔记|微信popo', text):
            continue
        lines.append(dict(text=text, x=float(line.get('xMin')), y=float(line.get('yMin')), end=float(line.get('yMax')), words=words))
    return sorted(lines, key=lambda l: (round(l['y'], 1), l['x']))


def joined(parts):
    text = ''
    for part in parts:
        # Keep lexical hyphens; remove a compositor's broken word only when
        # explicitly reviewed below or in review.json.
        text += (' ' if text else '') + part
    return re.sub(r'\s+', ' ', text).strip()


def body_blocks(pages, start):
    blocks, positions = [], []
    begun = False
    end_page, end_y = 999, 99999
    for index, page in enumerate(pages):
        lines = page_lines(page)
        cutoff = next((l['y'] for l in lines if l['text'] in {'词汇', '重点词汇', '参考译文'}), 99999)
        if cutoff < 99999:
            end_page, end_y = index, cutoff
        lines = [l for l in lines if l['y'] < cutoff and (index > 0 or l['x'] < 400)]
        if not begun:
            at = next((i for i, line in enumerate(lines) if line['text'].startswith(start)), None)
            if at is None:
                continue
            lines, begun = lines[at:], True
        # Source metadata can fall after a subtitle; keep it in the byline only.
        lines = [l for l in lines if not (re.match(r'^(?:By [A-Z]|The Economist, Published|Financial Times, Published)', l['text']) and ('Published' in l['text'] or ', The ' in l['text'])) and l['text'] != '2022']
        lines = [l for l in lines if not re.fullmatch(r'_+',l['text'])]
        deltas = [b['y']-a['y'] for a,b in zip(lines,lines[1:]) if 8 < b['y']-a['y'] < 35]
        spacing = median(deltas) if deltas else 18
        page_blocks, current, location, previous = [], [], None, None
        for line in lines:
            if previous and (line['y']-previous['y'] > spacing*1.55 or line['x']-previous['x'] > 32 or bool(HAN.search(line['text'])) != bool(HAN.search(previous['text']))):
                page_blocks.append((joined(current), location))
                current, location = [], None
            if location is None:
                location = [index, line['y']]
            current.append(line['text'])
            previous = line
        if current:
            page_blocks.append((joined(current), location))
        if blocks and page_blocks and not re.search(r'''[.!?…]["'’”)]*$''', blocks[-1]) and (blocks[-1] != 'VR Productivity In (or Above) a WFA World'):
            text, _ = page_blocks.pop(0)
            blocks[-1] += ' '+text
        for text, location in page_blocks:
            blocks.append(text)
            positions.append(location)
        if cutoff < 99999:
            break
    return blocks, positions, (end_page, end_y)


def vocabulary(pages, file, columns=2):
    import pdfplumber
    pdf = pdfplumber.open(file)
    cards, active, current = [], False, None
    pattern = re.compile(r"^([A-Za-z][A-Za-z0-9 .’'(),×↔/\-]{0,150}?)\s*(?:/(?=[^/]+/)|(?=[\u3400-\u9fff]))")
    for page_index, page in enumerate(pages):
        font_words = pdf.pages[page_index].extract_words(extra_attrs=['fontname'], x_tolerance=1)
        lines = page_lines(page)
        begins = [l['y'] for l in lines if l['text'] in {'词汇', '重点词汇'}]
        ends = [l['y'] for l in lines if l['text'] in {'今日习题','参考译文','背景一点点'}]
        if begins:
            active = True
        if not active:
            continue
        if ends and not begins:
            break
        lower, upper = min(begins or [61]), min(ends or [99999])
        width = float(page.get('width'))
        # Split words before sorting columns; Poppler sometimes puts both
        # vocabulary columns in the same logical line.
        for col in range(columns):
            parts = []
            for line in lines:
                if not lower < line['y'] < upper:
                    continue
                words = [w for w in line['words'] if columns == 1 or (float(w.get('xMin')) >= width*.5) == bool(col)]
                if words:
                    parts.append((line['y'], float(words[0].get('xMin')), ' '.join(w.text or '' for w in words)))
            for y,x,text in sorted(parts):
                first=text.split()[0]
                matched=[w for w in font_words if w['text']==first and abs(w['x0']-x)<2 and 0<w['top']-y<20]
                header=next((w for w in matched if 'Bold' in w['fontname']),None)
                if header and re.match(r'^[A-Za-z]',first):
                    run=sorted((w for w in font_words if abs(w['top']-header['top'])<1.5 and (columns == 1 or (w['x0']>=float(page.get('width'))*.5)==bool(col)) and w['x0']>=x-1),key=lambda w:w['x0'])
                    terms=[]
                    for word in run:
                        if 'Bold' not in word['fontname']:break
                        terms.append(word['text'])
                    term=' '.join(terms).rstrip(' /')
                    # Some PDFs render the closing parenthesis in regular weight.
                    # Recover it from the whole header before considering a wrap.
                    candidate=pattern.match(text)
                    if term.count('(')>term.count(')') and candidate:
                        complete=candidate[1].strip()
                        if complete.count('(')==complete.count(')'):
                            term=complete
                    if current and current['term'].count('(')>current['term'].count(')'):
                        current['term']+=' '+term
                        current['text']+=' '+text
                    else:
                        current=dict(term=term,text=text)
                        cards.append(current)
                elif current:
                    current['text']+='\n'+text
        if ends:
            break
    pdf.close()
    return [c for c in cards if HAN.search(c['text'])]


def exercises(raw):
    marks = list(re.finditer(r'(?m)^[ \t]*(今日习题|习题答案|背景一点点|背景知识|参考译文)[ \t]*$',raw))
    parts = {m[1]:raw[m.end():marks[i+1].start() if i+1<len(marks) else len(raw)] for i,m in enumerate(marks)}
    def cleaned(text):
        return [l.strip() for l in text.replace('\f','\n').splitlines() if l.strip() and not re.search(r'虎课外刊精读|上线日期|Tiger Times|编辑[丨｜]',l)]
    prompt = '\n'.join(cleaned(parts.get('今日习题','')))
    lines = cleaned(parts.get('习题答案',''))
    votes = [int(m[1]) for l in lines if (m:=re.match(r'([123])\s*[.．、]',l))]
    if votes and votes[0]>votes[-1]:
        lines.reverse()
    # Reconstruct answer paragraphs in their rotated reading order.
    answers = '\n'.join(lines)
    answers = re.sub(r'(?m)^([123])\s*[.．、]\s*',r'\1. ',answers)
    answers = re.sub(r'([a-z])-\n([a-z])',r'\1\2',answers)
    return prompt, answers


def main():
    args=argparse.ArgumentParser();args.add_argument('--month',default='01');args=args.parse_args()
    rows=inventory()
    if args.month!='01':
        raise SystemExit('Only January metadata is reviewed; complete the next month before publishing it.')
    review=json.loads((AUDIT/'review.json').read_text()) if (AUDIT/'review.json').exists() else {}
    imported,report=[],[]
    for row in rows:
        if not row['id'].startswith(args.month+'-') or not row['sources']:
            continue
        key=row['id'];file=Path(row['sources'][0]);title,start,topic=JANUARY[key]
        raw=subprocess.run([POPPLER/'pdftotext','-layout',file,'-'],check=True,capture_output=True).stdout.decode()
        xml=ET.fromstring(subprocess.run([POPPLER/'pdftotext','-bbox-layout',file,'-'],check=True,capture_output=True).stdout)
        pages=xml.findall('.//{*}page')
        body,positions,boundary=body_blocks(pages,start)
        assert body, key
        pre=raw.split('\f')[0]
        byline=re.search(r'(?m)^\s*((?:By [A-Z][^\n]{1,140}, (?:The |USA |Immersed)|The Economist, Published|Financial Times, Published)[^\n]+)',pre)
        byline=byline[1].split('听课笔记')[0].strip() if byline else ''
        if byline.endswith('12,'):
            byline+=' 2022'
        cards=vocabulary(pages,file)
        for card in cards:
            header=card['text'].split('○',1)[0]
            meaning=re.search(r'[\u3400-\u9fff].*',header,re.S)
            card['meaning']=re.sub(r'\n\s*','',meaning[0]).strip() if meaning else ''
        prompt,answers=exercises(raw)
        data=dict(title=title,byline=byline,body=body,paragraphTranslations=['']*len(body),vocabulary=cards,exercise=prompt,answers=answers,
                  provenance=dict(source=str(file),archiveDate=row['date'],translation='本站依据原文编译；原稿未附译文'))
        data['body']=[re.sub(r'- (?=[a-zA-Z])','-',p) for p in data['body']]
        data['body']=[p.replace('_______________________________________________________ ', '') for p in data['body']]
        data['provenance']['source']=file.name
        patch=review.get(key,{})
        data.update({k:v for k,v in patch.items() if k!='cardCorrections'})
        for card in data['vocabulary']:
            card.update(patch.get('cardCorrections',{}).get(card['term'],{}))
        focus_path=AUDIT/'exercise-focus-words.json'
        if focus_path.exists():
            data['exerciseFocus']=json.loads(focus_path.read_text())[key]
        save(OUT/'text'/f'{key}.json',data)
        imported.append(dict(id=key,date=row['date'],title=row['title'],englishTitle=title,topic=topic))
        report.append(dict(id=key,source=str(file),paragraphs=len(data['body']),translations=sum(bool(t) for t in data['paragraphTranslations']),cards=len(cards),byline=data['byline'],
                           questions=len(re.findall(r'(?m)^[123][.．、]',prompt)),answers=len(re.findall(r'(?m)^[123][.．、]',data['answers']))))
    save(ROOT/'app/inquire-2022-archive.json',imported)
    save(AUDIT/'extraction.json',report)
    print(json.dumps(report,ensure_ascii=False,indent=2))


if __name__=='__main__':
    main()
