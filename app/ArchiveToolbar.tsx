"use client";
import { useEffect, useRef, useState } from "react";
import "./archive-search.css";

type Hit = {key:string; date:string; topic:string; title:string; snippet:string; paragraph:number; translated:boolean; term?:string};
type Results = {total:number; count:number; hits:Hit[]; q:string};

// Older entries load asynchronously. Wait for the matching text before scrolling.
export function useArchiveTarget(key:string|null) {
  const [target,setTarget] = useState<Hit|null>(null);
  useEffect(()=>{
    if (!target || target.key !== key) return;
    const root = document.querySelector("#inquire-publication");
    if (!root) return;
    const observer = new MutationObserver(locate);
    function locate() {
      if (!root || !target || root.querySelector('[role="status"]')) return;
      observer.disconnect();
      const paragraph = root.querySelectorAll<HTMLElement>("[data-archive-paragraph]")[target.paragraph];
      const translation = paragraph?.nextElementSibling;
      let element:HTMLElement|null = paragraph;
      if (target.translated && translation instanceof HTMLDetailsElement) {
        translation.open = true;
        element = translation;
      }
      if (target.term) {
        const word = Array.from(root.querySelectorAll<HTMLButtonElement>(".taylor-vocabulary-highlight"))
          .find(b=>b.ariaLabel === "Show vocabulary note for "+target.term);
        const extra = Array.from(root.querySelectorAll("details")).find(d=>d.querySelector("summary")?.textContent?.startsWith(target.term!));
        if (extra) extra.open = true;
        element = word || extra || null;
        if (word?.ariaExpanded === "false") word.click();
      }
      element ??= root.querySelector("h1");
      element?.scrollIntoView({block:"center",behavior:"instant"});
      element?.animate([{backgroundColor:"#ffd58eaa"},{backgroundColor:"transparent"}],{duration:2400});
      setTarget(null);
    }
    observer.observe(root,{childList:true,subtree:true});
    locate();
    return ()=>observer.disconnect();
  },[key,target]);
  return setTarget;
}

function highlight(text:string,q:string) {
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  return at<0 ? text : <>{text.slice(0,at)}<mark>{text.slice(at,at+q.length)}</mark>{text.slice(at+q.length)}</>;
}

export function ArchiveToolbar({onBack,onSelect}:{onBack:()=>void;onSelect:(hit:Hit)=>void}) {
  const [value,setValue] = useState("");
  const [open,setOpen] = useState(false);
  const [limit,setLimit] = useState(3);
  const [data,setData] = useState<Results>();
  const [failed,setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const q = value.trim();
  const result = data?.q === q ? data : undefined;
  useEffect(()=>{
    if (!open) return;
    const outside = (e:PointerEvent)=>{if (!box.current?.contains(e.target as Node)) setOpen(false)};
    document.addEventListener("pointerdown",outside);
    const controller = new AbortController();
    const timer = setTimeout(async()=>{
      try {
        const response = await fetch("/api/archive-search?"+new URLSearchParams({q,limit:String(limit)}),{signal:controller.signal});
        if (!response.ok) throw Error();
        const json = await response.json();
        if (!controller.signal.aborted) setData(json);
      } catch { if (!controller.signal.aborted) setFailed(true); }
    },150);
    return ()=>{clearTimeout(timer);controller.abort();document.removeEventListener("pointerdown",outside)};
  },[open,q,limit]);
  function change(s:string) {setValue(s);setFailed(false);setLimit(3);setOpen(true)}
  function choose(hit:Hit) {setOpen(false);onSelect(hit)}
  return <div className="archive-tools">
    <button type="button" className="inquire-more-back" onClick={onBack}>← BACK TO INQUIRE LAB</button>
    <div className="archive-find" ref={box} role="search"
      onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}
      onKeyDown={e=>{
        if(e.nativeEvent.isComposing) return;
        if(e.key==="Escape"){input.current?.focus();setOpen(false)}
        if(e.key==="ArrowDown" || e.key==="ArrowUp"){
          e.preventDefault();setOpen(true);
          const buttons = Array.from(box.current!.querySelectorAll<HTMLButtonElement>(".archive-hit"));
          const i = buttons.indexOf(e.target as HTMLButtonElement)+(e.key==="ArrowDown"?1:-1);
          (buttons[i] || input.current)?.focus();
        }
        if(e.key==="Enter" && e.target===input.current){
          if(open && result?.hits[0]) choose(result.hits[0]); else setOpen(true);
        }
      }}>
      <div className="archive-field">
        <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>
        <input ref={input} value={value} maxLength={100} placeholder="Search 2020–2026" aria-label="搜索 2020 至 2026 年外刊" aria-expanded={open} aria-controls="archive-results" role="combobox" autoComplete="off"
          onFocus={()=>{setOpen(true);setFailed(false)}} onClick={()=>setOpen(true)} onChange={e=>change(e.target.value)}/>
        {value && <button type="button" aria-label="清空搜索" onClick={()=>{change("");input.current?.focus()}}>×</button>}
      </div>
      {open && <section id="archive-results" aria-label="搜索结果">
        <header><b aria-live="polite">{failed?"Search unavailable":!result?"Searching…":!q?"Archive":result.count.toLocaleString("en-US")+(result.count===1?" result":" results")}</b>
          <span>{data && data.total.toLocaleString("en-US")+" articles · "}2020–2026</span>
          <button type="button" aria-label="收起搜索结果" onClick={()=>setOpen(false)}>⌃</button>
        </header>
        {failed ? <p>搜索暂时不可用，请重新输入。</p> : result && (!q ? <p>Search titles, articles, translations, and vocabulary in English or Chinese.</p> : !result.count ? <p>没有匹配的文章，请换个关键词。</p> :
          <><div className="archive-list" key={q}>{result.hits.map(hit=>
            <button type="button" className="archive-hit" key={hit.key} onClick={()=>choose(hit)}>
              <small>{hit.date}　·　{hit.topic}</small>
              <strong>{highlight(hit.title,q)}</strong>
              <span>{highlight(hit.snippet,q)}</span>
            </button>)}</div>
            {result.count>3 && <button type="button" className="archive-expand" onClick={()=>setLimit(limit===3?result.count:3)}>
              {limit===3?"View all "+result.count.toLocaleString("en-US")+" results →":"Show fewer ↑"}
            </button>}</>)}
      </section>}
    </div>
  </div>;
}
