import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession } from './index';
import { buildStory,chunkStory,type Story } from '../../lib/creative-platform-react/src/lib/storyteller/story';
import { chooseLocalVoice,SpeechController,type SpeechEnvironment } from '../../lib/creative-platform-react/src/lib/storyteller/speech-controller';

const voice=(name:string,lang='en-US',localService=true,isDefault=false)=>({name,lang,localService,default:isDefault,voiceURI:name} as SpeechSynthesisVoice);
function fakeEnvironment(voices=[voice('Microsoft David Desktop')]){
  let time=0,nextTimer=1;
  const timers=new Map<number,{at:number;fn:()=>void}>();
  const voiceListeners=new Set<()=>void>();
  const fake={
    voices,current:null as SpeechSynthesisUtterance|null,calls:[] as SpeechSynthesisUtterance[],speaking:false,paused:false,pending:false,cancelled:0,
    getVoices(){return this.voices;},
    speak(u:SpeechSynthesisUtterance){this.current=u;this.calls.push(u);this.speaking=true;this.paused=false;},
    cancel(){this.current=null;this.speaking=false;this.paused=false;this.cancelled++;},
    pause(){this.paused=true;this.current?.onpause?.({} as SpeechSynthesisEvent);},
    resume(){this.paused=false;this.current?.onresume?.({} as SpeechSynthesisEvent);},
    addEventListener(_type:string,fn:()=>void){voiceListeners.add(fn);},
    removeEventListener(_type:string,fn:()=>void){voiceListeners.delete(fn);},
    start(){this.current?.onstart?.({} as SpeechSynthesisEvent);},
    boundary(index:number){this.current?.onboundary?.({charIndex:index,name:'word'} as SpeechSynthesisEvent);},
    end(){const u=this.current;this.speaking=false;u?.onend?.({} as SpeechSynthesisEvent);},
    error(error:SpeechSynthesisErrorCode){this.current?.onerror?.({error} as SpeechSynthesisErrorEvent);},
    voicesChanged(){for(const f of voiceListeners)f();},
    advance(ms:number){
      const target=time+ms;
      for(let attempts=0;attempts<1000;attempts++){
        const due=[...timers].filter(([,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];
        if(!due)break;
        time=due[1].at;timers.delete(due[0]);due[1].fn();
      }
      time=target;
    },
  };
  const env:SpeechEnvironment={
    synthesis:fake as unknown as SpeechSynthesis,
    createUtterance:text=>({text,onstart:null,onend:null,onerror:null,onpause:null,onresume:null,onboundary:null}) as unknown as SpeechSynthesisUtterance,
    now:()=>time,
    schedule:(fn,ms)=>{const id=nextTimer++;timers.set(id,{at:time+ms,fn});return id as unknown as ReturnType<typeof setTimeout>;},
    unschedule:id=>{timers.delete(id as unknown as number);},
  };
  const controller=new SpeechController(env);
  return {fake,controller};
}
const shortStory:Story={id:'one',title:'A known world',subtitle:'No new generation',chapters:[{id:'a',title:'Opening',text:'One ordinary object becomes an extraordinary possibility.'},{id:'b',title:'Discovery',text:'A second passage retains its place after the first.'}],totalCharacters:106};

test('story arrangement preserves source content without mutating or generating it',()=>{
  const p=createSession({text:'an umbrella',mode:'make-it-weird',seed:71}).possibilities[0]!;
  const before=JSON.stringify(p),story=buildStory(p),text=story.chapters.map(c=>c.text).join(' ');
  assert.equal(story.chapters.length,5);assert.equal(story.id,p.id);
  for(const source of [p.description,p.changed,p.dailyLife,p.twist,p.questions[0]!])assert.ok(text.includes(source.replace(/\s+/g,' ').trim()));
  assert.equal(JSON.stringify(p),before);
  assert.equal(story.totalCharacters,story.chapters.reduce((n,c)=>n+c.text.length,0));
});
test('long stories retain all text in ordered bounded chunks, including unbroken words',()=>{
  const text=('A long sentence about the world, and a thoughtful consequence. ').repeat(100)+'x'.repeat(430);
  const story:Story={...shortStory,chapters:[{id:'long',title:'Long',text}],totalCharacters:text.length};
  const chunks=chunkStory(story);
  assert.ok(chunks.length>20);assert.ok(chunks.every(c=>c.text.length<=200));
  assert.equal(chunks.map(c=>c.text).join('').replace(/\s/g,''),text.replace(/\s/g,''));
  assert.ok(chunks.every((c,i)=>i===0||c.start>=chunks[i-1]!.end));
});
test('voice selection prefers a local American male hint, never a remote voice',()=>{
  const localMale=voice('Microsoft David Desktop'),localFemale=voice('Samantha');
  assert.equal(chooseLocalVoice([voice('Google US Male','en-US',false,true),localFemale,localMale]),localMale);
  assert.equal(chooseLocalVoice([voice('Daniel','en-GB'),localFemale]),localFemale,'US fallback outranks another English locale');
  assert.equal(chooseLocalVoice([voice('Google US English','en-US',false)]),null);
  const available=voice('Generic installed voice','en-US');
  assert.equal(chooseLocalVoice([available]),available,'no name hint is required to speak');
});
test('opening a story is silent and progress waits for actual speech events',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);
  assert.equal(fake.calls.length,0);assert.equal(controller.getSnapshot().status,'idle');
  controller.play();assert.equal(controller.getSnapshot().status,'starting');
  fake.advance(1000);assert.equal(controller.getSnapshot().progress,0);assert.equal(controller.getSnapshot().elapsedMs,0);
  fake.start();fake.boundary(12);assert.equal(controller.getSnapshot().status,'playing');
  assert.equal(controller.getSnapshot().spokenCharacters,12);assert.equal(controller.getSnapshot().progressKind,'word');
  controller.disconnect();
});
test('pause/resume freeze active elapsed time and keep the same passage',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);controller.play();fake.start();
  fake.advance(1500);controller.pause();
  assert.equal(controller.getSnapshot().status,'paused');const elapsed=controller.getSnapshot().elapsedMs;
  fake.advance(3000);assert.equal(controller.getSnapshot().elapsedMs,elapsed);
  controller.resume();assert.equal(controller.getSnapshot().status,'playing');assert.equal(fake.calls.length,1);
  fake.advance(1000);assert.equal(controller.getSnapshot().elapsedMs,elapsed+1000);
  controller.disconnect();
});
test('long narration advances each passage exactly once and reports completion only at the end',()=>{
  const {fake,controller}=fakeEnvironment();
  const text='A quiet world unfolds one sentence at a time. '.repeat(50);
  const story:Story={...shortStory,chapters:[{id:'long',title:'Long',text}],totalCharacters:text.length};
  const expected=chunkStory(story);controller.connect();controller.setStory(story);controller.play();
  for(let i=0;i<expected.length;i++){
    assert.equal(fake.current?.text,expected[i]!.text);assert.notEqual(controller.getSnapshot().status,'finished');
    fake.start();fake.end();
  }
  assert.equal(fake.calls.length,expected.length);assert.equal(controller.getSnapshot().status,'finished');
  assert.equal(controller.getSnapshot().progress,1);controller.disconnect();
});
test('restart starts from the beginning and stale cancellation events cannot queue another story',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);controller.play();fake.start();fake.boundary(20);
  const staleEnd=fake.current?.onend;controller.restart();
  assert.equal(controller.getSnapshot().progress,0);assert.equal(fake.calls.length,2);
  staleEnd?.({} as SpeechSynthesisEvent);assert.equal(fake.calls.length,2);
  controller.stop();assert.equal(fake.speaking,false);assert.equal(fake.current,null);controller.disconnect();
});
test('navigation-style interruption cancels speech and requires a fresh explicit Play',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);controller.play();fake.start();
  controller.interrupt('Left the story');assert.equal(fake.speaking,false);assert.equal(controller.getSnapshot().status,'interrupted');
  fake.advance(10000);assert.equal(fake.calls.length,1);
  controller.play();assert.equal(fake.calls.length,2);controller.disconnect();
});
test('native speech errors remain errors, not false completion',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);controller.play();fake.start();fake.error('synthesis-failed');
  assert.equal(controller.getSnapshot().status,'error');assert.equal(controller.getSnapshot().progress,0);assert.equal(fake.speaking,false);
  assert.match(controller.getSnapshot().error??'',/could not finish/);controller.disconnect();
});
test('unresponsive browser speech times out without fabricating progress',()=>{
  const {fake,controller}=fakeEnvironment();controller.connect();controller.setStory(shortStory);controller.play();fake.advance(6000);
  assert.equal(controller.getSnapshot().status,'error');assert.equal(controller.getSnapshot().progress,0);assert.equal(fake.speaking,false);controller.disconnect();
});
test('late local voices become available, while a remote-only device stays readable and silent',()=>{
  const {fake,controller}=fakeEnvironment([voice('Remote only','en-US',false)]);
  controller.connect();controller.setStory(shortStory);controller.play();
  assert.equal(controller.getSnapshot().availability,'no-local-voice');assert.equal(fake.calls.length,0);
  fake.voices=[voice('Alex')];fake.voicesChanged();
  assert.equal(controller.getSnapshot().availability,'available');assert.equal(fake.calls.length,0,'voice arrival is never autoplay');
  controller.play();assert.equal(fake.calls.length,1);controller.disconnect();
});
test('unsupported browser and multiple players fail safely without overlapping sessions',()=>{
  const missing=new SpeechController(null);missing.connect();missing.setStory(shortStory);missing.play();
  assert.equal(missing.getSnapshot().status,'unsupported');missing.disconnect();
  const first=fakeEnvironment(),second=fakeEnvironment();
  first.controller.connect();first.controller.setStory(shortStory);first.controller.play();first.fake.start();
  second.controller.connect();second.controller.setStory(shortStory);second.controller.play();
  assert.equal(first.fake.speaking,false);assert.equal(first.controller.getSnapshot().status,'interrupted');
  assert.equal(second.fake.calls.length,1);first.controller.disconnect();second.controller.disconnect();
});
