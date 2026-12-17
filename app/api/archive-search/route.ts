import { archiveIndex } from "../archiveIndex";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") || "").trim().slice(0,100);
  const limit = Math.max(3, Number(params.get("limit")) || 3);
  const index = archiveIndex();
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
