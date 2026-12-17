import { readFileSync } from "node:fs";
import { join } from "node:path";
import { allMoreArticles, readingsByYear, topicFor, type SourceCard } from "../archive-catalog";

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
export function archiveIndex() { return index ??= loadIndex(); }
