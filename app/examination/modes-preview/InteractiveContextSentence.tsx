"use client";
import { useState } from "react";
export function InteractiveContextSentence({ before, after, answer }: { before: string; after: string; answer: string }) {
  const [revealed, setRevealed] = useState(false);
  return <p className="context-sentence">{before}{" "}<button type="button" className={"context-blank" + (revealed ? " is-revealed" : "")} onClick={() => setRevealed(true)} aria-label={revealed ? `Answer ${answer}` : "Reveal context answer"}>{revealed ? answer : ""}</button>{" "}{after}</p>;
}
