"use client";

import { useEffect, useRef, useState } from "react";
import "./writing-gallery.css";
import { writingTaskUrl } from "./writing-tasks/entry";

// Cover centers and tilts on the approved 1536 × 1024 reference.
const placements = [
  [328, 226, -16], [506, 199, -1], [684, 227, 15], [820, 352, 21],
  [817, 540, 12], [670, 668, -14], [491, 702, 0], [310, 667, 16],
  [178, 540, 13], [188, 357, -18],
];

export function WritingGallery({ articles }: {
  articles: ReadonlyArray<{ number: string; title: string }>;
}) {
  const [active, setActive] = useState<number | null>(null);
  const orbit = useRef<HTMLDivElement>(null);
  const titles = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = orbit.current!;
    const cards = Array.from(ring.querySelectorAll("a"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let previous = 0;
    let angle = 0;
    function draw() {
      const cos = Math.cos(angle), sin = Math.sin(angle);
      cards.forEach((card, i) => {
        const x = (placements[i][0] - 500) / 337;
        const y = (placements[i][1] - 450) / 252;
        card.style.left = (50 + 42.125 * (x * cos + y * sin)) + "%";
        card.style.top = (50 + 100 * 252 / 660 * (y * cos - x * sin)) + "%";
      });
    }
    function tick(now: number) {
      if (previous && !ring.matches(":hover, :focus-within")) {
        angle += Math.min(now - previous, 80) * 2 * Math.PI / 145000;
        draw();
      }
      previous = now;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
    }
    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const list = titles.current!;
    const row = list.children[active ?? 4] as HTMLElement;
    function center(smooth: boolean) {
      list.scrollTo({
        top: row.offsetTop + (row.offsetHeight - list.clientHeight) / 2,
        behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
      });
    }
    center(active !== null);
    // The first observation should not interrupt the title scroll.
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
  }, [active]);

  return <section className="writing-gallery" aria-label="Writing Tasks">
    <div className="wg-orbit" ref={orbit} role="group" aria-label="Article covers">
      {articles.map((article, i) => {
        const [x, y, tilt] = placements[i];
        return <a key={article.number} href={writingTaskUrl(article.number)} aria-label={article.title}
          onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}
          style={{left: (x - 100) / 8 + "%", top: (y - 120) / 6.6 + "%", transform: `translate(-50%, -50%) rotate(${tilt}deg)`}}>
          <img src={`/writing-gallery/${article.number}.webp`} alt="" draggable={false} />
        </a>;
      })}
    </div>
    <div className="wg-titles" ref={titles} aria-label="Writing task titles">
      {articles.map((article, i) => <a key={article.number} className={active === i ? "is-active" : ""} href={writingTaskUrl(article.number)}>
        <span>{article.number}</span><span>{article.title}</span>
      </a>)}
    </div>
    <h1 className="wg-quote">I Don't Know What to Write<br /><span>Until I Start to Write</span></h1>
  </section>;
}
