export type ClozeGap = { root: string; answer: string };
type StageHeading = { title: string; cue: string };
export type ClozeStage = StageHeading & { parts: string[] };
export type ClozeExercise = { title: string; sourceTitle: string; instructions?: string; gaps: ClozeGap[]; stages: ClozeStage[] };

type DraftStage = StageHeading & { passage: string };
type Draft = { title: string; sourceTitle: string; instructions?: string; stages: DraftStage[] };

// Each stage tests five distinct entries from the article's highlighted vocabulary.
// The first part of a marker is the bank entry. The second part fits the sentence.
const draft: Record<string, Draft> = {
  "02": {
    title: "A tax on tools, or on change?", sourceTitle: "Should the Robots Be Taxed?",
    stages: [
      {
        title: "The proposal",
        cue: "Why do people want to tax robot owners?",
        passage: "Within days, Bill Gates's video proposing a robot tax had [[go viral:gone viral]], reaching a huge audience through social media. The tax proposal has steadily [[gain ground:gained ground]] in public debate, winning wider support. One policy [[recommend:recommendation]] in a draft report was to make robot owners pay taxes or contribute to social security if robots replaced many workers. Another proposal was to make a basic payment [[universal income:universally]] available, so everyone would qualify regardless of employment status. The concern was that fully [[automation:automated]] production lines could run on their own, doing work previously done by people.",
      },
      {
        title: "From cottages to factories",
        cue: "What does the history of textile work help the author explain?",
        passage: "From stone implements to electricity, new tools have [[transformation:transformed]] whole societies into fundamentally different ones. Before the textile factories, [[weaver:weaving]] at home let artisans set their own pace on handlooms. Inside the factories, workers used several [[machinery:machines]] owned by the firm, and this equipment set their pace. The work was [[division of labor:divided]] among employees, with each person doing a narrower range of tasks. Some older skills lost their [[stay relevant:relevance]] as employers stopped needing them. The next generation learned new ones.",
      },
      {
        title: "Jobs, families and income",
        cue: "Who has time to adjust, and who shares the gains?",
        passage: "The author suggests that some factory workers' children might become knowledge workers. In earlier transitions, job creation often [[lag:lagged]] behind job losses, so some workers had to wait or were left behind. The author also points to several unintended [[side effect:side effects]] of industrial change, including shifts in family size and marriage rates. He points to [[plummet:plummeting]] birth rates, with the number of births falling sharply. He speculates that scarce resources might encourage more [[conserve:conservation]], or careful use of what's available. Meanwhile, developed countries saw more of the growth in income per person, [[skew:skewing]] the gains in their favour.",
      },
      {
        title: "Tax, speed and the transition",
        cue: "How does the author answer the objections?",
        passage: "Gates argues that robots earn no taxable wages. The author replies that higher profits can mean more company tax. He points out that some consumers once [[boycott:boycotted]] machine-made fabric and automobiles, refusing to buy them. On some routes, passenger travel changed [[dramatic:dramatically]] when flying replaced sea crossings. A journey that once took days now took hours. Faster reporting has [[amplify:amplified]] the impact of such changes, making their effects seem even greater. Finding a new equilibrium after a [[disrupt:disruption]] to the way people earn a living takes time. The author asks readers to [[empathy:empathize]] with people who are left behind by imagining what the change feels like to them.",
      },
    ],
  },
  "03": {
    title: "What a roommate can teach", sourceTitle: "Roommates",
    instructions: "Use each cue once. For the 12 word-family cues, change the part of speech. For the 8 verb cues, supply the whole phrase from the story in the form the sentence needs. Click a blank to check your answer and read a usage note.",
    stages: [
      {
        title: "A grandfather who never slowed down",
        cue: "Paragraphs 1–2",
        passage: "Long after the last of his friends had died, the narrator’s grandfather still had the [[energetic:energy]] to mow the lawn on a hot summer afternoon. In fact, he [[insist …:insisted on]] doing it himself, and the boy usually had to wrestle the mower from his grip. Such strength was something the boy [[take … for …:took for granted]] because he had seen it all his life. The old man was just as [[argue:argumentative]] at the synagogue as he was at the bakery. Even a conflict far away drew him in. Whenever the news turned to war, he [[turn …:turned up]] the volume on the television.",
      },
      {
        title: "What the boy heard at bedtime",
        cue: "Paragraphs 3–4",
        passage: "As soon as the boy could read, he [[voluntary:voluntarily]] took on the role of teacher. At bedtime he would explain electricity to his grandfather, who had already put in twelve hours at work. Within minutes the boy would hear a soft whistle ending in a great puff of breath, a sound that was [[character:characteristic]] of his grandfather’s snoring. Even in sleep, the old man’s [[explode:explosive]] temper found an outlet. He cursed enemies in English and Yiddish over grievances that [[stretch …:stretched back]] some seventy years. To the child those outbursts were like radio static. In the grown man’s memory they had an almost [[music:musical]] quality.",
      },
      {
        title: "Roommates again in Ann Arbor",
        cue: "Paragraphs 5–7",
        passage: "When he left for college, the narrator [[switch …:switched to]] roommates his own age. By the time he was in graduate school, his grandfather felt like a stranger in a community where he had been one of the [[inhabit:inhabitants]] for over half a century. His old friends were gone, and the most [[congeniality:congenial]] companion he could find was his grandson. So the two shared an apartment in Ann Arbor. The old man did most of the housework while his grandson studied for his exams. The student sometimes [[doze …:dozed off]] on the couch with a book in his lap. To imitate the student’s habit of highlighting passages, his grandfather would mark his newspaper with a pencil to [[mockingly:mock]] what the young man called work.",
      },
      {
        title: "Who was looking after whom?",
        cue: "Paragraphs 8–11",
        passage: "Despite his [[reluctant:reluctance]] to move again, the old man joined his grandson’s family in Houston. The narrator expected to care for him there. Then his wife [[strike … with:was stricken with]] a serious neurological disease, and hospital visits came to dominate family life. He [[lose … with:lost touch with]] his friends, his work and even his children. For about two years he felt deeply [[depression:depressed]]. All the while, his grandfather took out the rubbish, played with the children and mowed the lawn. What was [[irony:ironic]] about this arrangement was that the man who had expected to give help was the one receiving it.",
      },
    ],
  },
  "04": {
    title: "The passenger and the prejudice", sourceTitle: "Never Trust Appearances",
    stages: [
      {
        title: "A stranger on the train",
        cue: "What does Matti observe before he starts making guesses?",
        passage: "As crowds [[move about:moved about]] in the town at rush hour, passengers were [[pack:packing]] into trains. Many men [[bury one's face in:buried their faces in]] their newspapers. James Saxon had waited for the 5:24 train to be sure of a corner seat, and his apparent [[absorbed:absorption]] in the sports news made him seem indifferent to the crowd. To Matti, a visitor from Finland, this passenger offered a chance to see how an Englishman [[typical:typically]] dressed and behaved.",
      },
      {
        title: "From clues to guesses",
        cue: "Which details does Matti use to invent the stranger's story?",
        passage: "Matti had expected a moustache, yet the stranger looked as though he had just [[shave:shaved]]. He took the man’s quiet [[reserved:reserve]] as evidence that he was English, but his dark curls puzzled him. Surely an Englishman’s hair would be much [[fair:fairer]] than that? The stranger [[frown:frowned]] slightly, and Matti began to imagine worries behind that serious expression. Even the clothes offered conflicting clues. The suit was old and out of shape, yet the trousers had been neatly [[press:pressed]].",
      },
      {
        title: "A car at the station",
        cue: "What finally makes Matti question his assumptions?",
        passage: "The stranger’s briefcase [[bulge:bulged]] so much that the zip would not close properly. From the [[initial:initials]] J. S. on the case, Matti guessed that the man might be John Smith. At Lakewell Junction, Matti had trouble finding his own ticket in a bulging pocket. Once he had [[give sth up:given it up]] to the collector, he and Geoffrey went to look for Geoffrey’s father’s car. Nearby, a man in a driver’s [[uniformed:uniform]] held open the door of a Rolls-Royce. Was the poorly paid clerk of Matti’s imagination really about to be [[chauffeur:chauffeured]] away?",
      },
      {
        title: "What Geoffrey knows",
        cue: "Which facts overturn Matti's guesses about wealth, marriage and nationality?",
        passage: "Matti had pictured a wife and children living in [[miserable:misery]] on a clerk’s wages. Geoffrey’s account of Sir James Saxon’s wealth and [[bachelor:bachelorhood]] disposed of both guesses at once. He lived in a luxury flat on the fourth [[storey:storey]] of a building. Even the supposed Englishman’s family background came as a surprise. Both parents were [[Finn:Finnish]], and Jussi Saksalainen had become a British subject by [[naturalise:naturalisation]]. As for that interest in cricket, Geoffrey said Saxon had none.",
      },
    ],
  },
  "05": {
    title: "A request in the rain", sourceTitle: "Courage",
    stages: [
      {
        title: "Breaking with custom",
        cue: "Why is Akira's visit so unusual?",
        passage: "Akira dispensed with the usual [[form:formalities]] of a marriage proposal when he [[approach:approached]] Chie himself. Ordinarily the families would have relied on intermediaries known as [[go-between:go-betweens]]. Would following that custom have increased Chie’s [[receptive:receptivity]] to his proposal? On the rainy evening of his visit, Chie was reading with Naomi when the maid brought in Akira’s [[calling card:calling card]]. At the sound of his name, Naomi drew a sharp breath.",
      },
      {
        title: "An unexpected opportunity",
        cue: "Why does he speak now, and how does Chie hear him?",
        passage: "Akira began by apologizing for [[disruption:disrupting]] the evening. His business was [[urgency:urgent]], he said, and when Chie invited him in, he replied that he did not want to trouble her. He glanced up [[deferential:deferentially]] as he explained why he had come in person. After [[receive word:receiving word]] of an opportunity to serve as a dentist in Seattle, he had little time to spare. Chie was [[amusement:amused]] by the young man’s formal little speech. What could a job in America possibly have to do with her?",
      },
      {
        title: "The marriage proposal",
        cue: "What decision is Akira asking Chie to make?",
        passage: "Only when Akira explained that he was [[ask for sb's hand:asking for Naomi's hand]] in marriage did Chie understand. He knew that bypassing a matchmaker might seem [[unseemliness:unseemly]], but either approach ultimately [[come down to:came down to]] the same question. Would Naomi’s mother approve? If Chie [[consent:consented]] to the marriage, he would join the House of Fuji as Naomi’s yoshi. Without her approval, he would have to go to America with the aim of [[secure:securing]] a new home for his bride.",
      },
      {
        title: "Naomi speaks",
        cue: "What does Naomi's answer show about her own intentions?",
        passage: "Having [[make one's point:made his point]] about parental approval, Akira noticed how startled Chie was. The change in his tone was [[abruptly:abrupt]]. He spoke gently, apologized and left. Chie turned to Naomi, the daughter who would [[heir:inherit]] the House of Fuji. Surely the young man was being [[preposterous:preposterously]] optimistic if he thought he could take the Fuji heir to America at a moment’s notice. Chie waited for her daughter to laugh. Instead, after a long pause, Naomi made it clear that she [[mean to:meant to]] marry him.",
      },
    ],
  },
  "06": {
    title: "How Franklin learned to write", sourceTitle: "Reading",
    stages: [
      {
        title: "Books and the printing trade",
        cue: "How did work in the printing shop give Franklin more to read?",
        passage: "As a boy, Franklin spent what little money he had on books. His modest [[lay out:outlay]] bought him hours of pleasure. Seeing how strongly he was [[inclination:inclined]] towards books, his father chose a trade that would suit him. At twelve he began an [[apprentice:apprenticeship]] in his brother’s printing shop. As he grew more [[proficiency:proficient]] at the work, he also met people in the book trade. Their willingness to lend him books made whole collections [[have access to:accessible]] to him.",
      },
      {
        title: "From verse to argument",
        cue: "What did Franklin learn about the limits of verbal skill?",
        passage: "Franklin had [[take a fancy to:taken a fancy to]] poetry and even printed and sold his own ballads. His father [[ridicule:ridiculed]] the verses, however, and Franklin later credited his skill in prose with [[advancement:advancing]] his career. His fondness for argument gave him plenty of practice. In a dispute with John Collins, neither boy would readily admit that the other had [[confute:confuted]] his argument. Only later did Franklin realize how [[disagreeable:disagreeably]] people could behave when they were determined to win every discussion.",
      },
      {
        title: "Feedback on his letters",
        cue: "What strengths and weaknesses did his father find in the letters?",
        passage: "In a debate about the education of women, Collins’s [[eloquent:eloquence]] sometimes seemed to outweigh the strength of his reasons. The two [[antagonist:antagonists]] continued their dispute by letter. When Franklin’s father found the correspondence, he [[remark:remarked]] on his son’s superior spelling and punctuation but declined to judge the debate itself. As a writer, Franklin had [[fall short in:fallen short in]] elegance and method. His prose also needed to be more [[perspicuity:perspicuous]] so that readers could follow the argument.",
      },
      {
        title: "Learning by reconstruction",
        cue: "How did Franklin use The Spectator to build his own writing skills?",
        passage: "To work on these weaknesses, Franklin made brief notes on essays in The Spectator. Days later he tried to reconstruct each essay from his [[recollect:recollection]] of its ideas. He also turned prose into verse because finding [[rhyme:rhyming]] words forced him to search for alternatives. To practise arranging ideas, he tried [[jumble:jumbling]] his notes and then restoring them to a logical order. Each comparison with the original suggested further [[amend:amendments]] to his draft. Occasionally he even improved a detail, which gave him hope that he might one day write [[tolerable:tolerably]] well.",
      },
    ],
  },
  "07": {
    title: "The price of living together", sourceTitle: "What We Gain or Lose in Cities",
    stages: [
      {
        title: "From small groups to cities",
        cue: "Why are the benefits of urban life tied to its costs?",
        passage: "For most of human history, a traveller would have encountered only a thin [[scatter:scattering]] of families and small bands across the landscape. Today, by contrast, many people live in [[density:densely]] populated cities. A single urban area may be [[inhabitant:inhabited]] by millions. Living so close together can be [[benefit:beneficial]] when neighbours cooperate to prevent disease, but what if that requires inspections inside every home? Residents may find themselves [[trade-off:trading off]] some personal freedom for better health.",
      },
      {
        title: "Freedom and shared rules",
        cue: "Why do residents accept rules that people elsewhere might resist?",
        passage: "In Singapore, close [[monitor:monitoring]] begins at home. Inspectors look for standing water where mosquitoes might breed, and the author describes plans for sensors to record how much water each household [[consumption:consumes]]. German cities also [[restriction:restrict]] individual choices, even specifying which roof tiles owners may use. The author imagines Americans [[bristle:bristling]] at such rules. In Los Angeles, by contrast, homeowners are [[permissible:permitted]] to build in almost any style, at the cost of a distinctive local character.",
      },
      {
        title: "History and social ties",
        cue: "How do older ways of living shape present choices?",
        passage: "Why do people accept such different bargains? The author looks to the cultural [[legacy:legacies]] of earlier ways of life. In China, farmers traditionally worked [[communal:communally]], whereas on the American frontier a household far from its neighbours had to aim for [[self-sufficient:self-sufficiency]]. History also shapes what people expect of their neighbours. In New Guinea, villagers who [[live out one's life:lived out their lives]] among familiar faces could count on support that newcomers to a city often missed. Surrounded by strangers, they could feel intensely [[isolation:isolated]].",
      },
      {
        title: "Belonging and privacy",
        cue: "What does the author ask city dwellers to weigh?",
        passage: "Yet the author cautions against [[romanticize:romanticizing]] village life. Someone whose every move is watched may feel [[suffocating:suffocated]] by the very ties that offer support. One of the author’s friends from New Guinea loved being [[anonymity:anonymous]] in an American city. She could read in a café without relatives interrupting her to ask for money. Even an opaque shopping bag offered a small freedom by keeping its contents [[conceal:concealed]] from others. How much security would make [[compromise:compromising]] on that privacy worthwhile?",
      },
    ],
  },
  "08": {
    title: "Food, power and context", sourceTitle: "The Guide to Being a Foodie Without Being Culturally Appropriative",
    stages: [
      {
        title: "Family food in the spotlight",
        cue: "What happens when familiar family food becomes a trend?",
        passage: "The author often watches cooking shows. What makes an ingredient stand out in a televised [[competitive:competition]]? The appeal of a dish to a television audience may lie in how [[exoticism:exotic]] it seems, even when the author grew up eating it. By [[make a spectacle out of:making a spectacle out of]] ingredients such as preserved eggs or stinky tofu, a show can invite viewers to treat a family meal as a curiosity. The author notices a similar problem when chefs say they have [[fusion:fused]] the flavours of Asia without naming the traditions they draw on. Whose food is being [[appropriation:appropriated]], and who gets credit for it?",
      },
      {
        title: "Power and representation",
        cue: "When does enjoying a dish become an exercise of power?",
        passage: "The imbalance matters when diners can enjoy the food while the people who cook it still face [[oppress:oppression]]. Admiration can slide into [[fetishize:fetishizing]] a dish, treating it as an object of fascination while ignoring the people behind it. The [[commercialize:commercialization]] of a recipe can then turn that fascination into profit. By [[reduce sth. to sth.:reducing]] an entire culture to what appears on a menu, writers make diverse communities seem [[homogenize:homogeneous]], as though everyone ate the same way.",
      },
      {
        title: "In search of the real thing",
        cue: "Why is it misleading to look for one pure version of a cuisine?",
        passage: "When diners ask whether a dish has been prepared [[authenticity:authentically]], whose standard are they using? What is [[perception:perceived]] as traditional by a visitor may surprise the cook. Often the visitor’s judgment [[stem from sth.:stems from]] an image formed long before the first bite. Such [[preconceived:preconceptions]] leave little room for history. The popularity of Spam in parts of Asia and the Pacific, for example, makes more sense once we consider the region’s [[colonization:colonial]] history.",
      },
      {
        title: "Who still has access?",
        cue: "What can happen when a community's food becomes a luxury product?",
        passage: "Who [[profit off:profits off]] a food once it becomes fashionable? The author points to tofu and tempeh, now familiar [[staple:staples]] in health food markets, and to coconut water sold as a luxury drink. In the case of quinoa, rising prices have made a local food [[be inaccessible to:inaccessible]] to some Bolivian communities. When a food market becomes [[gentrification:gentrified]], wealthier buyers can afford ingredients that local families can no longer buy. For those families, [[sustain:sustaining]] a culinary tradition becomes harder with every increase in price.",
      },
    ],
  },
  "09": {
    title: "The freedom to be a visitor", sourceTitle: "Stop Telling Me to Travel like a Local, Okay?",
    stages: [
      {
        title: "The travel slogan",
        cue: "What does “travel like a local” promise?",
        passage: "Visitors hoping to avoid looking like [[interloper:interlopers]] keep coming across the same advice. The phrase ‘travel like a local’ [[recur:recurs]] in guide after guide, and readers are [[directive:directed]] to places where residents supposedly eat and shop. The promise of insider knowledge is appealing, but there is a [[paradoxical myth:paradox]] at its heart. The very people tourists are told to imitate are usually not on holiday. Taken literally, the advice becomes almost [[farce:farcical]].",
      },
      {
        title: "Ordinary local life",
        cue: "How do residents spend their days?",
        passage: "To follow that advice, a visitor might begin with household [[chore:chores]] such as folding laundry and packing lunches. Next would come a crowded journey to work alongside other [[commute:commuters]]. The buildings tourists have stopped and [[gawk at:gawked at]] barely register with someone mentally planning a trip to the pharmacy. Residents may even save their money for short [[sojourn:sojourns]] of their own elsewhere. A visitor who [[stroll:strolls]] along the promenade at leisure is enjoying precisely the freedom that a working day rarely allows.",
      },
      {
        title: "What visitors can learn",
        cue: "Why can asking for help improve a trip?",
        passage: "Being [[ignorance:ignorant]] of local customs has its advantages, the writer admits. No amount of [[intuit:intuition]] could reliably tell a stranger where to find a particular shop. Some of her best experiences have [[arise from:arisen from]] asking for directions. In Kyoto, a question about ceramics led a particularly [[hospitality:hospitable]] couple to invite her home to learn how to repair broken pottery. Such kindness, she argues, should be accepted [[gratitude:gratefully]], without embarrassment.",
      },
      {
        title: "Paying attention at home",
        cue: "How can the pleasures of tourism change life at home?",
        passage: "Buying the right jacket in Copenhagen hardly guarantees that a visitor [[fit in:fits in]]. Observing what is [[custom:customary]] at a religious site, however, is a matter of respect. Back home, the writer suggests [[embrace:embracing]] the curiosity that makes a tourist want to explore. Think of the museum a resident might have visited in the hours they spent [[cruise:cruising]] through social media. Knowing that a landmark will still be there tomorrow can make even a curious person [[apathy:apathetic]] about going today.",
      },
    ],
  },
  "10": {
    title: "The river read twice", sourceTitle: "Two Ways of Seeing a River",
    stages: [
      {
        title: "Learning to read the water",
        cue: "What makes the river like a book for the pilot?",
        passage: "For an untrained passenger, reading the river is like trying to decipher a book in a [[dead language:dead language]]. A pilot, by contrast, becomes so [[absorbing:absorbed]] in its ever-changing story that he cannot put it down. Even a stretch of water he has [[perusal:perused]] a hundred times can tell him something new. Where a passenger sees only a slightly [[dimple:dimpled]] surface, the pilot may read a warning of a submerged wreck. To him, that tiny mark stands out as sharply as a word printed in [[italicize:italics]].",
      },
      {
        title: "The earlier vision",
        cue: "What did Twain notice before learning to pilot a boat?",
        passage: "Only after [[acquisition:acquiring]] a pilot’s skills did Twain realize what he had lost. He remembered a sunset from his early days on the river. Across a broad [[expansive:expanse]] of water, the light turned the surface blood-red. Farther away it [[tint:tinted]] the water gold, so that a solitary black log floated [[conspicuous:conspicuously]] against the brightness. The whole scene held him motionless, as if he had been [[bewitch:bewitched]].",
      },
      {
        title: "The same scene read for danger",
        cue: "How does knowledge change the meaning of the details?",
        passage: "Reading the scene again as a pilot, Twain sees hazards everywhere. Slanting marks warn of dangerous [[reef:reefs]], while tumbling rings suggest that a sandbar is breaking up and the [[channel:channel]] is changing course. Lines and circles on smooth water tell him that one stretch is [[shoal up:shoaling up]] dangerously. In the shadow of the forest, a thin silver [[streak:streak]] marks a disturbance above a new [[snag:snag]], a submerged tree that could tear into a passing steamboat.",
      },
      {
        title: "The cost of knowing",
        cue: "Why does the pilot compare himself with a doctor?",
        passage: "Once every mark on the river carried a warning, much of the [[romantic:romance]] of the scene was gone. Twain wondered whether doctors paid a similar price. Where an admirer saw a lovely [[flushed:flush]] on a woman’s cheek, a physician might suspect disease. Even the most [[trifle:trifling]] details could take on alarming significance. To the trained eye, her features might seem [[sow thick with:sown thick with]] signs of hidden [[decay:decay]]. Could the doctor still see her beauty?",
      },
    ],
  },
};

const marker = /\[\[([^:\]]+):([^\]]+)\]\]/g;

function splitAtGaps(text: string, gaps: ClozeGap[]) {
  const parts: string[] = [];
  let cursor = 0;
  for (const match of text.matchAll(marker)) {
    parts.push(text.slice(cursor, match.index));
    gaps.push({ root: match[1], answer: match[2] });
    cursor = match.index + match[0].length;
  }
  parts.push(text.slice(cursor));
  return parts;
}

export const articleClozeExercises: Record<string, ClozeExercise> = Object.fromEntries(
  Object.entries(draft).map(([articleId, item]) => {
    const gaps: ClozeGap[] = [];
    const stages: ClozeStage[] = item.stages.map(stage => {
      const { title, cue } = stage;
      const parts = splitAtGaps(stage.passage, gaps);
      if (parts.length !== 6) {
        throw new Error(`Invalid cloze stage: ${articleId} / ${title}`);
      }
      return { title, cue, parts };
    });
    return [articleId, { title: item.title, sourceTitle: item.sourceTitle, instructions: item.instructions, gaps, stages }];
  }),
);
