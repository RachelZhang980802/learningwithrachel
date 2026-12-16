import {useEffect, useLayoutEffect, useRef, useState, type RefObject} from "react";
import {createPortal} from "react-dom";
import meanings from "./copWordMeanings.json";
import contexts from "./copWordContexts.json";
import {copAnthemStoryParagraphs as story} from "./copAnthemStoryText";
import "./cop-word-card.css";

export function wordCardFor(story:readonly string[], dictionary:Record<string,string[]>, contexts:string[][][]) {
const words = story.map((text, i) => {
  let cursor = 0;
  const phrases = contexts[i].map(([phrase, translation]) => {
    const start = text.indexOf(phrase, cursor);
    cursor = start + phrase.length;
    return {start, end:cursor, phrase, translation};
  });
  return Array.from(text.matchAll(/[a-zé]+(?:[-’'][a-zé]+)*/gi), match => {
    const start = match.index!;
    const key = match[0].toLowerCase().replaceAll("’", "'");
    const entry = dictionary[(i+1)+":"+key] ?? dictionary[key];
    const context = phrases.find(p => start >= p.start && start < p.end);
    if(!entry || !context) return null;
    const [ipa, pos, chinese, definition] = entry;
    const word = pos==="proper noun" ? match[0] : match[0].toLowerCase();
    const dropped = text[start+match[0].length]==="’" && (key==="doin" || key==="celebratin");
    return {word: word+(dropped?"’":""), start, end:start+word.length, ipa, pos, chinese, definition, phrase:context.phrase, translation:context.translation};
  }).filter(w => w !== null);
});

// Hit-test the original text instead of wrapping it, so line breaks, the drop
// cap, selection, source highlights and paragraph offsets remain unchanged.
function locate(event: MouseEvent, paragraph: HTMLElement) {
  const n = Number(paragraph.dataset.readingParagraphIndex);
  const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let offset = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const end = offset + (node.nodeValue?.length ?? 0);
    range.selectNodeContents(node);
    const hit = (r:DOMRect) => event.clientX >= r.left && event.clientX <= r.right &&
      event.clientY >= r.top && event.clientY <= r.bottom;
    if (Array.from(range.getClientRects()).some(hit)) {
      for (const word of words[n]) {
        if (word.start >= end) break;
        if (word.end <= offset) continue;
        range.setStart(node, Math.max(word.start-offset,0));
        range.setEnd(node, Math.min(word.end,end)-offset);
        const rect = Array.from(range.getClientRects()).find(hit);
        if (rect) return {word, rect, range, mark:node.parentElement?.closest<HTMLElement>(".cop-mark")};
      }
    }
    offset = end;
  }
}

return function WordCard({body}:{body:RefObject<HTMLDivElement|null>}) {
  const [selected, select] = useState<ReturnType<typeof locate>>();
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root=body.current;
    if(!root) return;
    function lookup(e:MouseEvent) {
      const target=e.target as HTMLElement;
      const paragraph=target.closest<HTMLElement>("p[data-reading-paragraph-index]");
      if(!paragraph || !e.detail || target.closest("i,button,a") || window.getSelection()?.isCollapsed===false) return;
      const result=locate(e,paragraph);
      if(!result) return;
      e.stopPropagation();
      select(result);
    }
    root.addEventListener("click",lookup,true);
    return ()=>root.removeEventListener("click",lookup,true);
  },[body]);

  useLayoutEffect(()=>{
    if(!selected || !card.current) return;
    const el=card.current;
    const {rect,range}=selected;
    const center = rect.left+rect.width/2;
    const column=body.current!.getBoundingClientRect();
    const wide=matchMedia("(min-width: 901px)").matches;
    if(wide) el.style.width=Math.min(380,column.width)+"px";
    else el.style.removeProperty("width");
    const minLeft=wide ? column.left : 10;
    const right=wide ? column.right : document.documentElement.clientWidth-10;
    const left=Math.max(minLeft,Math.min(center-el.offsetWidth/2,right-el.offsetWidth));
    const below = window.innerHeight-rect.bottom;
    const above = below < el.offsetHeight+23 && rect.top>below;
    const room = (above ? rect.top : below)-23;
    el.style.maxHeight = Math.max(80,room)+"px";
    el.style.left = left+"px";
    el.style.top = (above ? rect.top-13-el.offsetHeight : rect.bottom+13)+"px";
    el.style.setProperty("--pointer",Math.max(18,Math.min(el.offsetWidth-18,center-left))+"px");
    el.dataset.above=String(above);
    el.scrollTop=0;
    if("highlights" in CSS) CSS.highlights.set("cop-word",new Highlight(range));
    const dismiss=()=>select(undefined);
    const outside=(e:Event)=>{if(!el.contains(e.target as Node)) dismiss();};
    function escape(e:KeyboardEvent) {
      if(e.key==="Escape"){e.stopPropagation();dismiss();}
    }
    document.addEventListener("pointerdown",outside,true);
    document.addEventListener("keydown",escape,true);
    const scroll=(e:Event)=>{
      if(e.target===document || (e.target instanceof Element && e.target.contains(range.startContainer))) dismiss();
    };
    document.addEventListener("scroll",scroll,true);
    window.addEventListener("resize",dismiss);
    return ()=>{
      if("highlights" in CSS) CSS.highlights.delete("cop-word");
      document.removeEventListener("pointerdown",outside,true);
      document.removeEventListener("keydown",escape,true);
      document.removeEventListener("scroll",scroll,true);
      window.removeEventListener("resize",dismiss);
    };
  },[selected,body]);

  if(!selected) return null;
  const {word:w,mark}=selected;
  return createPortal(
    <div ref={card} className="cop-word-card" role="dialog" aria-label={w.word} lang="en">
      <div className="cop-word-content">
        <button type="button" aria-label="Close word card" onClick={()=>select(undefined)}>×</button>
        <strong>{w.word}</strong>
        <div className="cop-word-sound"><small>UK</small> /{w.ipa}/ <span>{w.pos}</span></div>
        <b>English definition</b>
        <div>{w.definition}</div>
        <b>In context</b>
        <div lang="zh-CN">{w.chinese}</div>
        <div className="cop-word-example">{w.phrase} · <span lang="zh-CN">{w.translation}</span></div>
        {mark && <button type="button" className="cop-word-analysis" onClick={()=>{
          select(undefined);
          if(mark.getAttribute("aria-pressed")!=="true") mark.click();
        }}>Literary analysis →</button>}
      </div>
    </div>,document.body
  );
}

}
export const CopWordCard=wordCardFor(story,meanings,contexts);
