"""Read January handouts into local audit files; rasterize only OCR pages."""
from pathlib import Path
import json,re,subprocess,xml.etree.ElementTree as E,concurrent.futures as cf
import pypdfium2 as pdfium
import pdfplumber
from pypdf import PdfReader,PdfWriter
from pypdf.generic import ContentStream

ROOT=Path(__file__).resolve().parents[1];AUDIT=ROOT.parent
P=Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/native/poppler/poppler/bin'
def text_copy(file,target):
 # Remove only rotated text blocks on pages whose tilted text is an uploader
 # watermark. The original PDF is never edited; upright and inverted answers stay.
 with pdfplumber.open(file) as p:
  marked=[]
  for page in p.pages:
   chars=[c for c in page.chars if abs(c.get('matrix',(1,0,0,1,0,0))[1])+abs(c.get('matrix',(1,0,0,1,0,0))[2])>.01]
   marked.append(any(re.search('[我爱学微]',c['text']) for c in chars))
 if not any(marked):return file
 writer=PdfWriter(clone_from=file)
 for index,page in enumerate(writer.pages):
  if marked[index]:
   stream=ContentStream(page.get_contents(),writer);ops=[];buffer=None;stack=[];matrix=(1.,0.,0.,1.);discard=False
   for operands,op in stream.operations:
    if op==b'q':stack.append(matrix)
    elif op==b'Q':matrix=stack.pop() if stack else (1.,0.,0.,1.)
    elif op==b'cm':
     a,b,c,d=map(float,operands[:4]);e,f,g,h=matrix;matrix=(a*e+c*f,b*e+d*f,a*g+c*h,b*g+d*h)
    if op==b'Do' and abs(matrix[1])>.01:
     obj=page['/Resources'].get('/XObject',{}).get(operands[0])
     if obj and obj.get_object().get('/Subtype')=='/Form':continue
    if op==b'BT':buffer=[(operands,op)];discard=abs(matrix[1])>.01;continue
    if buffer is not None:
     buffer.append((operands,op))
     if op==b'Tm' and abs(float(operands[1]))>.01:discard=True
     if op==b'ET':
      if not discard:ops.extend(buffer)
      buffer=None
    else:ops.append((operands,op))
   stream.operations=ops;page.replace_contents(stream)
 target.parent.mkdir(exist_ok=True);writer.write(target)
 return str(target)
def process(item):
 year,row=item;key=row['id'];A=AUDIT/year
 for name in ['native','raw','ocr','stage']:(A/name).mkdir(exist_ok=True)
 f=text_copy(row['sources'][0],A/'clean'/f'{key}.pdf');raw=subprocess.run([P/'pdftotext','-layout',f,'-'],capture_output=True,check=True).stdout.decode();xml=subprocess.run([P/'pdftotext','-bbox-layout',f,'-'],capture_output=True,check=True).stdout
 # A scanned 2023 PDF has control characters in its metadata title.
 xml=re.sub(rb'[\x00-\x08\x0b\x0c\x0e-\x1f]',b'',xml)
 (A/'raw'/f'{key}.txt').write_text(raw);(A/'native'/f'{key}.xml').write_bytes(xml)
 pages=E.fromstring(xml).findall('.//{*}page');needs=[i for i,p in enumerate(pages) if sum(len(w.text or '') for w in p.findall('.//{*}word'))<80]
 return year,key,f,len(pages),needs

if __name__=='__main__':
 items=[]
 for year in ['2020','2021','2023']:
  rows=json.loads((AUDIT/year/'inventory.json').read_text())['entries'];items.extend((year,r) for r in rows if r['id'].startswith('01-') and r['sources'])
 with cf.ThreadPoolExecutor(4) as pool:results=list(pool.map(process,items))
 # PDFium rendering is deliberately sequential: its native API is not thread safe.
 manifest=[]
 for year,key,f,count,needs in results:
  doc=pdfium.PdfDocument(f)
  for i in needs:
   target=AUDIT/year/'ocr'/f'{key}-p{i+1:03}.png'
   if not target.exists():doc[i].render(scale=2).to_pil().save(target)
   manifest.append(str(target))
  doc.close()
  print(year,key,'pages',count,'OCR',len(needs),flush=True)
 (AUDIT/'first-month-ocr-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 (AUDIT/'first-month-source-probe.json').write_text(json.dumps([dict(year=y,id=k,file=f,pages=n,ocrPages=need) for y,k,f,n,need in results],ensure_ascii=False,indent=2)+'\n')
 print('handouts',len(results),'OCR pages',len(manifest),flush=True)
