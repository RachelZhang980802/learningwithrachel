"""Build local IELTS click maps, run from repository root after recognize.swift."""
from pathlib import Path
from collections import Counter, defaultdict
import csv, json, re, unicodedata
from functools import lru_cache

src = Path('.local-preview/ielts-words')
out = Path('public/ielts/words')
out.mkdir(exist_ok=True)
# Only publish dictionary records referenced by the original pages.
db = {}
inflections = {}
for r in csv.DictReader(open(src.parent/'ecdict.csv')):
    k = r['word'].lower()
    if not k.isascii() or not k.isalpha(): continue
    if k in db and db[k]['word'] == k: continue
    db[k] = r
    for typ,form in re.findall('([spdi3]):([a-z]+)',r['exchange']):
        if form != k and r['definition'] and r['phonetic']:
            inflections.setdefault(form,k)
ipa = {}
for line in (src/'uk.txt').read_text().splitlines():
    word, sound = line.split('\t')[:2]
    s = sound.split(',')[0].strip(' /').replace('ɹ','r').replace('ɐ','ə').replace('ɛ','e')
    s = re.sub('^([^aeiouəæɒʊɪɑɜɔʌː]+?)ˈ',r'ˈ\1',s)
    if len(re.findall('aɪ|aʊ|ɔɪ|eɪ|əʊ|ɪə|eə|ʊə|[aeiouəæɒʊɪɑɜɔʌ]',s))==1: s=s.replace('ˈ','')
    ipa[word.lower()] = s
# Princeton WordNet orders senses by frequency for each lemma and POS.
import zipfile
wn=defaultdict(dict)
with zipfile.ZipFile(src/'wn.zip') as z:
    license_text = z.read('wordnet/LICENSE').decode()
    for part,tag in [('noun','n'),('verb','v'),('adv','adv'),('adj','adj')]:
        gloss={}
        for line in z.read('wordnet/data.'+part).decode().splitlines():
            if not line.startswith(' '):
                gloss[line[:8]]=line.split('| ',1)[1].split('; "')[0].strip(' ."')
        for line in z.read('wordnet/index.'+part).decode().splitlines():
            if line.startswith(' '):continue
            items=line.split()
            if items[0] not in db:continue
            text=gloss[items[-int(items[2])]]
            text=re.sub(r'^\([^)]*\) ','',text).replace(chr(96),'’')
            if 2<len(text)<240: wn[items[0]][tag]=(text[:1].upper()+text[1:]+'.',items[-int(items[2])]+'-'+part[0].replace('a','r' if part=='adv' else 'a'))
(out/'NOTICE.txt').write_text('ECDICT — https://github.com/skywind3000/ECDICT\n'+(src/'ec.license').read_text()+'\nIPA Dict — https://github.com/open-dict-data/ipa-dict\n'+(src/'ipa.license').read_text()+'\n'+license_text)


# Restrict translation candidates to the same WordNet sense where both
# dictionaries attest a common Chinese gloss. Avoid unrelated homonyms.
zh_by_id = defaultdict(list)
with zipfile.ZipFile(src/'omw.zip') as omw:
    cow='omw-1.4/cow/'
    for ln in omw.read(cow+'wn-data-cmn.tab').decode().splitlines():
        if '\tcmn:lemma\t' in ln:
            key,_,val=ln.split('\t')[:3]
            zh_by_id[key].append(val.replace('+',''))
    with open(out/'NOTICE.txt','a') as notice:
        notice.write('\nChinese Open WordNet · matched translations\n'+omw.read(cow+'LICENSE').decode())

@lru_cache(None)
def translated(k,pos,zh):
    if k not in wn or pos not in wn[k]:return
    text,key=wn[k][pos]
    candidates=zh_by_id.get(key,[])
    match=[v for v in zh if v in candidates]
    if not match:return
    return text,'；'.join(dict.fromkeys(match[:3]))

manual = defaultdict(dict)
for line in Path(__file__).with_name('glosses.txt').read_text().splitlines():
    if not line or line.startswith('#'): continue
    words, pos, sound, zh, en = line.split(' ',4)
    for w in words.split(','):
        manual[w.lower()][pos] = (w,pos,sound if sound!='-' else ipa.get(w.lower()),en,zh)
@lru_cache(None)
def phon(w):
    v = db.get(w,{}).get('phonetic','')
    if not v or re.search('[;，/；\\[美英]',v): return ipa.get(w)
    v = re.split('[;,] |[.] ',v)[0].replace('є','e').replace(':','ː').replace('ә','ə').replace("'",'ˈ').replace(',','ˌ').replace('.','ˌ').replace('ɒː','ɔː').replace('əː','ɜː').replace('hw','w')
    for a,b in [('ei','eɪ'),('ai','aɪ'),('au','aʊ'),('əu','əʊ'),('ɒi','ɔɪ'),('ɔi','ɔɪ'),('ou','əʊ')]:v=v.replace(a,b)
    v = re.sub('i(?!ː|$)','ɪ',v)
    v = re.sub('u(?!ː)','ʊ',v)
    return v if re.fullmatch('[a-zʃʌˌʒɜəːˈɑðʊɪæɡɛɒθŋɔ]+',v) else ipa.get(w)

tags = {'a':'adj','s':'adj','adjective':'adj','r':'adv','v.i':'v','v.t':'v','vt':'v','vi':'v','aux':'v','pl':'n','art':'det','interj':'intj'}
@lru_cache(None)
def senses(text,cn):
    data=defaultdict(list)
    for line in re.split(r'\\n(?! )',text.replace('\\n   ',' ')):
        m=re.match(r'^(n|v|a|s|r|adj|adv|vt|vi|prep|conj|pron|art|num|det|int|interj|aux|pl)\.?\s+(.+)',line.strip())
        if not m: continue
        p,val=m.groups()
        p=tags.get(p,p)
        if cn:
            val=val.replace('...','……')
            val=re.sub(r'[\(（\[].*?[\)）\]]','',val)
            parts=[s.strip() for s in re.split('[,，；;]',val) if re.fullmatch(r'[\u3400-\u9fff…、的· ]{1,15}',s.strip())]
            data[p].extend(parts)
        else:
            val=re.split(r'; ?(?:--|")| -- |; e\.g\.|; as, |; "',val)[0].strip(' ;."')
            val=re.sub('^\\([a-z, ]+\\) ','',val)
            if re.match(r'(?i)^(see |of [A-Z][a-z]+$|same as |past (participle|tense)|plural of |imp\.|a form of )',val) or len(val)<3: continue
            if len(val)>235: val=val.split(';')[0]
            if len(val)>310 or '\\' in val or '"' in val:continue
            data[p].append(val[:1].upper()+val[1:]+'.')
    return data

@lru_cache(None)
def lookup(w,tag,lemma):
    if w in manual:
        name,p,sound,en,zh=manual[w].get(tag) or next(iter(manual[w].values()))
        return (name,p,sound or phon(w),en,zh)
    if len(w)<2:return
    r=db.get(w,{})
    base=re.search(r'(?:^|/)0:([a-z]+)(?:/|$)',r.get('exchange',''))
    stem=base[1] if base else inflections.get(w,'')
    candidates=[w,stem,lemma]
    if (stem or lemma) and (not r.get('phonetic') or tag=='v' and w.endswith(('ing','ed','s')) or tag=='n' and w.endswith('s')):
        candidates=[stem,lemma,w]
    if w.endswith('ies'):candidates.append(w[:-3]+'y')
    if w.endswith('s'):candidates.append(w[:-1])
    if w.endswith(('ed','ing')):
        root=w[:-2] if w.endswith('ed') else w[:-3]
        candidates.extend([root,root+'e',root[:-1] if root[-1:]==root[-2:-1] else ''])
    choices=[]
    for k in dict.fromkeys(candidates):
        if not k or len(k)<2:continue
        if k in manual and tag in manual[k]:
            _,p,s,en,zh=manual[k][tag]
            if ipa.get(w) or phon(w): return (w,p,ipa.get(w) or phon(w),en,zh)
        item=db.get(k)
        if not item:continue
        sound= (ipa.get(w) if w!=k else None) or phon(w) or ipa.get(w)
        if not sound and k!=w and phon(k):
            baseSound = phon(k)
            if w in [k+'s',k+'es',k[:-1]+'ies']:
                sound=baseSound+('ɪz' if baseSound.endswith(('s','z','ʃ','ʒ')) else 's' if baseSound.endswith(('k','f','p','t','θ')) else 'z')
            elif w in [k+'ed',k+'d',k[:-1]+'ied']:
                sound=baseSound+('ɪd' if baseSound.endswith(('t','d')) else 't' if baseSound.endswith(('k','f','p','s','θ','ʃ','tʃ')) else 'd')
            elif w in [k+'ing',k[:-1]+'ing']:
                sound=baseSound+'ɪŋ'
        if not sound: sound=phon(k) or ipa.get(k)
        if not sound: continue
        eng=senses(item['definition'],False).copy()
        cn=senses(item['translation'],True).copy()
        eng.update({p:[meaning[0]] for p,meaning in wn.get(k,{}).items()})
        for pos in eng:
            if not cn.get(pos):
                if pos=='n' and cn.get('num'):cn['n']=cn['num']
                else:continue
            name=w if phon(w) or ipa.get(w) or sound!=phon(k) else k
            matched=translated(k,pos,tuple(cn[pos]))
            en,zh=matched or (eng[pos][0],'；'.join(dict.fromkeys(cn[pos][:3])))
            value=(name,pos,sound,en,zh)
            if pos==tag or not tag:return value
            choices.append(value)
    if choices:return choices[0]

def normalize(s):
    return unicodedata.normalize('NFKC',s).lower().replace('’',"'").strip("'")
fused={a+b:(a,b) for a,b in (s.split() for s in (
    'choose the','in the','of the','of time','if you','correct letter','have to',
    'it has','it is','it was','on the','i know','at the','for the','if there',
    'and the','no more','improving your','reasons for'))}
fused['andior']=('and','or')

def contextual(w,pos,lemma,raw,before,after):
    prev=before[-1] if before else ''
    nxt=after[0] if after else ''
    second=after[1] if len(after)>1 else ''
    def card(p,ipa,en,zh,title=None):
        return (title or w,p,ipa,en,zh)
    if w in ('reserve','reserves'):
        sound='rɪˈzɜːv'+('z' if w=='reserves' else '')
        if nxt=='capacity':
            return card('n',sound,'Extra capacity available if needed.','备用能力；潜力')
        if nxt=='the' and second=='right':
            return card('v',sound,'To retain a right for future use.','保留（权利）')
        if prev=='on':
            return card('n',sound,'In “on reserve”, kept for a particular use.','预留；指定借阅')
        if nxt in ('seats','tickets','a','your','some') or prev in ('to','we'):
            return card('v',sound,'To arrange in advance for something to be kept for you.','预订；预约')
        if prev in ('nature','wildlife','marine','forest','game','ocean','zoos','new','breeding') or 'oceans' in after or 'zoos' in before or w=='reserve':
            return card('n',sound,'An area of land or water protected for wildlife.','自然保护区')
        return card('n',sound,'Supplies of something available for future use.','储备；储量')
    if w=='nature' and nxt in ('of','and') and prev in ('the','its'):
        return card('n','ˈneɪtʃə','The basic qualities of a person or thing.','本质；特性')
    if w in ('box','boxes') and prev in ('nesting','nest','wooden','cardboard','bird','storage'):
        return card('n','bɒks'+('ɪz' if w=='boxes' else ''),'A container, here used as a shelter for birds.' if prev in ('nesting','nest','bird') else 'A container with flat sides.','鸟巢箱' if prev in ('nesting','nest','bird') else '箱子')
    if w=='park' and prev=='car':
        return card('n','pɑːk','In “car park”, a place where vehicles may be left.','停车场（car park）')
    if w=='take' and nxt in ('a','your','some','the') and any(t in after for t in ('picnic','lunch','water','food','clothes','towel','umbrella','notebook')):
        return card('v','teɪk','To carry something with you.','带上；携带')
    if w=='saw' and pos!='n':
        return card('v','sɔː','The past tense of see, meaning to notice or observe.','看见；见到')
    if w=='due' and nxt=='to':
        return card('adj','djuː','In “due to”, caused by something.','由于；因……而起')
    if w in ('writing','reading','listening','speaking') and (raw.istitle() and not prev or nxt in ('time','skills','materials','booklet','tasks','comprehension','tests','passages','answers','strategies','practices','exercises','ability','speed')):
        pos='n'
    if w=='answer' and nxt in ('sheet','sheets','key','booklet','keys'):pos='n'
    if raw=='US' and prev not in ('give','tell','let','help','contact','join','for','with'):
        return card('abbr','ˌjuːˈes','The United States of America.','美国','US')
    if w=='lead' and pos=='n' and nxt not in ('paint','poisoning','levels','ore','pipes','metal','content') and prev not in ('of','and','toxic','heavy','containing','from'):
        if prev in ('the','a','its','their') or nxt in ('role','author','researcher','scientist','investigator','singer'):
            return card('n','liːd','The first position or a main role.','领先地位；主要角色')
    if w=='lead' and nxt in ('to','people','them','us','you'):pos='v'
    if w=='found' and prev in ('to','will','would','helped','can','could'):
        return card('v','faʊnd','To start or establish an organisation.','创办；建立')
    if w=='read' and (prev in ('have','has','had','already','recently','just') or nxt=='by' and prev in ('is','was','were','been')):
        return card('v','red','The past tense and past participle of read.','读过；阅读了')
    if w in ('table','tables') and (prev in ('kitchen','dining','coffee','round','wooden','dinner','at','under','reserve','book') or nxt in ('tennis','cloth','for') and prev in ('a','dining') or 'restaurant' in before):
        return card('n','ˈteɪbəl'+('z' if w=='tables' else ''),'Furniture with a flat top, used for meals or work.','桌子')
    if w=='bank' and (prev in ('river','stream','canal') or nxt=='of' and any(v in after[:5] for v in ('river','lake','canal','stream'))):
        return card('n','bæŋk','The land along the edge of a river or canal.','岸；河岸')
    if w in ('form','forms') and (prev in ('application','order','registration','booking','enrolment','enrollment','claim','feedback','entry','membership','request','consent','assessment','reservation','contact','enquiry','tax') or any(t in before[-5:] for t in ('fill','complete','sign','return','filling','filled','completion')) or nxt in ('below','completion')):
        return card('n','fɔːm'+('z' if w=='forms' else ''),'A document with spaces to fill in details.','表格；申请表')
    if w=='present' and prev in ('a','birthday','christmas'):
        return card('n','ˈprezənt','Something given to someone as a gift.','礼物')
    if w=='called' and (nxt in ('me','you','us','her','him','back') or prev in ('just','phoned')):
        return card('v','kɔːld','Contacted someone by phone or called out to them.','打了电话；呼唤')
    if w=='used' and nxt=='to':
        if prev in ('get','gets','getting','got','become','became','quite') or second.endswith('ing') and prev in ('am','is','are','was','were','be'):pos='adj'
        elif prev not in ('be','been','being','is','are','was','were','also','often','commonly','widely','generally','sometimes','usually','frequently') and (prev in ('i','they','we','he','she','it','people','there','you','who') or second=='be'):
            return card('v','juːst','Describes a past habit or state that has changed.','过去常常；曾经')
        else:pos='v'
    if w=='course' and prev=='of':
        return card('n','kɔːs','In “of course”, used to express agreement or say something is obvious.','当然（of course）')
    if w=='while':pos='n' if prev in ('a','short','little','long','brief','the','good') else 'conj'
    if w=='can' and nxt not in ('of','opener'):pos='modal'
    if w=='means' and (prev in ('a','by','the','any','other','no','this','all','different') and nxt=='of' or prev in ('by','no','transport')):pos='n'
    if w=='means' and nxt in ('that','it','you','they','the','we'):pos='v'
    if w=='about':pos='adv' if re.match(r'\d',nxt) or nxt in ('half','one','two','three','four','five','six','seven','eight','nine','ten','twenty','thirty','forty','fifty','a') and second in ('minutes','days','years','month','week','year','weeks','hours','people','million','per','hundred') else 'prep'
    if w in ('reading','listening','writing','speaking'):
        if raw.isupper() or nxt in ('passage','test','module','section','task','paper','skills','exam','material','texts','and','part','score','comprehension') or prev in ('academic','general','training','test','ielts','the','in','for','your','skills'):pos='n'
        elif prev in ('am','is','are','was','were','been','while','enjoy','after','before','by','when',"i'm","we're","you're"):pos='v'
    if w in ('record','produce','present','increase','decrease','book','use','answer','test','list','form','note','study','match','address','research','work','need','face'):
        if prev in ('to','must','please','should','would','could','can','will','might','may','shall',"don't","can't","won't") and nxt not in ('sheet','key','booklet','form','test'):pos='v'
        if prev in ('the','an','a','their','my','its','your','this','our','his','her') and not (w=='present' and nxt not in ('','is','and','or')):pos='n'
        if nxt in ('sheet','key','booklet') and w=='answer':pos='n'
    if w=='live' and nxt in ('in','on','with','at','near','there','together','longer','for'):pos='v'
    if w=='complete' and (not prev or prev in ('to','and','then') or nxt in ('the','each','this','these')):pos='v'
    if w=='second' and prev in ('a','per','one','every') and nxt in ('','or','and','of','to','before','after','in','for'):pos='n'
    if w=='well' and prev in ('as','very','quite','really','so','fairly','pretty','too'):pos='adv'
    if w=='well' and raw=='Well' and not prev:pos='intj'
    if w=='given' and prev=='not':
        return card('adj','ˈɡɪvən','In “NOT GIVEN”, the text does not supply enough information to decide.','未提及；信息不足（NOT GIVEN）')
    if w=='left' and (prev in ('the','your','its','on','turn','far','upper','lower') or nxt in ('side','hand')):pos='adj' if nxt in ('side','hand','bank','corner','wall','edge') else 'n'
    if w=='left' and prev in ('she','he','they','i','we','had','have','has','been'):pos='v'
    if w=='face' and nxt in ('to','of') or w=='face' and prev in ('her','his','their','your','the','my'):pos='n'
    if w=='used' and nxt!='to':pos='v'
    if w=='like' and prev in ('would',"i'd","we'd","you'd",'really','i','to','they','you','we'):pos='v'
    if w=='like' and prev in ('looks','look','sounds','sound','things','something','people'):pos='prep'
    if w=='general' and nxt=='training':pos='adj'
    if w in ('test','answer','practice','list','use','number','section','time','part','reading','task','writing','questions') and (nxt.isdigit() or raw.isupper() or nxt=='key'):pos='n'
    if w in ('match','answer','record','use','list','note','book','test') and not prev and nxt in ('the','each','these','your','all','any','no','one','a','two','three','only'):pos='v'
    return lookup(w,pos,lemma)

def token_groups(line):
    # Vision gives punctuation and contractions the same word bounds.
    groups=[]
    for t,x,y,w,h in line[5]:
        box=[round(z*10000) for z in (x,y,x+w,y+h)]
        if groups and all(abs(a-b)<=1 for a,b in zip(groups[-1][1],box)):
            groups[-1][0]+=t
        else:groups.append([t,box])
    for raw,box in groups:
        clean=normalize(raw).replace('café','cafe')
        hits=list(re.finditer(r"[a-z]+(?:'[a-z]+)?",clean))
        if not hits: continue
        if len(hits)==1 and hits[0][0] in ('a','i') and re.search('[0-9]',raw): continue
        x,y,u,v=box
        left=x
        for i,m in enumerate(hits):
            right=u if i==len(hits)-1 else x+round((u-x)*(m.end()+hits[i+1].start())/2/len(normalize(raw)))
            token=m[0]
            if token in ['cafe','caf'] and ('é' in raw or token=='cafe'): token='café'
            if token in fused:
                a,b=fused[token]
                mid=left+round((right-left)*len(a)/(len(a)+len(b)))
                yield a,[left,y,mid,v]
                yield b,[mid,y,right,v]
            else:
                yield token,[left,y,right,v]
            left=right


def cut_for_answer(rect,protected):
    x,y,r,d=rect
    for l,t,u,v in protected:
        if not (l<r and x<u and t<d and y<v):continue
        # A line between two boxes can be either a horizontal or a vertical boundary.
        opts=[(x,y,l,d),(u,y,r,d),(x,y,r,t),(x,v,r,d)]
        valid=[a for a in opts if a[2]-a[0]>=22 and a[3]-a[1]>=24]
        if not valid:return
        # A leader (.......to) must lose the dotted run, not the word.
        side=[a for a in valid if a[1]==y and a[3]==d and a[2]-a[0]>=65]
        pick=side if side and r-x>2.2*(d-y) and min(v,d)-max(y,t)>.5*(d-y) else valid
        x,y,r,d=max(pick,key=lambda a:(a[2]-a[0])*(a[3]-a[1]))
    return [x,y,r,d]

def separate(rows):
    # Split shared OCR boxes in reading order (e.g. "so-called"). Then
    # partition adjacent overlapping hits, never extending the original box.
    groups=defaultdict(list)
    for item in rows:groups[tuple(item[1:])].append(item)
    result=[]
    for (x,y,r,d),items in groups.items():
        items=list({it[0]:it for it in items}.values())
        weights=[len(t[0][0])+.45 for t in items]
        left=x
        for j,it in enumerate(items):
            right=x+round((r-x)*sum(weights[:j+1])/sum(weights))
            result.append([it[0],left,y,right,d])
            left=right
    live=[]
    for b0 in sorted(result,key=lambda z:z[2]):
        live=[a for a in live if a[4]>b0[2]]
        for a0 in live:
            hx=min(a0[3],b0[3])-max(a0[1],b0[1])
            hy=min(a0[4],b0[4])-max(a0[2],b0[2])
            if min(hx,hy)<=0:continue
            for i in sorted([1,2],key=lambda i:abs(a0[i]+a0[i+2]-b0[i]-b0[i+2])/(a0[i+2]-a0[i]+b0[i+2]-b0[i]),reverse=True):
                left,right=sorted((a0,b0),key=lambda v:v[i]+v[i+2])
                k=round((min(left[i+2],right[i+2])+max(left[i],right[i]))/2)
                if min(k-left[i],right[i+2]-k)>=18:
                    left[i+2]=k
                    right[i]=k
                    break
        live.append(b0)
    return result

def spell(word,base,entry):
    name,pos,sound,en,cn=entry
    if word.endswith("'s") and word[:-2]==base and pos=='n':
        sound+=('ɪz' if sound.endswith(('s','z','ʃ','ʒ')) else 's' if sound.endswith(('k','f','p','t','θ')) else 'z')
        name=name+"'s"
        en='Possessive form of '+base+'. '+en
        cn='；'.join(v+'的' for v in cn.split('；'))
    sound=sound.replace('ˈˈ','ˈ')
    return name,pos,sound,en,cn

def lineinfo(line):
    data=list(token_groups(line))
    # Keep the case of the source token for distinguishing US and us.
    tokens=re.findall(r"[a-zA-Zé]+(?:['’][a-zA-Z]+)?|\d+",line[0])
    cursor=0
    for i,(w,box) in enumerate(data):
        n=next((k for k in range(cursor,min(len(tokens),cursor+4)) if normalize(tokens[k])==w),None)
        if n is None:
            yield w,box,w,[t for t,_ in data[max(0,i-5):i]],[t for t,_ in data[i+1:i+6]]
        else:
            cursor=n+1
            yield w,box,tokens[n],list(map(normalize,tokens[max(0,n-5):n])),list(map(normalize,tokens[n+1:n+6]))


# Locally measured glyph runs. In these scans the OCR combined the question
# number and the next two words, or included printed dots in a word.
fixes={
 (12,36,5930,'may'):(5162,5598), (12,36,5931,'create'):(5627,6255), (12,36,5931,'feeling'):(6450,7125),
 (10,69,2906,'it'):(1600,1754), (10,69,2906,'is'):(1768,1962),
 (10,88,2747,'it'):(827,985), (10,88,2747,'is'):(1002,1195),
 (10,88,3328,'it'):(827,985), (10,88,3328,'is'):(1002,1195),
 (19,19,5203,'it'):(1307,1473), (19,19,5203,'was'):(1490,1909),
}

# These OCR hits fall on a Roman numeral, empty paper or scan bleed-through.
ignore={(5,86,2938,5450),(18,112,2223,2253),
        (18,2,6003,1766),(18,2,7517,1766),
        (18,146,6003,1766),(18,146,7517,1766)}
missing=Counter()
freq=Counter()
audit=[]
for b in range(4,22):
    protected=defaultdict(list)
    for a in json.load(open(out.parent/'books'/f'cambridge-{b}/answers.json'))['answers']:
        for t in a.get('parts',[a]):
            l,u,w,h=t['box']
            if a['kind']=='number' and w>.06:continue
            protected[a['pdfPage']].append([round(v*10000) for v in (l,u,l+w,u+h)])
    tagged=json.load(open(src/f'tags-{b}.json'))
    ids={}
    pages=[]
    count=total=0
    for page in range(1,len(list(Path(f'public/ielts/books/cambridge-{b}/pages').glob('page-*.jpg')))+1):
        file=src/f'{b}-{page}.json'
        data=json.load(open(file))
        tagsOnPage=tagged[str(page)]
        info=defaultdict(list)
        for word,pos,lemma in tagsOnPage:
            info[normalize(word)].append((pos,lemma.lower()))
        seen=Counter()
        rows=[]
        for line in data:
            for word,box,raw,before,after in lineinfo(line):
                if (b,page,box[0],box[1]) in ignore:continue
                occur=info.get(word)
                pos,lemma=occur[min(seen[word],len(occur)-1)] if occur else ('','')
                seen[word]+=1
                if (b,page,box[0],box[1])==(17,77,4259,4099):continue
                if (b,page,box[0],box[1])==(12,36,4559,5930):word='may'
                if word=='affraid':word='afraid'
                if word=='laterthe':continue
                if (b,page,box[1],word) in fixes:
                    box[0],box[2]=fixes[b,page,box[1],word]
                token=word
                if "'" in word and word not in manual:
                    word=word.split("'")[0]
                if len(word)==1 and word not in ['a','i']:continue
                if word in ('vou','lelts'):word={'vou':'you','lelts':'ielts'}[word]
                total+=1
                if word=='feel' and 'whales' in line[0].lower(): pos='v'
                if word=='that' and pos not in manual[word]:pos='conj'
                card=contextual(word,pos,lemma,raw,before,after)
                if not card or not all(card):
                    missing[word]+=1
                    audit.append([b,page,word,*box])
                    continue
                x,y,r,d=(max(0,min(i,10000)) for i in box)
                if not (x<r and y<d):continue
                box=cut_for_answer([x,y,r,d],protected[page])
                if box:rows.append([spell(token,word,card),*box])
                else:audit.append([b,page,token,x,y,r,d])
        if b==12 and page==36:
            rows.append([lookup('a','art','a'),6281,5930,6425,6119])
        mapped=[]
        for card,x,y,r,d in separate(rows):
            freq[card]+=1
            mapped.append([ids.setdefault(card,len(ids)),x,y,r-x,d-y])
            count+=1
        pages.append(mapped)
    print(b,len(pages),count,total,len(ids),'empty:',[i+1 for i,p in enumerate(pages) if not p],flush=True)
    (out/f'{b}.json').write_text(json.dumps({'cards':list(ids),'pages':pages},ensure_ascii=False,separators=(',',':')))
from reviewed import finish
pending=finish(out,src,audit)
with open(src/'unmatched.csv','w') as f:
    writer=csv.writer(f)
    writer.writerow(['book','PDF page','OCR','x','y','right','bottom'])
    writer.writerows(pending)
(src/'missing.txt').write_text('\n'.join(f'{n} {w}' for w,n in Counter(r[2] for r in pending).most_common()))
print('After review:',len(audit)-len(pending),'source occurrences placed,',len(pending),'unplaced')
