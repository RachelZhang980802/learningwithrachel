import { taylorCommencementArticle } from "./taylor-commencement";
import { tokyoArticle } from "./inquire-tokyo-article";
import { livingCityArticle } from "./inquire-living-city-article";
import { diversityArticle, stereotypesArticle, womenLeadersArticle } from "./inquire-stereotype-articles";
import { healthyUnhealthyLoveArticle } from "./inquire-healthy-love-article";
import { railroadWorkersArticle } from "./inquire-railroad-workers-article";
import { malaysiaHistoryTranscript, singaporeExpulsionTranscript, singaporeHistoryTranscript } from "./inquire-urban-history-transcripts";
import { chinaTransitPolicyTranscript, shanghaiTransitVlogTranscript, threeCupChickenTranscript } from "./inquire-video-transcripts";
type Practice = {
  vocabulary: [string, string][]
  sentence: string
  target: string
  options: [string, string][]
  answer: "A" | "B" | "C" | "D"
  chinese: string
  original: string
}

// Keys are the same publication objects used by the question deck.
// Asterisks delimit the tested expression in each contrastive example.
export const publicationPractice = new Map<{ title: string }, Practice>([
  [taylorCommencementArticle, {
    vocabulary: [
      ["resilient", "able to recover after setbacks"],
      ["grudges", "lasting feelings of anger about past wrongs"],
    ],
    sentence: "The first of which is…life can be heavy, especially if you try to carry it all at once.",
    target: "carry",
    options: [
      ["The truck *carries* timber.", "运送"],
      ["She *carries* the burden of guilt.", "背负心理负担"],
      ["This shop *carries* several brands.", "有售"],
      ["Sound *carries* well over water.", "传得远"],
    ],
    answer: "B",
    chinese: "无论你多么努力地避免做出让自己尴尬的事，回首往事时，你还是会感到难为情。",
    original: "No matter how hard you try to avoid being cringe, you will look back on your life and cringe retrospectively.",
  }],
  [diversityArticle, {
    vocabulary: [
      ["reinvent", "to give yourself a new identity or way of living"],
      ["permutations", "different possible arrangements of the same elements"],
    ],
    sentence: "So with this realization in mind, I decided to embrace all of the different versions of myself—even allow myself to reinvent myself at times.",
    target: "embrace",
    options: [
      ["The two friends *embraced* at the station.", "拥抱"],
      ["The course *embraces* six disciplines.", "涵盖"],
      ["She *embraced* the idea of starting over.", "欣然接受"],
      ["A semicircle of hills *embraces* the village.", "环绕"],
    ],
    answer: "C",
    chinese: "对她来说，重要的并非那片把过去与新世界隔开的海洋，而是找到共同之处。",
    original: "What mattered to her was not the ocean that divided her past and new world; it was about finding common ground.",
  }],
  [stereotypesArticle, {
    vocabulary: [
      ["hinders", "makes it harder for someone to do something"],
      ["coalitions", "alliances formed by groups working toward a shared goal"],
    ],
    sentence: "In the following decades, “model minority” became a label for many Asian populations in the US.",
    target: "label",
    options: [
      ["He resented the *label* of troublemaker.", "给人贴的标签"],
      ["Read the washing instructions on the *label*.", "衣物标签"],
      ["She signed with a record *label*.", "唱片公司"],
      ["The dress is from a French designer *label*.", "时装品牌"],
    ],
    answer: "A",
    chinese: "它把一群人简化成了一个单一扁平的形象。",
    original: "It reduces a group of people to a one-dimensional image.",
  }],
  [womenLeadersArticle, {
    vocabulary: [
      ["workforce", "the people engaged in paid employment"],
      ["accomplishments", "things someone has achieved through effort or skill"],
    ],
    sentence: "I think a world where half of our countries and our companies were run by women, would be a better world.",
    target: "run",
    options: [
      ["The road *runs* along the river.", "延伸"],
      ["The play *runs* until May.", "持续上演"],
      ["The paper *ran* a story on education.", "刊登"],
      ["The clinic is *run* by volunteers.", "管理"],
    ],
    answer: "D",
    chinese: "最重要的是，男性把成功归功于自己，而女性则将其归因于其他外部因素。",
    original: "And most importantly, men attribute their success to themselves, and women attribute it to other external factors.",
  }],
  [healthyUnhealthyLoveArticle, {
    vocabulary: [
      ["volatility", "a tendency to shift suddenly between emotional extremes"],
      ["creep in", "to begin to appear gradually and almost unnoticed"],
    ],
    sentence: "Their words should build you up, not break you down.",
    target: "build you up",
    options: [
      ["They *build up* reserves before winter.", "积累"],
      ["Good mentors *build you up* when you doubt yourself.", "增强自信"],
      ["Traffic began to *build up* at the junction.", "逐渐拥堵"],
      ["The campaign *built up* the product as a miracle cure.", "大肆吹捧"],
    ],
    answer: "B",
    chinese: "我深信，爱虽然是本能，也是一种情感，但更好地去爱是我们每个人都能逐渐培养和提高的技能。",
    original: "I'm completely convinced that while love is an instinct and an emotion, the ability to love better is a skill we can all build and improve on over time.",
  }],
  [tokyoArticle, {
    vocabulary: [
      ["node", "a central point where different parts of a network connect"],
      ["subsidizing", "helping to pay the costs of an activity with public funds"],
    ],
    sentence: "In the 1950s, Tokyo rebounded and grew incredibly dense.",
    target: "rebounded",
    options: [
      ["The ball *rebounded* off the wall.", "弹回"],
      ["His accusation *rebounded* on him.", "反过来害了自己"],
      ["Local industry *rebounded* after the recession.", "复苏"],
      ["She *rebounded* the missed shot.", "抢到篮板球"],
    ],
    answer: "C",
    chinese: "日本政府在面临人口老龄化问题的同时也面临劳动力短缺，正在资助护理机器人的研发。",
    original: "The Japanese government, which faces a labor shortage along with the aging problem, is subsidizing the development of robotic caregivers.",
  }],
  [livingCityArticle, {
    vocabulary: [
      ["commuting", "travelling regularly between home and work"],
      ["trade-offs", "situations in which gaining one benefit means giving up another"],
    ],
    sentence: "Large cities offer a wide range of entertainment, from museums, theaters, and historic places to parks, trails, clubs, and bookstores.",
    target: "range",
    options: [
      ["Snow covered the mountain *range*.", "山脉"],
      ["The library offers a wide *range* of courses.", "多种选择"],
      ["The boat was beyond the *range* of the radio.", "有效距离"],
      ["The chef lit the gas *range*.", "炉灶"],
    ],
    answer: "B",
    chinese: "最佳选择取决于个人最看重哪些好处。",
    original: "The best choice depends on which benefits matter most to the individual.",
  }],
  [malaysiaHistoryTranscript, {
    vocabulary: [
      ["peninsula", "a piece of land almost completely surrounded by water but joined to the mainland"],
      ["foothold", "a first secure position from which influence can spread"],
    ],
    sentence: "As Malacca declined as a trade port, the Johor Sultanate rose in prominence.",
    target: "rose",
    options: [
      ["The path *rose* steeply.", "向上延伸"],
      ["She *rose* from her chair.", "起身"],
      ["The sun *rose* at six.", "升起"],
      ["The town *rose* to international importance.", "地位提升"],
    ],
    answer: "D",
    chinese: "几个世纪以来，马来半岛通过印度教和佛教吸收了印度文化的影响。",
    original: "Over the centuries, the peninsula culturally soaked up the influence of India in the form of Hinduism and Buddhism.",
  }],
  [singaporeExpulsionTranscript, {
    vocabulary: [
      ["unanimously", "with everyone voting the same way"],
      ["reluctantly", "without really wanting to do something"],
    ],
    sentence: "The PAP, despite promising not to, opted to run in the 1964 federal election against the MSC.",
    target: "run",
    options: [
      ["She decided to *run* for mayor.", "参选"],
      ["He offered to *run* the meeting.", "主持"],
      ["We had to *run* to catch the bus.", "奔跑"],
      ["The engine can *run* on diesel.", "运转"],
    ],
    answer: "A",
    chinese: "1965 年 8 月 9 日，新加坡代表不情愿地宣布独立。",
    original: "On August 9, 1965, the Singaporean representatives reluctantly declared independence.",
  }],
  [singaporeHistoryTranscript, {
    vocabulary: [
      ["refuge", "shelter from danger or trouble"],
      ["hub", "a centre where many activities or routes come together"],
    ],
    sentence: "The pre-existing trading settlement of Temasek on the island was incorporated into the kingdom of Singapura.",
    target: "settlement",
    options: [
      ["Both parties agreed to a financial *settlement*.", "和解协议"],
      ["The cracks resulted from uneven *settlement* of the soil.", "沉降"],
      ["A fishing *settlement* grew beside the bay.", "聚居地"],
      ["We require *settlement* of the bill today.", "结清账款"],
    ],
    answer: "C",
    chinese: "这个航运、金融和制造业中心一直在适应不断变化的世界。",
    original: "This shipping, financial, and manufacturing hub has continued to adapt to our changing world.",
  }],
  [chinaTransitPolicyTranscript, {
    vocabulary: [
      ["layover", "a short stay between stages of a journey"],
      ["inbound", "coming into a country from abroad"],
    ],
    sentence: "China expanded this visa-free program to cover more countries and more entry points.",
    target: "cover",
    options: [
      ["Use a cloth to *cover* the bowl.", "盖住"],
      ["The grant will *cover* our expenses.", "足以支付"],
      ["A reporter will *cover* the election.", "报道"],
      ["The new rules *cover* part-time staff too.", "适用于"],
    ],
    answer: "D",
    chinese: "2019 年，也就是新冠疫情暴发前，这一行业占中国国内生产总值的 11%。国内旅游虽已回升，入境旅游仍在恢复中。",
    original: "The sector contributed 11 percent of China's GDP in 2019, just before COVID, and while domestic travel has already bounced back, inbound tourism is still recovering.",
  }],
  [shanghaiTransitVlogTranscript, {
    vocabulary: [
      ["stopover", "a short stay in a place on the way to a final destination"],
      ["skyline", "the outline of a city's buildings against the sky"],
    ],
    sentence: "To do this, we need to be flying to a third location to qualify for this visa.",
    target: "qualify",
    options: [
      ["I would *qualify* that claim by adding one exception.", "限定说法"],
      ["You must meet the income limit to *qualify* for aid.", "符合申请条件"],
      ["In “very cold”, “very” *qualifies* “cold”.", "在语法上修饰"],
      ["After training she *qualified* as a dentist.", "取得职业资格"],
    ],
    answer: "B",
    chinese: "有人挪位后，他们帮我们换到了一张桌子旁。真是太贴心了，我们得以欣赏那标志性的城市天际线，景色美极了。",
    original: "They moved us to a table when people moved, which was so nice, so we got an incredible view of the iconic skyline.",
  }],
  [threeCupChickenTranscript, {
    vocabulary: [
      ["aromatics", "ingredients such as ginger that add fragrance to a dish"],
      ["succulent", "pleasantly juicy and tender when eaten"],
    ],
    sentence: "If you still have lots of sauce, you can turn the heat to high and reduce it.",
    target: "reduce",
    options: [
      ["Simmer the stock to *reduce* it by half.", "熬浓"],
      ["They *reduced* the price of rice.", "降低"],
      ["The fire *reduced* the building to ashes.", "使化为"],
      ["Please *reduce* the fraction to its simplest form.", "约分"],
    ],
    answer: "A",
    chinese: "趁鸡肉煎得滋滋作响时，把香料都移到鸡肉上面，免得烧焦。",
    original: "While the chicken is sizzling, move all the aromatics to the top so they don't burn.",
  }],
  [railroadWorkersArticle, {
    vocabulary: [
      ["transcontinental", "extending across a continent"],
      ["exclusionary", "designed to keep certain groups out"],
    ],
    sentence: "Workers also organized food and health practices that supported them at remote camps.",
    target: "remote",
    options: [
      ["There is a *remote* chance of rain.", "极小的"],
      ["He seemed *remote* throughout the interview.", "冷淡的"],
      ["Supplies reached the *remote* mountain villages.", "偏远的"],
      ["The custom dates from the *remote* past.", "久远的"],
    ],
    answer: "C",
    chinese: "这些安排帮助工人在艰苦的条件下维持日常生活，不过伙食费要从他们的工资中扣除。",
    original: "These arrangements helped them maintain routines under harsh conditions, though the cost of food came out of their wages.",
  }],
])
