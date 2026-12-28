import { januaryMoreArticles, type JanuaryMoreArticle } from "./january-more-articles";
import { februaryMarchMoreArticles } from "./february-march-more-articles";
import { aprilSeptemberMoreArticles } from "./april-september-more-articles";
import { octoberNovemberMoreArticles } from "./october-november-more-articles";
import { novemberNewHandouts } from "./november-new-handouts";
import { late2026Handouts } from "./late-2026-handouts";
import { decemberMoreArticles } from "./december-more-articles";
import archive2020 from "./inquire-2020-archive.json";
import archive2021 from "./inquire-2021-archive.json";
import archive2022 from "./inquire-2022-archive.json";
import archive2023 from "./inquire-2023-archive.json";
import archive2024 from "./inquire-2024-archive.json";
import archive from "./inquire-2025-archive.json";
import wordReading from "./inquire-2025-word.json";
import titles from "./inquire-2025-titles.json";
export type SourceCard = { term: string; text: string; file?: string; meaning?: string; forms?: string[] };
export type ReadingEntry = { id: string; date: string; title: string; topic?: string; status?: string } & { native?: string[]; translation?: string[]; englishTitle?: string; byline?: string; nativeCards?: SourceCard[] };
export type ArchiveYear = "2020" | "2021" | "2022" | "2023" | "2024" | "2025";
const readingsByDate: ReadingEntry[] = [...archive.filter(reading => reading.id !== wordReading.id), wordReading].sort((a, b) => a.date.localeCompare(b.date));
const readings2022: ReadingEntry[] = archive2022;
const readings2024: ReadingEntry[] = archive2024;
export const readingsByYear: Record<ArchiveYear, ReadingEntry[]> = { "2020": archive2020, "2021": archive2021, "2022": readings2022, "2023": archive2023, "2024": readings2024, "2025": readingsByDate };
export const headings: Record<string, { title: string; byline: string }> = { ...titles, [wordReading.id]: { title: wordReading.englishTitle, byline: wordReading.byline } };
const topicRules: [RegExp, string][] = [
  [/DeepSeek|人工智能|\bAI\b|网络|TikTok|科技|算法|芯片|机器人|太空|登月|航天|科技创新/i, "Technology"],
  [/关税|贸易|经济|GDP|股市|美联储|矿产|房地|消费主义|债务|民企|企业|投资/i, "Economics"],
  [/哈佛|高校|大学|教育|学校|学生|校园|学习/, "Education"],
  [/外交|中美|战争|开战|战事|战机|巴拿马|海峡|北约|加沙|乌克兰|以色列|军|印度|叙利亚/, "International Relations"],
  [/总统|国会|国王|白宫|特朗普|川普|政坛|政治|杜特尔特|拜登|选举|政党/, "Politics"],
  [/地震|气候|珊瑚|变暖|大火|气象|环境|大自然|森林|动物|卡皮巴拉/, "Environment"],
  [/癌|减肥|食欲|健康|医学|病|脑科学|睡|长寿|病毒|疫苗/, "Health"],
  [/心理|情感|安慰|同理心|家庭|禅修|长大|童年|爱人|拖延|养育|孤独/, "Psychology & Family"],
  [/奥运|篮球|足球|体育|国乒|NBA|赛事/i, "Sports"],
  [/书|阅读|文学|作家|盖茨比|回忆录|词典/, "Literature & Reading"],
  [/电影|动画|音乐|白雪公主|电视|奥斯卡|好莱坞|奖|艺术|剧|Spotify/i, "Arts & Culture"],
  [/历史|档案|罗马|考古|昔日|教皇|讣闻/, "History & People"],
  [/签证|移民|未成年|社会|女性|性骚扰|司法|法庭|绑架|案件|袭击|歧视/, "Society"],
];

export function topicFor(title: string) {
  return topicRules.find(([pattern]) => pattern.test(title))?.[1] ?? "Current Affairs";
}

export const allMoreArticles: readonly JanuaryMoreArticle[] = [
  ...januaryMoreArticles, ...februaryMarchMoreArticles, ...aprilSeptemberMoreArticles,
  ...octoberNovemberMoreArticles, ...novemberNewHandouts, ...late2026Handouts, ...decemberMoreArticles,
];
