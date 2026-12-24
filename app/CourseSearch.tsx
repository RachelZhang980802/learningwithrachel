"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./course-search.css";

const tones = ["#c7e3b8", "#ffbfaa", "#ffdf9f", "#b9dcff", "#f5da9c"];
const paths = [
  "M5 20C4 11 9 4 22 2c0 4-1 8-3 11l-5 1 3 1c-2 3-6 5-12 5ZM2 23l14-15M9 15l1-5",
  "M3 21l3-12 9-5 5 5-5 9-12 3Zm0 0 7-7m5-10 2-2 5 5-2 2M13.5 12.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
  "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 8.5q2-.4 4 .4m6 0q2-.8 4-.4M5 12q2-.4 4 .4m6 0q2-.8 4-.4",
  "M2 7l10-5 10 5v1H2ZM4 10h16M5 10v8m4-8v8m6-8v8m4-8v8M4 19h16M2 22h20",
  "M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5",
];
const names = ["Narrative Writing", "Expository Writing", "Integrated English", "Western Culture"];
type Hit = { course: number; title: string; url: string; label: string; snippet: string };
type Results = { hits: Hit[]; count: number; counts: number[]; unavailable: string[] };

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={d} />
    </svg>
  );
}
function Emblem({ index }: { index: number }) {
  return (
    <span className="emblem">
      <Icon d={paths[index]} />
    </span>
  );
}
function tone(index: number) {
  return { "--tone": tones[index] } as CSSProperties;
}
function Highlight({ text, q }: { text: string; q: string }) {
  const norm = (value: string) =>
    value
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[‐‑–—]/g, "-");
  const at = norm(text).indexOf(norm(q));
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

export function CourseSearch({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [filter, setFilter] = useState(-1);
  const [choosing, setChoosing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(24);
  const list = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<{ key: string; data: Results }>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const q = value.trim();
  const query = new URLSearchParams({ q, course: String(filter) }).toString();
  const key = query + "&limit=" + (expanded ? "all" : "4");
  const result = loaded?.key === key ? loaded.data : undefined;
  // Keep the preview in place while loading the rest of the matches.
  const preview = loaded?.key.startsWith(query + "&") ? loaded.data : undefined;
  const busy = !!q && !result && error !== key;

  function close() {
    setOpen(false);
    setChoosing(false);
  }
  // Keep text entered into the server-rendered field while the application loads.
  const attachSearch = useCallback((field: HTMLInputElement | null) => {
    input.current = field;
    if (!field) return;
    setValue(field.value);
    if (document.activeElement === field) setOpen(true);
  }, []);

  function edit(text: string) {
    if (input.current && input.current.value !== text) input.current.value = text;
    setValue(text);
    setExpanded(false);
    setVisible(24);
    setChoosing(false);
    setOpen(true);
    setError("");
  }

  function openHit(url: string) {
    // Use a full location navigation so query-string and hash targets work
    // consistently in the local preview, the deployed site, and embedded browsers.
    window.location.assign(new URL(url, window.location.href).href);
  }

  function openFirstHit() {
    const first = box.current?.querySelector<HTMLAnchorElement>(".hit");
    if (first) openHit(first.getAttribute("href") || first.href);
  }

  useEffect(() => {
    onOpenChange(open);
  }, [open, onOpenChange]);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!box.current?.contains(e.target as Node)) close();
    }
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !(e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable=true]"))
      ) {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    }
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", shortcut);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  useEffect(() => {
    if (!open || !q || result) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/course-search?" + key, { signal: controller.signal });
        if (!res.ok) throw new Error();
        const data: Results = await res.json();
        if (!controller.signal.aborted) setLoaded({ key, data });
      } catch {
        if (!controller.signal.aborted) setError(key);
      }
    }, 160);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [open, key, q, result, retry]);

  const summary = choosing
    ? "Filter by"
    : !q
      ? "Try a search"
      : busy
        ? "Searching…"
        : !result
          ? "Search"
          : result.count.toLocaleString("en-US") + (result.count === 1 ? " result" : " results");
  return (
    <div
      ref={box}
      className="lookup"
      role="search"
      aria-label="Course vocabulary"
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) e.preventDefault();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          input.current?.focus();
          if (choosing) setChoosing(false);
          else {
            close();
            input.current?.blur();
          }
        }
        if (!open) return;
        const hits = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(choosing ? ".opt" : ".hit"));
        if (e.key === "Enter" && e.target === input.current) {
          e.preventDefault();
          openFirstHit();
        }
        if (hits.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          e.stopPropagation();
          const i = hits.indexOf(e.target as HTMLElement);
          if (i === 0 && e.key === "ArrowUp") input.current?.focus();
          else {
            const next = e.key === "ArrowDown" ? (i + 1) % hits.length : i < 0 ? hits.length - 1 : i - 1;
            hits[next]?.focus();
          }
        }
      }}
    >
      <form
        className="bar"
        action={preview?.hits[0]?.url || undefined}
        onSubmit={(e) => {
          e.preventDefault();
          openFirstHit();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="7.6" />
          <path d="m16.4 16.4 5 5" />
        </svg>
        <input
          ref={attachSearch}
          type="search"
          autoComplete="off"
          maxLength={100}
          placeholder="Search vocabulary across all courses"
          aria-label="Search vocabulary across all courses"
          aria-controls={open ? "course-results" : undefined}
          onChange={(e) => edit(e.target.value)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.key !== "Enter") return;
            e.preventDefault();
            openFirstHit();
          }}
        />
        {value ? (
          <button
            type="button"
            id="course-erase"
            aria-label="Clear search"
            onClick={() => {
              input.current?.focus();
              edit("");
            }}
          >
            ×
          </button>
        ) : (
          <kbd>/</kbd>
        )}
      </form>
      {open && (
        <section
          className="pop reveal"
          id="course-results"
          aria-label="Course search results"
          onMouseDown={(e) => {
            if (!(e.target as HTMLElement).closest("a,button")) e.preventDefault();
          }}
        >
          <div className="topline">
            <span id="course-summary" role="status">
              {summary}
            </span>
            <button
              type="button"
              id="course-scope"
              aria-expanded={choosing}
              onClick={() => setChoosing(!choosing)}
            >
              {names[filter] || "All courses"}
              <Icon d="m6 9 6 6 6-6" />
            </button>
          </div>
          {choosing ? (
            <div id="course-choices">
              {[-1, 0, 1, 2, 3].map((i) => (
                <button
                  className="opt"
                  type="button"
                  key={i}
                  style={tone(i < 0 ? 4 : i)}
                  aria-pressed={filter === i}
                  onClick={() => {
                    input.current?.focus();
                    setFilter(i);
                    setChoosing(false);
                    setExpanded(false);
                    setVisible(24);
                    setError("");
                  }}
                >
                  <Emblem index={i < 0 ? 4 : i} />
                  <span>{names[i] || "All courses"}</span>
                  <span className="count">
                    {result && (i < 0 ? result.counts.reduce((a, b) => a + b, 0) : result.counts[i])}
                  </span>
                  {filter === i && <Icon d="M4 12l5 5L20 6" />}
                </button>
              ))}
            </div>
          ) : (
            <>
              {result?.unavailable.length ? (
                <p role="status" className="partial">
                  Some materials are temporarily unavailable.
                </p>
              ) : null}
              <div
                id="course-matches"
                aria-busy={busy}
                key={q + "-" + filter}
                ref={list}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (
                    expanded &&
                    result &&
                    visible < result.hits.length &&
                    el.scrollTop + el.clientHeight >= el.scrollHeight - 350
                  ) {
                    setVisible((n) => n + 24);
                  }
                }}
              >
                {q && error === key && !result ? (
                  <button
                    className="blank"
                    onClick={() => {
                      input.current?.focus();
                      setError("");
                      setRetry((n) => n + 1);
                    }}
                  >
                    Search unavailable. Try again
                  </button>
                ) : !q || result?.count === 0 ? (
                  <>
                    <p className="blank">
                      {!q
                        ? "Search for a word or phrase in English or Chinese."
                        : "No matches here. Try another word or course."}
                    </p>
                    <div className="examples">
                      {["love", "power", "be fond of", "命运"].map((word) => (
                        <button
                          key={word}
                          className="suggest"
                          type="button"
                          onClick={() => {
                            input.current?.focus();
                            edit(word);
                          }}
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  preview?.hits.slice(0, expanded ? visible : 4).map((hit) => (
                    <a
                      className="hit"
                      href={hit.url}
                      key={hit.url}
                      style={tone(hit.course)}
                      title={hit.title + " · " + hit.snippet}
                      onClick={(e) => {
                        e.preventDefault();
                        openHit(hit.url);
                      }}
                    >
                      <Emblem index={hit.course} />
                      <span className="lines">
                        <small>
                          {names[hit.course]} · {hit.label}
                        </small>
                        <strong>
                          <Highlight text={hit.title} q={q} />
                        </strong>
                        <span className="excerpt">
                          <Highlight text={hit.snippet} q={q} />
                        </span>
                      </span>
                      <Icon d="M8 5l7 7-7 7" />
                    </a>
                  ))
                )}
              </div>
              {result && result.count > 4 && (
                <button
                  id="course-more"
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => {
                    input.current?.focus();
                    list.current?.scrollTo(0, 0);
                    setVisible(24);
                    setExpanded(!expanded);
                  }}
                >
                  {expanded
                    ? "Show fewer results"
                    : "View all " + result.count.toLocaleString("en-US") + " results"}
                  <Icon d="m6 9 6 6 6-6" />
                </button>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
