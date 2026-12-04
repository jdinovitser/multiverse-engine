import { chunkStory,type Story,type SpeechChunk } from './story';

export type NarrationStatus='idle'|'starting'|'playing'|'paused'|'finished'|'interrupted'|'error'|'unsupported';
export interface NarrationState {
  status:NarrationStatus; availability:'checking'|'available'|'no-local-voice'|'unsupported';
  voiceName:string|null;voiceLanguage:string|null;
  chapterIndex:number;chunkIndex:number;spokenCharacters:number;totalCharacters:number;
  progress:number;progressKind:'word'|'chunk';elapsedMs:number;error:string|null;
}
export interface SpeechEnvironment {
  synthesis:SpeechSynthesis;
  createUtterance:(text:string)=>SpeechSynthesisUtterance;
  now:()=>number;
  schedule:(callback:()=>void,ms:number)=>ReturnType<typeof setTimeout>;
  unschedule:(id:ReturnType<typeof setTimeout>)=>void;
}
export function browserSpeechEnvironment():SpeechEnvironment|null{
  if(typeof window==='undefined'||!('speechSynthesis' in window)||typeof window.SpeechSynthesisUtterance!=='function')return null;
  return {synthesis:window.speechSynthesis,createUtterance:text=>new window.SpeechSynthesisUtterance(text),now:()=>performance.now(),schedule:(cb,ms)=>setTimeout(cb,ms),unschedule:id=>clearTimeout(id)};
}

/** Gender is not standardised by Web Speech. Names are a best-effort preference,
 * never a guarantee. Remote-service voices are deliberately excluded.
 */
export function chooseLocalVoice(voices:readonly SpeechSynthesisVoice[]):SpeechSynthesisVoice|null{
  const male=/\b(david|alex|fred|tom|thomas|aaron|reed|ralph|albert|bruce|eddy|rocko|daniel|mark|james|george|guy|ryan)\b/i;
  return voices.filter(v=>v.localService===true).map((v,index)=>{
    const lang=v.lang.replace('_','-').toLowerCase();
    const language=lang==='en-us'?1000:lang.startsWith('en-')||lang==='en'?500:0;
    return {v,index,score:language+(male.test(v.name)?100:0)+(v.default?10:0)};
  }).sort((a,b)=>b.score-a.score||a.index-b.index)[0]?.v??null;
}
const initial=():NarrationState=>({status:'idle',availability:'checking',voiceName:null,voiceLanguage:null,chapterIndex:0,chunkIndex:0,spokenCharacters:0,totalCharacters:0,progress:0,progressKind:'chunk',elapsedMs:0,error:null});
let activeController:SpeechController|null=null;

export class SpeechController {
  private state:NarrationState=initial();
  private listeners=new Set<()=>void>();
  private story:Story|null=null;
  private chunks:SpeechChunk[]=[];
  private position=0;
  private generation=0;
  private utterance:SpeechSynthesisUtterance|null=null;
  private voice:SpeechSynthesisVoice|null=null;
  private connected=false;
  private watchdog:ReturnType<typeof setTimeout>|undefined;
  private voiceTimer:ReturnType<typeof setTimeout>|undefined;
  private clockTimer:ReturnType<typeof setTimeout>|undefined;
  private activeSince:number|null=null;
  private elapsedBase=0;
  constructor(private env:SpeechEnvironment|null){}
  getSnapshot=()=>this.state;
  subscribe=(listener:()=>void)=>{this.listeners.add(listener);return ()=>{this.listeners.delete(listener);};};
  private update(patch:Partial<NarrationState>){this.state={...this.state,...patch};for(const listener of this.listeners)listener();}
  connect=()=>{
    if(this.connected)return;
    this.connected=true;
    if(!this.env){this.update({availability:'unsupported',status:'unsupported',error:'This browser does not provide speech synthesis. You can still read every chapter.'});return;}
    this.env.synthesis.addEventListener('voiceschanged',this.refreshVoices);
    this.refreshVoices();
    if(!this.voice)this.voiceTimer=this.env.schedule(()=>this.refreshVoices(true),2000);
  };
  disconnect=()=>{
    this.stop();
    if(this.env){this.env.synthesis.removeEventListener('voiceschanged',this.refreshVoices);if(this.voiceTimer)this.env.unschedule(this.voiceTimer);}
    this.connected=false;
  };
  private refreshVoices=(settled:unknown=false)=>{
    if(!this.env)return;
    let voices:SpeechSynthesisVoice[];
    try{voices=this.env.synthesis.getVoices();}catch{voices=[];}
    const voice=chooseLocalVoice(voices);
    if(voice){
      this.voice=voice;
      this.update({availability:'available',voiceName:voice.name,voiceLanguage:voice.lang,...(this.state.status==='unsupported'?{status:'idle',error:null}:{})});
    }else if(settled===true||voices.length>0){
      this.voice=null;
      this.update({availability:'no-local-voice',voiceName:null,voiceLanguage:null,error:'No installed local voice is available yet. Enable an offline text-to-speech voice in your device settings, then try Play again. The written story is still here.'});
    }
  };
  setStory=(story:Story|null)=>{
    this.stop();
    this.story=story;this.chunks=story?chunkStory(story):[];this.position=0;this.elapsedBase=0;
    this.update({...initial(),availability:this.state.availability,voiceName:this.voice?.name??null,voiceLanguage:this.voice?.lang??null,status:!this.env?'unsupported':'idle',totalCharacters:story?.totalCharacters??0});
  };
  private clearWatchdog(){if(this.watchdog&&this.env)this.env.unschedule(this.watchdog);this.watchdog=undefined;}
  private freezeClock(){
    if(this.activeSince!==null&&this.env)this.elapsedBase+=Math.max(0,this.env.now()-this.activeSince);
    this.activeSince=null;
    if(this.clockTimer&&this.env)this.env.unschedule(this.clockTimer);
    this.clockTimer=undefined;
    this.update({elapsedMs:this.elapsedBase});
  }
  private startClock(){
    if(!this.env)return;
    if(this.activeSince===null)this.activeSince=this.env.now();
    const tick=()=>{
      if(!this.env||this.activeSince===null)return;
      this.update({elapsedMs:this.elapsedBase+Math.max(0,this.env.now()-this.activeSince)});
      this.clockTimer=this.env.schedule(tick,500);
    };
    if(!this.clockTimer)tick();
  }
  private disarmUtterance(){
    if(this.utterance){
      this.utterance.onstart=null;this.utterance.onend=null;this.utterance.onerror=null;
      this.utterance.onboundary=null;this.utterance.onpause=null;this.utterance.onresume=null;
      this.utterance=null;
    }
  }
  private cancel(){
    this.generation++;this.clearWatchdog();this.freezeClock();this.disarmUtterance();
    // Do not cancel another controller's speech during an unrelated cleanup.
    if(activeController===this){this.env?.synthesis.cancel();activeController=null;}
  }
  stop=()=>{this.cancel();this.update({status:this.env?'idle':'unsupported',error:null});};
  interrupt=(message='Narration stopped when you left the experience. Press Play to continue this chapter.')=>{
    if(!['playing','starting','paused'].includes(this.state.status))return;
    this.cancel();this.update({status:'interrupted',error:message});
  };
  play=()=>{
    if(!this.story||!this.chunks.length)return;
    if(!this.env){this.update({status:'unsupported',error:'Speech synthesis is not supported in this browser. You can still read the story.'});return;}
    if(this.state.status==='playing'||this.state.status==='starting')return;
    if(this.state.status==='paused'){this.resume();return;}
    this.refreshVoices(true);
    if(!this.voice){this.update({status:'unsupported'});return;}
    if(this.state.status==='finished'){this.position=0;this.elapsedBase=0;this.update({spokenCharacters:0,progress:0,elapsedMs:0});}
    if(activeController&&activeController!==this)activeController.interrupt('Another story was opened. Press Play to hear this one again.');
    this.cancel();
    // Cancel any pre-existing browser queue to prevent overlapping narration.
    this.env.synthesis.cancel();
    activeController=this;
    this.speakCurrent();
  };
  private fail(message:string){
    this.cancel();this.update({status:'error',error:message});
  }
  private speakCurrent(){
    if(!this.env||!this.voice)return;
    const chunk=this.chunks[this.position];
    if(!chunk){this.freezeClock();this.disarmUtterance();this.clearWatchdog();if(activeController===this)activeController=null;this.update({status:'finished',progress:1,spokenCharacters:this.state.totalCharacters,error:null});return;}
    const generation=++this.generation;
    const utterance=this.env.createUtterance(chunk.text);
    this.disarmUtterance();this.utterance=utterance;
    utterance.voice=this.voice;utterance.lang=this.voice.lang;utterance.rate=0.94;utterance.pitch=0.9;utterance.volume=1;
    const current=()=>this.generation===generation&&this.utterance===utterance;
    this.update({status:'starting',chapterIndex:chunk.chapterIndex,chunkIndex:this.position,error:null});
    utterance.onstart=()=>{
      if(!current())return;
      this.clearWatchdog();
      this.update({status:'playing'});this.startClock();
      this.watchdog=this.env!.schedule(()=>{if(current())this.fail('The device speech engine stopped responding. Press Play to retry this passage.');},45000);
    };
    utterance.onboundary=(event)=>{
      if(!current()||this.state.status!=='playing')return;
      const offset=Math.min(chunk.text.length,Math.max(0,event.charIndex));
      const spokenCharacters=Math.max(this.state.spokenCharacters,chunk.start+offset);
      this.update({spokenCharacters,progress:Math.min(1,spokenCharacters/Math.max(1,this.state.totalCharacters)),progressKind:'word'});
    };
    utterance.onend=()=>{
      if(!current())return;
      this.clearWatchdog();this.freezeClock();
      const spokenCharacters=chunk.end;
      this.update({spokenCharacters,progress:Math.min(1,spokenCharacters/Math.max(1,this.state.totalCharacters)),progressKind:'chunk'});
      this.position++;this.speakCurrent();
    };
    utterance.onpause=()=>{if(current()){this.clearWatchdog();this.freezeClock();this.update({status:'paused'});}};
    utterance.onresume=()=>{if(current()){this.update({status:'playing',error:null});this.startClock();this.armSpeechTimeout(current);}};
    utterance.onerror=(event)=>{
      if(!current())return;
      const interrupted=event.error==='interrupted'||event.error==='canceled';
      this.cancel();
      this.update({status:interrupted?'interrupted':'error',error:interrupted?'Narration was interrupted. Press Play to retry this passage.':event.error==='not-allowed'?'Your browser blocked speech. Press Play again to allow it.':`The device voice could not finish this passage (${event.error||'speech error'}). Press Play to retry, or continue reading.`});
    };
    this.watchdog=this.env.schedule(()=>{if(current())this.fail('The device did not start speaking. Press Play to retry, or enable an installed speech voice in device settings.');},6000);
    try{this.env.synthesis.speak(utterance);}catch{this.fail('This browser could not start its local voice. You can still read the story.');}
  }
  private armSpeechTimeout(current:()=>boolean){
    this.clearWatchdog();
    if(this.env)this.watchdog=this.env.schedule(()=>{if(current())this.fail('Speech stopped responding. Press Play to retry this passage.');},45000);
  }
  pause=()=>{
    if(!this.env||!['playing','starting'].includes(this.state.status))return;
    if(this.state.status==='starting'){
      this.cancel();this.update({status:'paused'});return;
    }
    try{
      this.env.synthesis.pause();
      if(this.env.synthesis.paused){this.clearWatchdog();this.freezeClock();this.update({status:'paused'});}
    }catch{this.fail('The device could not pause. Narration has stopped; press Play to retry this passage.');}
  };
  resume=()=>{
    if(!this.env||this.state.status!=='paused')return;
    if(this.utterance&&this.env.synthesis.paused){
      this.update({status:'starting',error:null});
      try{
        this.env.synthesis.resume();
        if(this.env.synthesis.speaking&&!this.env.synthesis.paused){this.update({status:'playing'});this.startClock();this.armSpeechTimeout(()=>!!this.utterance);}
        else this.watchdog=this.env.schedule(()=>{if(this.state.status==='starting')this.fail('Your device did not resume. Press Play to retry this passage.');},6000);
      }catch{this.fail('The device could not resume. Press Play to retry this passage.');}
    }else{
      this.update({status:'idle'});this.play();
    }
  };
  restart=()=>{
    this.cancel();this.position=0;this.elapsedBase=0;
    this.update({status:'idle',spokenCharacters:0,progress:0,progressKind:'chunk',elapsedMs:0,error:null});
    this.play();
  };
}
