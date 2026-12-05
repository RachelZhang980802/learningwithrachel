"""Stage first-month articles from native PDF text or local OCR, never publish gaps."""
from pathlib import Path
from statistics import median
import importlib.util,json,re,xml.etree.ElementTree as E
import pdfplumber
from PIL import Image

ROOT=Path(__file__).resolve().parents[1];A=ROOT.parent
spec=importlib.util.spec_from_file_location('legacy',ROOT/'scripts/import-external-2022.py');legacy=importlib.util.module_from_spec(spec);spec.loader.exec_module(legacy)
HAN=re.compile(r'[\u3400-\u9fff]')
LABELS={'讲解正文','讲解文本','词汇','重点词汇','今日习题','本期习题','习题答案','练习答案','参考译文','背景一点点','背景知识','本期拓展'}
AD=re.compile(r'我们爱学习|微信|3109633798|623913891|Tiger Times|上线日期|扫码听课|听课笔记|编辑[丨｜|]|剪辑[丨｜|]')
END=re.compile(r'''[.!?…]["'’”)]*$''')
def clean(text):
 return re.sub(r'\s+',' ',text.replace('\u00ad','').replace('‐','-').replace('‑','-')).strip()

def line_pages(year,key,xml):
 pages=[]
 for pi,page in enumerate(xml.findall('.//{*}page')):
  w=float(page.get('width'));h=float(page.get('height'));factor=595.276/w
  ocr=A/year/'ocr'/f'{key}-p{pi+1:03}.json';png=ocr.with_suffix('.png')
  if ocr.exists():
   with Image.open(png) as im:fw=im.width
   scale=595.276/fw
   lines=[dict(text=x['t'].strip(),x=x['x']*scale,y=x['y']*scale,end=(x['y']+x['h'])*scale,height=x['h']*scale,ocr=True) for x in json.loads(ocr.read_text())]
  else:
   lines=[dict(text=' '.join(w.text or '' for w in l.findall('{*}word')).strip(),x=float(l.get('xMin'))*factor,y=float(l.get('yMin'))*factor,end=float(l.get('yMax'))*factor,height=(float(l.get('yMax'))-float(l.get('yMin')))*factor,ocr=False) for l in page.findall('.//{*}line')]
  pages.append(sorted([l for l in lines if l['text']],key=lambda l:(round(l['y'],1),l['x'])))
 return pages

def groups(lines,zh=False):
 if not lines:return []
 gaps=[b['y']-a['y'] for a,b in zip(lines,lines[1:]) if 6<b['y']-a['y']<35];spacing=median(gaps) if gaps else 18
 out=[];current=[];prev=None
 for l in lines:
  if prev and (l['y']-prev['y']>spacing*1.55 or l['x']-prev['x']>40):
   out.append(''.join(current) if zh else clean(' '.join(current)));current=[]
  current.append(l['text']);prev=l
 if current:out.append(''.join(current) if zh else clean(' '.join(current)))
 return out

def title_info(file,pages):
 marker=next(((pi,l) for pi,ls in enumerate(pages[:3]) for l in ls if l['text'].strip() in ['讲解正文','讲解文本']),None)
 pi=marker[0] if marker else 0
 with pdfplumber.open(file) as pdf:
  words=pdf.pages[pi].extract_words(extra_attrs=['fontname','size']);factor=595.276/pdf.pages[pi].width
  heads=[w for w in words if w['top']*factor>65 and w['x0']*factor<445 and w['size']*factor>=11.5 and (re.search('[A-Za-z]',w['text']) or re.fullmatch(r'\d{2,4}s?',w['text'])) and 'Bold' in w['fontname']]
 if heads:
  maxsize=max(w['size']*factor for w in heads);heads=[w for w in heads if w['size']*factor>=maxsize-1]
  clusters=[]
  for w in sorted(heads,key=lambda w:(round(w['top']/5),w['x0'])):
   if not clusters or (w['top']-clusters[-1][-1]['top'])*factor>38:clusters.append([])
   clusters[-1].append(w)
  chosen=max(clusters,key=lambda ws:sum(len(w['text']) for w in ws));title=clean(' '.join(w['text'] for w in chosen));bottom=max(w['bottom'] for w in chosen)*factor
 else:
  ls=pages[pi];by=next((l for l in ls if re.match(r'^By\s+[A-Z]',l['text'])),None)
  start=marker[1]['end'] if marker else 100
  candidates=[l for l in ls if l['x']<445 and l['y']>start and (not by or l['y']<by['y']) and re.search('[A-Za-z]{3}',l['text']) and not HAN.search(l['text']) and not AD.search(l['text'])]
  if not candidates:raise ValueError('headline not recovered')
  # The first English headline after the text marker precedes the byline.
  selected=[]
  for l in candidates:
   if selected and l['y']-selected[-1]['y']>35:break
   selected.append(l)
  title=clean(' '.join(l['text'] for l in selected));bottom=max(l['end'] for l in selected)
 return pi,title,bottom

def ocr_vocabulary(pages):
 active=False;cards=[];current=None
 pattern=re.compile(r"^([A-Za-z][A-Za-z0-9 ’'(),/\-.]{0,80}?)(?:\s*/[^/]+/|\s+(?:n|v|adj|adv)\.\s*|(?=[\u3400-\u9fff]))")
 for ls in pages:
  lower=next((l['y'] for l in ls if l['text'].strip() in ['词汇','重点词汇']),None)
  upper=next((l['y'] for l in ls if l['text'].strip() in ['今日习题','本期习题','参考译文']),9999)
  if lower is not None:active=True
  if not active:continue
  if upper<9999 and lower is None:break
  area=[l for l in ls if (lower or 45)<l['y']<upper and not AD.search(l['text'])]
  right=any(l['x']>295 and pattern.match(l['text']) for l in area);cols=[False,True] if right else [False]
  for col in cols:
   for l in area:
    if right and (l['x']>295)!=col:continue
    t=l['text'];m=pattern.match(t)
    if m and not t.startswith(('e.g.','e. g.','○','•')):
     current={'term':m[1].strip(),'text':t};cards.append(current)
    elif current:current['text']+='\n'+t
  if upper<9999:break
 return [c for c in cards if HAN.search(c['text'])]

def extract(year,row):
 key=row['id'];file=str(A/year/'clean'/f'{key}.pdf') if (A/year/'clean'/f'{key}.pdf').exists() else row['sources'][0];xml=E.fromstring((A/year/'native'/f'{key}.xml').read_bytes());pages=line_pages(year,key,xml);pi,title,bottom=title_info(file,pages)
 metadata=[]
 for l in pages[pi]:
  if l['y']>bottom-3 and (re.match(r'^By\s+[A-Z]',l['text']) or re.match(r'^(?:The Economist|Financial Times|Published)\b',l['text'])):metadata.append(l)
 byline=clean(' '.join(l['text'] for l in metadata))
 if not byline:
  raw=(A/year/'raw'/f'{key}.txt').read_text();source=re.search(r'来源\s*[丨｜|]\s*([^\n]+)',raw.split('\f')[0]);source=re.split('日期',source[1])[0].strip() if source else ''
  if not source:
   source=next((re.split(r'日期|Date',re.split(r'来源\s*[丨｜|]',l['text'])[-1])[0].strip() for l in pages[0] if '来源' in l['text']), '')
  byline=(source+' · ' if source and re.search('[A-Za-z]',source) else '')+'Author/publication date not stated in handout.'
 body=[];ended=False
 for pindex,ls in enumerate(pages):
  if pindex<pi:continue
  cutoff=next((l['y'] for l in ls if l['text'].strip() in ['词汇','重点词汇','今日习题','本期习题','参考译文']),99999)
  kept=[l for l in ls if 48<l['y']<cutoff and not AD.search(l['text']) and l['text'].strip() not in LABELS and not re.fullmatch(r'\d{1,3}',l['text']) and not (pindex==pi and (l['y']<bottom or l in metadata))]
  blocks=groups(kept)
  if body and blocks and not END.search(body[-1]) and re.match('[a-z]',blocks[0]):body[-1]+=' '+blocks.pop(0)
  body.extend(blocks)
  if cutoff<99999:break
 # Native vocabularies have either one or two text columns; scanned ones need OCR.
 scanned=sum(len(w.text or '') for w in xml.findall('.//{*}word'))<80
 if scanned:cards=ocr_vocabulary(pages)
 else:
  with pdfplumber.open(file) as pdf:
   right_headers=0;active=False
   for p in pdf.pages:
    txt=p.extract_text() or ''
    if '词汇' in txt:active=True
    if not active:continue
    if '今日习题' in txt and '词汇' not in txt:break
    for w in p.extract_words(extra_attrs=['fontname']):
     if p.width*.50<w['x0']<p.width*.58 and 'Bold' in w['fontname'] and re.match('[A-Za-z]',w['text']):right_headers+=1
  cards=legacy.vocabulary(xml.findall('.//{*}page'),file,columns=2 if right_headers>2 else 1)
 for c in cards:
  m=re.search(r'[\u3400-\u9fff].*',c['text'].split('○',1)[0],re.S);c['meaning']=clean(m[0]) if m else ''
 raw=(A/year/'raw'/f'{key}.txt').read_text()
 if scanned:
  raw='\f'.join('\n'.join(l['text'] for l in ls if not AD.search(l['text'])) for ls in pages)
  (A/year/'raw'/f'{key}-ocr.txt').write_text(raw)
 raw='\f'.join(page for page in raw.split('\f') if not re.search(r'网课拼课|订阅服务|各种视频课程',page))
 raw='\n'.join(l for l in raw.splitlines() if not re.search(r'编辑[丨｜|]|剪辑[丨｜|]|美编[丨｜|]|责编[丨｜|]',l))
 exercise,answers=legacy.exercises(raw)
 refs=[];active=False
 for ls in pages:
  part=[]
  for l in ls:
   if l['text'].strip()=='参考译文':active=True;continue
   if active and l['text'].strip() in ['背景知识','背景一点点','本期拓展']:active=False
   if active and l['y']>48 and not AD.search(l['text']) and l['text'].strip() not in LABELS:part.append(l)
  refs.extend(t for t in groups(part,zh=True) if HAN.search(t))
 data=dict(title=title,byline=byline,body=body,paragraphTranslations=['']*len(body),vocabulary=cards,exercise=exercise,answers=answers,referenceParagraphs=refs,provenance=dict(source=Path(file).name,archiveDate=row['date'],extraction='本地OCR' if scanned else '原稿文字层'))
 (A/year/'stage'/f'{key}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 return dict(year=year,id=key,title=title,byline=byline,paragraphs=len(body),referenceParagraphs=len(refs),cards=len(cards),questions=len(re.findall(r'(?m)^\s*[123][.．、]',exercise)),answers=len(re.findall(r'(?m)^\s*[123][.．、]',answers)),ocr=scanned)

if __name__=='__main__':
 reports=[]
 for year in ['2020','2021','2023']:
  rows=json.loads((A/year/'inventory.json').read_text())['entries']
  for row in rows:
   if not row['id'].startswith('01-') or not row['sources']:continue
   try:report=extract(year,row)
   except Exception as e:report=dict(year=year,id=row['id'],error=str(e))
   reports.append(report);print(json.dumps(report,ensure_ascii=False),flush=True)
 (A/'first-month-extraction.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2)+'\n')
