import { Fragment, useEffect, useRef, useState } from "react";
import { copAnthemStoryParagraphs as story } from "./copAnthemStoryText";
import { narrativeParagraphTranslations } from "./narrativeParagraphTranslations";
import { renderNoteHighlights } from "./narrativeNoteHighlights";
import { passages, palette, lenses, quiz } from "./copAnthemReading";
import { reviewedLiteraryPassages } from "./reviewedLiteraryPassages";
import { techniqueGlossary } from "./copTechniqueGlossary";
import "./cop-reading.css";
import { CopWordCard } from "./CopWordCard";

import * as autumn from "./autumnLesson";
type Lesson = {passages: typeof passages; quiz: typeof quiz; lenses:typeof lenses};
export function readingFor(id:string,story:readonly string[],{passages:original,quiz,lenses}:Lesson,CopWordCard:typeof import("./CopWordCard").CopWordCard,inquiry:string){
const { passages, counts: reviewedCounts } = reviewedLiteraryPassages(id, story, original, palette);
const levels = [...new Set(quiz.map(q => q.level))];
const techniques = [...new Set(passages.flatMap(p => Object.keys(p.readings)))];
const counts = Object.fromEntries(techniques.map(t => [t, t in palette && reviewedCounts ? reviewedCounts[t] ?? 0 : passages.filter(p => t in p.readings).length]));
const number = (n:number) => String(n).padStart(2,"0");
type Note = typeof passages[number];
const additionalDotColor = "#355b50";
const color = (label:string) => palette[label] ?? "#ebe1cd";
function TechniqueLabel({term}:{term:string}) {
  const entry = techniqueGlossary[term];
  return <>
    <strong style={{backgroundColor:color(term)}}>{term}</strong>
    {entry && <div className="cop-gloss">
      <span lang="en-GB">/{entry[0]}/</span>
      <span lang="zh-CN">{entry[1]}</span>
    </div>}
  </>;
}

const paragraphs = story.map((text,i) => {
  const html = (a:number,b:number) => ({__html:renderNoteHighlights(id==="reading-necklace"?"necklace":id,i,text,a,b)});
  let cursor = 0;
  const parts = passages.filter(p=>p.n===i+1).map(p=>{
    const before = html(cursor,p.start);
    cursor = p.end;
    return {before,content:html(p.start,p.end),p};
  });
  return {parts,end:html(cursor,text.length),translation:id==="reading-trifles"&&i===69?"【她迅速关上门。】":narrativeParagraphTranslations[id]?.[id==="reading-trifles"&&i>=70?i-1:i]};
});

type Evidence = {n:number;start:number;end:number};
function Test({jump}:{jump:(source:Evidence)=>void}){
  const [choices,choose] = useState<Record<number,number>>({});
  const [checked,check] = useState<Record<number,boolean>>({});
  const done = quiz.filter((_,i)=>checked[i]).length;
  return <>
    <h3>Check your reading</h3>
    <small>{quiz.length} questions · {done} checked</small>
    <progress value={done} max={quiz.length} aria-label="Questions checked" />
    {levels.map((level,l)=><section className="cop-quiz-level" key={level}>
      <h4 className="cop-quiz-level-title">{number(l+1)} · {level} <small>{quiz.filter(q=>q.level===level).length}</small></h4>
      {quiz.map((q,i)=>q.level!==level?null:<section className="cop-test" key={i}>
        <fieldset disabled={checked[i]}>
          <legend>Q{number(i+1)}　{q.prompt}</legend>
          {q.options.map((o,j)=><label key={j}>
            <input type="radio" name={"cop-q"+i} checked={choices[i]===j} onChange={()=>choose({...choices,[i]:j})}/>
            <span>{"ABCD"[j]}. {o}</span>
          </label>)}
        </fieldset>
        <div role="status">{checked[i] && <>
          <b className={choices[i]===q.answer?"cop-quiz-result is-correct":"cop-quiz-result is-incorrect"}>
            <span aria-hidden="true">{choices[i]===q.answer?"✓":"✕"}</span>
            <span>{choices[i]===q.answer?"Correct":"Incorrect · Best answer "+"ABCD"[q.answer]}</span>
          </b>
          {choices[i]!==q.answer && <div>{q.reasons[choices[i]]}</div>}
          <div>{q.reasons[q.answer]}</div>
          {q.evidence.map(e=><button key={e.n} onClick={()=>jump(e)}>§{number(e.n)} “{e.quote}”</button>)}
        </>}</div>
        <button disabled={choices[i]===undefined} onClick={()=>{
          if(checked[i]){const next={...choices}; delete next[i]; choose(next);}
          check({...checked,[i]:!checked[i]});
        }}>{checked[i]?"Try again":"Check answer"}</button>
      </section>)}
    </section>)}
  </>;
}

return function Reading(){
  const body=useRef<HTMLDivElement>(null);
  const [on,toggle]=useState(true);
  const [filter,setFilter]=useState("");
  const [panel,setPanel]=useState("");
  const [note,show]=useState<Note|null>(null);
  const [pinned,pin]=useState(false);
  const [lens,expand]=useState(0);
  const trigger=useRef<HTMLElement|null>(null);
  const rail=useRef<HTMLElement>(null);
  const test=useRef<HTMLElement>(null);
  const restoring=useRef(false);
  const hoverCloseTimer=useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function cancelHoverClose(){
    clearTimeout(hoverCloseTimer.current);
  }
  useEffect(()=>()=>clearTimeout(hoverCloseTimer.current),[]);
  function closeAfterHover(){
    cancelHoverClose();
    hoverCloseTimer.current=setTimeout(()=>close(false),450);
  }
  function close(restore=true){
    cancelHoverClose();
    setPanel(""); show(null); pin(false);
    if(restore){
      restoring.current=true;
      trigger.current?.focus({preventScroll:true});
      restoring.current=false;
    }
  }
  useEffect(()=>{
    if(!panel&&!note && lens<0) return;
    const outside=(e:PointerEvent)=>{
      if((note||panel)&&!(e.target as Element).closest(".cop-side,.cop-tools,.cop-mark")) close(false);
    };
    const escape=(e:KeyboardEvent)=>{
      if(e.key!=="Escape") return;
      if(panel||note) close();
      else if(rail.current?.contains(document.activeElement)) expand(-1);
    };
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[panel,note,lens]);
  useEffect(()=>{
    if(note) rail.current?.scrollTo(0,0);
    if(panel) (panel==="test"?test:rail).current?.querySelector("button")?.focus({preventScroll:true});
  },[note,panel]);
  function select(key:string){setFilter(key);toggle(true);close(false);}
  function jump({n,start,end}:Evidence){
    close(false);
    const el=document.getElementById("cop-p"+n);
    if(!el) return;
    el.scrollIntoView({block:"center",behavior:"instant"});
    if("highlights" in CSS){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      const range=new Range();
      let offset=0;
      while(walker.nextNode()){
        const node=walker.currentNode;
        const next=offset+(node.nodeValue?.length??0);
        if(offset<=start&&start<next) range.setStart(node,start-offset);
        if(offset<end&&end<=next){range.setEnd(node,end-offset);break;}
        offset=next;
      }
      const highlight=new Highlight(range);
      CSS.highlights.set("cop-evidence",highlight);
      window.scrollBy({top:range.getBoundingClientRect().top-innerHeight*.4,behavior:"instant"});
      setTimeout(()=>{
        if(CSS.highlights.get("cop-evidence")===highlight) CSS.highlights.delete("cop-evidence");
      },2600);
    }
    el?.focus({preventScroll:true});
    el?.animate([{background:"#ffdf92"},{background:"transparent"}],2200);
  }
  function read(p:Note,el:HTMLElement,click=false,hover=false){
    const mobile=matchMedia("(max-width: 900px)").matches;
    if(restoring.current || (!click && ((mobile&&!hover)||pinned))) return;
    if(click && pinned && note===p){close();return;}
    cancelHoverClose();
    trigger.current=el; show(p);pin(click);
    if(mobile){
      setPanel("analysis");
      if (!click) return;
      const box=el.getBoundingClientRect();
      window.scrollBy({top:box.top+box.height/2-innerHeight*.3,behavior:"instant"});
    }
  }
  return <>
    <section className="cop-key" aria-label="Literary devices">
      <div className="cop-heading"><h3>Literary Devices</h3>
        <button role="switch" aria-checked={on} onClick={()=>{toggle(!on);close(false);}}>Highlights {on?"on":"off"} <i/></button>
      </div>
      <div className="cop-swatches">{Object.keys(palette).map(t=>
        <button key={t} disabled={!techniques.includes(t)} style={{backgroundColor:color(t)}} aria-pressed={on&&filter===t}
          onClick={()=>select(filter===t?"":t)}>{t} <small>{counts[t]||0}</small></button>)}</div>
      <div className="cop-extra">
        <button className="cop-wave" aria-pressed={on&&filter==="waves"} onClick={()=>select(filter==="waves"?"":"waves")}>Notable passages</button>
        <span><i className="cop-technique-dot" aria-hidden="true" style={{backgroundColor:additionalDotColor}}/> Additional technique</span>
        <select aria-label="More techniques" value={filter in palette||filter==="waves"?"":filter} onChange={e=>select(e.target.value)}>
          <option value="">More techniques</option>
          {techniques.filter(t=>!(t in palette)).sort().map(t=>{
            const entry = techniqueGlossary[t];
            return <option key={t} value={t}>{t}{entry && ` /${entry[0]}/ ${entry[1]}`} ({counts[t]})</option>;
          })}
        </select>
        {filter&&<button onClick={()=>select("")}>Clear filter ×</button>}
      </div>
    </section>
    <nav className="cop-tools"><a href="#reading" data-reading-target="cop-anthem" aria-label="Back to reading list">← List</a>{["test","analysis"].map(k=><button key={k} onClick={e=>{
      trigger.current=e.currentTarget;show(null);pin(false);setPanel(k);
    }}>{k==="test"?"Reading quiz":"Literary analysis"}</button>)}</nav>
    <aside ref={test} className={"cop-side cop-quiz "+(panel==="test"?"is-shown":"")} aria-label="Reading quiz">
      <button className="cop-close" onClick={()=>close()} aria-label="Close quiz">×</button>
      <Test jump={jump}/>
    </aside>
    <CopWordCard body={body}/>
    <div ref={body} className={"reading-full-text-body"+(filter && on ? " cop-filtered":"")}>
      {paragraphs.map(({parts,end,translation},i)=><Fragment key={i}>
        <p tabIndex={-1} id={"cop-p"+(i+1)} data-reading-story={id} data-reading-paragraph-index={i} className={story[i].trim()==="* * *"?"reading-full-text-divider":id==="reading-trifles"?
          (story[i].startsWith("[")?"reading-full-text-stage-direction":i===0?"reading-full-text-section-title":story[i]==="CURTAIN"?"reading-full-text-curtain":"reading-full-text-script-line")
          :!i?"reading-full-text-opening":undefined}>
          {parts.map(({before,content,p})=>{
            const active=on&&(!filter||(filter==="waves"?p.notable:filter in p.readings));
            const [main,...others]=Object.keys(p.readings);
            const visibleTechniques = filter && filter !== "waves" ? [filter] : [main, ...others];
            const dotColors = [...new Set(visibleTechniques.filter(Boolean).map(term => palette[term] ?? additionalDotColor))];
            const waveOnly = active && !main;
            return <Fragment key={p.start}>
              {before.__html&&<span dangerouslySetInnerHTML={before}/>}
              {waveOnly?<span className="cop-wave" dangerouslySetInnerHTML={content}/>:active?<span role="button" tabIndex={0} className={"cop-mark"+(p.notable && (!filter || filter==="waves")?" cop-wave":"")}
                style={{backgroundColor:color(filter && filter !== "waves" ? filter : main)}} aria-label={p.quote+" — "+[main,...others].join(", ")}
                aria-pressed={note===p&&pinned} onPointerEnter={e=>{if(e.pointerType==="mouse") read(p,e.currentTarget,false,true);}}
                onPointerLeave={e=>{if(e.pointerType==="mouse" && note===p && !pinned) closeAfterHover();}}
                onFocus={e=>read(p,e.currentTarget)} onClick={e=>read(p,e.currentTarget,true)}
                onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();read(p,e.currentTarget,true);}}}>
                <span dangerouslySetInnerHTML={content}/>{dotColors.map(backgroundColor=><i key={backgroundColor} className="cop-technique-dot" aria-hidden="true" style={{backgroundColor}}/>)}
              </span>:<span dangerouslySetInnerHTML={content}/>}
            </Fragment>;
          })}<span dangerouslySetInnerHTML={end}/>
        </p>
        {translation&&<details className="reading-paragraph-translation"><summary aria-label={"Translation "+(i+1)}>☃︎</summary><p lang="zh-CN" dangerouslySetInnerHTML={{__html:translation}}/></details>}
      </Fragment>)}
    </div>
    <aside ref={rail} className={"cop-side cop-rail "+(panel==="analysis"?"is-shown":"")} aria-label="Literary analysis"
      onPointerEnter={e=>{if(e.pointerType==="mouse") cancelHoverClose();}}
      onPointerLeave={e=>{if(e.pointerType==="mouse" && note && !pinned) closeAfterHover();}}>
      <button className={"cop-close "+(note?"visible":"")} onClick={()=>close()} aria-label="Close analysis">×</button>
      <h3>Literary Analysis</h3>
      {!note&&<div className="cop-inquiry">{inquiry}</div>}
      {note?<section className="cop-detail">
        <small>§{number(note.n)} · {Object.keys(note.discussion ?? note.readings).length} {Object.keys(note.discussion ?? note.readings).length===1?"technique":"techniques"}{pinned?" · Pinned":""}</small>
        <blockquote>“{note.sentence ?? note.quote}”</blockquote>
        {Object.entries(note.discussion ?? note.readings).map(([t,value])=><div key={t}><TechniqueLabel term={t}/><div lang="en" style={{whiteSpace:"pre-line"}}>{value}</div>{note.chinese?.[t] && <aside className="cop-chinese-note" lang="zh-CN">{note.chinese[t]}</aside>}</div>)}
      </section>:lenses.map((l,i)=><section className="cop-lens" key={l.name}>
        <button aria-expanded={lens===i} title={l.title} onClick={e=>{
            const button=e.currentTarget;
            if(!panel)trigger.current=button;
            expand(lens===i?-1:i);
            if(lens!==i) requestAnimationFrame(()=>{
              const container=rail.current;
              if(container) container.scrollTop+=button.getBoundingClientRect().top-container.getBoundingClientRect().top-38;
            });
          }}>
          <small>{number(i+1)}</small> {l.name} <span>{lens===i?"−":"+"}</span>
        </button>
        {lens===i&&<div className="cop-detail">
          <h4>{l.title}</h4>
          <b>Definition</b>{l.definition}
          <b>Textual Evidence</b><button onClick={()=>jump(l)}>§{number(l.n)} “{l.quote}”</button>
          <b>Interpretation</b>{l.reading}
          <b>Critical Thinking</b>{l.question}
        </div>}
      </section>)}
    </aside>
  </>;
}

}
export const CopReading=readingFor("reading-cop-anthem",story,{passages,quiz,lenses},CopWordCard,
  "How does the gap between what Soapy wants and what the city sees change as the story unfolds?");
export const AutumnReading=readingFor("reading-early-autumn",autumn.story,autumn,autumn.WordCard,autumn.inquiry);
