import {earlyAutumnStoryParagraphs as story} from "./earlyAutumnStoryText";
import {wordCardFor} from "./CopWordCard";
import words from "./autumnWords.json";
import contexts from "./autumnContexts.json";
export {story};
export const WordCard=wordCardFor(story,words,contexts);
export const inquiry="How can two people exchange so many words and still miss each other?";
function anchor(n:number,quote:string){
 const text=story[n-1],start=text.indexOf(quote);
 if(start<0||start!==text.lastIndexOf(quote))throw Error("Check Early Autumn "+n+" "+quote);
 return {n,quote,start,end:start+quote.length};
}
function note(n:number,q:string,readings:Record<string,string>,notable=false){return {...anchor(n,q),readings,notable}}
export const passages=[
note(1,"When Bill was very young",{"Point of view":"Bill supplies the clock for a past shared by two people. In §18 Mary still measures her age against his."}),
note(1,"walking, talking together",{Parallelism:"Matching participles make movement and talk sound effortless together. In §29 movement prevents talk.",Alliteration:"The paired t sounds in ‘talking together’ draw the two activities into a single remembered rhythm."}),
note(1,"something not very important",{Understatement:"A vague pronoun and a mild negative minimize a cause that changes two lives. We never learn enough to assign blame."}),
note(1,"come between them",{Metaphor:"A disagreement occupies physical space. Strangers will literally fill that space in §29.",Foreshadowing:"Remember this wording when people come between them. The obstacle changes but the separation repeats."},true),
note(1,"she thought she loved",{Focalization:"‘Thought’ admits doubt into the account of her marriage without proving that she never loved him."}),
note(1,"bitter about women",{Characterization:"The leap from one quarrel to ‘women’ suggests how far Bill generalized his hurt."}),
note(2,"Yesterday",{Structure:"One time marker takes us from years of compressed history into a single scene. The narrator looks back even on the reunion."}),
note(3,"Bill Walker",{Dialogue:"Her first words give his whole name. The last word she cannot share with him is also a name."}),
note(4,"to him she looked so old",{Focalization:"‘To him’ locates age in Bill’s perception. It is not an objective report about Mary."}),
note(5,"Where did you come from?",{Dialogue:"A question about arrival follows her name. He responds to surprise before he speaks of feeling."}),
note(6,"Unconsciously",{Characterization:"Her body moves before she can decide how formal the meeting should be."}),
note(6,"she lifted her face as though wanting a kiss, but he held out his hand",{Contrast:"Her raised face and his extended hand offer incompatible greetings. ‘As though’ leaves her intention open.",Foreshadowing:"The same hand will be offered at parting in §26. The reunion begins with the gesture that will end it."},true),
note(6,"She took it.",{Syntax:"Three short words settle the physical negotiation on Bill’s terms."}),
note(7,"I live in New York now",{Dialogue:"The city answers a question about place but gives no way to find her. Compare the missing address in §29."}),
note(8,"smiling politely",{Characterization:"The adverb makes the smile a social act. Its warmth cannot be assumed."}),
note(8,"a little frown came quickly between his eyes",{Imagery:"A small movement disturbs the polite smile without explaining why.",Echo:"‘Between’ returns from §1, this time as a crease that Mary might read."}),
note(9,"Always wondered",{Syntax:"Omitting ‘I’ makes a continuing interest sound casual. ‘Always’ stretches beyond the brief encounter."}),
note(10,"Nice firm, way downtown.",{Register:"Clipped phrases and informal ‘way’ turn a career into a quick social update."}),
note(11,"Married yet?",{Dialogue:"The question moves straight from career to intimacy. ‘Yet’ suggests a timetable for adult life."}),
note(12,"Sure. Two kids.",{Syntax:"The second fragment answers more than she asked. Bill can compress his family into two words."}),
note(13,"Oh",{Echo:"Bill’s ‘Oh’ in §8 had a smile and a frown. Here the reader receives no stage direction to settle Mary’s reaction."}),
note(14,"People they didn't know.",{Repetition:"The crowd is named twice, first by size, then by unfamiliarity. The same phrase returns in §29.",Foreshadowing:"The strangers passing now will eventually block the view of Bill."}),
note(14,"Nearly sunset. Cold.",{Imagery:"The scene contracts from fading light to a bodily sensation.",Syntax:"The last sentence is a single adjective. Its abrupt stop gives the exchange a chill without naming an emotion."},true),
note(15,"And your husband?",{Dialogue:"Bill mirrors her inquiry but assumes a husband. Nothing here says how much he knows about her marriage."}),
note(16,"We have three children.",{Contrast:"She supplies a number to match his two. Only the ending reveals what the count leaves out."}),
note(16,"I work in the bursar's office at Columbia.",{Characterization:"A precise job location replaces an answer about her husband. Public facts are easier to exchange than private histories."}),
note(17,"(he wanted to say old)",{"Dramatic Irony":"We are given the word Bill withholds. Mary senses the hesitation, but only the reader is told his exact thought.",Syntax:"The parenthesis inserts private speech between the broken halves of a public compliment."},true),
note(18,"She understood.",{Understatement:"The narrator gives the fact of understanding in two words but leaves the pain to emerge through what follows."}),
note(18,"desperately reaching back into the past",{Metaphor:"Time becomes a space into which a hand could reach. The handshake in §6 offered contact without recovery."},true),
note(18,"Now she was not young at all. Bill was still young.",{Contrast:"‘Now’ measures loss for Mary while ‘still’ grants Bill continuity.",Focalization:"The unequal ageing belongs to the perspective we enter with Mary. Neither age is stated."}),
note(19,"Central Park West",{Foreshadowing:"An impressive street name can sound like an address. The ending exposes how much information is missing."}),
note(19,"sometime",{Dialogue:"The invitation leaves the date open. An indefinite time can express either tact or genuine hope."}),
note(20,"some night. Any night.",{Repetition:"The second ‘night’ sounds more generous yet supplies no firmer arrangement."}),
note(20,"Lucille and I'd love to have you.",{Contrast:"The opening ‘they’ meant Bill and Mary. Bill now speaks as part of a different couple."}),
note(21,"The leaves fell slowly from the trees in the Square. Fell without wind.",{Repetition:"Restarting with ‘Fell’ holds our attention on the descent.",Imagery:"The absence of wind makes the movement seem inevitable. Time requires no dramatic intervention.",Alliteration:"‘Fell’ and ‘from’ share a soft initial breath before ‘Fell’ returns."},true),
note(21,"Autumn dusk.",{Symbolism:"Season and hour register decline on two scales. The title’s ‘Early’ leaves us asking whose autumn has begun."}),
note(21,"She felt a little sick.",{Understatement:"‘A little’ restrains the admission of physical discomfort after the desperate reach in §18."}),
note(22,"We'd love it",{Echo:"Mary returns Bill’s ‘love’ as a formula for accepting dinner. The word once described the two of them."}),
note(23,"He grinned.",{Contrast:"His visible pleasure in his children follows her private nausea. We cannot assume he has noticed it."}),
note(24,"Suddenly",{Structure:"The first abrupt change illuminates the avenue. The second ‘Suddenly’ in §28 releases a cry."}),
note(24,"chains of misty brilliance in the blue air",{Metaphor:"Rows of lights become linked chains at the moment when the human connection is weakening.",Imagery:"Mist softens the brilliance, anticipating the uncertain outlines in §27.",Alliteration:"The b sounds bind ‘brilliance’ to ‘blue’ across the phrase."},true),
note(25,"There's my bus",{Plot:"A timetable replaces the vague ‘sometime’. The meeting now has an external deadline."}),
note(26,"He held out his hand",{Repetition:"Bill repeats the opening gesture. The same movement can now mean goodbye without ambiguity."}),
note(27,"When . . .",{Aposiopesis:"The missing end might have fixed a time to meet. Even the question remains unspoken."},true),
note(27,"blurred, twinkled, blurred",{Repetition:"The returning verb encloses a moment of clarity.",Focalization:"We see the light lose focus with Mary. Tears are plausible but never explicitly named.",Asyndeton:"The verbs touch without conjunctions, making the visual shifts immediate."},true),
note(27,"Afraid it would be impossible to utter a word.",{Echo:"‘Afraid’ starts again outside the preceding sentence. A broken sentence enacts the difficulty of speech."}),
note(28,"Suddenly she shrieked very loudly", {Contrast:"Her fear of producing even one word gives way to a cry. Volume arrives too late to ensure contact."}),
note(28,"But the bus door had closed.",{Syntax:"The past perfect puts the barrier in place before the cry can do its work. We are not told whether Bill heard."}),
note(29,"People came between them outside, people crossing the street, people they didn't know.",{Repetition:"Three occurrences of ‘people’ crowd the sentence until the former lovers disappear from its grammar.",Echo:"The indefinite ‘something’ in §1 has become a visible crowd."},true),
note(29,"Space and people.",{Syntax:"The verbless fragment reduces a whole history to two obstacles."}),
note(29,"remembered she had forgotten",{Paradox:"Memory delivers its information precisely when it is no longer useful.","Situational Irony":"Two invitations have created the expectation of a visit. Neither person has secured the means of arranging one."}),
note(29,"her youngest boy was named Bill, too.",{Structure:"The final item changes the weight of the list from practical omissions to private feeling.",Echo:"The last name recalls the first name of the story. The echo invites a connection without proving why she chose it."},true)
];
function lens(name:string,title:string,definition:string,n:number,q:string,reading:string,question:string){
 return {name,title,definition,...anchor(n,q),reading,question};
}
export const lenses=[
lens("Setting","A public reunion","Setting locates a scene in place, time and social surroundings.",14,"Nearly sunset. Cold.","The park leaves the two exposed to strangers and to a narrowing interval of daylight.","Would a private room remove the distance between them?"),
lens("Characterization","Two greetings","Indirect characterization lets readers infer feeling from behaviour.",6,"She took it.","Mary adapts to the hand Bill offers. Her cooperation tells us little about her satisfaction.","Which gesture would be hardest for an observer to interpret?"),
lens("Plot","Years in five sentences","Plot controls the order and duration of events.",1,"something not very important","The cause of separation occupies less space than the pause in a compliment. The result matters more than the quarrel.","Why withhold the subject of the disagreement?"),
lens("Point of view","A thought in brackets","Focalization concerns whose perceptions guide us.",17,"he wanted to say old","We briefly know Bill’s thought. The closing scene instead gives us Mary’s changing vision and memory.","What does Bill know about Mary’s last thought?"),
lens("Symbolism","Two clocks","A symbol lets a concrete detail suggest a wider meaning.",21,"Autumn dusk.","Both the season and the hour are turning. The title calls autumn early, qualifying the sense of finality.","Does the light in §24 interrupt or intensify this pattern?"),
lens("Theme","A visit without an address","A theme is a recurring question or insight developed by a work.",29,"she had forgotten to give him her address","The warmth of an invitation does not ensure a future meeting. Speech has to become action before the bus leaves.","Which omission matters most to a reader, and which to Mary?")
];
function ask(level:string,n:number,q:string,prompt:string,answer:number,...pairs:[string,string][]){
 const options=pairs.map(p=>p[0]) as [string,string,string,string];
 const reasons=pairs.map(p=>p[1]) as [string,string,string,string];
 return {level,prompt,answer,options,reasons,evidence:[anchor(n,q)]};
}
export const quiz=[
ask("Locate",6,"he held out his hand","How does Bill respond when Mary raises her face?",2,
["He lifts his own face.","Mary makes this movement."],["He steps away.","His earlier departure belongs to the backstory."],["He offers his hand.","Mary then takes the offered hand."],["He gives her a kiss.","The kiss is a possibility suggested by her posture."]),
ask("Locate",19,"Central Park West","What detail does Mary actually supply about her home?",1,
["A building number","No number is given."],["A street name","She names Central Park West."],["A meeting date","‘Sometime’ gives no date."],["A street corner","The square is where they meet."]),
ask("Explain",20,"some night. Any night.","What changes when Bill adds ‘Any night’?",3,
["He chooses tonight.","No specific night is named."],["He withdraws the offer.","He goes on to mention Lucille as a host."],["He excludes her husband.","He explicitly includes him."],["He widens the offer without fixing a date.","The range expands but no arrangement follows."]),
ask("Infer",17,"(he wanted to say old)","Why is ‘well’ an uneasy compliment?",0,
["It replaces an observation Bill withholds.","The parenthesis supplies the alternative."],["He is discussing Mary’s illness.","She feels sick later and does not tell him."],["It confirms he still cannot identify her.","He has already called her Mary."],["He mistakes her for Lucille.","Lucille appears as his proposed co-host."]),
ask("Infer",27,"When . . .","Which completion would most directly address the weakness in the invitations?",2,
["When did you leave Ohio?","That concerns their past."],["When did you become a lawyer?","A career date would not arrange a meeting."],["When shall we meet?","A specific date would turn courtesy into a plan. This is a possible completion only."],["When does my bus leave?","The bus is already about to go."]),
ask("Analyze",29,"People came between them outside","How does the crowd transform the opening disagreement?",1,
["It identifies who caused the quarrel.","No specific stranger is identified."],["It makes an earlier figurative separation visible.","Compare ‘come between them’ in the opening with the blocked sightline here."],["It gives Bill a chance to explain the past.","The focus stays with Mary."],["It reunites the couple in a shared activity.","Only strangers are described crossing."]),
ask("Analyze",27,"blurred, twinkled, blurred","What would ‘the lights faded’ lose?",3,
["The time of day","Sunset has already been established."],["The exact cause of Mary’s tears","The text never confirms tears."],["Bill’s description of the avenue","Bill is not describing it."],["A flash of clarity between two losses of focus","The repeated verb brackets ‘twinkled’."]),
ask("Evaluate",29,"her youngest boy was named Bill, too.","Which interpretation best respects the limits of the ending?",0,
["The name gives their past a possible place in her present.","The echo is placed last without explaining her motive."],["The name establishes that Bill knew about the child.","Mary remembers failing to tell him."],["Mary chose the name to arrange a reunion.","The encounter happens by chance."],["The name makes the lost addresses irrelevant.","The emotional disclosure does not solve the practical obstacle."])
];
