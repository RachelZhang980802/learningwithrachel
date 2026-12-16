"use client";

import { useEffect, useRef, useState } from "react";

const slides = [
  ["01-Zero-Conditional", "Zero conditional"],
  ["02-First-Conditional", "First conditional"],
  ["03-Second-Conditional", "Second conditional"],
  ["04-Third-Conditional", "Third conditional"],
  ["05-Mixed-Past-to-Present", "Mixed conditional · Past to present"],
  ["06-Mixed-Present-to-Past", "Mixed conditional · Present to past"],
  ["07-Subjunctive-Mood", "The subjunctive and related forms"],
];

export function GrammarSlides() {
  const preview = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovering, setHovering] = useState(false);
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  useEffect(() => {
    if (!playing || hovering) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % slides.length), 9000);
    return () => window.clearInterval(timer);
  }, [playing, hovering]);

  const [file, title] = slides[index];
  const source = "/library/grammar/" + file + ".png";
  function move(offset: number) {
    setPlaying(false);
    setIndex(current => (current + offset + slides.length) % slides.length);
  }

  return <section className="library-grammar-slides" aria-label="Conditionals and the subjunctive" onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
    <h4>Conditionals and the subjunctive</h4>
    <div className="library-grammar-frame">
      <button className="library-grammar-open" type="button" aria-label="Enlarge image" onClick={() => {
        setPlaying(false);
        preview.current?.showModal();
      }}><img src={source} alt={title}/><span aria-hidden="true">⤢</span></button>
      <button className="library-grammar-arrow previous" type="button" aria-label="Previous image" onClick={() => move(-1)}>‹</button>
      <button className="library-grammar-arrow next" type="button" aria-label="Next image" onClick={() => move(1)}>›</button>
    </div>
    <p aria-live={playing ? "off" : "polite"}>{index + 1} / {slides.length} · {title}</p>
    <div className="library-grammar-controls">
      <button type="button" onClick={() => setPlaying(current => !current)}>{playing ? "Pause" : "Play"}</button>
    </div>
    <dialog ref={preview} className="library-grammar-preview" aria-label="Enlarged grammar image" onKeyDown={event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      event.stopPropagation();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <header><span aria-live="polite">{index + 1} / {slides.length} · {title}</span><button type="button" aria-label="Close enlarged image" onClick={() => preview.current?.close()}>×</button></header>
      <div className="library-grammar-frame">
        <img src={source} alt={title}/>
        <button className="library-grammar-arrow previous" type="button" aria-label="Previous image" onClick={() => move(-1)}>‹</button>
        <button className="library-grammar-arrow next" type="button" aria-label="Next image" onClick={() => move(1)}>›</button>
      </div>
    </dialog>
  </section>;
}
