import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { archiveIndex } from "../archiveIndex";
import { courseVocabulary } from "../../courseVocabulary";
import { unitTheoryTranscripts } from "../../unitTheoryTranscripts";
import { unitFourTheoryTranscripts } from "../../unitFourTheoryTranscripts";
import unitThree from "../../unitThreeReadingPages.json";
import imageText from "../../unitTheoryImageText.json";
import { passages, lenses, quiz } from "../../copAnthemReading";
import contexts from "../../readingContexts.json";
import autumn from "../../autumnContexts.json";
import cop from "../../copWordContexts.json";
import words from "../../readingWords.json";
import autumnWords from "../../autumnWords.json";
import copWords from "../../copWordMeanings.json";
import lessons from "../../readingLessons.json";
import deckTranslations from "../../unitDeckGlossaryById.json";
import storybook from "../../storybookTranslationUnits.json";
import { writingSampleAnswers } from "../../writingSampleAnswers";
import { writingSampleTranslations } from "../../writingSampleTranslations";
import syntax from "../../article01Syntax.json";
import { article01Translations } from "../../article01Translations";
import { article01RootFamilies } from "../../article01RootWords";
import { article01WordFamilies } from "../../article01WordFamilies";
import vocab from "../../article01Vocabulary.json";
import first from "../../article02to05Lessons.json";
import last from "../../article06to10Lessons.json";
import curated from "../../article02to05CuratedVocabulary.json";
import v6 from "../../article06CuratedVocabulary.json";
import v7 from "../../article07CuratedVocabulary.json";
import v8 from "../../article08CuratedVocabulary.json";
import v9 from "../../article09CuratedVocabulary.json";
import v10 from "../../article10CuratedVocabulary.json";
import families from "../../wordFamilyReview.json";

const stories = {
  necklace: "The Necklace",
  fat: "Fat",
  "after-twenty": "After Twenty Years",
  "last-leaf": "The Last Leaf",
  flowers: "The Flowers",
  egg: "The Egg",
  "days-wait": "A Day’s Wait",
  "short-story": "A Very Short Story",
  "cop-anthem": "The Cop and the Anthem",
  "early-autumn": "Early Autumn",
  "story-hour": "The Story of an Hour",
  trifles: "Trifles",
};
const topics = [
  "University Education",
  "Robots at Home",
  "Elderly Care",
  "First Impressions",
  "What Makes a Good Marriage?",
  "Print and Online Reading",
  "Rural to Urban Migration",
  "Food from Around the World",
  "International Tourism",
  "Art and Science",
];
const publicRoot = join(process.cwd(), "public");
function read(path: string) {
  return readFileSync(join(publicRoot, path), "utf8");
}
function json<T>(path: string): T {
  return JSON.parse(read(path));
}
function textOf(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    const text = value
      .replace(/<[^>]*>/g, " ")
      .replaceAll("&amp;", "&")
      .replaceAll("&nbsp;", " ")
      .replace(/\s+/g, " ")
      .trim();
    if (text && !/^(?:https?:|data:|\/[^ ]+\/|[a-f0-9]{40,}$)/i.test(text)) out.push(text);
  } else if (Array.isArray(value)) {
    for (const item of value) textOf(item, out);
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (!/^(?:source|id|key|url|image|file|audioSrc|src|imageSha256|color|className)$/.test(key))
        textOf(item, out);
    }
  }
  return out;
}
export function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑–—]/g, "-");
}
type Page = { text: string; lower: string; page?: number; anchor?: string };
type Card = { row: number; snippet: string };
type Document = {
  course: number;
  title: string;
  url: string;
  pages: Page[];
  label: string;
  words?: Map<string, Card>;
  forms?: Map<string, Card>;
};
function entry(text: string, page?: number): Page {
  return { text, lower: normalize(text), page };
}

function createCatalog() {
  const docs: Document[] = [];
  const unavailable: string[] = [];
  function include(label: string, fn: () => void) {
    try {
      fn();
    } catch (err) {
      unavailable.push(label);
      console.warn("Course search source unavailable", label, err);
    }
  }
  function add(course: number, title: string, url: string, content: unknown, label = "") {
    const lines = [...new Set(textOf(content))];
    const doc: Document = { course, title, url, label, pages: [entry(lines.join("\n"))] };
    docs.push(doc);
    return doc;
  }
  const storiesText = { ...contexts, "early-autumn": autumn, "cop-anthem": cop };
  const dictionary = { ...words, "early-autumn": autumnWords, "cop-anthem": copWords };
  for (const id of Object.keys(stories) as (keyof typeof stories)[]) {
    const terms = Object.entries(dictionary[id]).map(([key, definition]) =>
      [key.replace(/^\d+:/, ""), ...definition].join(" · "),
    );
    add(
      0,
      stories[id],
      "/#reading-" + id,
      [
        storiesText[id],
        terms,
        id === "cop-anthem" ? [passages, lenses, quiz] : lessons[id as keyof typeof lessons],
      ],
      "Reading",
    );
  }
  const units = ["one", "two", "three", "four", "five", "six"];
  units.forEach((name, i) =>
    include("Unit " + (i + 1), () => {
      const deck = json<{ title: string; pages: { html: string }[] }>(
        "narrative-course/decks/unit-" + (i + 1) + ".json",
      );
      const translations = Object.entries(deckTranslations)
        .filter(([k]) => k.startsWith("u" + (i + 1) + "-"))
        .map(([, v]) => v);
      const extra = i === 2 ? unitThree : i === 3 ? unitFourTheoryTranscripts : undefined;
      const images = imageText[String(i + 1) as keyof typeof imageText];
      add(
        0,
        deck.title,
        "/#unit-" + name,
        [deck.pages.map((p) => p.html), translations, unitTheoryTranscripts[i + 1], extra, images],
        "Unit " + (i + 1),
      );
    }),
  );
  add(0, "Write Your Own Story Book", "/#writing-storybook", storybook, "Storybook");
  writingSampleAnswers.forEach((answer, i) => {
    add(
      1,
      topics[i],
      "/writing-tasks?article=" + String(i + 1).padStart(2, "0") + "&sample=1",
      [answer, writingSampleTranslations[i]],
      "Sample essay",
    );
  });
  const library = { ...first, ...last };
  const notes: Record<string, Record<string, { chinese?: string; english?: string }>> = {
    ...curated,
    ...v6,
    ...v7,
    ...v8,
    ...v9,
    ...v10,
  };
  for (const id of ["01", ...Object.keys(library)]) {
    const lesson = library[id as keyof typeof library];
    const content =
      id === "01"
        ? [syntax, article01Translations, vocab.records, article01RootFamilies, article01WordFamilies]
        : [lesson, notes[id]];
    const doc = add(
      2,
      lesson?.title ?? "I Become a Student",
      "/?open=reading&article=" + id,
      [content, families[id as keyof typeof families]],
      "Text " + id,
    );
    doc.words = new Map();
    doc.forms = new Map();
    for (const { word, sourceRow, occurrences, forms } of courseVocabulary(id)) {
      if (!word.trim() || !occurrences.some((n) => n > 0)) continue;
      const note = notes[id]?.[sourceRow];
      const meaning =
        note?.chinese ?? vocab.records.find((v) => id === "01" && v.sourceRow === sourceRow)?.definition;
      const card = { row: sourceRow, snippet: [word, meaning, note?.english].filter(Boolean).join(" · ") };
      doc.words.set(normalize(word.trim()), card);
      for (const form of forms ?? []) {
        const key = normalize(form.trim());
        if (!doc.forms.has(key)) doc.forms.set(key, card);
      }
    }
  }
  const culture = "western-culture/";
  include("Greece & Rome", () => {
    const source = read(culture + "greece-rome.html")
      .split('id="course-data" type="application/json">')[1]
      .split("</script>")[0];
    const data: {
      pages: { id: string; section: string; html: string }[];
      sections: { id: string; title: string; deck: string }[];
    } = JSON.parse(source);
    for (const section of data.sections) {
      const pages = data.pages
        .filter((p) => p.section === section.id)
        .map((p) => ({
          ...entry(textOf(p.html).join(" ")),
          anchor: p.id,
        }));
      docs.push({
        course: 3,
        title: section.title,
        label: "Greece & Rome · " + section.deck,
        url: "/western-culture/greece-rome.html",
        pages,
      });
    }
  });
  include("Culture maps", () => {
    type Topic = {
      title: string;
      notes?: { plain?: { content: string } };
      children?: Record<string, Topic[]>;
    };
    const maps = json<{ rootTopic: Topic }[]>(culture + "assets/course-mindmap.json");
    const children = (node: Topic) => Object.values(node.children ?? {}).flat();
    function collect(node: Topic): string[] {
      return [node.title, node.notes?.plain?.content ?? "", ...children(node).flatMap(collect)];
    }
    for (const [key, i, from, to] of [
      ["greece-1", 0, 0, 4],
      ["greece-2", 0, 4, 7],
      ["rome-1", 1, 0],
      ["rome-2", 2, 0],
    ] as const) {
      children(maps[i].rootTopic)
        .slice(from, to)
        .forEach((node, n) => {
          add(3, node.title, "/western-culture/greece-map.html#" + key + "/" + n, collect(node), "Mindmap");
        });
    }
  });
  include("Allusions", () => {
    const script = read(culture + "allusions-content.js");
    const myths = JSON.parse(script.slice(script.indexOf("["), script.lastIndexOf("]") + 1));
    for (const item of myths)
      add(3, item.title, "/western-culture/greece.html#" + item.id, item, "Allusions");
  });
  include("Early Greece", () => {
    const deck = json<{ text: string; notes: string }[]>(culture + "assets/w2/source.json").map((p) => [
      p.text,
      p.notes,
    ]);
    add(3, "Early Greece", "/western-culture/early-greece.html", deck, "Lesson");
  });
  include("Culture review", () => {
    const data = json<{ chapters: { id: string; title: string }[] }>(culture + "question-list-data.json");
    for (const chapter of data.chapters)
      add(3, chapter.title, "/western-culture/question-list.html#chapter-" + chapter.id, chapter, "Review");
    add(
      3,
      "Western Culture Quiz",
      "/western-culture/quiz.html",
      json(culture + "assets/quiz-data.json"),
      "Quiz",
    );
  });
  // Store a single result per volume, retaining the page for the reader's deep link.
  function shelf(course: number, path: string, reader: string) {
    for (const dir of readdirSync(join(publicRoot, path), { withFileTypes: true })) {
      if (!dir.isDirectory() || dir.name === "light-and-darkness") continue;
      const folder = path + dir.name + "/";
      include(dir.name, () => {
        const meta = json<{ title: string; subtitle: string }>(folder + "reader.json");
        const pages: Page[] = [];
        for (const file of readdirSync(join(publicRoot, folder))
          .filter((f) => /^spread-\d+\.json$/.test(f))
          .sort()) {
          const spread = json<{ page: number; lines: { text: string }[] }[]>(folder + file);
          for (const p of spread) {
            const text = p.lines
              .map((line) => line.text)
              .join(" ")
              .replace(/\s+/g, " ")
              .trim();
            if (text) pages.push(entry(text, p.page));
          }
        }
        docs.push({
          course,
          title: meta.title + (meta.subtitle ? " · " + meta.subtitle : ""),
          label: "Bookshelf",
          url: reader + "?book=" + encodeURIComponent(dir.name) + "&reader=" + (course === 0 ? 3 : 2),
          pages,
        });
      });
    }
  }
  include("Writing books", () =>
    shelf(0, "narrative-course/books/library/", "/narrative-course/books/reader.html"),
  );
  include("History books", () =>
    shelf(3, culture + "more/data/", "/western-culture/more/history-reader.html"),
  );
  include("Light and Darkness", () => {
    const pages = json<string[][]>(culture + "more/data/light-and-darkness/search-index.json");
    docs.push({
      course: 3,
      title: "The Light and the Darkness · 光明与黑暗",
      label: "Bookshelf",
      url: "/western-culture/more/light-and-darkness.html",
      pages: pages.map((lines, i) => entry(lines.join(" "), i + 1)),
    });
  });
  include("Inquire Lab", () => {
    for (const a of archiveIndex()) {
      add(
        2,
        a.title,
        "/?open=inquire&more=" + encodeURIComponent(a.key),
        [a.zh, a.topic, a.body, a.translations, a.cards],
        "Inquire Lab · " + a.date,
      );
    }
  });
  return { docs, unavailable };
}
let catalog: ReturnType<typeof createCatalog> | undefined;
export function courseCatalog() {
  return (catalog ??= createCatalog());
}
