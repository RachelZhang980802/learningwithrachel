"""Assemble local archive months only after every available handout is complete."""
from pathlib import Path
import copy,json,re,collections
ROOT=Path(__file__).resolve().parents[1];A=ROOT.parent/'2022';S=A/'stage';OUT=ROOT/'public/inquire-2022/text'
review=json.loads((A/'review-rest.json').read_text());inv=json.loads((A/'inventory.json').read_text());rows={r['id']:r for r in inv['entries']}
cache={}
for line in (A/'local-translations.jsonl').read_text().splitlines():
 try:r=json.loads(line)
 except ValueError:continue
 cache[r['id']]=r
published=[];report=[];prepared={}
topics={key:name for name,keys in json.loads((A/'curated-topics.json').read_text()).items() for key in keys.split()}
assert set(topics)=={f.stem for f in S.glob('*.json')}
realigned=json.loads((A/'paragraph-realignment.json').read_text()) if (A/'paragraph-realignment.json').exists() else {}
focus_words=json.loads((A/'exercise-focus-words.json').read_text())
def clean_pdf_text(text):
 text=re.sub(r'我们爱学习更新[，,\s]*(?:微信\s*[ｃc][ｏo][ｃc][２2][３3][５5][４4])?','',text)
 return text.replace('\u00ad','').replace('‐','-').replace('‑','-').translate(str.maketrans({'ﬀ':'ff','ﬁ':'fi','ﬂ':'fl','ﬃ':'ffi','ﬄ':'ffl'})).strip()
for f in sorted(S.glob('*.json')):
 k=f.stem;d=json.loads(f.read_text());manual=review.get(k,{})
 local_count=0
 for i,(text,tr) in enumerate(zip(d['body'],d['paragraphTranslations'])):
  if tr:continue
  found=cache.get(f'{k}:p:{i}')
  if found and found['source']==text and found['finish']=='stop' and re.search('[\u3400-\u9fff]',found['zh']):
   d['paragraphTranslations'][i]=found['zh'];local_count+=1
 d.update({a:b for a,b in manual.items() if a not in {'paragraphTranslationOverrides','removeParagraphs','mergeParagraphPairs'}})
 for i,tr in manual.get('paragraphTranslationOverrides',{}).items():d['paragraphTranslations'][int(i)]=tr
 for first,last in sorted(manual.get('mergeParagraphPairs',[]),reverse=True):
  d['body'][first:last+1]=[' '.join(d['body'][first:last+1])]
  d['paragraphTranslations'][first:last+1]=[''.join(d['paragraphTranslations'][first:last+1])]
 for i in sorted(set(manual.get('removeParagraphs',[])),reverse=True):
  # These metadata removals do not overlap the explicitly merged article.
  d['body'].pop(i);d['paragraphTranslations'].pop(i)
 if k in realigned:d.update(realigned[k])
 d['exerciseFocus']=focus_words[k]
 d['title']=clean_pdf_text(d['title']);d['byline']=clean_pdf_text(d['byline'])
 d['body']=[clean_pdf_text(p) for p in d['body']]
 d['paragraphTranslations']=[clean_pdf_text(p) for p in d['paragraphTranslations']]
 d['exercise']=clean_pdf_text(d['exercise']);d['answers']=clean_pdf_text(d['answers'])
 for card in d['vocabulary']:
  card['term']=clean_pdf_text(card['term']);card['text']=clean_pdf_text(card['text'])
  if card.get('forms'):card['forms']=[clean_pdf_text(x) for x in card['forms']]
 assert len(d['body'])==len(d['paragraphTranslations']),k
 missing=[i for i,(en,zh) in enumerate(zip(d['body'],d['paragraphTranslations'])) if re.search('[A-Za-z]{3}',en) and not zh]
 assert len(d.get('optionMeanings',[]))==4,k
 d['provenance']['translation']='译文依据原稿整理；补译及段落对应仍待逐篇复核'
 if manual.get('translationReview') or k in ['08-05','12-29']:d['provenance']['translation']='本站依据原稿逐段编译'
 q=dict(re.findall(r'(?ms)^\s*([123])[.．、]\s*(.*?)(?=^\s*[123][.．、]|\Z)',d['exercise']))
 ans=dict(re.findall(r'(?ms)^\s*([123])[.．、]\s*(.*?)(?=^\s*[123][.．、]|\Z)',d['answers']))
 assert set(q)==set(ans)=={'1','2','3'},k
 assert re.fullmatch('[A-D]',ans['2'].strip()),(k,ans['2'])
 assert len(re.findall(r'(?m)^\s*[A-D][.．、]',q['2']))==4,k
 assert len(re.findall('[_＿]{2,}',q['1']))==len(re.split('[;；]',ans['1'])),k
 prepared[k]=d
 report.append({'id':k,'month':k[:2],'paragraphs':len(d['body']),'translations':sum(bool(x) for x in d['paragraphTranslations']),'missing':missing,'localDraftParagraphs':local_count,'cards':len(d['vocabulary']),'choiceMeanings':4,'questions':3,'answerControls':len(re.findall('[_＿]{2,}',q['1']))+2,'status':'ready' if not missing else 'awaiting-local-translation'})
months={}
for month in range(2,13):
 mm=f'{month:02}';items=[r for r in report if r['month']==mm];months[mm]={'available':len(items),'ready':sum(not r['missing'] for r in items),'missingParagraphs':sum(len(r['missing']) for r in items)}
 if not all(not r['missing'] for r in items):continue
 for r in items:
  k=r['id'];d=prepared[k];(OUT/f'{k}.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
  original=rows[k];published.append(dict(id=k,date=original['date'],title=original['title'],englishTitle=d['title'],topic=topics[k]))
old=json.loads((ROOT/'app/inquire-2022-archive.json').read_text());january=[r for r in old if r['date'].startswith('2022-01')]
(ROOT/'app/inquire-2022-archive.json').write_text(json.dumps(sorted(january+published,key=lambda r:r['date']),ensure_ascii=False,indent=2)+'\n')
(A/'rest-assembly-report.json').write_text(json.dumps({'months':months,'articles':report,'published':len(published)},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'months':months,'publishedRest':len(published),'total':len(january)+len(published)},ensure_ascii=False,indent=2))
