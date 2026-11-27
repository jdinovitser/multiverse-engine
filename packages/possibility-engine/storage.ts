import type { ExplorationSession } from './types';
const key='multiverse-engine:sessions:v1';
function storage():Storage {
  if(typeof localStorage==='undefined')throw new Error('Browser storage is unavailable. You can explore, but cannot save on this device.');
  return localStorage;
}
function isSession(value:unknown):value is ExplorationSession {
  if(!value||typeof value!=='object')return false;
  const s=value as ExplorationSession;
  return typeof s.id==='string'&&typeof s.title==='string'&&typeof s.createdAt==='string'&&!!s.input&&(s.input.mode==='what-if'||s.input.mode==='make-it-weird')&&Array.isArray(s.possibilities)&&s.possibilities.every(p=>typeof p.id==='string'&&typeof p.title==='string'&&typeof p.description==='string'&&Array.isArray(p.features)&&Array.isArray(p.questions)&&Array.isArray(p.decisions)&&Array.isArray(p.parentIds)&&!!p.score)&&Array.isArray(s.favorites)&&Array.isArray(s.history)&&Array.isArray(s.checkpoints);
}
export function loadSessions():ExplorationSession[] {
  let raw:string|null;
  try{raw=storage().getItem(key);}catch{throw new Error('Your browser blocked saved explorations. Allow local storage to save on this device.');}
  if(!raw)return [];
  try{
    const sessions:unknown=JSON.parse(raw);
    if(!Array.isArray(sessions)||!sessions.every(isSession))throw new Error();
    return sessions.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
  }catch{throw new Error('Saved explorations could not be read. Existing data has not been overwritten.');}
}
export function saveSession(session:ExplorationSession):void {
  if(!isSession(session))throw new Error('This exploration is incomplete and cannot be saved.');
  const sessions=loadSessions();
  const next=[session,...sessions.filter(s=>s.id!==session.id)];
  try{storage().setItem(key,JSON.stringify(next));}catch{throw new Error('There is not enough browser storage to save this exploration. Remove an older exploration or download a concept.');}
}
export function deleteSession(id:string):void {
  const next=loadSessions().filter(s=>s.id!==id);
  try{storage().setItem(key,JSON.stringify(next));}catch{throw new Error('The browser could not remove this exploration. Please try again.');}
}
