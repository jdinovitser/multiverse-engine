import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { and, desc, eq, ilike, isNull, isNotNull } from 'drizzle-orm';
import { db, multiverseProjects as projects, multiverseVersions as versions, multiverseActivity as activity } from '@workspace/db';
import { SaveMultiverseProjectBody,UpdateMultiverseProjectBody,DuplicateMultiverseProjectBody,RestoreMultiverseVersionBody,GetMultiverseProjectResponse,ListMultiverseProjectsResponse,ListMultiverseVersionsResponse,ListMultiverseActivityResponse } from '@workspace/api-zod';
import { sessionDocument,ProjectError } from '../lib/project-validation';
import { expectRevision,ownedProject,projectJson,writeVersion } from '../lib/projects';
const router=Router();
const idOf=(value:string|string[])=>Array.isArray(value)?value[0]!:value;

router.get('/identity',(_req,res)=>{res.json({ready:true,storage:'PostgreSQL; private anonymous browser identity'});});
router.get('/projects',async(req,res):Promise<void>=>{
  const rows=await db.select().from(projects).where(and(eq(projects.ownerId,res.locals.ownerId),req.query.trash==='true'?isNotNull(projects.deletedAt):isNull(projects.deletedAt))).orderBy(desc(projects.updatedAt));
  res.json(ListMultiverseProjectsResponse.parse(rows.map(projectJson)));
});
router.get('/projects/:id',async(req,res):Promise<void>=>{
  const p=await ownedProject(res.locals.ownerId,idOf(req.params.id!));
  res.json(GetMultiverseProjectResponse.parse(projectJson(p)));
});
router.put('/projects/:id',async(req,res):Promise<void>=>{
  const body=SaveMultiverseProjectBody.parse(req.body);
  const document=sessionDocument.parse(body.session);
  if(body.mode!==document.input.mode)throw new ProjectError(400,'Project mode does not match the session.');
  const id=idOf(req.params.id!);
  if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))throw new ProjectError(400,'Invalid project identifier.');
  const result=await db.transaction(async tx=>{
    const [prior]=await tx.select().from(projects).where(eq(projects.id,id)).for('update');
    if(prior&&prior.ownerId!==res.locals.ownerId)throw new ProjectError(404,'Project not found.');
    if(prior){
      const [replayed]=await tx.select({id:versions.id}).from(versions).where(and(eq(versions.projectId,id),eq(versions.mutationId,body.mutationId)));
      if(replayed)return prior;
      expectRevision(prior,body.expectedRevision);
      if(prior.deletedAt)throw new ProjectError(409,'This project is in the archive trash. Restore it before editing.');
      if(prior.mode!==body.mode)throw new ProjectError(400,'An existing project cannot change experience.');
      const [next]=await tx.update(projects).set({title:body.title,session:document as unknown as Record<string,unknown>,revision:prior.revision+1,updatedAt:new Date()}).where(eq(projects.id,id)).returning();
      await writeVersion(tx,next!,body.action,body.mutationId);
      return next!;
    }
    if(body.expectedRevision!==0)throw new ProjectError(409,'Project is missing; your local work was not overwritten.');
    const [next]=await tx.insert(projects).values({id,ownerId:res.locals.ownerId,title:body.title,mode:body.mode,session:document as unknown as Record<string,unknown>}).onConflictDoNothing().returning();
    if(!next)throw new ProjectError(409,'A save is already in progress. Please retry.');
    await writeVersion(tx,next,body.action==='draft'?'draft':body.action==='imported'?'imported':'started',body.mutationId);
    return next;
  });
  res.json(GetMultiverseProjectResponse.parse(projectJson(result)));
});
router.patch('/projects/:id',async(req,res):Promise<void>=>{
  const b=UpdateMultiverseProjectBody.parse(req.body),id=idOf(req.params.id!);
  const result=await db.transaction(async tx=>{
    const p=await ownedProject(res.locals.ownerId,id,tx,true);
    expectRevision(p,b.expectedRevision);
    const [next]=await tx.update(projects).set({...(b.title!==undefined?{title:b.title}:{}),...(b.status!==undefined?{status:b.status}:{}),...(b.favorite!==undefined?{favorite:b.favorite}:{}),...(b.deleted!==undefined?{deletedAt:b.deleted?new Date():null}:{}),revision:p.revision+1,updatedAt:new Date()}).where(eq(projects.id,id)).returning();
    const action=b.deleted!==undefined?(b.deleted?'deleted':'recovered'):b.status!==undefined?(b.status==='completed'?'completed':'reopened'):b.title!==undefined?'renamed':'favorited';
    await writeVersion(tx,next!,action);
    return next!;
  });
  res.json(GetMultiverseProjectResponse.parse(projectJson(result)));
});
router.post('/projects/:id/duplicate',async(req,res):Promise<void>=>{
  const b=DuplicateMultiverseProjectBody.parse(req.body),source=await ownedProject(res.locals.ownerId,idOf(req.params.id!));
  let document=source.session;
  if(b.versionId){
    const [v]=await db.select().from(versions).where(and(eq(versions.id,b.versionId),eq(versions.projectId,source.id)));
    if(!v)throw new ProjectError(404,'Version not found.');
    document=v.session;
  }
  const result=await db.transaction(async tx=>{
    const id=randomUUID(),now=new Date().toISOString();
    const [copy]=await tx.insert(projects).values({id,ownerId:res.locals.ownerId,title:`${source.title.slice(0,185)} · copy`,mode:source.mode,session:{...document,id,createdAt:now,updatedAt:now}}).returning();
    await writeVersion(tx,copy!,'duplicated');
    return copy!;
  });
  res.status(201).json(GetMultiverseProjectResponse.parse(projectJson(result)));
});
router.get('/projects/:id/versions',async(req,res):Promise<void>=>{
  const p=await ownedProject(res.locals.ownerId,idOf(req.params.id!));
  const rows=await db.select().from(versions).where(eq(versions.projectId,p.id)).orderBy(desc(versions.revision));
  res.json(ListMultiverseVersionsResponse.parse(rows.map(v=>({id:v.id,projectId:v.projectId,revision:v.revision,title:v.title,action:v.action,session:v.session,createdAt:v.createdAt.toISOString()}))));
});
router.post('/projects/:id/restore',async(req,res):Promise<void>=>{
  const b=RestoreMultiverseVersionBody.parse(req.body),id=idOf(req.params.id!);
  const result=await db.transaction(async tx=>{
    const p=await ownedProject(res.locals.ownerId,id,tx,true);
    expectRevision(p,b.expectedRevision);
    const [v]=await tx.select().from(versions).where(and(eq(versions.id,b.versionId),eq(versions.projectId,id)));
    if(!v)throw new ProjectError(404,'Version not found.');
    const [next]=await tx.update(projects).set({session:v.session,title:v.title,revision:p.revision+1,updatedAt:new Date(),deletedAt:null}).where(eq(projects.id,id)).returning();
    await writeVersion(tx,next!,'restored');
    return next!;
  });
  res.json(GetMultiverseProjectResponse.parse(projectJson(result)));
});
router.get('/activity',async(req,res):Promise<void>=>{
  const q=typeof req.query.q==='string'?req.query.q.slice(0,200):'';
  const type=typeof req.query.type==='string'?req.query.type:'';
  const rows=await db.select().from(activity).where(and(eq(activity.ownerId,res.locals.ownerId),eq(activity.hidden,false),q?ilike(activity.title,`%${q.replace(/[%_\\]/g,'\\$&')}%`):undefined,type&&type!=='all'?eq(activity.activityType,type):undefined)).orderBy(desc(activity.createdAt)).limit(2000);
  res.json(ListMultiverseActivityResponse.parse(rows.map(a=>({id:a.id,projectId:a.projectId,title:a.title,activityType:a.activityType,versionId:a.versionId,createdAt:a.createdAt.toISOString()}))));
});
router.delete('/activity/:id',async(req,res):Promise<void>=>{
  const rows=await db.update(activity).set({hidden:true}).where(and(eq(activity.id,idOf(req.params.id!)),eq(activity.ownerId,res.locals.ownerId))).returning({id:activity.id});
  if(!rows.length)throw new ProjectError(404,'History entry not found.');
  res.sendStatus(204);
});
export default router;
