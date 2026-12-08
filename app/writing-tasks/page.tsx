import Home from "../page";
import { WritingEntryProvider } from "./entry";

export default async function WritingTasksPage({ searchParams }: {
  searchParams: Promise<{ article?: string; sample?: string }>;
}) {
  const { article, sample } = await searchParams;
  const index = article && /^(0[1-9]|10)$/.test(article) ? Number(article) - 1 : null;
  return <WritingEntryProvider index={index} sample={sample === "1"}><Home /></WritingEntryProvider>;
}
