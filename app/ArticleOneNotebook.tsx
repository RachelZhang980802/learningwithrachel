"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toMediaUrl } from "./mediaUrl";
import "./article-one-notebook.css";

export type NotebookPanel = "words" | "structure" | "meaning" | "voice" | "context" | "translation" | "paraphrase" | "reuse";
const tabs: { id: NotebookPanel; label: string; icon: string }[] = [
  { id: "words", label: "Words", icon: "leaf" },
  { id: "structure", label: "Structure", icon: "hierarchy" },
  { id: "translation", label: "Translation", icon: "lightbulb" },
  { id: "paraphrase", label: "Practice", icon: "pencil" },
];
function category(panel: NotebookPanel | null) {
  if (panel && ["meaning", "translation", "voice", "context"].includes(panel)) return "translation";
  if (panel === "reuse") return "paraphrase";
  return panel;
}
function Icon({ name }: { name: string }) {
  return <img className="notebook-icon" src={`/sentence-studio/icons/${name}.svg`} alt="" aria-hidden="true" width="24" height="24"/>;
}

export type SentenceClassification = { type: string; badge: string; label: string; priorityLabel: string; reason: string; note: string; studyLevel?: "simple" | "long" };
export function SentenceBadge(_props: { sentence: number; compact?: boolean; entry?: SentenceClassification; hideClassificationLabel?: boolean }) {
  return null;
}

function SentencePlayer({ sentence, hidden, audioSrc }: { sentence: number; hidden: boolean; audioSrc?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState(false);
  useEffect(() => { if (hidden) audio.current?.pause(); }, [hidden]);
  const play = async () => {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    setError(false);
    try { await player.play(); } catch { setError(true); }
  };
  return <div className="notebook-player">
    <audio ref={audio} preload="metadata" src={toMediaUrl(audioSrc ?? `/media/audio-sentences/sentence-${String(sentence).padStart(2, "0")}.mp3?v=20260827-audiofix`)}
      onLoadedMetadata={() => setDuration(Number.isFinite(audio.current?.duration) ? audio.current!.duration : 0)}
      onTimeUpdate={() => setPosition(audio.current?.currentTime ?? 0)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => setError(true)}/>
    <button className="notebook-play" type="button" onClick={play} aria-label={playing ? "暂停原句音频" : "播放原句音频"}><Icon name={playing ? "player-pause" : "player-play"}/></button>
    <span>LISTEN</span>
    <input type="range" min="0" max={duration || 1} step="0.1" value={Math.min(position, duration || 1)} disabled={!duration} aria-label="原句音频进度" aria-valuetext={`${Math.floor(position)} / ${Math.floor(duration)} 秒`} onChange={event => { if (audio.current) { audio.current.currentTime = Number(event.target.value); setPosition(Number(event.target.value)); } }}/>
    {error && <p role="status">音频暂时无法播放，请再试一次。</p>}
  </div>;
}

/** Shared notebook frame; article-specific content and original audio remain separate. */
export function ArticleOneNotebook({ sentences, selected, paragraph, ranges, panel, onPanel, onSelect, onStep, onExit, children, articleId = "01", title = "I Become a Student", audioSrc, catSrc = "https://assets.negentropylearning.com.cn/sentence-studio/draw-cat.png", sentenceClassification, showClassificationBadge = true, suppressClassificationLabel = false, availablePanels, frontOnly = false, originalSentence, titleVocabulary }: {
  sentences: string[]; selected: number; paragraph: number; ranges: { start: number; end: number }[];
  panel: NotebookPanel | null; onPanel: (panel: NotebookPanel | null) => void;
  onSelect: (index: number) => void; onStep: (direction: -1 | 1) => void; onExit: () => void; children: ReactNode;
  articleId?: string; title?: string; audioSrc?: string; catSrc?: string; sentenceClassification?: SentenceClassification; showClassificationBadge?: boolean; suppressClassificationLabel?: boolean;
  availablePanels?: readonly NotebookPanel[]; frontOnly?: boolean;
  originalSentence?: ReactNode; titleVocabulary?: ReactNode;
}) {
  const [drawn, setDrawn] = useState<number | null>(null);
  const [drawing, setDrawing] = useState(false);
  const recent = useRef<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const jumpMenu = useRef<HTMLDetailsElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const draw = () => {
    if (timer.current) return;
    const pool = Array.from({ length: 50 }, (_, i) => i + 1).filter(number => !recent.current.includes(number));
    const number = pool[Math.floor(Math.random() * pool.length)];
    setDrawing(true);
    timer.current = setTimeout(() => {
      recent.current = [...recent.current, number].slice(-7);
      setDrawn(number); setDrawing(false); timer.current = null;
    }, 480);
  };
  const move = (direction: -1 | 1) => { onStep(direction); top.current?.scrollIntoView({ block: "start" }); };
  const visibleTabs = availablePanels ? tabs.filter(tab => availablePanels.includes(tab.id)) : tabs;
  const panelAllowed = panel === null || visibleTabs.some(tab => tab.id === category(panel));
  const visiblePanel = !frontOnly && panelAllowed ? panel : null;
  const isBack = visiblePanel !== null;
  const isArticle01 = articleId === "01";
  const original = originalSentence ?? sentences[selected];
  return <main className="student-workspace-v2 article-one-notebook" data-article-id={articleId}>
    <header className="notebook-top">
      <button className="notebook-exit" type="button" onClick={onExit}><Icon name="arrow-left"/>Full Text</button>
      <span>Article {articleId} · {title}</span>
      <details className="notebook-jump" ref={jumpMenu}>
        <summary>{String(selected + 1).padStart(2, "0")} / {sentences.length} · PARA {String(paragraph + 1).padStart(2, "0")}<Icon name="chevron-down"/></summary>
        <nav aria-label={`${sentences.length} 句导航`}>{ranges.map(({ start, end }, index) => <div key={index}><b>Para {String(index + 1).padStart(2, "0")}</b><div>{sentences.slice(start, end + 1).map((text, offset) => <button type="button" key={start + offset} aria-current={selected === start + offset ? "true" : undefined} title={text} onClick={() => { onSelect(start + offset); if (jumpMenu.current) jumpMenu.current.open = false; }}>{String(start + offset + 1).padStart(2, "0")}</button>)}</div></div>)}</nav>
      </details>
    </header>
    <div className={`notebook-folder${frontOnly ? " is-front-only" : ""}`} ref={top}>
      {!frontOnly && <nav className="notebook-tabs" aria-label="句子学习入口" style={{ "--notebook-tab-count": visibleTabs.length } as CSSProperties}>{visibleTabs.map(tab => {
        return <button type="button" key={tab.id} className={`notebook-tab notebook-tab-${tab.label.toLowerCase()}`} aria-pressed={category(visiblePanel) === tab.id} onClick={() => onPanel(tab.id)}><span>{tab.label}</span><Icon name={tab.icon}/></button>;
      })}</nav>}
      <article className={`notebook-sheet ${isBack ? "is-back" : "is-front"}`} data-sentence-id={`${articleId}-${selected + 1}`} aria-label={`第 ${selected + 1} 句${isBack ? "讲解" : "原句"}`}>
        <div className={`notebook-face ${isBack ? "notebook-back" : "notebook-front"}`} key={isBack ? "back" : "front"}>
          {!isBack ? <>
            <div className="notebook-sentence-group">
            {showClassificationBadge && <SentenceBadge sentence={selected + 1} entry={sentenceClassification} hideClassificationLabel={suppressClassificationLabel}/>} 
            <blockquote className={`notebook-original${sentences[selected].length > 440 ? " is-long" : ""}`} lang="en">{original}</blockquote>
            {titleVocabulary}
            </div>
            <SentencePlayer key={`${articleId}-${selected}`} sentence={selected + 1} hidden={isBack} audioSrc={audioSrc}/>
            <div className="notebook-draw-row">
              <section className={`notebook-draw${drawing ? " is-drawing" : ""}`} aria-label="Student ID draw card">
                <button type="button" className="notebook-draw-cat" onClick={draw} disabled={drawing} aria-label="Draw a student ID"><img src={catSrc} draggable={false} alt="" width="84" height="84"/></button>
                <div className="notebook-draw-main"><div><span>Student ID</span><output aria-live="polite" aria-atomic="true">{drawing ? "··" : drawn === null ? "—" : String(drawn).padStart(2, "0")}</output></div><button type="button" onClick={draw} disabled={drawing}>{drawing ? "Drawing" : drawn === null ? "Draw student ID" : "Draw again"}<Icon name="refresh"/></button></div>
                <div className="notebook-draw-bottom"><small>01–50 · no repeats among the last 7</small></div>
              </section>
            </div>
          </> : <>
            <header className="notebook-back-header"><button type="button" onClick={() => onPanel(null)}><Icon name="arrow-left"/>Back</button><span>{tabs.find(tab => tab.id === category(visiblePanel))?.label}</span></header>
            {visiblePanel === "words" ? titleVocabulary : <div className="notebook-context">{showClassificationBadge && <SentenceBadge sentence={selected + 1} entry={sentenceClassification} compact hideClassificationLabel={suppressClassificationLabel}/>}<p lang="en">{original}</p>{titleVocabulary}</div>}
            <div className="notebook-content">{children}</div>
          </>}
        </div>
        <footer className="notebook-footer"><button type="button" onClick={() => move(-1)} disabled={selected === 0}><Icon name="arrow-left"/>Previous</button><p>{frontOnly ? "Read the sentence" : isBack ? "Think first, then tap the card to reveal" : "Flip and learn more"}</p><button type="button" onClick={() => move(1)} disabled={selected === sentences.length - 1}>Next<Icon name="arrow-right"/></button></footer>
      </article>
    </div>
  </main>;
}
