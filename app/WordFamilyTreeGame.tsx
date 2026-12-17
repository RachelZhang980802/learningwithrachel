"use client";

import reviews from "./wordFamilyReview.json";
import { useState, type CSSProperties } from "react";

type FamilyDistinction = { forms: string[]; distinction: string };

function splitEntry(value: string) {
  const position = value.search(/\s(?=(?:n\.|v\.|adj\.|adv\.|prep\.|pron\.|det\.|conj\.|aux\.|phr\.|idiom\b|fixed expression\b))/i);
  if (position < 0) return { form: value.trim(), clue: "" };
  const clue = value.slice(position + 1).trim();
  return {
    form: value.slice(0, position).trim(),
    clue,
  };
}

const comparisonParts = [
  ["n.", "名词", "留意这些词分别指人、事物、行为还是状态，以及能否用 a/an 或复数。"],
  ["v.", "动词", "按动作的具体含义选择，并核对是否直接接宾语或需要介词。"],
  ["adj.", "形容词", "留意修饰的对象，尤其是人、事物、状态或行为。"],
  ["adv.", "副词", "留意它修饰的是动作、程度还是整句话。"],
] as const;

type ReviewedFamily = { word: string; root?: string; entries?: string[]; note: string };

export function WordFamilyTreeGame({ root: originalRoot, entries: originalEntries, distinctions = [], rootClue, article, row }: {
  root: string;
  entries: string[];
  distinctions?: FamilyDistinction[];
  rootClue?: string;
  article?: string;
  row?: number;
}) {
  const review = (reviews as Record<string, Record<string, ReviewedFamily>>)[article ?? ""]?.[String(row)];
  const root = review?.root ?? originalRoot;
  const entries = review?.entries ?? originalEntries;
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [activeDistinction, setActiveDistinction] = useState<number | null>(null);
  const toggle = (index: number) => setRevealed(current => {
    const next = new Set(current);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    return next;
  });
  const seen = new Set<string>();
  const branches = entries
    .filter(entry => !/^\s*无须扩展词族/.test(entry))
    .map(splitEntry)
    .filter(item => {
      const key = item.form.toLowerCase();
      if (!key || key === root.trim().toLowerCase() || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const customGroups = distinctions.flatMap(item => {
    const positions = item.forms.map(form => {
      if (form.toLowerCase() === root.trim().toLowerCase()) return -1;
      const index = branches.findIndex(branch => branch.form.split(/\s*\/\s*/).some(option => option.toLowerCase() === form.toLowerCase()));
      return index >= 0 ? index : -2;
    });
    return positions.every(position => position >= -1) && new Set(positions).size > 1
      ? [{ ...item, indices: positions.filter(position => position >= 0) }]
      : [];
  });
  const includeRootClue = root === originalRoot ? rootClue : undefined;
  const formsWithClues = includeRootClue ? [{ form: root, clue: includeRootClue }, ...branches] : branches;
  const inferredGroups = comparisonParts.flatMap(([tag, label, tip]) => {
    const matches = formsWithClues.flatMap((branch, position) => {
      const index = includeRootClue ? position - 1 : position;
      const tags = branch.clue.match(/^(?:(?:n|v|adj|adv)\.\/?)+/i)?.[0] ?? "";
      return tags.toLowerCase().split("/").includes(tag) ? [{ ...branch, index, meaning: branch.clue.slice(tags.length).trim() }] : [];
    });
    const unmatched = matches.filter(branch => matches.some(other =>
      other.index !== branch.index && !customGroups.some(group => group.forms.some(form => form.toLowerCase() === branch.form.toLowerCase()) && group.forms.some(form => form.toLowerCase() === other.form.toLowerCase()))
    ));
    if (unmatched.length < 2) return [];
    return [{
      forms: unmatched.map(branch => branch.form),
      indices: unmatched.map(branch => branch.index).filter(index => index >= 0),
      distinction: review?.note || `同为${label}。
${unmatched.map(branch => `${branch.form} · ${branch.meaning}`).join("\n")}
${tip}`,
    }];
  });
  const comparisonGroups = [...customGroups, ...inferredGroups];
  const selectedCustomGroups = comparisonGroups.filter(group => group.indices.includes(activeDistinction ?? -2));
  if (branches.length === 0) return <section className="word-family-tree-game" aria-label={`Word family for ${root}`}>
    <header className="word-family-tree-heading"><h3>Word Family</h3></header>
    <p className="study-pending">{review?.note || "本卡暂未收录其他常用词族词形。"}</p>
  </section>;
  const columns = Math.min(branches.length, 4);
  const branchCenters = Array.from({ length: columns }, (_, index) => (index + 0.5) * 100 / columns);
  return <section className="word-family-tree-game" aria-label={`Word family for ${root}`}>
    <header className="word-family-tree-heading"><div><h3>Word Family</h3></div><span>{branches.length} {branches.length === 1 ? "FORM" : "FORMS"}</span></header>
    <div className="word-family-tree">
      <div className="word-family-tree-root"><small>ROOT</small><strong>{root}</strong></div>
      {branches.length > 0 && <>
        <svg className="word-family-tree-lines" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M50 0 V12 M${branchCenters[0]} 12 H${branchCenters[branchCenters.length - 1]} ${branchCenters.map(center => `M${center} 12 V30`).join(" ")}`} />
        </svg>
        <div className="word-family-tree-branches" style={{ "--family-column-count": columns, "--family-mobile-column-count": Math.min(branches.length, 2) } as CSSProperties}>
          {branches.map((item, index) => {
            const isRevealed = revealed.has(index);
            const hasDistinction = comparisonGroups.some(group => group.indices.includes(index));
            return <div className="word-family-tree-branch" key={`${item.form}-${index}`}>
              <button type="button" className={`word-family-tree-node${isRevealed ? " is-revealed" : ""}`} aria-expanded={isRevealed} onClick={() => toggle(index)}>
                <strong>{isRevealed ? item.form : "＿＿＿＿＿＿"}</strong>
                {item.clue && <small>{item.clue}</small>}
              </button>
              {hasDistinction && <button type="button" className="word-family-distinction-flag" aria-label={`查看 ${item.form} 与相关词形的区别`} aria-expanded={activeDistinction === index} onClick={() => setActiveDistinction(current => current === index ? null : index)} title="同词性用法辨析"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2v16M6 3h10l-2.5 3L16 9H6Z"/></svg></button>}
            </div>;
          })}
        </div>
        {selectedCustomGroups.length > 0 && <aside className="word-family-distinction" aria-live="polite">
          <strong>词形用法辨析</strong>
          {selectedCustomGroups.map((group, index) => <p style={{whiteSpace:"pre-line"}} key={`${group.forms.join("-")}-${index}`}>{group.distinction}</p>)}
        </aside>}
      </>}
    </div>
    {review?.note && <aside className="word-family-distinction"><strong>用法与搭配</strong><p>{review.note}</p></aside>}
  </section>;
}
