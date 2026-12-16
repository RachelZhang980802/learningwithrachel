type WritingStep = "point" | "explanation" | "example" | "evaluation" | "link";

export type WritingCitation = {
  source: "unit" | "inquire";
  label: string;
  passage?: string;
};

export type WritingSampleAnswer = {
  introduction: string;
  anchors: readonly [string, string];
  body: readonly {
    role?: "argument" | "concession";
    heading?: string;
    practiceElement: WritingStep;
    citations?: Partial<Record<WritingStep, readonly WritingCitation[]>>;
    point: string;
    explanation: string;
    example: string;
    evaluation: string;
    link: string;
  }[];
  conclusion: string;
  readingConnection: string;
  inquireSource?: { label: string; url: string };
  sampleSource: { label: string; url: string };
};

// Original classroom model answers. Paragraph count and the use of counterarguments
// vary with each prompt; PEEEL is a planning guide rather than a sentence-by-sentence template.
// Citations identify source material paraphrased in the original model answers.
export const writingSampleAnswers: readonly WritingSampleAnswer[] = [
  {
    introduction: "Some university courses demand so much practice that students have little room for unrelated subjects. Even so, I think most students benefit from a few well-chosen electives: they can deepen understanding of a major and help graduates see how it applies beyond the classroom.",
    anchors: ["Sharper judgement", "Wider application"],
    body: [
      {
        role: "concession",
        heading: "When core training must come first",
        practiceElement: "example",
        point: "Some students have good reason to give nearly all their time to their qualification.",
        explanation: "Medicine and engineering, for example, require supervised practice as well as study.",
        example: "A medical student cannot replace clinical placements with an elective in another subject.",
        evaluation: "Core study must come first, though not every degree makes the same demands.",
        link: "The question is whether students can add another subject without weakening that core."
      },
      {
        practiceElement: "point",
        point: "For students with room in their timetable, a few electives can make them more thoughtful in their main subject.",
        explanation: "A second field gives them new questions with which to test familiar ideas.",
        example: "Lincoln Steffens found that reading literature, philosophy and political economy deepened his interest in history. When accounts disagreed, he checked original documents.",
        evaluation: "Wider reading sent him back to history with sharper questions.",
        link: "The elective complemented his specialism."
      },
      {
        practiceElement: "evaluation",
        point: "A second field can also help graduates apply their expertise to unfamiliar problems.",
        explanation: "Many workplace problems cross subject boundaries and affect people as well as systems.",
        example: "An engineer who has studied urban planning may design flood protection that keeps a neighbourhood connected to its river.",
        evaluation: "That breadth is useful only after the graduate has mastered the core skills.",
        link: "A small number of electives can then widen how they use that knowledge."
      }
    ],
    conclusion: "A demanding qualification deserves sustained attention, and students should not take electives at the expense of essential training. But where their timetable allows, studying one or two other fields can make their specialist knowledge more useful and more thoughtful.",
    readingConnection: "The unit reading describes Lincoln Steffens’s interest in literature, philosophy and political economy, followed by his search through original documents when historical accounts conflicted. The essay uses that movement from wider reading to deeper work in one subject.",
    sampleSource: { label: "How to do IELTS · university subjects sample", url: "https://howtodoielts.com/ielts-cambridge-18-university-students-and-main-subjects/" }
  },
  {
    introduction: "Robots are appearing in ordinary homes as well as factories, taking on jobs that used to require people. On balance, I see this as positive: machines can take on dangerous or repetitive work, leaving people more time for tasks that need care and judgement, provided displaced workers are supported.",
    anchors: ["Safety", "Human time"],
    body: [
      {
        practiceElement: "example",
        point: "Robots are most useful when they take people out of dangerous workplaces.",
        explanation: "They can inspect leaks or handle heavy loads while workers supervise from a safer distance.",
        example: "At a chemical plant, a remote robot could examine a leaking pipe before a technician enters the area.",
        evaluation: "People still need to check the machine and manage the remaining risks.",
        link: "Fewer workers are exposed to immediate danger."
      },
      {
        practiceElement: "link",
        point: "Automation can free people for work that depends on care and judgement.",
        explanation: "Repetitive duties often leave little time for problem-solving or personal attention.",
        example: "If a trolley delivers supplies in a care home, staff may spend more time with residents.",
        evaluation: "The gain disappears if employers simply cut staff instead of redesigning the work.",
        link: "How the saved time is used matters as much as the machine."
      },
      {
        role: "concession",
        heading: "A real cost to address",
        practiceElement: "evaluation",
        point: "Yet routine jobs may disappear before workers can move into new roles.",
        explanation: "Higher productivity means little to someone who loses their shifts or income.",
        example: "A supermarket may serve customers faster after installing self-checkout machines, but need fewer cashiers.",
        evaluation: "Employers should offer retraining, with public support for people whose jobs vanish.",
        link: "Workers should share in the gains, not carry the cost alone."
      }
    ],
    conclusion: "Robots are a positive development when they reduce exposure to danger and allow people to focus on work that machines cannot do well. To make those gains fair, employers and governments should also help workers whose routine jobs disappear move into new roles.",
    readingConnection: "The unit reading asks who benefits when robots increase productivity and whether taxation can help workers through the transition. This answer recognises both the gains from automation and the need to share them fairly.",
    sampleSource: { label: "How to do IELTS · robots sample", url: "https://howtodoielts.com/ielts-writing-task-2-sample-answer-essay-robots-home/" }
  },
  {
    introduction: "In Britain, the government sometimes pays for residential nursing for older people, leaving open the question of whether the cost should fall to the state or to families. I believe the government should pay for essential nursing to guarantee affordable care and make regular visits possible for relatives.",
    anchors: ["Affordable care", "Regular visits"],
    body: [
      {
        practiceElement: "explanation",
        point: "Public funding should guarantee affordable care for older people who need more nursing than their families can provide at home.",
        explanation: "Even a bill that two households can share at first may become difficult to pay if one person’s income falls.",
        example: "Suppose two siblings help pay for their father’s nursing home after he has a stroke. If one of them loses their job, the other may have to use money set aside for rent to cover the next bill.",
        evaluation: "Their father still needs a nurse on hand at night. Bringing him home to save money would leave the family trying to provide care they are untrained to give.",
        link: "The government should cover the cost of a place that meets his nursing needs. His family can choose to pay the difference if they prefer a more expensive home.",
      },
      {
        practiceElement: "link",
        citations: {
          example: [{ source: "unit", label: "Apple, Roommates, opening and closing scenes" }],
        },
        point: "Covering essential care also makes regular visits easier for relatives who might otherwise take on extra shifts to pay the bill.",
        explanation: "With time to visit, relatives can notice what an older person misses doing and help staff find ways for them to keep some of those routines.",
        example: "Max Apple remembers a grandfather who insisted on mowing his own lawn and later helped look after the children when Apple was grieving.",
        evaluation: "Knowing a person as Apple knew his grandfather might prompt a visitor to ask, for instance, whether the home could let a resident who loves gardening tend a few pots.",
        link: "With the nursing paid for, relatives have more time for the kind of care that comes from knowing someone well.",
      },
    ],
    conclusion: "The government should pay for essential nursing because an open-ended bill can strain the household that is already helping. With the bill covered, families can stay involved in ordinary decisions that let an older person still feel at home.",
    readingConnection: "Max Apple’s Roommates supplies the details about mowing and childcare.",
    sampleSource: { label: "Paramount IELTS · elderly care sample", url: "https://www.paramountielts.com/ielts-writing-task-2-who-should-pay-for-elderly-care/" }
  },
  {
    introduction: "At a first meeting, people often decide within minutes whether they like someone and what sort of person they think they are. I think relying on these snap judgements usually does more harm than good, because it can lead to unequal treatment and discourage us from looking for better evidence.",
    anchors: ["Unequal treatment", "Better evidence"],
    body: [
      {
        practiceElement: "link",
        citations: {
          example: [{ source: "inquire", label: "Hwang, 2018, first day of middle school" }],
          evaluation: [{ source: "inquire", label: "Hwang, 2018, first day of middle school" }],
        },
        point: "Snap judgements can lead to unequal treatment when the person forming the impression controls an opportunity someone else needs.",
        explanation: "Someone’s appearance may suggest a place they come from, which tells us very little about what they can do or how they will behave.",
        example: "Rebeca Hwang recalls her first day at middle school in Argentina, when her teacher assumed on sight that she needed help with Spanish literature.",
        evaluation: "A short conversation in Spanish would have shown the teacher that her new pupil already spoke the language fluently.",
        link: "That sort of guess can decide who gets extra scrutiny before a single assignment has been handed in.",
      },
      {
        practiceElement: "evaluation",
        citations: {
          example: [{ source: "unit", label: "Never Trust Appearances, final scene" }],
        },
        point: "Spending time with someone gives us better evidence of their character because we can see how they behave in more than one situation.",
        explanation: "Working alongside someone gives us a chance to compare what we expected with what they actually say and do.",
        example: "In Never Trust Appearances, Matti’s picture of his English host scarcely prepares him for a man bubbling over with plans for gardening, painting a shed and watching cricket.",
        evaluation: "There are occasions when it makes sense to step away from a stranger who behaves aggressively, but immediate caution requires no lasting verdict on their character.",
        link: "In everyday encounters we can afford to leave that verdict open until we have seen more.",
      },
    ],
    conclusion: "I would take a first impression seriously enough to stay alert where necessary, but I would leave decisions about trust or ability until I have heard the person speak or seen what they do. Doing so gives them a fair chance and gives me a better chance of being right.",
    readingConnection: "Hwang tells the classroom story in her TED talk. Matti’s encounter with his host comes from the closing scene of Never Trust Appearances.",
    inquireSource: { label: "Rebeca Hwang · The Power of Diversity Within Yourself · TED", url: "https://www.ted.com/talks/rebeca_hwang_the_power_of_diversity_within_yourself" },
    sampleSource: { label: "Simply IELTS · first impressions sample", url: "https://simplyielts.com/first-impressions-of-character-cambridge-ielts-18-writing-task-2/" }
  },
  {
    introduction: "Marriage has been a fundamental institution across cultures for centuries. In today’s world, marked by soaring living costs and economic uncertainty, some people choose a partner primarily for financial security, whereas others insist that marriage should be based purely on love. As for me, although material conditions can offer a higher standard of living and predictability, I support the stance that a marriage nurtured by love brings deeper emotional fulfilment and a more congenial family atmosphere.",
    anchors: ["Emotional fulfillment", "A caring home"],
    body: [
      {
        practiceElement: "evaluation",
        point: "Undeniably, those who prioritise financial security argue from a pragmatic standpoint.",
        explanation: "For many couples, the immediate concern is how to cope with day-to-day financial pressure, so choosing a partner with stable income can make married life more manageable.",
        example: "In China, for example, it is common for marriage to be linked with practical prerequisites such as housing and transport, since these reduce disputes over rent, commuting, and child-related spending from the outset.",
        evaluation: "Beyond present expenses, financial security is also valued as a buffer against future shocks, such as unemployment, medical emergencies, or an unexpected downturn. For instance, a spouse with a steady job and social insurance can help the household stay afloat during a layoff or a serious illness, buying time to recover rather than forcing the couple into constant conflict.",
        link: "In a sense, overlooking financial realities in marriage may result in persistent disputes, thereby undermining trust and affection.",
      },
      {
        practiceElement: "link",
        point: "However, a marriage grounded in love offers benefits—emotional fulfilment and loving parenting—that money cannot replicate.",
        explanation: "At its core, love provides emotional pleasure and psychological security: when partners feel valued and understood, everyday life becomes less about mere survival and more about shared meaning.",
        example: "For example, after a stressful day at work, a supportive spouse who listens without judgement and offers reassurance can significantly reduce anxiety, making the home a place of recovery rather than another battlefield.",
        evaluation: "Beyond individual well-being, love also helps cultivate a healthier family environment for children. A love-based marriage, for instance, shows children how to communicate with empathy and resolve conflicts respectfully; over time, they may internalise these patterns as a stable template for relationships, and later reproduce in their own parenting, thereby strengthening intergenerational bonds.",
        link: "Nevertheless, financial stability does not ensure marital well-being; without love, long-term companionship and family cohesion are difficult to sustain.",
      },
    ],
    conclusion: "To conclude, money can purchase comfort and reduce uncertainty, but it cannot replace the emotional bonds that give life direction and family cohesion. A love-based marriage does not merely benefit two individuals; it also cultivates empathy, cooperation, and psychological security that ripple outward through children and, ultimately, the wider community.",
    readingConnection: "In Courage, Chie expects Naomi to laugh at Akira’s proposal, but Naomi’s response makes Chie reconsider what her daughter wants. What would you want Naomi and Akira to discuss about their life together before they marry?",
    sampleSource: { label: "What Makes a Good Marriage?", url: "/writing-tasks?article=05" }
  },
  {
    introduction: "Some predict that once everything people want to read is freely available online, nobody will buy printed books or newspapers. I expect print sales to fall, but I doubt they will disappear altogether because some readers will still pay for good reporting or buy a copy to keep.",
    anchors: ["Good reporting", "A copy to keep"],
    body: [
      {
        practiceElement: "link",
        point: "Readers who want good reporting may still pay for a newspaper, even when routine updates are free.",
        explanation: "Someone checking whether a match was cancelled can read an update on the way to the station without buying an entire newspaper.",
        example: "Consider, however, a local reporter who spends a month tracing why the school playing fields flood whenever it rains heavily.",
        evaluation: "Posting the investigation online costs little, but interviewing engineers and checking council records still takes paid working time.",
        link: "A reader who values coverage of the schools their children attend may still buy the weekend paper even if they get most of their news online.",
      },
      {
        practiceElement: "evaluation",
        citations: {
          explanation: [{ source: "inquire", label: "Kirsch, 2026, reading for pleasure", passage: "as a private pleasure" }],
          example: [{ source: "unit", label: "Franklin, Reading, opening paragraph" }],
        },
        point: "People also buy printed books when they want a copy to keep and return to at their own pace.",
        explanation: "Adam Kirsch argues that readers come to literature out of personal enjoyment, which helps explain why a free substitute may have little appeal when they want a particular book.",
        example: "Benjamin Franklin spent what little money he had on books and later sold his Bunyan volumes to buy a collection of histories.",
        evaluation: "Today a reader might try a novel online, then buy the paperback so they can mark a favourite passage or lend it to a friend.",
        link: "In that case a free edition gives the reader a reason to buy the book in print.",
      },
    ],
    conclusion: "Online reading will inevitably take sales from print, particularly where information loses its value overnight. As long as people want to sustain careful reporting or keep the traces of their own reading, there will still be reasons to buy a printed copy.",
    readingConnection: "Franklin recalls spending his spare money on books. Kirsch’s essay helps explain why the pleasure of reading can sustain demand for particular books.",
    inquireSource: { label: "Adam Kirsch · Reading Is a Vice · The Atlantic", url: "https://www.theatlantic.com/ideas/2026/01/reading-crisis-solution-literature-personal-passion/685461/" },
    sampleSource: { label: "How to do IELTS · print and online sample", url: "https://howtodoielts.com/ielts-writing-task-2-sample-answer-essay-ielts-cambridge-15-printed-newspapers-reading-online/" }
  },
  {
    introduction: "In many countries, people are moving from the countryside to cities, leaving villages and small towns with fewer residents. Although migrants gain wider choices, I consider the trend negative overall because it can weaken rural services for the people who remain.",
    anchors: ["Wider choices", "Rural services"],
    body: [
      {
        practiceElement: "example",
        citations: {
          evaluation: [
            { source: "unit", label: "Diamond, What We Gain or Lose in Cities, urban anonymity" },
            { source: "inquire", label: "Long, 2025, cost of living", passage: "the cost of rent, food and entertainment" },
          ],
        },
        point: "City life often gives people from rural areas wider choices about where to work and how to build a career.",
        explanation: "In a small community, knowing everyone may help someone find a first job, but it can also make leaving that job feel like a public decision.",
        example: "A young mechanic might move to a city where she can try several workshops before choosing one that will train her to repair electric buses.",
        evaluation: "Diamond sees value in being able to make such decisions away from the scrutiny of a village, while Long notes that higher rent can absorb part of the financial gain from a city job.",
        link: "It would be unfair to expect that worker to forgo those choices simply to preserve the village population.",
      },
      {
        practiceElement: "explanation",
        point: "Rural services can become unviable when too many people leave, which makes a move that benefits one household costly for those left behind.",
        explanation: "A rural service with fixed costs needs a minimum number of regular users even when the remaining users desperately need it.",
        example: "If the morning bus loses its student and commuter fares, the operator may cancel the route that an older neighbour uses for her weekly shopping.",
        evaluation: "The mechanic has a new job to go to, while her older neighbour now has to ask someone with a car for a lift every week.",
        link: "A change that leaves many residents unable to make an ordinary trip for groceries is hard to call progress overall.",
      },
    ],
    conclusion: "People should be free to pursue urban opportunities, but a village that loses the means to meet ordinary needs has paid too high a price. The fairest measure of development is whether staying remains a workable choice as well as leaving.",
    readingConnection: "Diamond’s unit essay discusses the benefits of city anonymity. Long’s article compares urban employment prospects and living costs. The village bus route is hypothetical.",
    inquireSource: { label: "Evelyn Long · Living in a Big City · Renovated", url: "https://renovated.com/living-in-a-big-city/" },
    sampleSource: { label: "How to do IELTS · rural migration sample", url: "https://howtodoielts.com/ielts-cambridge-18-rural-people-moving-to-cities/" }
  },
  {
    introduction: "Supermarkets in many countries now carry food grown or made in other parts of the world. I see this as a positive development because families can keep familiar meals on the table and other shoppers can get an introduction to new cuisines.",
    anchors: ["Familiar meals", "Introduction to new cuisines"],
    body: [
      {
        practiceElement: "explanation",
        point: "Imported ingredients in ordinary supermarkets help families keep familiar meals in their weekly routine after they move abroad.",
        explanation: "When people move abroad, something as simple as cooking Sunday lunch together can become difficult if the nearest specialist shop is two bus rides away.",
        example: "A father who finds the fermented bean paste his mother uses at the local supermarket can finally teach his daughter to make her grandmother’s tofu dish.",
        evaluation: "Showing her how much heat her grandmother uses and when she adds the bean paste is part of passing on a recipe the girl might otherwise know only from a takeaway menu.",
        link: "A reliable place to buy one ingredient can therefore help a family pass on a whole practice.",
      },
      {
        practiceElement: "link",
        citations: {
          example: [{ source: "inquire", label: "Schwartz, 2023, opening tofu scene", passage: "a young woman harvests soybeans alone in a field" }],
          evaluation: [{ source: "unit", label: "Kuo, The Guide to Being a Foodie, opening discussion" }],
        },
        point: "With clear labels, imported ingredients can give shoppers an introduction to new cuisines by showing them where a food comes from and how it is used.",
        explanation: "That opportunity depends partly on how the retailer describes an unfamiliar product to a first-time buyer.",
        example: "In his profile of Li Ziqi, Oscar Schwartz describes a mapo tofu video that begins with her harvesting the soybeans she will use to make the tofu.",
        evaluation: "A supermarket label has far less space, but it can still tell shoppers who made the bean paste and how much to use, instead of selling it as the kind of exotic novelty Rachel Kuo criticises.",
        link: "That small amount of information can make the difference between buying an unusual jar once and learning to cook with it.",
      },
    ],
    conclusion: "On balance, stocking foods from around the world enriches what people can do in their own kitchens. The most worthwhile exchanges let one family recognise its own food on the shelf and another learn enough to cook it with care.",
    readingConnection: "Schwartz describes Li Ziqi making tofu from soybeans she harvests herself. Kuo’s unit essay guides the discussion of supermarket labels. The family is imagined.",
    inquireSource: { label: "Oscar Schwartz · Li Ziqi’s Online Pastoral Poetics · The New Yorker", url: "https://www.newyorker.com/culture/rabbit-holes/li-ziqis-online-pastoral-poetics" },
    sampleSource: { label: "IELTS Charlie · global food model essays", url: "https://ieltscharlie.com/ielts-model-essay-food-all-over-world/" }
  },
  {
    introduction: "International tourism brings income to many destinations, but large numbers of visitors can also put pressure on residents and the environment. On balance, I think the advantages outweigh the disadvantages where local earnings support residents and visitor limits protect fragile places.",
    anchors: ["Local earnings", "Visitor limits"],
    body: [
      {
        practiceElement: "example",
        citations: {
          evaluation: [{ source: "unit", label: "Uyehara, Stop Telling Me to Travel like a Local, closing reflections" }],
        },
        point: "Local earnings from international tourism do the most good when they keep services running for residents after the holiday season.",
        explanation: "A small harbour may lack enough passengers in winter to support its ferry on local fares alone.",
        example: "If summer visitors pay for crossings with a local operator, the receipts could help keep an early sailing for islanders travelling to work in January.",
        evaluation: "Mari Uyehara draws a distinction between what a visitor finds exciting and what a resident considers ordinary, and the ferry matters precisely because it serves both.",
        link: "The important question is how much of each visitor’s fare continues to work for the community after the visitor has left.",
      },
      {
        practiceElement: "evaluation",
        citations: {
          explanation: [{ source: "inquire", label: "Callard, 2023, Abu Dhabi falcon hospital", passage: "I went on a guided tour of a falcon hospital" }],
        },
        point: "Visitor limits make it possible for a community to benefit from tourism without exposing fragile habitats to more people than they can bear.",
        explanation: "Agnes Callard recalls taking a photograph with a falcon during a visit to a hospital in Abu Dhabi and wonders how visits like hers might shape an institution set up to treat birds.",
        example: "A coastal village may face a similar choice when visitors want to walk along a beach where birds are nesting.",
        evaluation: "Closing that stretch in spring and charging for guided walks elsewhere would let the village pay a warden while giving the birds a quiet nesting season.",
        link: "Where residents can set those limits, the income from tourism can help protect the places on which it depends.",
      },
    ],
    conclusion: "I would therefore support international tourism where earnings reach residents and residents decide what their home can sustain. A good destination ought still to be a good place to live when the last ferry leaves.",
    readingConnection: "Callard’s falcon-hospital visit is reported in The New Yorker. The essay applies her question about whose needs shape a place and Uyehara’s distinction between tourists and residents to a hypothetical village.",
    inquireSource: { label: "Agnes Callard · The Case Against Travel · The New Yorker", url: "https://www.newyorker.com/culture/the-weekend-essay/the-case-against-travel" },
    sampleSource: { label: "IELTS Mentor · international tourism sample", url: "https://www.ielts-mentor.com/index.php/writing-sample/writing-task-2/2065-ielts-writing-task-2-sample-925-international-tourism-has-brought-enormous-benefit-to-many-places" }
  },
  {
    introduction: "Despite major advances in science and technology, people continue to value the work of musicians, painters and writers. The arts reveal the lived experience behind facts and let us examine conflicting values when those facts alone cannot tell us what to do.",
    anchors: ["Lived experience", "Conflicting values"],
    body: [
      {
        practiceElement: "evaluation",
        citations: {
          example: [{ source: "unit", label: "Twain, Two Ways of Seeing a River, the changing sunset" }],
        },
        point: "The arts can convey the lived experience of gaining expertise, including pleasures that people sometimes give up along the way.",
        explanation: "A diagram can show where the current will carry a boat, but it cannot show why the pilot might miss the days when he watched the river for pleasure.",
        example: "In Two Ways of Seeing a River, Mark Twain recalls how features of the Mississippi that once held him spellbound became warnings he had to interpret to steer safely.",
        evaluation: "The reader can share both the pleasure of recognising a sign and the regret of no longer seeing the water quite as a passenger would.",
        link: "A reader who has never steered a boat can still recognise that mixed feeling.",
      },
      {
        practiceElement: "link",
        citations: {
          example: [{ source: "inquire", label: "Carson, 1962, opening fable", passage: "It was a spring without voices" }],
        },
        point: "Literature lets readers weigh conflicting values by making a practical choice and its cost equally imaginable.",
        explanation: "A pesticide may kill insects that damage crops, and scientists can measure what it does to other species in the area.",
        example: "Rachel Carson opens Silent Spring with an imagined town where spring arrives without birdsong, an absence a reader can picture on their own street.",
        evaluation: "The scene gives readers a way to weigh the convenience of using a chemical against something they may never have noticed until it was gone.",
        link: "The measurements help us understand what happened, and the story gives us reason to ask whether it was worth it.",
      },
    ],
    conclusion: "The arts let us share how people experience change and see why they may value different things in the same situation. That understanding matters whenever a technical advance changes a place or a way of life that people care about.",
    readingConnection: "Twain supplies the river pilot’s change in perception. Carson’s imagined town opens the first instalment of Silent Spring, published in The New Yorker.",
    inquireSource: { label: "Rachel Carson · Silent Spring, Part I · The New Yorker", url: "https://www.newyorker.com/magazine/1962/06/16/silent-spring-part-1" },
    sampleSource: { label: "IELTS Mentor · art and science sample", url: "https://www.ielts-mentor.com/writing-sample/writing-task-2/1490-ielts-writing-task-2-sample-465-what-can-arts-tell-us-about-life-that-science-cannot" }
  },
];
