export * from './types';
export { whatIfStrategy, makeItWeirdStrategy } from './strategies';
export { categories } from './knowledge';
export * from './storage';
export { defineStrategy, runStrategy, createStrategyRegistry, StrategyError } from './core';
export * from './graph';
export * from './pipeline';
export * from './persistence';
export * from './session-graph';
export type { StrategyDefinition, StrategyContext, StrategyRegistry, StrategyRun, StrategyErrorCode, RunOptions, Validation } from './core';
import type { BranchRequest, CombineRequest, ComparisonResult, EngineContext, EngineInput, ExplorationSession, GenerationStrategy, MutationRequest, Possibility, PossibilitySet } from './types';
import { creativeDomains, worlds } from './knowledge';
import { hash, pick, random } from './random';
import { whatIfStrategy, makeItWeirdStrategy } from './strategies';
import { createStrategyRegistry, defineStrategy, invalid, runStrategy, valid, type StrategyDefinition, type StrategyRegistry } from './core';
import { combineWeirdIdeas, hasObjectIdeas, varyWeirdIdea } from './weird-ideas';

export function normalizeInput(text:string):string { return text.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim(); }
export function validateInput(text:string,mode?:EngineInput['mode']):{valid:boolean;error?:string} {
  const clean=normalizeInput(text);
  const minimum=mode==='make-it-weird'?3:5;
  if(clean.length<minimum)return {valid:false,error:mode==='make-it-weird'?'Name an everyday object using at least 3 characters, such as “mug” or “pen”.':'Give this possibility a little more detail—at least 5 characters.'};
  if(clean.length>500)return {valid:false,error:'Keep your starting idea under 500 characters.'};
  if(!/\p{L}/u.test(clean))return {valid:false,error:'Include a few words so the engine has an idea to work with.'};
  return {valid:true};
}
export function processContext(input:EngineInput):EngineContext {
  const stop=new Set(['what','if','the','a','an','and','is','are','was','were','could','would','should','never','how','to','of','it','that','had','have','make','create','design','plan']);
  const keywords=[...new Set(normalizeInput(input.text).toLowerCase().match(/\p{L}[\p{L}'-]*/gu)??[])].filter(w=>w.length>2&&!stop.has(w)).slice(0,12);
  const domains=input.mode==='what-if'?worlds:creativeDomains;
  return {keywords,classification:domains.find(d=>d.match.test(input.text))?.key??(input.mode==='make-it-weird'&&hasObjectIdeas(input.text)?'object':'unmapped'),constraints:(input.constraints??[]).map(normalizeInput).filter(Boolean).slice(0,10),ancestors:[],decisions:[]};
}
function tokens(p:Possibility):Set<string> { return new Set(`${p.description} ${p.changed} ${p.features.join(' ')}`.toLowerCase().match(/\p{L}+/gu)??[]); }
export function calculateDiversity(possibilities:Possibility[]):number {
  if(possibilities.length<2)return 0;
  let total=0,pairs=0;
  for(let i=0;i<possibilities.length;i++)for(let j=i+1;j<possibilities.length;j++){
    const a=tokens(possibilities[i]!),b=tokens(possibilities[j]!);
    const intersection=[...a].filter(t=>b.has(t)).length;
    total+=1-intersection/new Set([...a,...b]).size;pairs++;
  }
  return Math.round(total/pairs*100);
}
export function calculateSurprise(value:Possibility|Possibility[]):number {
  const items=Array.isArray(value)?value:[value];
  if(!items.length)return 0;
  return Math.round(items.reduce((sum,p)=>sum+p.score.surprise,0)/items.length);
}
export function validateResult(p:Possibility):boolean {
  return ['id','title','description','changed','dailyLife','society','twist'].every(k=>typeof p[k as keyof Possibility]==='string'&&String(p[k as keyof Possibility]).length>0)&&p.features.length>=3;
}
const UNMAPPED_NOTICE:Record<EngineInput['mode'],string>={
  'make-it-weird':'These ideas use simple object-based templates, not AI. For more specific results, try an umbrella, a mug, a houseplant or a printer.',
  'what-if':'This topic is outside the curated knowledge library. These are broad speculative frameworks based on your premise, not a detailed simulation or factual prediction.'
};
/**
 * Adapts a legacy mode strategy to the generic core contract. Normalization,
 * validation order, error messages, seed derivation and result shape are the
 * ones generatePossibilities always had, so fixed-seed output is unchanged.
 */
function builtInStrategy(mode:EngineInput['mode'],strategy:GenerationStrategy):StrategyDefinition<EngineInput,PossibilitySet> {
  return defineStrategy<EngineInput,PossibilitySet>({
    id:mode,
    parseInput(raw) {
      const candidate=(raw&&typeof raw==='object'?raw:{}) as Partial<EngineInput>;
      const input={...candidate,text:normalizeInput(typeof candidate.text==='string'?candidate.text:'')} as EngineInput;
      const validation=validateInput(input.text,input.mode);
      if(!validation.valid)return invalid(validation.error!);
      if(input.mode!==mode)return invalid('Choose an experience before generating.');
      if(input.weirdness!==undefined&&![1,2,3].includes(input.weirdness))return invalid('Choose one of the three weirdness levels.');
      return valid(input);
    },
    deriveSeed(input) {
      const {constraints}=processContext(input);
      return Number.isFinite(input.seed)?input.seed!>>>0:hash(`${input.text.toLowerCase()}:${input.mode}:${input.weirdness??2}:${constraints.join('|')}`);
    },
    generate(input,{seed}) {
      const context=processContext(input);
      return {possibilities:strategy.generate(input,context,seed),seed,diversity:0,surprise:0,classification:context.classification,keywords:context.keywords};
    },
    validateOutput:set=>set.possibilities.length===3&&set.possibilities.every(validateResult)?null:'The engine could not construct a complete possibility set. Try a more specific premise.',
    finalize({possibilities,seed,classification,keywords},_context,input) {
      const diversity=calculateDiversity(possibilities);
      possibilities.forEach(p=>p.score.diversity=diversity);
      return {possibilities,seed,diversity,surprise:calculateSurprise(possibilities),classification,keywords,...(classification==='unmapped'?{notice:UNMAPPED_NOTICE[input.mode]}:{})};
    }
  });
}
/** The two shipped strategies, keyed by their persisted mode value. */
export const builtInStrategies:Readonly<Record<EngineInput['mode'],StrategyDefinition<EngineInput,PossibilitySet>>>=Object.freeze({
  'what-if':builtInStrategy('what-if',whatIfStrategy),
  'make-it-weird':builtInStrategy('make-it-weird',makeItWeirdStrategy)
});
/** A registry holding the two shipped strategies. Applications may register more. */
export function createBuiltInRegistry():StrategyRegistry {
  return createStrategyRegistry([builtInStrategies['what-if'],builtInStrategies['make-it-weird']]);
}
export function generatePossibilities(raw:EngineInput):PossibilitySet {
  const strategy=raw?.mode==='what-if'?builtInStrategies['what-if']:raw?.mode==='make-it-weird'?builtInStrategies['make-it-weird']:undefined;
  if(!strategy){
    const validation=validateInput(normalizeInput(typeof raw?.text==='string'?raw.text:''),raw?.mode);
    throw new Error(validation.valid?'Choose an experience before generating.':validation.error);
  }
  return runStrategy(strategy,raw).output;
}
const categoryFields:Record<string,keyof Possibility>={'everyday life':'dailyLife','daily life':'dailyLife',dailylife:'dailyLife',society:'society',politics:'society',technology:'technology',science:'technology',culture:'culture',economy:'economy',relationships:'relationships',environment:'environment',twist:'twist',unexpected:'twist','unexpected consequences':'twist'};
export function branchFromPossibility({possibility:p,category,decision,seed:requested}:BranchRequest):Possibility {
  const seed=requested??hash(`${p.id}:${category}:${decision??''}`);
  const rng=random(seed);
  const key=categoryFields[category.toLowerCase()]??'changed';
  const source=String(p[key]);
  const events:Record<string,string[]>={
    dailyLife:['A family tries the new rules for thirty days and publishes what actually changed.','A neighborhood establishes a shared daily ritual that spreads faster than official policy.','A school discovers children have already invented a better way to organize the day.'],
    society:['A citizens assembly demands the right to reverse the policy after one year.','A neighboring community refuses the arrangement, forcing a negotiation about shared resources.','The first generation raised under these rules asks who was left out of the original agreement.'],
    technology:['An inexpensive repairable prototype challenges the dominant infrastructure.','A failure during a public celebration reveals how dependent the community has become on one system.','A young inventor publishes an open design that anyone can reproduce with local materials.'],
    culture:['A neighborhood ritual becomes a national tradition, losing some of its original meaning.','A traveling artist asks residents to tell the story from the perspective of someone who disagrees.','An old festival is revived with a completely new purpose.'],
    economy:['A cooperative proposes sharing the gains with the people doing the least visible work.','An informal exchange network grows where the official system has failed.','A shortage forces the community to decide which promises matter most.'],
    relationships:['Two families on opposite sides of the new divide must cooperate to solve a shared problem.','A public disagreement reveals an assumption that nobody had thought to question.','A friendship survives by inventing a rule the larger society has refused to consider.'],
    environment:['A local ecological survey uncovers a cost excluded from the original decision.','A restoration experiment produces unexpected benefits across the surrounding region.','A seasonal shift makes the community rethink its apparently permanent infrastructure.'],
    twist:['The supposed side effect turns out to be the cause of a much larger change.','An overlooked resident discovers a use for the new system that its designers never intended.','Evidence from another town contradicts the story everyone has been telling.'],
    changed:['A small community tests a different response to the same premise.','A new generation questions the original settlement.','A local experiment succeeds for reasons its founders did not anticipate.']
  };
  const event=pick(events[key]??events.changed!,rng);
  const response=decision?`You chose: ${decision}. The community commits people and resources to that choice. The immediate gain is greater agency for its supporters; the trade-off is delaying other urgent needs. A public review will judge whether those costs are fairly shared.`:'Rather than accepting the first arrangement, residents open a small, reversible experiment.';
  const title=`${category}: ${pick(['The First Experiment','A Different Agreement','The Turning Point','The Unplanned Discovery'],rng)}`;
  const next={...p,id:`b-${hash(`${p.id}:${seed}:${category}:${decision}`).toString(36)}`,seed,title,subtitle:`A new branch of ${p.title}`,description:`${source}\n\n${event}\n\n${response}`,changed:decision?`${p.changed}\n\nNew decision: ${decision}.`:p.changed,parentIds:[p.id],operation:decision?`Decision: ${decision}`:`Explore ${category}`,features:[event,response,...p.features.slice(0,2)],twist:pick(['The first beneficiaries are not the people who proposed the plan.','A modest local compromise becomes a model for another region.','The evidence forces both sides to revise an assumption.'],rng),score:{...p.score,surprise:Math.min(100,p.score.surprise+3)}};
  if(typeof next[key]==='string')(next as unknown as Record<string,unknown>)[key]=`${source}\n\n${event} ${response}`;
  next.questions=[`Who benefits from this ${category.toLowerCase()} experiment?`,`What would make the community reverse its decision?`,`What happens one generation later?`];
  next.decisions=['Expand the experiment to everyone','Keep it small and collect evidence','Let dissenting communities try an alternative'];
  return next;
}
export function mutatePossibility({possibility:p,operation,seed:requested}:MutationRequest):Possibility {
  const seed=requested??hash(`${p.id}:${operation}`),rng=random(seed),op=operation.toLowerCase().replace(/[-_]/g,' ');
  if(p.mode==='make-it-weird')return varyWeirdIdea(p,operation,seed);
  let title='',change='',practical=false;
  if(/practical|ground|realistic/.test(op)){title='The Possible Prototype';change=`Translate “${p.title}” into a one-day pilot for eight volunteers at an existing venue. Replace impossible mechanics with paper props, an actor-host, and clearly labeled fiction. Test one central interaction: ${p.features[0]}. Gather feedback before adding anything else.`;practical=true;}
  else if(/character/.test(op)){const character=pick(['a meticulous archivist who has lost their own past','a retired detective who believes every object deserves a witness','an overly honest apprentice who explains all the wrong things'],rng);title='An Uninvited Collaborator';change=`Introduce ${character}. They control an essential clue in “${p.title},” but will only share it when participants challenge one of the original rules. Their agenda changes the ending instead of merely decorating the story.`;}
  else if(/flip|reverse/.test(op)){title='The Other Side of the Idea';change=`Reverse the central power relationship in “${p.title}.” The visitors become the hosts, the supposed experts ask for help, and success means giving away the thing everyone arrived to obtain. Keep ${p.features[0]}, but let the audience decide its purpose.`;}
  else if(/world|setting|futuris/.test(op)){title='A Change of World';change=`Move “${p.title}” to ${pick(['a floating neighborhood rebuilding after a storm','a distant-future settlement with no concept of ownership','a mountain village that receives visitors only once a year'],rng)}. The original mechanism—${p.features[1]}—must now solve a local problem rather than entertain an audience.`;}
  else if(/twist/.test(op)){title='The Hidden Second Purpose';change=`Halfway through “${p.title},” reveal that ${pick(['the instructions were written by the next group of visitors','the final prize is a responsibility rather than an object','the apparent competition is secretly a collective rescue mission'],rng)}. Earlier choices determine which ending becomes possible.`;}
  else if(/emotion/.test(op)){title='Something Worth Keeping';change=`Center “${p.title}” on an object that represents a goodbye. Participants decide whether to preserve it, transform it, or pass it on. Retain ${p.features[0]}, but measure success by the connection it creates, not spectacle.`;}
  else if(/dark/.test(op)){title='After the Lights Go Out';change=`In “${p.title},” the rules were created to protect a secret. Every benefit requires a small sacrifice, and participants must choose which comfortable assumption to abandon. Offer a clear non-frightening path and keep all stakes fictional.`;}
  else if(/ambitio/.test(op)){title='The Citywide Experiment';change=`Expand “${p.title}” into a network of neighborhood chapters. Each chapter contributes one part of ${p.features[0]}; none can finish alone. Build an explicit handoff so strangers can collaborate without meeting.`;}
  else if(/funn/.test(op)){title='A Perfectly Reasonable Disaster';change=`Give “${p.title}” an extremely serious complaints department for absurd problems. A visitor-appointed inspector must resolve ${pick(['a staircase refusing to go up','an apology sent to the wrong century','a cloud demanding a refund'],rng)} using ${p.features[0]}. The solution changes the finale.`;}
  else if(/strang|unhing/.test(op)){title='Beyond the Last Sensible Rule';change=`In “${p.title},” ${pick(['the venue becomes a participant and elects a spokesperson','every finished task creates a smaller version of the entire experience','cause and effect take turns arriving first'],rng)}. To succeed, visitors must reinterpret ${p.features[0]} without losing the original goal: ${p.originalInput}.`;}
  else {title=pick(['The Impossible Exchange','The Accidental Society','The Unexpected Assignment'],rng);change=`Replace the central mechanism of “${p.title}” with ${pick(['a trade in unfinished promises','a cooperative mystery solved by strangers','a ritual where participants exchange their original roles'],rng)}. Preserve the original goal—${p.originalInput}—but rebuild ${p.features[0]} around this new rule.`;}
  return {...p,id:`m-${hash(`${p.id}:${operation}:${seed}`).toString(36)}`,seed,title:`${title}: ${p.title.split(':').pop()!.trim()}`,subtitle:`${operation} · evolved from ${p.title}`,description:`${change}\n\nThe previous version began here: ${p.description}`,changed:change,features:[change,...p.features.slice(0,3)],parentIds:[p.id],operation,weirdness:practical?1:/strang|unhing/.test(op)?3:p.weirdness,technology:practical?'Paper prototypes, reusable props, an accessible venue, and a facilitator. No advanced technology is necessary.':p.technology,economy:practical?'Run one small pilot using borrowed equipment. Set a fixed materials budget, document actual costs, and do not scale before feedback.':p.economy,twist:`The new rule reveals a hidden use for ${p.features[0]}. Participants decide whether to keep this discovery or return to the previous version.`,score:{diversity:p.score.diversity,surprise:practical?35:Math.min(100,p.score.surprise+8)}};
}
export function combinePossibilities({first,second,seed:requested}:CombineRequest):Possibility {
  if(first.id===second.id)throw new Error('Choose two different concepts to combine.');
  if(first.mode!==second.mode)throw new Error('Combine concepts from the same experience.');
  const seed=requested??hash(`${first.id}:${second.id}`);
  if(first.mode==='make-it-weird')return combineWeirdIdeas(first,second,seed);
  const mechanismA=first.features[0]!,mechanismB=second.features[1]??second.features[0]!;
  const change=`Use ${mechanismA} from “${first.title}” as the entry ritual, then ${mechanismB} from “${second.title}” as the rule that determines what happens next. Neither part works alone: the first supplies the clues, and the second turns those clues into a collective decision.`;
  return {...first,id:`c-${hash(`${first.id}:${second.id}:${seed}`).toString(36)}`,seed,title:`${first.title.split(':')[0]} × ${second.title.split(':')[0]}`,subtitle:'Two discoveries. One new direction.',originalInput:`${first.originalInput} + ${second.originalInput}`,description:`${change}\n\nParticipants start by ${first.dailyLife.charAt(0).toLowerCase()+first.dailyLife.slice(1)} Their discoveries become the material for the second phase: ${second.dailyLife} The result is a collaborative experience with a beginning inherited from one idea and an ending made possible by the other.`,changed:change,features:[`From ${first.title}: ${mechanismA}`,`From ${second.title}: ${mechanismB}`,'A shared finale requiring both original mechanisms'],parentIds:[first.id,second.id],operation:'Combine two',twist:`What appears to be a prop from the first concept is actually the missing instruction for the second. ${second.twist}`,technology:`${first.technology} ${second.technology}`,culture:`${first.culture} ${second.culture}`,questions:['Which inherited rule should take precedence?','What happens if participants reverse the two phases?','What third purpose emerges only from the combination?'],score:{diversity:calculateDiversity([first,second]),surprise:Math.min(100,Math.round((first.score.surprise+second.score.surprise)/2)+10)}};
}
export function comparePossibilities(first:Possibility,second:Possibility):ComparisonResult {
  return [['Central change','changed'],['Daily life','dailyLife'],['Society','society'],['Technology','technology'],['Culture','culture'],['Relationships','relationships'],['Economy','economy'],['Unexpected outcome','twist']].map(([dimension,key])=>({dimension:dimension!,first:String(first[key as keyof Possibility]),second:String(second[key as keyof Possibility])}));
}
export function createSession(input:EngineInput):ExplorationSession {
  const generated=generatePossibilities(input),now=new Date().toISOString();
  return {id:`s-${hash(`${input.text}:${generated.seed}:${now}`).toString(36)}`,title:normalizeInput(input.text),input:{...input,text:normalizeInput(input.text),seed:generated.seed},possibilities:generated.possibilities,history:generated.possibilities.map(p=>({id:`h-${p.id}`,possibilityId:p.id,action:'Origin',timestamp:now})),checkpoints:[],createdAt:now,updatedAt:now,favorites:[]};
}
export function addToSession(session:ExplorationSession,p:Possibility,action:string):ExplorationSession {
  const now=new Date().toISOString();
  return {...session,possibilities:[...session.possibilities.filter(old=>old.id!==p.id),p],selectedId:p.id,updatedAt:now,history:[...session.history,{id:`h-${hash(`${p.id}:${now}`).toString(36)}`,possibilityId:p.id,action,timestamp:now}]};
}
export function createCheckpoint(session:ExplorationSession,label='Before the next door'):ExplorationSession {
  const now=new Date().toISOString();
  const checkpoint={id:`cp-${hash(`${session.id}:${now}`).toString(36)}`,label,createdAt:now,snapshot:JSON.stringify({...session,checkpoints:[]})};
  return {...session,checkpoints:[...session.checkpoints,checkpoint],updatedAt:now};
}
export function restoreCheckpoint(session:ExplorationSession,checkpointId:string):ExplorationSession {
  const cp=session.checkpoints.find(c=>c.id===checkpointId);
  if(!cp)throw new Error('That checkpoint could not be found.');
  const restored=JSON.parse(cp.snapshot) as ExplorationSession;
  if(restored.id!==session.id||!Array.isArray(restored.possibilities)||!restored.possibilities.every(validateResult))throw new Error('This checkpoint is damaged and could not be restored.');
  // Restoring changes the selected moment, never erases later discoveries.
  const retained=[...restored.possibilities,...session.possibilities.filter(p=>!restored.possibilities.some(old=>old.id===p.id))];
  return {...restored,possibilities:retained,history:[...session.history,{id:`restore-${Date.now()}`,possibilityId:restored.selectedId??restored.possibilities[0]?.id??'',action:`Restored checkpoint: ${cp.label}`,timestamp:new Date().toISOString()}],checkpoints:session.checkpoints,updatedAt:new Date().toISOString()};
}
export function continueExploration(session:ExplorationSession,id:string,category:string,decision?:string):ExplorationSession {
  const p=session.possibilities.find(p=>p.id===id);
  if(!p)throw new Error('Select a reality in this exploration first.');
  return addToSession(session,branchFromPossibility({possibility:p,category,decision}),decision??`Explore ${category}`);
}
