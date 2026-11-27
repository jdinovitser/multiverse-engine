import type { EngineContext, EngineInput, GenerationStrategy, Possibility } from './types';
import { fallbackWorld, worlds } from './knowledge';
import { hash, pick, random } from './random';
import { generateWeirdIdeas } from './weird-ideas';

const themes = ['amber','teal','violet'];
const titleCase = (text: string) => text.replace(/\b\w/g, (c) => c.toUpperCase());
function base(input: EngineInput, seed: number, index: number): Possibility {
  return {id:`p-${hash(`${input.mode}:${input.text}:${seed}:${index}:${input.weirdness}`) .toString(36)}`,title:'',subtitle:'',description:'',changed:'',dailyLife:'',society:'',technology:'',culture:'',economy:'',relationships:'',environment:'',twist:'',features:[],questions:[],decisions:[],theme:themes[index%3]!,parentIds:[],operation:'Origin',score:{diversity:0,surprise:0},originalInput:input.text,seed,mode:input.mode,weirdness:input.weirdness??2};
}
export const whatIfStrategy: GenerationStrategy = {
  mode:'what-if',
  generate(input, context, seed) {
    const rng=random(seed);
    const world=worlds.find(w=>w.match.test(input.text))??fallbackWorld;
    const paths=[
      {name:'The Shared Dawn',lens:'cooperation',intro:'People choose to make the change a public good.',social:'Neighborhood assemblies distribute the benefits before new monopolies can form.',economic:'Essential resources are pooled; specialist work earns time and recognition rather than unchecked power.'},
      {name:'The Gilded Divide',lens:'control',intro:'The change arrives unevenly, and a small group learns to control it.',social:'A new class system forms around privileged access, challenged by a growing movement for open participation.',economic:'New markets grow rapidly, but the people bearing the costs receive the smallest share of the returns.'},
      {name:'The Unexpected Renaissance',lens:'reinvention',intro:'People abandon the obvious response and build a different kind of civilization.',social:'Small experimental communities connect through voluntary agreements instead of imposing a single answer.',economic:'A patchwork economy rewards adaptation, repair, and unexpected collaborations.'},
    ];
    const topicTitles:Record<string,string[]>={sleep:['The Leisure Republic','The Endless Workday','The Dream Keepers'],animals:['The Wild Parliament','The Last Human Kingdom','The Interspecies Renaissance'],money:['The Gift Republic','The Favor Barons','The Library of Everything'],future:['The Prevented Century','The Prediction Exchange','The Unwritten Tomorrow'],memory:['The Living Archive','The Unforgiven City','The Art of Letting Go'],space:['The Second Moon Society','The Tidebound Empire','The Children of Two Skies'],ocean:['The Restoration Republic','The Water Kingdoms','The Wandering Cities'],technology:['The Open Machine','The Algorithmic Crown','The Analog Renaissance']};
    const order=Math.floor(rng()*3);
    return paths.map((path,i)=>{
      const p=base(input,seed,i);
      const detail=world.details[(i+order)%world.details.length]!;
      const opportunity=world.opportunities[i%world.opportunities.length]!;
      const tension=world.tensions[i%world.tensions.length]!;
      const premise=input.text.replace(/[?.!]+$/,'');
      p.title=topicTitles[world.key]?.[i]??`${path.name}: ${titleCase(context.keywords.slice(0,2).join(' ')||'New Possibilities')}`;
      p.subtitle=`${path.lens === 'control' ? 'A cautionary future' : path.lens === 'cooperation' ? 'A hopeful future' : 'A future nobody expected'} · ${world.subject}`;
      p.changed=`Premise: “${premise}.” ${world.change}`;
      p.description=`${path.intro} In this interpretation of “${premise},” the defining development is ${opportunity}. But ${tension} threatens the settlement. ${detail[0]!.toUpperCase()+detail.slice(1)}. The next generation must decide whether this is liberation or simply a different kind of constraint.`;
      p.dailyLife=`In ${p.title}, ${detail}. An ordinary household now plans around ${opportunity}, while negotiating ${tension}.`;
      p.society=path.social+` The central public dispute concerns ${tension}.`;
      p.technology=`Engineers prioritize tools for ${opportunity}. Open repair manuals spread quickly, but dependence on unfamiliar systems creates new vulnerabilities.`;
      p.culture=`Artists document ${world.subject} through neighborhood festivals, oral histories, and public experiments. ${detail[0]!.toUpperCase()+detail.slice(1)} becomes a recognizable cultural ritual.`;
      p.economy=path.economic+` The fastest-growing occupation helps people navigate ${tension}.`;
      p.relationships=`Families negotiate who benefits from ${opportunity}. Friendships cross new social boundaries, but unequal access makes trust harder to maintain.`;
      p.environment=`Communities assess how ${world.change.toLowerCase()} affects land, energy, and other species. The consequences vary by region rather than following one universal solution.`;
      p.twist=pick(world.twists,rng);
      p.features=[opportunity,tension,detail];
      p.questions=[`Who is excluded from ${opportunity}?`,`What happens if people refuse the new system?`,`Could ${world.subject} survive a generation of disagreement?`];
      p.decisions=[`Make ${opportunity} available to everyone`,`Let local communities choose their response`,`Prioritize research into ${tension}`,`Preserve an opt-out for individuals`];
      if(context.constraints.length) p.description+=` Boundaries for this exploration: ${context.constraints.join('; ')}. These remain user constraints, not evidence about the real world.`;
      p.score={diversity:0,surprise:58+Math.floor(rng()*35)};
      return p;
    });
  }
};
export const makeItWeirdStrategy: GenerationStrategy = {
  mode:'make-it-weird',
  generate(input,context,seed){
    return generateWeirdIdeas(input, context, seed, i => base(input, seed, i));
  }
};
