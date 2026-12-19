"use client";

import { Fragment, useRef, useState } from "react";
import { ArticleClozeBlank } from "./ArticleClozeBlank";
import { articleClozeExercises, type ClozeGap } from "./articleClozeData";
import { clozeNotes } from "./clozeNotes";
import "./article-one-cloze.css";

type Props = { articleId: string; onBack: () => void };
type Exercise = {
  title: string;
  instructions?: string;
  sourceTitle?: string;
  gaps: ClozeGap[];
  stages: readonly { title: string; cue: string; parts: readonly string[] }[];
};

export function ArticleClozeExercise(props: Props) {
  return <ClozeDeck {...props} exercise={articleClozeExercises[props.articleId]} />;
}

function WordBank({ gaps }: { gaps: ClozeGap[] }) {
  const entries = gaps.map(g => g.root).sort((a,b) => a.localeCompare(b));
  const phrases = entries.filter(c => c.includes("…"));
  const groups = phrases.length ? [
    { label: "Word-family cues", words: entries.filter(c => !c.includes("…")) },
    { label: "Phrase cues", words: phrases },
  ] : [{ label: "", words: entries }];
  return <section className="article-cloze-bank">
    <h2>Core vocabulary bank</h2>
    {groups.map(({ label, words }) => <Fragment key={label}>
      {label && <h3>{label}</h3>}
      <div>{words.map(word => <span key={word}>{word}</span>)}</div>
    </Fragment>)}
  </section>;
}

export function ClozeDeck({ articleId, exercise, onBack }: Props & { exercise: Exercise }) {
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState<Record<number, boolean>>({});
  const bank = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const last = exercise.stages.length;
  const notes = clozeNotes[articleId];
  const turn = (target: number) => setPage(Math.max(0, Math.min(last, target)));
  const labels = ["Instructions and word bank", ...exercise.stages.map(s => s.title)];
  const cardProps = (index: number) => ({
    className: "cloze-card",
    inert: page !== index,
    "aria-label": labels[index],
    "data-position": Math.sign(index - page),
    style: { visibility: Math.abs(index - page) > 1 ? "hidden" as const : "visible" as const },
  });

  return <main className="article-cloze-page" lang="en"
    onKeyDown={e => {
      if (bank.current?.open || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        e.currentTarget.querySelector<HTMLButtonElement>(".cloze-pages [aria-current]")?.focus();
        turn(page + (e.key === "ArrowRight" ? 1 : -1));
      }
    }}>
    <button type="button" className="article-cloze-back" onClick={onBack}>← Back to the text</button>
    <div className="cloze-stage"
      onTouchStart={e => {
        const t = e.touches[0];
        touch.current = e.touches.length === 1 ? {x: t.clientX, y: t.clientY} : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={e => {
        if (!touch.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touch.current.x;
        const dy = t.clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) turn(page + (dx < 0 ? 1 : -1));
      }}>
      <section {...cardProps(0)}>
        <header className="article-cloze-header">
          <p>TEXT {articleId} · VOCABULARY IN CONTEXT</p>
          <h1>{exercise.title}</h1>
          <div>{exercise.instructions ?? `The 20 gaps test key words and phrases from “${exercise.sourceTitle}”. Use each entry in the bank once and change its form where needed. Select a gap to reveal the answer and its usage note.`}</div>
        </header>
        <WordBank gaps={exercise.gaps}/>
      </section>
      {exercise.stages.map((stage, i) => {
        const start = i * 5;
        const stageNotes = notes.slice(start, start + 5);
        return <section {...cardProps(i+1)} key={stage.title}>
          <header className="cloze-heading">
            <span>0{i+1} / 04</span>
            <div><h2>{stage.title}</h2><p>{stage.cue}</p></div>
            <button type="button" onClick={() => bank.current?.showModal()}>
              <svg width="19" height="16" viewBox="0 0 22 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M11 4Q7 1 1 2V15Q7 14 11 17Q15 14 21 15V2Q15 1 11 4V17"/></svg>
              Word bank
            </button>
          </header>
          <p className="article-cloze-passage">{stage.parts.map((part,j) => {
            const index = start + j;
            return <Fragment key={j}>{part}{j < 5 && <ArticleClozeBlank index={index}
              answer={exercise.gaps[index].answer} revealed={!!shown[index]}
              onReveal={() => setShown(old => ({ ...old, [index]: !old[index] }))}/>}</Fragment>;
          })}</p>
          <div className="cloze-notes" hidden={!stageNotes.some((_,j) => shown[start+j])}>
            {stageNotes.map(([paragraph, explanation],j) =>
              <p key={j} hidden={!shown[start+j]} id={`cloze-note-${start+j}`}>
                <strong>{String(start+j+1).padStart(2,"0")} · Paragraph {paragraph}</strong>
                <span>{explanation}</span>
              </p>)}
          </div>
        </section>;
      })}
      {[ -1, 1 ].map(step => <button key={step} type="button" className="cloze-turn"
        aria-label={step < 0 ? "Previous card" : "Next card"}
        disabled={page+step < 0 || page+step > last} onClick={() => turn(page+step)}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
      </button>)}
    </div>
    <nav className="cloze-pages" aria-label="Exercise cards">
      {labels.map((label,i) => <button type="button" key={label} onClick={() => turn(i)}
        aria-current={page === i ? "step" : undefined} aria-label={label}/>)}
      <span className="sr-only" aria-live="polite">{page+1} of {last+1}. {labels[page]}</span>
    </nav>
    <dialog ref={bank} aria-label="Word bank" onClick={e => {
      if (e.target === e.currentTarget) bank.current?.close();
    }}>
      <div>
        <button type="button" aria-label="Close word bank" onClick={() => bank.current?.close()}>×</button>
        <WordBank gaps={exercise.gaps}/>
      </div>
    </dialog>
  </main>;
}
