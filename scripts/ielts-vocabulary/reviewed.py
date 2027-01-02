"""Replay reviewed per-occurrence IELTS cards against exactly the source OCR rows."""
from collections import defaultdict, Counter
from pathlib import Path
import json
def apply(books, unmatched, patches):
    per_page=defaultdict(list)
    for row_id, record in patches.items():
        b,p,token,*bounds=unmatched[int(row_id)]
        if [b,p,token,*bounds] != record[:7]:
            raise ValueError(f'Changed OCR source at {row_id}, recheck the page before applying')
        per_page[b,p].extend(record[7])
    for (b,p),new in per_page.items():
        book=books[b]
        page=book['pages'][p-1]
        ids={tuple(c):i for i,c in enumerate(book['cards'])}
        for card,x,y,w,h in new:
            key=tuple(card)
            if key not in ids:
                ids[key]=len(ids)
                book['cards'].append(card)
            page.append([ids[key],x,y,w,h])
def finish(out,src,unmatched):
    patches=json.loads(Path(__file__).with_name('reviewed.json').read_text())
    volumes={b:json.loads((out/f'{b}.json').read_text()) for b in range(4,22)}
    apply(volumes,unmatched,patches)
    freq=Counter()
    for volume,d in volumes.items():
        for page in d['pages']:
            freq.update(tuple(d['cards'][item[0]])for item in page)
        (out/f'{volume}.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
    (src/'review.txt').write_text('\n'.join(f'{n} '+ ' '.join(c) for c,n in freq.most_common()))
    with (out/'NOTICE.txt').open('a')as f:
        f.write('\nCMUdict — pronunciations of proper names\n'+Path(__file__).with_name('cmu.license').read_text())
    return [row for i,row in enumerate(unmatched) if str(i) not in patches]

