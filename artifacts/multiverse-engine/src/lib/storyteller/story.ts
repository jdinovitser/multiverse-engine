import type { Possibility } from '@/lib/engine';

export interface StoryChapter { id:string; title:string; text:string }
export interface Story { id:string; title:string; subtitle:string; chapters:StoryChapter[]; totalCharacters:number }
export interface SpeechChunk { text:string; chapterIndex:number; start:number; end:number }
const clean=(text:string|undefined)=>text?.replace(/\s+/g,' ').trim()??'';
const sentence=(text:string)=>!text||/[.!?…]["']?$/.test(text)?text:`${text}.`;

/** Arrange existing content, without a model request or new claims about the world. */
export function buildStory(p:Possibility):Story {
  const used=new Set<string>();
  const paragraph=(values:(string|undefined)[])=>values.map(clean).filter(t=>{
    if(!t||used.has(t))return false;used.add(t);return true;
  }).map(sentence).join(' ');
  const premise=clean(p.originalInput);
  const lead=/^(what if|imagine|suppose|could|would)\b/i.test(premise)?premise:premise?`It begins with ${premise}`:'';
  const opening=paragraph([lead,p.subtitle]);
  const discovery=paragraph([`Welcome to ${p.title}`,p.description,p.changed]);
  const experience=paragraph(['Step inside',p.dailyLife,p.environment,p.relationships,p.culture,p.technology,p.economy,p.society]);
  const turns=['Look a little closer','There is another side to this world','And then, something shifts'];
  const unexpected=paragraph([turns[Math.abs(p.seed)%turns.length],p.twist,...p.features.slice(0,3)]);
  const possibility=paragraph([...p.questions.slice(0,2),p.decisions[0]]);
  const chapters=[
    {id:'opening',title:'The Opening',text:opening},
    {id:'discovery',title:'The Discovery',text:discovery},
    {id:'experience',title:'The Experience',text:experience},
    {id:'unexpected',title:'The Unexpected',text:unexpected},
    {id:'possibility',title:'The Possibility',text:possibility},
  ].filter(c=>c.text);
  return {id:p.id,title:p.title,subtitle:p.subtitle,chapters,totalCharacters:chapters.reduce((sum,c)=>sum+c.text.length,0)};
}

/** Bounded chunks keep long browser utterances from silently stalling.
 * Offsets point at the real transcript, not estimated time or word counts.
 */
export function chunkStory(story:Story,maxLength=200):SpeechChunk[]{
  if(maxLength<20)throw new Error('Speech chunks must allow at least 20 characters.');
  const chunks:SpeechChunk[]=[];
  let chapterOffset=0;
  for(let chapterIndex=0;chapterIndex<story.chapters.length;chapterIndex++){
    const text=story.chapters[chapterIndex]!.text;
    let start=0;
    while(start<text.length){
      while(/\s/.test(text[start]??'')&&start<text.length)start++;
      if(start>=text.length)break;
      let end=Math.min(start+maxLength,text.length);
      if(end<text.length){
        const slice=text.slice(start,end);
        const sentences=[...slice.matchAll(/[.!?;:](?:["']?)(?=\s)/g)];
        const boundary=sentences.at(-1);
        if(boundary&&boundary.index>=maxLength*0.35)end=start+boundary.index+boundary[0].length;
        else{
          const space=slice.lastIndexOf(' ');
          if(space>=maxLength*0.35)end=start+space;
        }
      }
      const spoken=text.slice(start,end).trimEnd();
      if(spoken)chunks.push({text:spoken,chapterIndex,start:chapterOffset+start,end:chapterOffset+start+spoken.length});
      start=end;
    }
    chapterOffset+=text.length;
  }
  return chunks;
}
