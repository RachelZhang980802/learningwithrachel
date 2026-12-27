"use client";

import { useState } from "react";

export function InteractiveLetterMask({ word }: { word: string }) {
  const [revealed, setRevealed] = useState<number[]>([]);
  const letters = [...word];
  const blankPositions = letters.map((letter, index) => /[A-Za-z]/.test(letter) && index % 3 === 0 ? index : -1).filter(index => index >= 0).slice(0, 3);
  return <span className="mode-letter-mask">{letters.map((letter, index) => letter === " " ? <span key={index} className="mode-word-space" aria-hidden="true" /> : blankPositions.includes(index) ? <button key={index} type="button" className={"mode-blank" + (revealed.includes(index) ? " is-revealed" : "")} aria-label={revealed.includes(index) ? `Revealed letter ${letter}` : "Reveal letter"} onClick={() => setRevealed(old => old.includes(index) ? old : [...old, index])}>{revealed.includes(index) ? letter : ""}</button> : <span key={index}>{letter}</span>)}</span>;
}
