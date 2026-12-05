"""Resume private preparation; publication follows source and semantic checks."""
from pathlib import Path
import importlib.util,json,concurrent.futures as cf
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1];A=ROOT.parent

def module(name):
 s=importlib.util.spec_from_file_location(name,ROOT/'scripts'/f'{name}.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
p=module('prepare-external-first-month');e=module('extract-external-first-month');log=A/'remaining-years-preparation.jsonl';known={}
if log.exists():
 for l in log.read_text().splitlines():
  try:r=json.loads(l);known[(r['year'],r['id'])]=r
  except ValueError:pass
items=[]
for y in ['2020','2021','2023']:
 for r in json.loads((A/y/'inventory.json').read_text())['entries']:
  if not r['id'].startswith('01-') and (y,r['id']) not in known:items.append((y,r))
items.sort(key=lambda it:(it[1]['id'][:2],it[0],it[1]['id']))

def work(it):
 y,r=it;out=dict(year=y,id=r['id'],source=r['sources'][0] if r['sources'] else None)
 if not r['sources']:return dict(out,status='缺原稿',reason=r['status'])
 if r.get('dateNeedsReview'):return dict(out,status='日期归属待核实')
 try:
  n=len(PdfReader(r['sources'][0]).pages)
  if n>40:return dict(out,status='大文件需先确认主讲义归属',pages=n)
  y,k,file,n,needs=p.process((y,r));out.update(pages=n,ocrPages=needs)
  if len(needs)==n:return dict(out,status='全扫描待本地OCR')
  out.update(e.extract(y,r));out['status']='混合文字层，扫描页待核对' if needs else '提取草稿，待原稿及译文练习核验';return out
 except Exception as err:return dict(out,status='提取异常待核对',error=str(err))
print('remaining entries',len(items),flush=True)
with log.open('a',buffering=1) as output,cf.ThreadPoolExecutor(4) as pool:
 for future in cf.as_completed([pool.submit(work,it) for it in items]):
  r=future.result();output.write(json.dumps(r,ensure_ascii=False)+'\n');print(r['year'],r['id'],r['status'],flush=True)
print('private preparation complete',flush=True)
