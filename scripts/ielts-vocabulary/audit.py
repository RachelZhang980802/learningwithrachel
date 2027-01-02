import cv2, numpy as np, json, re
from pathlib import Path
from collections import Counter
cv2.setNumThreads(1)
root = Path('public/ielts')
stats = Counter()
for b in range(4,22):
    volume=json.loads((root/'words'/f'{b}.json').read_text())
    cards=volume['cards']
    pages=volume['pages']
    images=sorted((root/'books'/f'cambridge-{b}'/'pages').glob('page-*.jpg'))
    assert len(images)==len(pages)
    assert all(len(c)==5 and all(c) and re.search('[a-zA-Z]',c[3]) and re.search('[\u3400-\u9fff]',c[-1]) for c in cards)
    failures = []
    for page,(image,words) in enumerate(zip(images,pages),1):
        gray=cv2.imread(str(image),cv2.IMREAD_GRAYSCALE)
        if not words:
            assert np.min(gray)>=160,(b,page)
            stats['blank pages']+=1
            continue
        stats['mapped pages']+=1
        stats['targets']+=len(words)
        h,w=gray.shape
        for i,x,y,dx,dy in words:
            assert 0<=i<len(cards) and 0<=x<x+dx<=10000 and 0<=y<y+dy<=10000
            crop=gray[int(y*h/10000):int((y+dy)*h/10000)+1,int(x*w/10000):int((x+dx)*w/10000)+1]
            if int(crop.max())-int(crop.min())<30:
                failures.append((page,cards[i][0]))
    stats['low contrast']+=len(failures)
    print(b,len(images),sum(map(len,pages)),len(failures),failures[:3],flush=True)
print(stats)

