import { z } from 'zod';
import { facilityValidationIssues } from './facility-validation';
const possibility=z.object({
  id:z.string().min(1).max(100),title:z.string().max(500),
  description:z.string().max(1000000),parentIds:z.array(z.string()).max(500),
  mode:z.enum(['what-if','make-it-weird']),features:z.array(z.string()).max(100),
  questions:z.array(z.string()).max(100),decisions:z.array(z.string()).max(100),
}).passthrough();
export const sessionDocument=z.object({
  id:z.string().min(1).max(100),title:z.string().max(500),
  input:z.object({text:z.string().max(500),mode:z.enum(['what-if','make-it-weird']),weirdness:z.number().int().min(1).max(3).optional(),seed:z.number().optional()}).passthrough(),
  possibilities:z.array(possibility).max(300),
  history:z.array(z.object({id:z.string(),possibilityId:z.string(),action:z.string(),timestamp:z.string()})).max(5000),
  checkpoints:z.array(z.object({id:z.string(),label:z.string().max(300),snapshot:z.string().max(2000000),createdAt:z.string()})).max(100),
  favorites:z.array(z.string()).max(300),
  createdAt:z.string(),updatedAt:z.string(),selectedId:z.string().optional(),
}).passthrough().superRefine((s,ctx)=>{
  for(const message of facilityValidationIssues(s))ctx.addIssue({code:'custom',message});
  const ids=new Set(s.possibilities.map(p=>p.id));
  if(ids.size!==s.possibilities.length)ctx.addIssue({code:'custom',message:'Duplicate world identifiers.'});
  if(s.selectedId&&!ids.has(s.selectedId))ctx.addIssue({code:'custom',message:'Selected world does not exist.'});
  for(const p of s.possibilities){
    if(p.mode!==s.input.mode)ctx.addIssue({code:'custom',message:'World mode does not match project.'});
    if(p.parentIds.some(id=>!ids.has(id)))ctx.addIssue({code:'custom',message:'World lineage is incomplete.'});
  }
});
export class ProjectError extends Error { constructor(public status:number,message:string){super(message);} }
