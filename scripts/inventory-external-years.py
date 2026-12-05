"""Inventory user-supplied handouts without changing their files or publishing gaps."""
from pathlib import Path
from collections import Counter
import datetime,json,re

ROOT=Path(__file__).resolve().parents[1]
AUDIT=ROOT.parent
YEARS=['2020','2021','2023']
for year in YEARS:
 source=Path('/Users/mac/Downloads')/f'{year}虎哥外刊（完结）'
 entries=[];excluded=[]
 for directory in sorted(source.rglob('*')):
  if not directory.is_dir() or not re.match(r'^\d{4}(?!\d)',directory.name):continue
  rel=directory.relative_to(source)
  if any(re.search(r'2019|无课|无外刊|放假|试听|课程目录',part) for part in rel.parts):
   excluded.append(str(rel));continue
  m=re.match(r'^(\d{2})(\d{2})',directory.name)
  try:date=datetime.date(int(year),int(m[1]),int(m[2]))
  except ValueError:
   excluded.append(str(rel));continue
  files=[f for f in directory.iterdir() if f.is_file()]
  candidates=[f for f in files if f.suffix.lower()=='.pdf' and f.stat().st_size and not re.search(r'补充|拓展|英文全文|课程目录|试读|试听|听课指南',f.name)]
  candidates.sort(key=lambda f:(bool(re.search(r'附件|教材|名录|报告|原版',f.name)),not bool(re.search(r'讲义|JY|jy',f.name)),not bool(re.match(rf'(?:{year}|{year[-2:]})?{m[1]}{m[2]}',f.name)),bool(re.search(r'原文',f.name)),f.name))
  word=[f for f in files if f.suffix.lower() in ['.docx','.doc'] and not re.search('补充|拓展|课程目录',f.name)]
  unfinished=[f.name for f in files if f.name.endswith('.downloading') and re.search(r'\.pdf|\.docx?',f.name,re.I)]
  # September 2023 contains a date-range folder holding ten separate handouts.
  if re.match(r'^\d{4}-\d{4}',directory.name):
   for f in candidates:
    fm=re.match(rf'(?:{year}|{year[-2:]})?(\d{{2}})(\d{{2}})',f.name)
    if not fm:continue
    day=datetime.date(int(year),int(fm[1]),int(fm[2]));title=re.sub(r'^.*?[丨｜]\s*(?:[^丨｜]+?\s*-\s*)?','',f.stem)
    entries.append(dict(id=f'{fm[1]}-{fm[2]}',date=day.isoformat(),title=title,directory=str(directory),sources=[str(f)],wordSources=[],unfinished=[],status='可提取',dateBasis='文件名中的归档日期'))
   continue
  entries.append(dict(id=f'{m[1]}-{m[2]}',date=date.isoformat(),title=re.sub(r'^\d{4}\s*','',directory.name),directory=str(directory),sources=[str(f) for f in candidates],wordSources=[str(f) for f in word],unfinished=unfinished,status='可提取' if candidates else 'Word原稿待检查' if word else '主讲义未下载完整' if unfinished else '主讲义待补'))
 dates=Counter(r['id'] for r in entries);duplicates=[k for k,v in dates.items() if v>1]
 for key in duplicates:
  for n,row in enumerate(r for r in entries if r['id']==key):
   if n:row['id']=key+'-'+chr(ord('a')+n)
   row['dateNeedsReview']=True
 out=AUDIT/year;out.mkdir(exist_ok=True)
 report=dict(year=year,sourceRoot=str(source),entries=entries,excluded=excluded,duplicateDates=duplicates)
 (out/'inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 monthly={f'{m:02}':dict(folders=sum(r['id'].startswith(f'{m:02}-') for r in entries),pdf=sum(r['id'].startswith(f'{m:02}-') and bool(r['sources']) for r in entries),wordOnly=sum(r['id'].startswith(f'{m:02}-') and not r['sources'] and bool(r['wordSources']) for r in entries)) for m in range(1,13)}
 print(json.dumps(dict(year=year,articles=len(entries),availablePDF=sum(bool(r['sources']) for r in entries),missing=sum(not r['sources'] and not r['wordSources'] for r in entries),duplicates=duplicates,multipleCandidates=[r['id'] for r in entries if len(r['sources'])>1],monthly=monthly),ensure_ascii=False))
