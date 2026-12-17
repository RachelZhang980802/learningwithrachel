"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { CourseSearch } from "./CourseSearch";
import "./home-gallery.css";

export const courseUrls = {
  narrative: "/#cover",
  expository: "/?open=expository",
  integrated: "/?open=library",
  culture: "/western-culture/index.html",
} as const;

export type HomeCourse = keyof typeof courseUrls;

const courses = [
  {
    id: "narrative",
    name: "Narrative Writing",
    position: "48% 65%",
    author: "Aristotle",
    lines: [
      "It is the mark of an educated mind",
      "to be able to entertain a thought",
      "without accepting it.",
    ],
  },
  {
    id: "expository",
    name: "Expository Writing",
    position: "40% 65%",
    author: "Eugene O’Neill",
    lines: ["We are born broken.", "We live to mend the pieces."],
  },
  {
    id: "integrated",
    name: "Integrated English",
    position: "40% 50%",
    author: "William Shakespeare",
    lines: ["The world is my oyster,", "which I with sword will open."],
  },
  {
    id: "culture",
    name: "Western Culture",
    position: "43% 53%",
    author: "Donna Tartt",
    lines: ["Be strong, saith my heart; I am a soldier;", "I have seen worse sights than this."],
  },
] as const;
const count = courses.length;
const cycle = (n: number) => (n + count) % count;
const interval = 8500;
const ease = "cubic-bezier(.65,0,.16,1)";
const imageUrl = (i: number) => "/home/gallery/" + courses[i].name.toLowerCase().replace(" ", "-") + ".webp";

function Arrow() {
  return (
    <svg width="26" height="16" viewBox="0 0 28 18" aria-hidden="true">
      <path d="M1 9h25m-8-8 8 8-8 8" />
    </svg>
  );
}

export function HomeLanding({ onOpenCourse }: { onOpenCourse: (course: HomeCourse) => void }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [searching, setSearching] = useState(false);
  const [writing, setWriting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const writingMenu = useRef<HTMLDivElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const transition = useRef<{ old: number; rects: Map<number, DOMRect> } | null>(null);
  const running = !paused && !hover && !searching && !writing && !hidden;
  const course = courses[current];

  const change = useCallback(
    (next: number) => {
      if (!stage.current || next === current) return;
      const rects = new Map<number, DOMRect>();
      stage.current.querySelectorAll<HTMLElement>("[data-preview]").forEach((el) => {
        rects.set(Number(el.dataset.preview), el.getBoundingClientRect());
      });
      transition.current = { old: current, rects };
      setCurrent(next);
    },
    [current],
  );

  useLayoutEffect(() => {
    const root = stage.current;
    const flip = transition.current;
    transition.current = null;
    if (!root || !flip || reduced || !root.animate) return;
    const rect = flip.rects.get(current);
    if (!rect) return;
    const bounds = root.getBoundingClientRect();
    const incoming = root.querySelector<HTMLElement>(".gallery-scene.is-front")!;
    const outgoing = root.querySelector<HTMLElement>('[data-scene="' + flip.old + '"]')!;
    // Grow the actual image box so object-fit preserves the painting while its crop changes.
    const animations = [
      outgoing.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 920 }),
      incoming.animate(
        [
          {
            left: rect.left - bounds.left + "px",
            top: rect.top - bounds.top + "px",
            width: rect.width + "px",
            height: rect.height + "px",
            borderRadius: "14px",
          },
          {
            left: "0px",
            top: "0px",
            width: bounds.width + "px",
            height: bounds.height + "px",
            borderRadius: "0px",
          },
        ],
        { duration: 900, easing: ease },
      ),
    ];
    root.querySelectorAll<HTMLElement>("[data-preview]").forEach((el) => {
      const before = flip.rects.get(Number(el.dataset.preview));
      const now = el.getBoundingClientRect();
      const dx = before
        ? before.left - now.left
        : (current === cycle(flip.old - 1) ? -1 : 1) * (now.width + 14);
      animations.push(
        el.animate(
          [
            { transform: "translateX(" + dx + "px)", opacity: before ? 1 : 0 },
            { transform: "translateX(0)", opacity: 1 },
          ],
          { duration: 730, delay: before ? 70 : 165, easing: ease, fill: "backwards" },
        ),
      );
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [current, reduced]);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      setReduced(media.matches);
      if (media.matches) setPaused(true);
    }
    function visibility() {
      setHidden(document.hidden);
    }
    function outside(e: PointerEvent) {
      if (!writingMenu.current?.contains(e.target as Node)) setWriting(false);
    }
    motion();
    visibility();
    media.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("pointerdown", outside);
    return () => {
      media.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => change(cycle(current + 1)), interval);
    return () => clearTimeout(timer);
  }, [current, change, running]);

  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape" && writing) {
        setWriting(false);
        writingMenu.current?.querySelector("button")?.focus();
        return;
      }
      if (
        searching ||
        writing ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable=true]"))
      )
        return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        change(cycle(current + (e.key === "ArrowLeft" ? -1 : 1)));
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [current, change, searching, writing]);

  function enter(e: MouseEvent<HTMLAnchorElement>, id: HomeCourse) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    onOpenCourse(id);
  }

  return (
    <main
      className="course-gallery"
      ref={stage}
      data-course={course.id}
      data-searching={searching}
      aria-label="Learning with Rachel"
    >
      <div className="gallery-art" aria-hidden="true">
        {courses.map((item, i) => (
          <div key={item.id} data-scene={i} className={"gallery-scene" + (i === current ? " is-front" : "")}>
            <img
              src={imageUrl(i)}
              alt=""
              style={{ objectPosition: item.position }}
              fetchPriority={i === 0 ? "high" : "auto"}
              draggable={false}
            />
          </div>
        ))}
      </div>
      <header className="gallery-header">
        <Link className="gallery-brand" href="/">
          <img src="/home/gallery/cat.webp" alt="" />
          NegentropyLearning
        </Link>
        <CourseSearch onOpenChange={setSearching} />
        <nav aria-label="Primary navigation">
          <Link href="/" aria-current="page">
            Home
          </Link>
          <a href={courseUrls.integrated} onClick={(e) => enter(e, "integrated")}>
            Reading
          </a>
          <div
            ref={writingMenu}
            className="gallery-writing"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setWriting(false);
            }}
          >
            <button type="button" aria-expanded={writing} onClick={() => setWriting(!writing)}>
              Writing
            </button>
            {writing && (
              <div>
                {courses.slice(0, 2).map((item) => (
                  <a key={item.id} href={courseUrls[item.id]} onClick={(e) => enter(e, item.id)}>
                    {item.name}
                  </a>
                ))}
              </div>
            )}
          </div>
          <a href={courseUrls.culture}>Culture</a>
        </nav>
      </header>
      <section
        className="gallery-stage"
        aria-label="Courses"
        aria-roledescription="carousel"
        onFocusCapture={(e) => {
          if (e.target.matches(":focus-visible:not(.gallery-play)")) setPaused(true);
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const t = e.changedTouches[0],
            dx = t.clientX - touch.current[0],
            dy = t.clientY - touch.current[1];
          touch.current = null;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4)
            change(cycle(current + (dx < 0 ? 1 : -1)));
        }}
      >
        <div
          className="gallery-copy"
          aria-live={paused ? "polite" : "off"}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setHover(true);
          }}
          onPointerLeave={() => setHover(false)}
        >
          <div key={course.id} className="gallery-lettering">
            <h1>
              <a
                href={courseUrls[course.id]}
                onClick={(e) => enter(e, course.id)}
                aria-label={"Enter " + course.name}
                title={"Enter " + course.name}
              >
                <span>{course.name}</span>
              </a>
            </h1>
            <figure>
              <span className="gallery-divider" aria-hidden="true">
                <i>“</i>
              </span>
              <blockquote>
                {course.lines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </blockquote>
              <figcaption>— {course.author}</figcaption>
            </figure>
          </div>
        </div>
        <div className="gallery-rail">
          <div
            className="gallery-deck"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(true);
            }}
            onPointerLeave={() => setHover(false)}
          >
            {[1, 2, 3].map((step) => {
              const i = cycle(current + step),
                item = courses[i];
              return (
                <button
                  key={item.id}
                  type="button"
                  data-preview={i}
                  className="gallery-preview"
                  aria-label={"Preview " + item.name}
                  onClick={(e) => {
                    if (e.currentTarget.matches(":focus-visible"))
                      stage.current?.querySelector<HTMLButtonElement>(".gallery-next")?.focus();
                    change(i);
                  }}
                >
                  <img src={imageUrl(i)} alt="" draggable={false} style={{ objectPosition: item.position }} />
                  <span>
                    {item.name.split(" ")[0]}
                    <br />
                    {item.name.split(" ")[1]}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="gallery-controls">
            <button
              type="button"
              className="gallery-prev"
              aria-label="Previous course"
              onClick={() => change(cycle(current - 1))}
            >
              <Arrow />
            </button>
            <button
              type="button"
              className="gallery-next"
              aria-label="Next course"
              onClick={() => change(cycle(current + 1))}
            >
              <Arrow />
            </button>
            <div className="gallery-progress" aria-hidden="true">
              <i style={{ width: ((current + 1) * 100) / count + "%" }} />
            </div>
            <span className="gallery-number">
              <b key={current}>0{current + 1}</b> <small>/ &nbsp;04</small>
            </span>
            <button
              type="button"
              className="gallery-play"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused(!paused)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d={paused ? "M6 3 17 10 6 17Z" : "M5 4h3v12H5zm7 0h3v12h-3z"} />
              </svg>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
