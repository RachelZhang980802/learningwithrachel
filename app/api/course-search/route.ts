import { courseCatalog, normalize } from "./catalog";

type Match = { title: string; label: string; url: string; course: number; snippet: string; score: number };
function excerpt(text: string, at: number, size: number) {
  const startLine = text.lastIndexOf("\n", at) + 1;
  const breakAt = text.indexOf("\n", at + size);
  const endLine = breakAt < 0 ? text.length : breakAt;
  let start = Math.max(at - 25, startLine),
    end = Math.min(at + size + 50, endLine);
  while (start > startLine && /[a-z]/i.test(text[start - 1]) && /[a-z]/i.test(text[start])) start--;
  while (end < endLine && /[a-z]/i.test(text[end - 1]) && /[a-z]/i.test(text[end])) end++;
  return (start > startLine ? "…" : "") + text.slice(start, end).trim() + (end < endLine ? "…" : "");
}

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") || "").trim().slice(0, 100);
  const term = normalize(q);
  const scope = Number(params.get("course") ?? -1);
  const limit =
    params.get("limit") === "all" ? Infinity : Math.max(4, Math.floor(Number(params.get("limit")) || 4));
  const { docs, unavailable } = courseCatalog();
  const groups: Match[][] = [[], [], [], []];
  // A full word ranks above a partial match. Partial matches remain discoverable while typing.
  const exact = new RegExp(
    (/^[a-z]/.test(term) ? "\\b" : "") +
      term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") +
      (/[a-z]$/.test(term) ? "\\b" : ""),
  );
  if (term)
    for (const doc of docs) {
      const { course, title, label, pages } = doc;
      const termCard = doc.words?.get(term) ?? (term.length >= 3 ? doc.forms?.get(term) : undefined);
      if (termCard) {
        groups[course].push({
          course,
          title,
          score: 0,
          snippet: termCard.snippet,
          label: label + " · Vocabulary",
          url: doc.url + "&word=" + termCard.row,
        });
        continue;
      }
      const heading = normalize(title);
      const byTitle = heading.includes(term);
      let page,
        at = -1,
        whole = false;
      for (const row of pages) {
        const first = row.lower.indexOf(term);
        if (first < 0) continue;
        const index = row.lower.search(exact);
        if (at === -1 || index >= 0) {
          page = row;
          at = index >= 0 ? index : first;
          whole = index >= 0;
          if (whole) break;
        }
      }
      if (!page && !byTitle) continue;
      const score =
        (heading === term ? 0 : byTitle && exact.test(heading) ? 1 : whole ? 2 : byTitle ? 3 : 4) +
        (label.startsWith("Inquire Lab") ? 0.4 : label === "Bookshelf" ? 0.2 : 0);
      const snippet = page ? excerpt(page.text, at, term.length) : title;
      const anchor = page?.anchor || pages[0]?.anchor;
      groups[course].push({
        course,
        title,
        score,
        snippet,
        label: label + (page?.page ? " · p. " + page.page : ""),
        url: doc.url + (page?.page ? "#/page/" + page.page : anchor ? "#" + anchor : ""),
      });
    }
  for (const group of groups) group.sort((a, b) => a.score - b.score);
  const counts = groups.map((g) => g.length);
  const chosen = groups[scope] ? [groups[scope]] : groups;
  const count = chosen.reduce((n, g) => n + g.length, 0);
  const hits: Match[] = [];
  for (let row = 0; hits.length < Math.min(limit, count); row++) {
    const round = chosen
      .map((g) => g[row])
      .filter(Boolean)
      .sort((a, b) => a.score - b.score);
    hits.push(...round.slice(0, limit - hits.length));
  }
  return Response.json(
    { q, counts, count, hits, unavailable },
    { headers: { "Cache-Control": "private, max-age=120" } },
  );
}
