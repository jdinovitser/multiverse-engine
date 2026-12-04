import { useCallback,useEffect,useMemo,useRef,useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { addToSession,createCheckpoint,createSession,generatePossibilities,loadSessions,normalizeInput,restoreCheckpoint,validateInput,type ExplorationSession,type Mode,type Possibility } from '../lib/engine';
import { activeProject,createProjectStore,discardLiveStore,flushProject,openProject,projectSnapshot,queueProject,recoverProjectCopy,rememberActive,subscribeProject,type SaveState } from '../lib/project-sync';
import { invalidateMultiverse } from '../lib/projects';
import { readPrefs } from '../lib/prefs';

export function useExploration(mode:Mode){
  const [projectId,setProjectIdState]=useState<string|null>(null);
  const liveProjectId=useRef<string|null>(null);
  const setProjectId=useCallback((id:string|null)=>{liveProjectId.current=id;setProjectIdState(id);},[]);
  const [,tick]=useState(0);
  const [draftTextState,setDraftTextState]=useState('');
  const [loadError,setLoadError]=useState<string|null>(null);
  const [error,setError]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const qc=useQueryClient();
  const state=projectSnapshot(projectId);
  const document=state?.session??null;
  const session=document?.draft?null:document;
  const selectedId=session?.selectedId??null;
  const draftText=document?.draft?document.input.text:draftTextState;
  useEffect(()=>{
    let stopped=false;
    const params=new URLSearchParams(window.location.search);
    const id=params.get('project')??(params.has('new')||params.has('inspiration')?null:activeProject(mode));
    const legacy=params.get('session');
    setProjectId(null);setLoading(true);setLoadError(null);
    if(params.get('inspiration'))setDraftTextState(params.get('inspiration')!.slice(0,500));
    if(legacy&&!id){
      try{
        const found=loadSessions().find(s=>s.id===legacy&&s.input.mode===mode);
        if(found){const s=createProjectStore(found);setProjectId(s.projectId);queueProject(s.projectId,s.session,'imported');}
        else setLoadError('That browser-local session could not be found.');
      }catch(e){setLoadError(e instanceof Error?e.message:'Could not read browser saves.');}
      setLoading(false);return;
    }
    if(!id){setLoading(false);return;}
    openProject(id,mode).then(s=>{if(!stopped){setProjectId(s.projectId);setDraftTextState(s.session.input.text);}}).catch(e=>{
      if(!stopped)setLoadError(e instanceof Error?e.message:'Could not load this project.');
    }).finally(()=>{if(!stopped)setLoading(false);});
    return ()=>{stopped=true;};
  },[mode]);
  useEffect(()=>projectId?subscribeProject(projectId,()=>tick(n=>n+1)):undefined,[projectId]);
  useEffect(()=>{
    const listener=()=>{void invalidateMultiverse(qc);};
    window.addEventListener('multiverse:saved',listener);
    return ()=>window.removeEventListener('multiverse:saved',listener);
  },[qc]);
  useEffect(()=>{
    const before=(event:BeforeUnloadEvent)=>{
      const pending=projectSnapshot(projectId);
      if(pending&&pending.status!=='saved'){event.preventDefault();event.returnValue='';}
    };
    window.addEventListener('beforeunload',before);
    return ()=>window.removeEventListener('beforeunload',before);
  },[projectId]);
  const commit=useCallback((next:ExplorationSession,action:'started'|'generated'|'explored'|'modified'|'checkpoint'|'restored'|'draft'='modified')=>{
    let id=liveProjectId.current;
    if(!id){const created=createProjectStore(next);id=created.projectId;setProjectId(id);}
    queueProject(id,next,action);
    tick(n=>n+1);setError(null);
    const url=new URL(window.location.href);url.search='';url.searchParams.set('project',id);
    window.history.replaceState(null,'',url.pathname+url.search);
  },[projectId]);
  const setDraftText=useCallback((text:string)=>{
    setDraftTextState(text);
    if(loading||session)return;
    const now=new Date().toISOString();
    const next:ExplorationSession={...(document??{}),id:document?.id??crypto.randomUUID(),title:text.trim().slice(0,200)||'Untitled experiment',input:{text:text.slice(0,500),mode,weirdness:document?.input.weirdness??readPrefs().defaultWeirdness},possibilities:[],history:[],checkpoints:[],favorites:[],createdAt:document?.createdAt??now,updatedAt:now,draft:true};
    commit(next,'draft');
  },[mode,session,document,loading,commit]);
  const setDraftWeirdness=useCallback((weirdness:1|2|3)=>{
    if(loading||session)return;
    const now=new Date().toISOString();
    const next:ExplorationSession=document??{id:crypto.randomUUID(),title:draftTextState.trim().slice(0,200)||'Untitled experiment',input:{text:draftTextState,mode},possibilities:[],history:[],checkpoints:[],favorites:[],createdAt:now,updatedAt:now,draft:true};
    commit({...next,input:{...next.input,weirdness},updatedAt:now},'draft');
  },[document,commit,loading,session,draftTextState,mode]);
  const startWith=useCallback((text:string,factory:(input:ExplorationSession['input'])=>ExplorationSession,weirdness?:1|2|3)=>{
    if(loading)return 'Your previous work is still loading. Please wait a moment.';
    const check=validateInput(text,mode);if(!check.valid)return check.error??'Add a little more detail.';
    try{
      const input={text:normalizeInput(text),mode,seed:Date.now(),weirdness};
      const next=factory(input);
      const latest=projectSnapshot(liveProjectId.current)?.session;
      if(latest){next.id=latest.id;next.createdAt=latest.createdAt;}
      commit(next,'generated');
      return null;
    }catch(e){return e instanceof Error?e.message:'The local engine could not construct this idea.';}
  },[mode,document,loading,commit]);
  const start=useCallback((text:string,weirdness?:1|2|3)=>startWith(text,createSession,weirdness),[startWith]);
  const setDraftLabSettings=useCallback((settings:NonNullable<ExplorationSession['uiState']>['labSettings'])=>{
    if(loading||!settings)return;
    const now=new Date().toISOString();
    const next:ExplorationSession=projectSnapshot(liveProjectId.current)?.session??{id:crypto.randomUUID(),title:draftTextState.trim().slice(0,200)||'Untitled experiment',input:{text:draftTextState,mode},possibilities:[],history:[],checkpoints:[],favorites:[],createdAt:now,updatedAt:now,draft:true};
    commit({...next,input:next.draft?{...next.input,lab:settings}:next.input,uiState:{...next.uiState,labSettings:settings},updatedAt:now},next.draft?'draft':'modified');
  },[document,draftTextState,mode,loading,commit]);
  const setLabDraft=useCallback((text:string,settings:NonNullable<ExplorationSession['uiState']>['labSettings'])=>{
    if(loading||!settings)return;
    const latest=projectSnapshot(liveProjectId.current)?.session;
    if(latest&&!latest.draft)return;
    const now=new Date().toISOString();
    const clean=text.slice(0,500);
    const next:ExplorationSession=latest??{id:crypto.randomUUID(),title:'Untitled experiment',input:{text:clean,mode},possibilities:[],history:[],checkpoints:[],favorites:[],createdAt:now,updatedAt:now,draft:true};
    setDraftTextState(clean);
    commit({...next,title:clean.trim()||'Untitled experiment',input:{...next.input,text:clean,lab:settings},uiState:{...next.uiState,labSettings:settings,labPrompt:clean},updatedAt:now},'draft');
  },[loading,mode,commit]);
  const setSelectedId=useCallback((id:string|null)=>{
    if(!session)return;
    const prior=session.selectedId;
    if(id===prior)return;
    const next={...session,selectedId:id??undefined,updatedAt:new Date().toISOString()};
    if(id)next.history=[...session.history,{id:crypto.randomUUID(),possibilityId:id,action:'Entered world',timestamp:next.updatedAt}];
    commit(next,'explored');
  },[session,commit]);
  const add=useCallback((p:Possibility,action:string)=>{
    if(session)commit(addToSession(session,p,action),/variation|mutat/i.test(action)?'modified':'explored');
  },[session,commit]);
  const update=useCallback((fn:(s:ExplorationSession)=>ExplorationSession,select?:string|null)=>{
    const current=projectSnapshot(liveProjectId.current)?.session;
    if(!current||current.draft)return;
    try{const next=fn(current);if(select!==undefined)next.selectedId=select??undefined;commit(next,'modified');}
    catch(e){setError(e instanceof Error?e.message:'This action failed.');}
  },[session,commit]);
  const toggleFavorite=useCallback((id:string)=>{
    if(session)commit({...session,favorites:session.favorites.includes(id)?session.favorites.filter(x=>x!==id):[...session.favorites,id],updatedAt:new Date().toISOString()},'modified');
  },[session,commit]);
  const save=useCallback(async()=>{
    if(!projectId)return false;
    return flushProject(projectId);
  },[projectId]);
  const checkpoint=useCallback((label?:string)=>{if(session)commit(createCheckpoint(session,label),'checkpoint');},[session,commit]);
  const restore=useCallback((id:string)=>{
    if(!session)return;
    try{commit(restoreCheckpoint(session,id),'restored');}catch(e){setError(e instanceof Error?e.message:'Could not restore checkpoint.');}
  },[session,commit]);
  const reset=useCallback(()=>{
    if(projectId)void flushProject(projectId);
    rememberActive(mode,null);setProjectId(null);setDraftTextState('');setLoadError(null);setError(null);
    window.history.replaceState(null,'',window.location.pathname);
  },[projectId,mode]);
  const recoverCopy=useCallback(async()=>{
    if(!projectId)return;
    const copy=await recoverProjectCopy(projectId);
    setProjectId(copy.projectId);
    window.history.replaceState(null,'',`${window.location.pathname}?project=${encodeURIComponent(copy.projectId)}`);
  },[projectId]);
  const reloadLatest=useCallback(async()=>{
    if(!projectId)return;
    // Recovery cache is retained until explicitly copied or dismissed by the user.
    if(!window.confirm('Reopen the server version? Keep a recovery copy first if you need these local changes.'))return;
    try{localStorage.removeItem(`multiverse-engine:recovery:${projectId}`);}catch{/* optional cache */}
    discardLiveStore(projectId);
    const latest=await openProject(projectId,mode);
    setProjectId(latest.projectId);tick(n=>n+1);
  },[projectId,mode]);
  const roots=useMemo(()=>session?.possibilities.filter(p=>!p.parentIds.length).slice(0,3)??[],[session]);
  const selected=useMemo(()=>session?.possibilities.find(p=>p.id===selectedId)??null,[session,selectedId]);
  const meta=useMemo(()=>{
    if(!session)return null;
    try{const s=generatePossibilities(session.input);return {classification:s.classification,keywords:s.keywords,notice:s.notice,diversity:s.diversity,surprise:s.surprise};}catch{return null;}
  },[session?.input.text,session?.input.mode,session?.input.seed]);
  const status:SaveState=state?.status??'unsaved';
  return {session,selected,selectedId,setSelectedId,roots,meta,error:error??state?.error??null,setError,loadError,loading,start,startWith,setLabDraft,setDraftLabSettings,draftLabSettings:document?.uiState?.labSettings,add,update,toggleFavorite,save,checkpoint,restore,reset,status,projectId,draftText,setDraftText,setDraftWeirdness,draftWeirdness:document?.input.weirdness,recoverCopy,reloadLatest};
}
export type Exploration=ReturnType<typeof useExploration>;
