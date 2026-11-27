import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { db, multiverseProjects as projects, multiverseVersions as versions, multiverseActivity as activity, type MultiverseProjectRow } from '@workspace/db';
import { ProjectError } from './project-validation';

type Tx=Parameters<Parameters<typeof db.transaction>[0]>[0];
export function projectJson(p:MultiverseProjectRow) {
  return {id:p.id,title:p.title,mode:p.mode,status:p.status,favorite:p.favorite,revision:p.revision,session:p.session,createdAt:p.createdAt.toISOString(),updatedAt:p.updatedAt.toISOString(),deletedAt:p.deletedAt?.toISOString()??null};
}
export async function ownedProject(ownerId:string,id:string,tx:Tx|typeof db=db,lock=false):Promise<MultiverseProjectRow>{
  const query=tx.select().from(projects).where(and(eq(projects.id,id),eq(projects.ownerId,ownerId)));
  const [p]=await (lock?query.for('update'):query);
  if(!p)throw new ProjectError(404,'This project was not found for this browser identity.');
  return p;
}
export async function writeVersion(tx:Tx,p:MultiverseProjectRow,action:string,mutationId:string=randomUUID()):Promise<void>{
  const id=randomUUID();
  await tx.insert(versions).values({id,projectId:p.id,revision:p.revision,title:p.title,action,mutationId,session:p.session});
  await tx.insert(activity).values({id:randomUUID(),ownerId:p.ownerId,projectId:p.id,title:p.title,activityType:action,versionId:id});
}
export function expectRevision(p:MultiverseProjectRow,expected:number):void{
  if(p.revision!==expected)throw new ProjectError(409,'A newer version exists. Your changes were not overwritten. Keep a recovery copy or reopen the latest project.');
}
