"use client";

import { useRef, useState, useEffect, type ReactNode } from "react";
import { getLesson, type Lesson } from "./articleLessons";
import type { VocabularyTarget } from "./ArticleVocabulary";
import { readingWordId, readingWordMatches } from "./ArticleReadingWords";
import { article01Annotations, article01SyntaxKey, article01ReadingLesson } from "./article01Structure";
import sourceAnnotations from "./article09Syntax.json";
import { article02Annotations, article02SyntaxKey } from "./article02Structure";
import { article03Annotations, article03SyntaxKey } from "./article03Structure";
import { article04Annotations, article04SyntaxKey } from "./article04Structure";
import { article05Annotations, article05SyntaxKey } from "./article05Structure";
import { article06Annotations, article06SyntaxKey } from "./article06Structure";
import { article07Annotations, article07SyntaxKey } from "./article07Structure";
import { article08Annotations, article08SyntaxKey } from "./article08Structure";
import { article10Annotations, article10SyntaxKey } from "./article10Structure";
import { clauseLabels } from "./articleSyntaxLabels";
import "./article-syntax-reading.css";
import examples from "./roommatesHover.json";
import "./petal-reader.css";



type Annotation = {
  text: string;
  predicates: { start: number; end: number; role: string; text: string }[];
  clauses: { start: number; end: number; anchorEnd: number; kind: string; text: string; label?: string; explanation?: string; showNote?: boolean }[];
  readingHints?: { start: number; end: number; kind: string; label: string }[];
  notes: string[];
  parenthesis?: { start: number; end: number };
};
const annotations = sourceAnnotations as Record<string, Annotation>;
function ReadingWord({ lesson, sentence, match, children, onSelect }: {
  lesson: Lesson; sentence: number; match: ReturnType<typeof readingWordMatches>[number];
  children: ReactNode; onSelect: (target: VocabularyTarget) => void;
}) {
  const select = () => onSelect({ sentence, sourceRow: match.sourceRow });
  const props = {
    id: readingWordId(lesson.articleId, sentence, match),
    "data-source-row": match.sourceRow,
    "data-sentence": sentence,
    "aria-label": lesson.articleId === "01" ? `查看词汇 ${match.word.trim()}` : `查看 ${match.word} 的词汇卡`,
    onClick: select,
  };
  return <span {...props} role="button" tabIndex={0} className="vocabulary-highlight"
    onKeyDown={e=>{if(e.key==="Enter" || e.key===" "){e.preventDefault(); select();}}}>{children}</span>;
}

export type ReadingArticleId = "01"|"02"|"03"|"04"|"05"|"06"|"07"|"08"|"09"|"10";
export function ArticleSyntaxReading({ paragraphs, onSelect, articleId, onExercise, markedSentences, onToggleSentence }: {
  markedSentences: ReadonlySet<number>; onToggleSentence: (id: number) => void;
  articleId: ReadingArticleId; paragraphs: string[]; onSelect: (target: VocabularyTarget) => void; onExercise: () => void;
}) {
  const lesson = articleId === "01" ? article01ReadingLesson : getLesson(articleId)!;
  const syntaxKey = articleId === "01" ? article01SyntaxKey : articleId === "02" ? article02SyntaxKey : articleId === "03" ? article03SyntaxKey : articleId === "04" ? article04SyntaxKey : articleId === "05" ? article05SyntaxKey : articleId === "06" ? article06SyntaxKey : articleId === "07" ? article07SyntaxKey : articleId === "08" ? article08SyntaxKey : articleId === "10" ? article10SyntaxKey : undefined;
  const annotatedSource = articleId === "01" ? article01Annotations : articleId === "02" ? article02Annotations : articleId === "03" ? article03Annotations : articleId === "04" ? article04Annotations : articleId === "05" ? article05Annotations : articleId === "06" ? article06Annotations : articleId === "07" ? article07Annotations : articleId === "08" ? article08Annotations : articleId === "10" ? article10Annotations : undefined;
  const labels: Record<string, string> = syntaxKey ? Object.fromEntries(Object.entries(syntaxKey).filter(([kind]) => kind !== "main").map(([kind, value]) => [kind, value.label])) : clauseLabels;
  const source: Record<string, Annotation> = annotatedSource ? Object.fromEntries(Object.entries(annotatedSource).map(([id, a]) => [id, { ...a, clauses: a.clauses.filter(c => c.kind !== "main") }])) : annotations;
  const extraWord = useRef<HTMLDialogElement>(null);
  const [tip, setTip] = useState<{title:string; body:string; left:number; top:number; above:boolean}>();
  const [showAllNotes, setShowAllNotes] = useState(false);
  useEffect(() => {
    const close = () => setTip(undefined);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    const onScroll = () => {
      if (!document.querySelector(".petal-text [data-clause]:hover")) close();
    };
    window.addEventListener("scroll",onScroll);
    window.addEventListener("resize",close);
    window.addEventListener("keydown",escape);
    return () => {
      window.removeEventListener("scroll",onScroll);
      window.removeEventListener("resize",close);
      window.removeEventListener("keydown",escape);
    };
  }, []);

  function reveal(target: EventTarget | null) {
    const el = target instanceof Element ? target.closest<HTMLElement>("[data-clause]") : null;
    if (!el) return setTip(undefined);
    const rect = el.getBoundingClientRect();
    const above = rect.top > innerHeight - rect.bottom;
    const width = Math.min(510, innerWidth - 24);
    setTip({title:el.dataset.clause!, body:el.dataset.explanation!, above,
      left:Math.max(12,Math.min(innerWidth-width-12,rect.left)),
      top:above ? rect.top-6 : rect.bottom+6});
  }

  function sentenceContent(id:number,text:string) {
    const data = source[String(id)];
    const words = readingWordMatches(lesson,id,text);
    if (articleId==="03" && id===52 && !words.some(w=>w.word.includes("touch"))) {
      const start=text.indexOf("lost touch with");
      if(start>=0) words.push({word:"lose touch with",sourceRow:-1,start,end:start+15});
    }
    // NOTE reveals every sentence annotation for this article without changing
    // the individually saved sentence selections.
    const valid = (showAllNotes || markedSentences.has(id)) && data?.text === text;
    const verbs = valid ? data.predicates : [];
    const clauses = valid ? data.clauses.filter(c=>c.kind!=="main").map(c=>({
      kind:c.kind,start:c.start,title:c.label,note:c.explanation ?? (c.showNote ? data.notes.join(" ") : undefined),end:text.slice(0,c.end).replace(/[\s,.;!?]+$/,"").length
    })) : [];
    if (valid) for (const h of data.readingHints ?? []) clauses.push({ ...h, title:h.label, note:data.notes.join(" ") });
    const ranges = clauses.filter(c=>c.start>=0 && c.end>c.start).sort((a,b)=>a.start-b.start || b.end-a.end);
    function paint(start:number,end:number) {
      const cuts = [...new Set([start,end,...verbs.flatMap(v=>[v.start,v.end]).filter(i=>i>start && i<end)])].sort((a,b)=>a-b);
      return cuts.slice(0,-1).map((i,k)=>{
        const v=verbs.find(v=>v.start<=i && v.end>i);
        const part=text.slice(i,cuts[k+1]);
        return v ? <span key={i} className={v.role==="main"?"verb-main":"verb-sub"}>{part}</span> : part;
      });
    }
    function run(start:number,end:number) {
      const parts:ReactNode[]=[];
      let cursor=start;
      for(const w of words){
        if(w.end<=cursor || w.start>=end) continue;
        const a=Math.max(cursor,w.start), b=Math.min(end,w.end);
        parts.push(paint(cursor,a),<ReadingWord key={a} lesson={lesson} sentence={id} match={{...w,start:a,end:b}} onSelect={w.sourceRow===-1 ? ()=>extraWord.current?.showModal() : onSelect}>{paint(a,b)}</ReadingWord>);
        cursor=b;
      }
      parts.push(paint(cursor,end));
      return parts;
    }
    // Render nested clauses as continuous inline spans, preserving punctuation between them.
    function group(start:number,end:number,level:number):ReactNode {
      const result:ReactNode[]=[];
      let cursor=start;
      for(let i=level;i<ranges.length;i++){
        const c=ranges[i];
        if(c.start<cursor || c.end>end) continue;
        const phrase=text.slice(c.start,c.end);
        const detail=articleId==="03" ? (examples as Record<string,string[]>)[phrase] : undefined;
        const title=c.title ?? (c.note ? labels[c.kind] : undefined) ?? detail?.[0] ?? labels[c.kind] ?? c.kind.replace(/-/g," ");
        const inner=ranges.filter(r=>r.start>=c.start && r.end<=c.end && r!==c);
        const predicates=verbs.filter(v=>v.start>=c.start && v.end<=c.end && !inner.some(r=>r.start<=v.start && r.end>=v.end));
        const body=c.note ?? detail?.[1] ?? [functionsByKind[c.kind],predicates.length ? "Verb forms here: "+predicates.map(v=>v.text).join(" · ") : ""].filter(Boolean).join(" ");
        const plain=/^(reduced-|parenthetical|absolute|infinitive|quote|phrase)/.test(c.kind);
        result.push(run(cursor,c.start),<span key={i} tabIndex={0} data-clause={title} data-explanation={body}
          className={plain?"phrase-note":"clause-frame"}>{group(c.start,c.end,i+1)}</span>);
        cursor=c.end;
      }
      result.push(run(cursor,end));
      return result;
    }
    return group(0,text.length,0);
  }

  return <>
    <div className="petal-key">
      <span>Vocabulary</span><span>Main predicate</span><span>Subordinate predicate</span><span>Clause</span>
      <button type="button" className="petal-note-toggle" aria-pressed={showAllNotes}
        aria-label={showAllNotes ? "Hide notes for all sentences" : "Show notes for all sentences"}
        title={showAllNotes ? "Hide notes for all sentences" : "Show notes for all sentences"}
        onClick={() => { setTip(undefined); setShowAllNotes(previous => !previous); }}>NOTE</button>
      <button aria-label="Open a 20-gap vocabulary exercise for this text" onClick={onExercise}>☺︎</button>
    </div>
    <div className="petal-text" onMouseOver={e=>reveal(e.target)} onMouseLeave={()=>setTip(undefined)}
      onFocus={e=>reveal(e.target)} onBlur={()=>setTip(undefined)} onClick={e=>reveal(e.target)}>
      {paragraphs.map((paragraph,i)=>{
        const lines=lesson.sentences.filter(s=>s.paragraph===i+1);
        const normalize=(str:string)=>str.replace(/\s+/g," ").trim();
        const aligned=normalize(lines.map(x=>x.text).join(" "))===normalize(paragraph);
        return <div className="petal-paragraph" key={i}>
          <span>{String(i+1).padStart(2,"0")}</span>
          <div>{aligned ? lines.map(s=><div className="petal-line" key={s.id} data-sentence-id={s.id}>
            <button type="button" className="sentence-marker" aria-pressed={markedSentences.has(s.id)}
              aria-label={`Sentence ${s.id} highlights`} title="Toggle vocabulary and grammar highlights"
              onClick={() => { setTip(undefined); onToggleSentence(s.id); }}>[{s.id}]</button><p>{sentenceContent(s.id,s.text)}</p></div>) : <p className="unaligned">{paragraph}</p>}</div>
        </div>
      })}
    </div>
    {articleId==="03" && <dialog className="petal-extra" ref={extraWord}>
      <button aria-label="Close" onClick={()=>extraWord.current?.close()}>×</button>
      <h2>lose touch with</h2>
      <p>To stop staying in contact with someone or keeping up with something.</p>
      <p>与……失去联系，逐渐脱离……</p>
      <p>The narrator grew disconnected from his friends, his work and even his children.</p>
    </dialog>}
    {tip && <div role="tooltip" className="petal-tip" style={{left:tip.left,top:tip.top,transform:tip.above?"translateY(-100%)":undefined}}><strong>{tip.title}</strong>{tip.body}</div>}
  </>;
}

const functionsByKind:Record<string,string>={
  relative:"This clause modifies a noun or refers back to a preceding idea.",
  object:"This clause supplies the content of the verb as its object.",
  time:"This clause places the event in time.", condition:"This clause states the condition under which the result holds.",
  reason:"This clause explains why the main statement holds.", purpose:"This clause expresses the intended outcome.",
  predicative:"This clause follows a linking verb and functions as the subject complement.",
  subject:"This clause functions as the subject, sometimes with introductory “it” in the main clause.",
  appositive:"This clause spells out the content of the preceding noun.",
  concessive:"This clause introduces a circumstance that might suggest the opposite result.",
  comparative:"This clause gives the basis for a comparison.", place:"This clause specifies a location.",
  parenthetical:"This expression adds a comment outside the main grammatical structure.",
  absolute:"This supplementary construction has its own subject and no finite verb.",
  "fused-relative":"The opening word combines the antecedent and the relative element.",
  "reduced-concessive":"This shortened expression conveys concession without a full subject–verb sequence.",
  "reduced-condition":"This expression gives a condition in shortened form.",
  "reduced-time":"This shortened expression gives the time of the action.",
  content:"This clause supplies the content of the preceding expression.",
  contrast:"This clause sets two ideas against each other.", quote:"These are the speaker’s own words.",
  manner:"This clause describes how the action takes place.", comparison:"This clause supplies the standard of comparison.",
  cleft:"This clause completes a construction that singles out one element for emphasis.",
  result:"This clause expresses the consequence.",exclamative:"This clause expresses an emphatic reaction."
};
