import { readFileSync } from "node:fs";
import { join } from "node:path";
import { allMoreArticles, readingsByYear, topicFor, type SourceCard } from "../../archive-catalog";

type Text = {title: string; body: string[]; paragraphTranslations: string[]; vocabulary?: SourceCard[]};
type Entry = {key:string; date:string; topic:string; title:string; zh:string; body:readonly string[]; translations:readonly string[]; cards: {label:string; text:string}[]};

function loadIndex() {
  const entries: Entry[] = allMoreArticles.map(a => ({
    key:a.key, date:a.date, topic:a.topicEn, title:a.title, zh:a.titleZh,
    body:a.paragraphs, translations:a.paragraphTranslations,
    cards:a.vocabulary.map(v => ({label:v.headword || v.form, text:[v.headword,v.form,v.definition,v.zh,v.meaning].join(" ")}))
  }));
  for (const [year, rows] of Object.entries(readingsByYear)) {
    for (const r of rows) {
      if (r.status) continue;
      const data: Text = r.native ? {title:r.englishTitle!, body:r.native[0].split(/\n\s*\n/), paragraphTranslations:r.translation || [], vocabulary:r.nativeCards}
        : JSON.parse(readFileSync(join(process.cwd(),"public","inquire-"+year,"text",r.id+".json"),"utf8"));
      entries.push({
        key:year+r.date.slice(5,7)+"-"+r.id, date:r.date.replaceAll("-","."), topic:r.topic || topicFor(r.title),
        title:data.title || r.englishTitle || r.title, zh:r.title, body:data.body, translations:data.paragraphTranslations || [],
        cards:(data.vocabulary || []).map(v=>({label:v.term,text:[v.term,v.meaning,v.text,...(v.forms||[])].join(" ")}))
      });
    }
  }
  return entries.sort((a,b)=>b.date.localeCompare(a.date));
}

let index: Entry[] | undefined;
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") || "").trim().slice(0,100);
  const limit = Math.max(3, Number(params.get("limit")) || 3);
  index ??= loadIndex();
  const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");
  const matches = (text:string) => pattern.test(text);
  let count = 0;
  const hits = [];
  if (q) for (const entry of index) {
    const {key,date,topic,title,zh,body,translations,cards} = entry;
    const en = body.findIndex(matches);
    const cn = en < 0 ? translations.findIndex(matches) : -1;
    const heading = matches(title) || matches(zh);
    const card = en < 0 && cn < 0 && !heading ? cards.find(c=>matches(c.text)) : undefined;
    if (en < 0 && cn < 0 && !card && !heading) continue;
    if (++count > limit) continue;
    const source = (body[en] || translations[cn] || card?.text || zh).replace(/\s+/g," ");
    const at = source.search(pattern);
    let start = Math.max(0,at-32);
    let end = Math.min(source.length,start+Math.max(82,q.length+45));
    // Keep English words intact while still supporting unspaced Chinese.
    const insideWord = (i:number) => /[a-z]/i.test(source[i-1] || "") && /[a-z]/i.test(source[i] || "");
    while (start > 0 && insideWord(start)) start--;
    while (end < source.length && insideWord(end)) end++;
    const snippet = (start ? "… " : "") + source.slice(start,end).trim() + (end<source.length ? " …" : "");
    hits.push({key,date,topic,title,snippet,paragraph:Math.max(en,cn),translated:cn>=0,term:card?.label});
  }
  return Response.json({total:index.length,count,hits,q});
}
