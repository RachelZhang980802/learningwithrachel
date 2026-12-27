import "./modes-preview.css";
import { groups } from "./previewContent";

export default function ModesPreviewIndex() {
  return <main className="modes-preview-page modes-index-page">
    <header className="modes-preview-nav"><a className="modes-wordmark" href="/">NegentropyLearning</a><nav><a href="/examination">Examination</a></nav></header>
    <section className="modes-intro"><p className="eyebrow">VOCABULARY PRACTICE SYSTEM</p><h1>Choose a vocabulary entry</h1><p>Each range opens its own interface, background, and vocabulary pool.</p></section>
    <div className="mode-entry-links">{groups.map(group => <a className="mode-entry-link" key={group.range} href={`/examination/modes-preview/${group.range}`} style={{ backgroundImage: `linear-gradient(115deg,#071c24d9,#071c245c),url("${group.background}")` }}><span className="eyebrow">VOCABULARY ENTRY</span><strong>{group.range}</strong><span>{group.title}</span><span className="entry-arrow">→</span></a>)}</div>
  </main>;
}
