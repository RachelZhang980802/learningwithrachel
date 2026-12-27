import wordData from "../../examinationWords.json";
import "./modes-preview.css";
import { InteractiveLetterMask } from "./InteractiveLetterMask";
import { InteractiveAudioPrompt } from "./InteractiveAudioPrompt";
import { InteractiveContextSentence } from "./InteractiveContextSentence";
import article01Audio from "../../../public/audio/article-01-words-native/manifest.json";
import article02to05Audio from "../../../public/audio/article-01-words-native/article-02-05-manifest.json";
import article06Audio from "../../../public/audio/article-01-words-native/article-06-manifest.json";
import article07Audio from "../../../public/audio/article-01-words-native/article-07-manifest.json";
import article08Audio from "../../../public/audio/article-01-words-native/article-08-manifest.json";
import article09Audio from "../../../public/audio/article-01-words-native/article-09-manifest.json";
import article10Audio from "../../../public/audio/article-01-words-native/article-10-manifest.json";

type Card = (typeof wordData)["01"][number];
export type PreviewGroup = { range: string; title: string; subtitle: string; background: string; cards: Card[]; pool: Card[] };

const rangeCards = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, index) => wordData[String(start + index).padStart(2, "0") as keyof typeof wordData]).flat();

export const groups: PreviewGroup[] = [
  { range: "01–05", title: "Foundations", subtitle: "Articles 01–05 · complete vocabulary", background: "/examination/modes/level-green.png", cards: [wordData["01"][0], wordData["01"][1], wordData["02"][0]], pool: rangeCards(1, 5) },
  { range: "06–10", title: "Horizons", subtitle: "Articles 06–10 · complete vocabulary", background: "/examination/modes/level-blue.png", cards: [wordData["06"][0], wordData["07"][0], wordData["08"][0]], pool: rangeCards(6, 10) },
  { range: "01–10", title: "Whole Course", subtitle: "Articles 01–10 · complete vocabulary", background: "/examination/modes/level-forest.png", cards: [wordData["09"][0], wordData["10"][0], wordData["03"][0]], pool: rangeCards(1, 10) },
];

type AudioEntry = { file?: string; word?: string; spokenText?: string };
function collectAudioEntries(value: unknown): AudioEntry[] {
  if (Array.isArray(value)) return value.flatMap(collectAudioEntries);
  if (!value || typeof value !== "object") return [];
  const record = value as Record<string, unknown>;
  if (typeof record.file === "string") return [record as AudioEntry];
  return Object.values(record).flatMap(collectAudioEntries);
}
const audioEntries = [article01Audio, article02to05Audio, article06Audio, article07Audio, article08Audio, article09Audio, article10Audio].flatMap(collectAudioEntries);
const audioByWord = new Map(audioEntries.flatMap(entry => {
  const word = (entry.word ?? entry.spokenText ?? "").trim().toLowerCase();
  return word && entry.file ? [[word, entry.file] as const] : [];
}));
function audioSrcFor(word: string) {
  return audioByWord.get(word.trim().toLowerCase());
}

function contextAnswer(card: Card) {
  const [start, end] = card.targetRanges[0] ?? [card.targetStart, card.targetEnd];
  return card.sentence.slice(start, end).trim();
}

function ModeCard({ level, card }: { level: string; card: Card }) {
  if (level === "Level two") return <article className="mode-sample mode-audio-sample">
    <div className="mode-sample-head"><span>Level two · Audio</span><span className="mode-icon">♪</span></div>
    <InteractiveAudioPrompt word={card.word} src={audioSrcFor(card.word)} />
  </article>;
  if (level === "Level three") return <article className="mode-sample mode-context-sample">
    <div className="mode-sample-head"><span>Level three · Context</span><span className="mode-icon">⌁</span></div>
    <InteractiveContextSentence before={card.sentence.slice(0, card.targetRanges[0]?.[0] ?? card.targetStart)} after={card.sentence.slice(card.targetRanges[0]?.[1] ?? card.targetEnd)} answer={card.sentence.slice(card.targetRanges[0]?.[0] ?? card.targetStart, card.targetRanges[0]?.[1] ?? card.targetEnd)} />
  </article>;
  return <article className="mode-sample mode-letter-sample">
    <div className="mode-sample-head"><span>Level one · Letters</span><span className="mode-icon">Aa</span></div>
    <div className="mode-word"><InteractiveLetterMask word={card.word} /></div>
  </article>;
}

export function ModePreviewGroup({ group, activeLevel = "one", basePath = "/examination/modes-preview" }: { group: PreviewGroup; activeLevel?: string; basePath?: string }) {
  const levelIndex = activeLevel === "two" ? 1 : activeLevel === "three" ? 2 : 0;
  const levels = ["one", "two", "three"];
  const audioPool = group.pool.filter(card => audioSrcFor(card.word));
  const contextPool = group.pool.filter(card => !/^(a|an|the)$/i.test(contextAnswer(card)));
  const pool = levelIndex === 1 && audioPool.length ? audioPool : levelIndex === 2 && contextPool.length ? contextPool : group.pool;
  const activeCard = pool[Math.floor(Math.random() * pool.length)] ?? group.cards[levelIndex];
  const reroll = `${basePath}/${group.range}?level=${activeLevel}&r=${Math.random().toString(36).slice(2)}`;
  const background = `linear-gradient(115deg, #071c24e8 0%, #071c247c 43%, #071c2444 100%), url("${group.background}")`;
  return <main className="modes-preview-page modes-single-page" style={{ backgroundImage: background }}>
    <header className="modes-preview-nav modes-site-nav"><a className="modes-wordmark" href="/"><span className="modes-ink-mark"><img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt="" /></span><span>NegentropyLearning</span></a><nav><a href="/">Home</a><a href="/?open=library">Library</a><a href="/?open=inquire">Inquire Lab</a><a href="/writing-tasks">Writing</a><a className="is-current" href="/examination">Examination</a></nav></header>
    <section className="mode-single-group">
      <header className="mode-group-head"><div><p className="eyebrow">VOCABULARY ENTRY</p><h1>{group.range}</h1><p>{group.title} <span>·</span> {group.subtitle}</p></div><span className="mode-group-mark">〄</span></header>
      <nav className="mode-level-nav" aria-label="Vocabulary levels">{levels.map((level, index) => <a key={level} className={index === levelIndex ? "is-current" : ""} href={`${basePath}/${group.range}?level=${level}`}>Level {index + 1}</a>)}</nav>
      <div className="mode-question-nav"><a href={reroll} aria-label="Previous random item">←</a><span>Random item</span><a href={reroll} aria-label="Next random item">→</a></div>
      <div className="mode-level-note">Choose a level inside this entry. Every level uses the same range-specific vocabulary pool.</div>
      <div className="mode-group-grid mode-active-level"><ModeCard level={["Level one", "Level two", "Level three"][levelIndex]} card={activeCard} /></div>
    </section>
  </main>;
}
