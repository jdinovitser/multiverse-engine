import { getMultiverseIdentity, getMultiverseProject, saveMultiverseProject, type MultiverseProject } from '@workspace/api-client-react';
import type { ExplorationSession, Mode } from '@/lib/engine';
import { errorMessage } from '@/lib/projects';

export type SaveState='unsaved'|'changed'|'saving'|'saved'|'error'|'conflict';
type Action='started'|'generated'|'explored'|'modified'|'variation'|'saved'|'checkpoint'|'restored'|'imported'|'draft';
export interface SyncSnapshot { projectId:string; session:ExplorationSession; revision:number; status:SaveState; error:string|null; title:string; pendingAction:Action }
interface Outbox { snapshot:SyncSnapshot; listeners:Set<()=>void>; timer?:ReturnType<typeof setTimeout>; running?:Promise<boolean>; dirty:boolean; mutationId:string }
const stores=new Map<string,Outbox>();
let identity:Promise<unknown>|null=null;
export function ensureIdentity(){return identity??=(getMultiverseIdentity().catch(e=>{identity=null;throw e;}));}
const recoveryKey=(id:string)=>`multiverse-engine:recovery:${id}`;
const activeKey=(mode:Mode)=>`multiverse-engine:active:${mode}`;
function publish(store:Outbox,patch:Partial<SyncSnapshot>){
  store.snapshot={...store.snapshot,...patch};
  for(const listener of store.listeners)listener();
}
export function subscribeProject(id:string,listener:()=>void){
  stores.get(id)?.listeners.add(listener);
  return ()=>{stores.get(id)?.listeners.delete(listener);};
}
export const projectSnapshot=(id:string|null)=>id?stores.get(id)?.snapshot??null:null;
export function rememberActive(mode:Mode,id:string|null){
  try{if(id)localStorage.setItem(activeKey(mode),id);else localStorage.removeItem(activeKey(mode));}catch{/* Backend persistence remains available when browser cache is blocked. */}
}
export function activeProject(mode:Mode):string|null{try{return localStorage.getItem(activeKey(mode));}catch{return null;}}
function persistRecovery(store:Outbox){
  try{localStorage.setItem(recoveryKey(store.snapshot.projectId),JSON.stringify({session:store.snapshot.session,revision:store.snapshot.revision,title:store.snapshot.title,action:store.snapshot.pendingAction,mutationId:store.mutationId}));}
  catch{/* Save indicator only confirms server persistence, never this optional recovery cache. */}
}
function makeStore(id:string,session:ExplorationSession,revision=0,title=session.title):Outbox {
  const store:Outbox={snapshot:{projectId:id,session,revision,title,status:revision?'saved':'unsaved',error:null,pendingAction:'started'},listeners:new Set(),dirty:false,mutationId:crypto.randomUUID()};
  stores.set(id,store);
  return store;
}
export function createProjectStore(session:ExplorationSession,id=crypto.randomUUID()):SyncSnapshot{
  const store=makeStore(id,{...session,id});
  rememberActive(session.input.mode,id);
  return store.snapshot;
}
export function queueProject(id:string,session:ExplorationSession,action:Action='modified',delay=550):void{
  const store=stores.get(id);
  if(!store)throw new Error('Project is not ready to save.');
  store.dirty=true;
  // Do not guess a new revision when another tab has changed this project.
  publish(store,{session:{...session,id},...(['draft','generated','started'].includes(action)?{title:session.title}:{}),pendingAction:action,status:store.snapshot.status==='conflict'?'conflict':'changed'});
  persistRecovery(store);
  if(store.timer)clearTimeout(store.timer);
  if(store.snapshot.status!=='conflict')store.timer=setTimeout(()=>{void flushProject(id);},delay);
}
export async function flushProject(id:string):Promise<boolean>{
  const store=stores.get(id);
  if(!store)return false;
  if(store.timer){clearTimeout(store.timer);store.timer=undefined;}
  if(store.running){await store.running;return store.dirty&&store.snapshot.status!=='conflict'?flushProject(id):store.snapshot.status==='saved';}
  if(!store.dirty)return store.snapshot.status==='saved';
  if(store.snapshot.status==='conflict')return false;
  const sent=store.snapshot,mutationId=store.mutationId;
  store.dirty=false;
  publish(store,{status:'saving',error:null});
  const work=(async()=>{
    try{
      await ensureIdentity();
      const saved=await saveMultiverseProject(id,{title:sent.title.slice(0,200)||'Untitled experiment',mode:sent.session.input.mode,session:sent.session as unknown as Record<string,unknown>,expectedRevision:sent.revision,action:sent.pendingAction,mutationId});
      store.mutationId=crypto.randomUUID();
      publish(store,{revision:saved.revision,title:saved.title,status:store.dirty?'changed':'saved',error:null});
      if(store.dirty)persistRecovery(store);
      else try{localStorage.removeItem(recoveryKey(id));}catch{/* No cache to remove. */}
      window.dispatchEvent(new CustomEvent('multiverse:saved',{detail:{id}}));
      return true;
    }catch(e){
      store.dirty=true;
      publish(store,{status:(e as {status?:number}).status===409?'conflict':'error',error:errorMessage(e,'Autosave failed. Your draft remains here. Retry saving or keep a recovery copy.')});
      persistRecovery(store);
      return false;
    }finally{store.running=undefined;}
  })();
  store.running=work;
  const success=await work;
  if(success&&store.dirty)return flushProject(id);
  return success;
}
export async function openProject(id:string,mode:Mode):Promise<SyncSnapshot>{
  const live=stores.get(id);
  if(live&&live.snapshot.status!=='saved'){rememberActive(mode,id);return live.snapshot;}
  await ensureIdentity();
  let remote:MultiverseProject;
  try{remote=await getMultiverseProject(id);}
  catch(e){
    // A browser can close between local recovery capture and its first backend save.
    try{
      const cache=JSON.parse(localStorage.getItem(recoveryKey(id))??'null');
      if((e as {status?:number}).status===404&&cache?.revision===0&&cache.session?.input?.mode===mode){
        const recovered=makeStore(id,cache.session,0,cache.title);
        recovered.mutationId=cache.mutationId??crypto.randomUUID();
        queueProject(id,cache.session,cache.action??'draft');
        rememberActive(mode,id);
        return recovered.snapshot;
      }
    }catch{/* Preserve the original load error. */}
    throw e;
  }
  if(remote.mode!==mode)throw new Error('That project belongs to the other destination.');
  if(remote.deletedAt)throw new Error('This world is in Trash. Restore it in My Multiverse first.');
  const session=remote.session as unknown as ExplorationSession;
  if(!Array.isArray(session.possibilities)||!session.input)throw new Error('This project document could not be read.');
  const store=makeStore(id,session,remote.revision,remote.title);
  try{
    const cached=JSON.parse(localStorage.getItem(recoveryKey(id))??'null') as {session:ExplorationSession;revision:number;action:Action;mutationId:string}|null;
    if(cached?.session&&cached.revision===remote.revision){
      store.mutationId=cached.mutationId;
      queueProject(id,cached.session,cached.action);
    }else if(cached?.session){
      store.dirty=true;
      publish(store,{session:cached.session,status:'conflict',error:'A local recovery draft and a newer server version both exist. Keep this draft as a copy, or reopen the latest version.'});
    }
  }catch{/* Invalid recovery caches never replace the server project. */}
  rememberActive(mode,id);
  return store.snapshot;
}
export async function recoverProjectCopy(id:string):Promise<SyncSnapshot>{
  const source=stores.get(id);
  if(!source)throw new Error('There is no local project to recover.');
  const copy=createProjectStore({...source.snapshot.session,title:`${source.snapshot.title} · recovered`});
  queueProject(copy.projectId,copy.session,'imported',0);
  await flushProject(copy.projectId);
  return projectSnapshot(copy.projectId)!;
}
export async function importLocalSession(session:ExplorationSession):Promise<MultiverseProject>{
  await ensureIdentity();
  const id=crypto.randomUUID();
  return saveMultiverseProject(id,{title:session.title.slice(0,200),mode:session.input.mode,session:{...session,id} as unknown as Record<string,unknown>,expectedRevision:0,action:'imported',mutationId:crypto.randomUUID()});
}
export function discardLiveStore(id:string){stores.delete(id);}
