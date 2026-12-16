import {readingFor} from "./CopReading";
import {wordCardFor} from "./CopWordCard";
import lessons from "./readingLessons.json";
import dictionaries from "./readingWords.json";
import contexts from "./readingContexts.json";
import { necklaceStoryParagraphs as necklace } from "./necklaceStoryText";
import { fatStoryParagraphs as fat } from "./fatStoryText";
import { afterTwentyStoryParagraphs as afterTwenty } from "./afterTwentyStoryText";
import { lastLeafStoryParagraphs as lastLeaf } from "./lastLeafStoryText";
import { flowersStoryParagraphs as flowers } from "./flowersStoryText";
import { eggStoryParagraphs as egg } from "./eggStoryText";
import { daysWaitStoryParagraphs as daysWait } from "./daysWaitStoryText";
import { veryShortStoryParagraphs as veryShort } from "./veryShortStoryText";
import { storyHourStoryParagraphs as storyHour } from "./storyHourStoryText";
import { triflesStoryParagraphs as trifles } from "./triflesStoryText";
const stories={"necklace":necklace,"fat":fat,"after-twenty":afterTwenty,"last-leaf":lastLeaf,"flowers":flowers,"egg":egg,"days-wait":daysWait,"short-story":veryShort,"story-hour":storyHour,"trifles":trifles};
export const extendedLessons: Record<string,ReturnType<typeof readingFor>> = {};
for(const slug of Object.keys(stories) as (keyof typeof stories)[]){
  const id=slug==="fat"?"fat":"reading-"+slug;
  const story=stories[slug];
  const lesson=lessons[slug] as unknown as Parameters<typeof readingFor>[2];
  extendedLessons["reading-"+slug]=readingFor(id,story,lesson,wordCardFor(story,dictionaries[slug],contexts[slug]),lessons[slug].inquiry);
}
