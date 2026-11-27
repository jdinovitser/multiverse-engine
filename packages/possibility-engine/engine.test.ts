import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeInput, validateInput, generatePossibilities, createSession,
  branchFromPossibility, combinePossibilities, mutatePossibility,
  comparePossibilities, createCheckpoint, restoreCheckpoint, continueExploration,
  calculateDiversity, calculateSurprise, saveSession, loadSessions, deleteSession,
} from './index';

const input={text:'What if humans never needed sleep?',mode:'what-if' as const,seed:42};
test('normalizes whitespace and validates bounded input',()=>{
  assert.equal(normalizeInput('  hello \n world '),'hello world');
  assert.equal(validateInput('hi').valid,false);
  assert.equal(validateInput('12345678').valid,false);
  assert.equal(validateInput('a'.repeat(501)).valid,false);
  assert.equal(validateInput(input.text).valid,true);
});
test('reproduces three complete distinct realities for the same seed',()=>{
  const a=generatePossibilities(input),b=generatePossibilities(input);
  assert.deepEqual(a,b);
  assert.equal(a.possibilities.length,3);
  assert.equal(new Set(a.possibilities.map(p=>p.title)).size,3);
  assert.equal(a.classification,'sleep');
  assert.ok(a.diversity>0);
});
test('changes content across seeds and domains',()=>{
  assert.notDeepEqual(generatePossibilities(input),generatePossibilities({...input,seed:99}));
  const animal=generatePossibilities({...input,text:'What if animals could talk?'});
  assert.equal(animal.classification,'animals');
  assert.notEqual(animal.possibilities[0]!.dailyLife,generatePossibilities(input).possibilities[0]!.dailyLife);
});
test('unknown topics explicitly disclose local knowledge boundaries',()=>{
  assert.ok(generatePossibilities({...input,text:'What if triangles were contagious?'}).notice);
});
test('weirdness materially changes operation and feasibility',()=>{
  const a=generatePossibilities({text:'Open a coffee shop',mode:'make-it-weird',seed:12,weirdness:1});
  const b=generatePossibilities({text:'Open a coffee shop',mode:'make-it-weird',seed:12,weirdness:3});
  assert.notEqual(a.possibilities[0]!.technology,b.possibilities[0]!.technology);
  assert.notEqual(a.possibilities[0]!.features[1],b.possibilities[0]!.features[1]);
  assert.ok(b.surprise>a.surprise);
});
test('branch preserves original premise, source, and decision',()=>{
  const p=generatePossibilities(input).possibilities[0]!;
  const b=branchFromPossibility({possibility:p,category:'Everyday Life',decision:'Reduce the working week',seed:8});
  assert.deepEqual(b.parentIds,[p.id]);
  assert.equal(b.originalInput,p.originalInput);
  assert.match(b.description,/Reduce the working week/);
  assert.notEqual(b.dailyLife,p.dailyLife);
});
test('category keys used by UI generate category-specific changes',()=>{
  const p=generatePossibilities(input).possibilities[0]!;
  for(const [category,key] of [['dailyLife','dailyLife'],['politics','society'],['science','technology'],['twist','twist']] as const){
    const b=branchFromPossibility({possibility:p,category,seed:8});
    assert.notEqual(b[key],p[key]);
  }
});
test('mutation creates new versions without modifying the source',()=>{
  const p=generatePossibilities({text:'Plan a birthday party',mode:'make-it-weird',seed:4,weirdness:3}).possibilities[0]!;
  const before=JSON.stringify(p);
  const next=mutatePossibility({possibility:p,operation:'Make it practical',seed:9});
  assert.equal(next.weirdness,1);
  assert.match(next.description,/one-day pilot/);
  assert.deepEqual(next.parentIds,[p.id]);
  assert.equal(JSON.stringify(p),before);
});
test('combination requires distinct parents and includes both mechanisms',()=>{
  const [a,b]=generatePossibilities({text:'Create a restaurant',mode:'make-it-weird',seed:3}).possibilities;
  const c=combinePossibilities({first:a!,second:b!});
  assert.deepEqual(c.parentIds,[a!.id,b!.id]);
  assert.ok(c.changed.includes(a!.features[0]!));
  assert.ok(c.changed.includes(b!.features[1]!));
  assert.throws(()=>combinePossibilities({first:a!,second:a!}));
});
test('comparison aligns meaningful dimensions and scores remain bounded',()=>{
  const set=generatePossibilities(input),[a,b]=set.possibilities;
  assert.equal(comparePossibilities(a!,b!).length,8);
  assert.equal(calculateDiversity([a!,a!]),0);
  assert.ok(calculateSurprise(set.possibilities)<=100);
});
test('checkpoints restore earlier state without nested snapshots',()=>{
  const s=createCheckpoint(createSession(input),'Before decision');
  const branched=continueExploration(s,s.possibilities[0]!.id,'Society','Share resources');
  assert.equal(branched.possibilities.length,4);
  const restored=restoreCheckpoint(branched,s.checkpoints[0]!.id);
  assert.equal(restored.possibilities.length,4);
  assert.equal(restored.checkpoints.length,1);
  assert.deepEqual(JSON.parse(s.checkpoints[0]!.snapshot).checkpoints,[]);
});
test('browser adapter saves, resumes, deletes, and does not overwrite corrupt data',()=>{
  const data=new Map<string,string>();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:(k:string)=>data.get(k)??null,
    setItem:(k:string,v:string)=>data.set(k,v),
  }});
  const s=createSession(input);
  saveSession(s);
  assert.deepEqual(loadSessions()[0],s);
  deleteSession(s.id);
  assert.deepEqual(loadSessions(),[]);
  data.set('multiverse-engine:sessions:v1','broken');
  assert.throws(()=>saveSession(s),/could not be read/);
  assert.equal(data.get('multiverse-engine:sessions:v1'),'broken');
  delete (globalThis as Record<string,unknown>).localStorage;
});
