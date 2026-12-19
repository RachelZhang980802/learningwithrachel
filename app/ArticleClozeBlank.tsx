"use client";

export function ArticleClozeBlank({ index, answer, revealed, onReveal }: { index: number; answer: string; revealed: boolean; onReveal: () => void }) {
  const noteId = `cloze-note-${index}`;
  const number = String(index + 1).padStart(2, "0");

  return <span className="article-cloze-blank">
    <span className="article-cloze-number" aria-hidden="true">{number}</span>
    <button
      type="button"
      className={`article-cloze-reveal${revealed ? " is-revealed" : ""}`}
      aria-label={revealed ? `Hide answer for gap ${index + 1}: ${answer}` : `Reveal answer for gap ${index + 1}`}
      aria-pressed={revealed}
      aria-controls={noteId}
      aria-describedby={revealed ? noteId : undefined}
      onClick={onReveal}
    >{revealed ? answer : "\u00a0"}</button>
  </span>;
}
