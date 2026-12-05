"""On-device Vision OCR for remaining-month pages; originals and public site stay unchanged."""
from pathlib import Path
import json,time,subprocess,os,importlib.util
import pypdfium2 as pdfium
ROOT=Path(__file__).resolve().parents[1];A=ROOT.parent
s=importlib.util.spec_from_file_location('extract',ROOT/'scripts/extract-external-first-month.py');e=importlib.util.module_from_spec(s);s.loader.exec_module(e)
log=A/'remaining-years-ocr.jsonl';completed=set()
if log.exists():
 for l in log.read_text().splitlines():
  r=json.loads(l);completed.add((r['year'],r['id']))
while True:
 source=A/'remaining-years-preparation.jsonl';rows=[json.loads(l) for l in source.read_text().splitlines()] if source.exists() else []
 for r in rows:
  y,k=r['year'],r['id']
  if not r.get('ocrPages') or (y,k) in completed:continue
  result=dict(year=y,id=k,status='OCR已提取，待原页校对')
  try:
   clean=A/y/'clean'/f'{k}.pdf';file=clean if clean.exists() else Path(r['source']);doc=pdfium.PdfDocument(file);images=[]
   for i in r['ocrPages']:
    out=A/y/'ocr'/f'{k}-p{i+1:03}.png'
    if not out.with_suffix('.json').exists():
     page=doc[i];im=page.render(scale=min(1600/page.get_width(),2500/page.get_height())).to_pil();im.save(out);images.append(str(out));page.close()
   doc.close()
   for image in images:subprocess.run([str(A/'ocr-handouts'),image],check=True,timeout=120,stdout=subprocess.DEVNULL)
   inv=json.loads((A/y/'inventory.json').read_text())['entries'];row=next(x for x in inv if x['id']==k);result.update(e.extract(y,row));result['pagesProcessed']=len(r['ocrPages'])
  except Exception as err:result.update(status='OCR异常待核对',error=str(err))
  with log.open('a') as output:output.write(json.dumps(result,ensure_ascii=False)+'\n')
  completed.add((y,k));print(y,k,result['status'],flush=True)
 try:os.kill(39618,0)
 except ProcessLookupError:break
 time.sleep(5)
print('local OCR preparation complete',flush=True)
