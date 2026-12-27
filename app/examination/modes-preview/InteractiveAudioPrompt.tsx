"use client";
import { useState } from "react";
export function InteractiveAudioPrompt({ word, src }: { word: string; src?: string }) {
  const [revealed, setRevealed] = useState(false);
  return <>
    {src && <audio className="mode-audio-player" controls preload="none" src={src} aria-label={`Play ${word} audio`} />}
    <div className="audio-prompt">Listen and complete the word</div>
    <button type="button" className={"audio-answer" + (revealed ? " is-revealed" : "")} onClick={() => setRevealed(true)} aria-label={revealed ? `Answer ${word}` : "Reveal audio answer"}>{revealed ? word : ""}</button>
  </>;
}
