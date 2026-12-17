"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./writing-gallery.css";
import { writingTaskUrl } from "./writing-tasks/entry";

// Keep the subjects in view when the portrait originals open into landscape panels.
const focalPoints = [65, 37, 58, 32, 83, 37, 40, 58, 36, 58];

export function WritingGallery({ articles }: {
  articles: ReadonlyArray<{ number: string; title: string }>;
}) {
  const [preview, setPreview] = useState<{ index: number; source: "stack" | "list" } | null>(null);
  const titles = useRef<HTMLDivElement>(null);
  const tapped = useRef(false);
  const active = preview?.index;
  const centerIndex = preview?.source === "list" ? null : active ?? 4;

  useEffect(() => {
    const list = titles.current!;
    if (centerIndex === null) return;
    const row = list.children[centerIndex] as HTMLElement;
    if (!row) return;
    function center(smooth: boolean) {
      list.scrollTo({
        top: row.offsetTop + (row.offsetHeight - list.clientHeight) / 2,
        behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
      });
    }
    center(active !== undefined);
    let width = list.clientWidth, height = list.clientHeight;
    const observer = new ResizeObserver(() => {
      if (list.clientWidth !== width || list.clientHeight !== height) {
        width = list.clientWidth;
        height = list.clientHeight;
        center(false);
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [centerIndex, active]);

  return <section className="writing-gallery" aria-label="Writing Tasks"
    onKeyDown={event => { if (event.key === "Escape") setPreview(null); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPreview(null); }}
    onPointerDown={event => { if (event.target === event.currentTarget) setPreview(null); }}>
    <div className="wg-stack" role="group" aria-label="Article covers"
      onPointerMove={event => {
        if (event.pointerType === "mouse" && event.target === event.currentTarget) setPreview(null);
      }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setPreview(null); }}>
      {articles.map((article, i) => (
        <a key={article.number} href={writingTaskUrl(article.number)} aria-label={article.title}
          className={active === i ? "is-open" : ""}
          style={{ "--order": i, "--focal": (focalPoints[i] ?? 50) + "%" } as CSSProperties}
          onPointerMove={event => {
            if (event.pointerType === "mouse" && active !== i) setPreview({ index: i, source: "stack" });
          }}
          onPointerDown={event => { tapped.current = event.pointerType === "touch" && active !== i; }}
          onFocus={event => { if (event.target.matches(":focus-visible")) setPreview({ index: i, source: "stack" }); }}
          onClick={event => {
            if (tapped.current && event.detail) {
              event.preventDefault();
              setPreview({ index: i, source: "stack" });
            }
            tapped.current = false;
          }}>
          <span className="wg-panel">
            <img src={`/writing-gallery/4k/${article.number}.webp`} alt="" draggable={false} />
            <span className="wg-number">{article.number}</span>
          </span>
        </a>
      ))}
    </div>
    <div className="wg-copy">
      <h1 className="wg-quote">I Don&rsquo;t Know What to Write<br /><span>Until I Start to Write</span></h1>
      <div className="wg-titles" ref={titles} aria-label="Writing task titles"
        onPointerLeave={event => { if (event.pointerType === "mouse") setPreview(null); }}>
        {articles.map((article, i) => <a key={article.number} className={active === i ? "is-active" : ""} href={writingTaskUrl(article.number)}
          onPointerEnter={event => { if (event.pointerType === "mouse") setPreview({ index: i, source: "list" }); }}
          onFocus={() => setPreview({ index: i, source: "list" })}>
          <span>{article.number}</span><span>{article.title}</span>
        </a>)}
      </div>
    </div>
  </section>;
}
