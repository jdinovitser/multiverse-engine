import type { EngineContext, EngineInput, GenerationStrategy, Possibility } from './types';
import { creativeDomains, creativeFallback, fallbackWorld, worlds } from './knowledge';
import { hash, pick, random } from './random';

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
    const rng=random(seed),domain=creativeDomains.find(d=>d.match.test(input.text))??creativeFallback;
    const level=input.weirdness??2;
    const settings=level===1?['a neighborhood after closing time','a garden shared by strangers','a workshop that travels between communities']:level===2?['a bureau of misplaced memories','a hotel for unfinished dreams','a museum of things that have not happened yet']:['a courtroom presided over by a sentient moon','the digestive tract of a polite cosmic whale','an interdimensional lost-and-found run by retired thunderstorms'];
    const mechanisms=level===1?['participants exchange roles halfway through','each visitor leaves a useful clue for the next','the ending is assembled from everyone’s contributions']:level===2?['objects narrate contradictory versions of their history','every choice creates a tiny fictional civilization','visitors receive messages from their imaginary future selves']:['gravity is awarded to whoever makes the best argument','time is payable only in embarrassing childhood memories','the building applies for custody of its visitors'];
    const titles=level===1?['The After-Hours Society','The Kindness Exchange','The Unfinished Club']:level===2?['The Bureau of Beautiful Accidents','The Department of Tomorrow','The Midnight Misfit Society']:['The Moon Has Filed a Complaint','Please Do Not Feed the Universe','The Ministry of Absolutely Not'];
    return [0,1,2].map(i=>{
      const p=base(input,seed,i),offset=Math.floor(rng()*settings.length),setting=settings[(i+offset)%settings.length]!,mechanism=mechanisms[i]!,material=domain.materials[i]!;
      p.title=`${titles[i]}: ${titleCase(domain.object.replace(/^the /,''))}`;
      p.subtitle=['A participatory reinvention','A story-driven experiment','An unexpected social ritual'][i]!;
      p.changed=`Your starting point, “${input.text},” becomes ${domain.object} where ${mechanism}.`;
      p.description=`Imagine ${domain.activity} in ${setting}. Instead of following the expected script, ${mechanism}. At its heart is ${material}. ${level===1?'The experience can be piloted with handmade props and a small group.':level===2?'The impossible premise is made tangible through actors, physical clues, and carefully timed reveals.':'Real-world feasibility is deliberately suspended: this is an absurd fictional concept, not an implementation promise.'}`;
      p.dailyLife=`Visitors arrive at ${domain.venue}, receive ${material}, and choose whether to observe or participate. A host explains the rules in one minute; the story then changes through the visitors’ decisions.`;
      p.society=`Participation is optional. Roles rotate so confident guests do not control the whole experience. ${level===3?'Even the cosmic authorities must respect a clearly marked exit.':'An accessible observer path offers the same core story without performance pressure.'}`;
      p.technology=level===1?'Begin with paper, reusable signs, and a simple timer. Test the central interaction before adding technology.':level===2?'Use practical scenery, projection, recorded messages, and simple branching cues to make the fictional system feel responsive.':'The fictional machinery runs on bottled paradoxes; any real-world adaptation should simulate this through theater rather than claim impossible technology.';
      p.culture=`The signature ritual is ${material}. Returning visitors contribute an artifact that becomes part of the next session’s story.`;
      p.economy=level===3?'An intentionally fictional economy trades impossible favors. For a practical version, use a fixed admission price and no pay-to-win mechanics.':'Run a small paid or community-supported pilot. Budget first for facilitation, access needs, reusable materials, and cleanup; expand only after participant feedback.';
      p.relationships='Strangers collaborate through low-pressure tasks. Nobody must reveal private information, touch another participant, or perform in public to progress.';
      p.environment='Reuse scenery and props, source materials locally, and design a version that works in an existing accessible venue.';
      p.features=[material,mechanism,`Setting: ${setting}`,level===1?'Pilot with 8–12 participants':level===2?'A surprising narrative reveal':'An unapologetically impossible universe'];
      p.twist=pick([`The apparent host is secretly another participant following instructions left by the previous group.`,`The final artifact is an invitation addressed to ${domain.object}, not to its creator.`,`At the end, everyone discovers that ${material} was the beginning of somebody else’s adventure.`],rng);
      p.questions=[`What would make ${domain.activity} feel genuinely welcoming?`,`Who gets to change the rules of ${domain.object}?`,`What should the next group inherit?`];
      p.decisions=['Start with a tiny pilot','Build the story around the audience','Invite a surprising collaborator'];
      if(context.constraints.length)p.description+=` Design boundaries: ${context.constraints.join('; ')}.`;
      p.score={diversity:0,surprise:Math.min(100,30+level*17+Math.floor(rng()*15))};
      return p;
    });
  }
};
