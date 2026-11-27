import { Router } from 'express';
import { and,desc,eq,isNull } from 'drizzle-orm';
import { db,multiverseImages as images,multiverseProjects as projects } from '@workspace/db';
import { ListMultiverseImagesResponse,ListAllMultiverseImagesResponse } from '@workspace/api-zod';
import { ownedProject } from '../lib/projects';
import { privateAsset } from '../lib/art-storage';
import { ProjectError } from '../lib/project-validation';
import { ObjectStorageService } from '../lib/objectStorage';

export const featuredArtRouter=Router();
featuredArtRouter.get('/art/:name',async(req,res,next):Promise<void>=>{
  const name=String(req.params.name);
  if(!['entrance','forest','lab','ocean'].includes(name)){res.sendStatus(404);return;}
  try{
    const file=privateAsset(`featured/${name}.jpg`);
    const [exists]=await file.exists();
    if(!exists){res.status(404).json({error:'Featured artwork is not available.'});return;}
    res.set({'Content-Type':'image/jpeg','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'});
    file.createReadStream().on('error',next).pipe(res);
  }catch(e){next(e);}
});
const router=Router();
function imageJson(i:typeof images.$inferSelect){
  return {id:i.id,projectId:i.projectId,possibilityId:i.possibilityId,prompt:i.prompt,style:i.style,status:i.status,url:i.objectPath?`/api/multiverse/images/${i.id}/file`:null,error:i.error,createdAt:i.createdAt.toISOString()};
}
router.get('/projects/:id/images',async(req,res):Promise<void>=>{
  const p=await ownedProject(res.locals.ownerId,String(req.params.id));
  const rows=await db.select().from(images).where(and(eq(images.projectId,p.id),eq(images.ownerId,res.locals.ownerId))).orderBy(desc(images.createdAt));
  res.json(ListMultiverseImagesResponse.parse(rows.map(imageJson)));
});
router.get('/images',async(_req,res):Promise<void>=>{
  const rows=await db.select({image:images}).from(images).innerJoin(projects,eq(images.projectId,projects.id)).where(and(eq(images.ownerId,res.locals.ownerId),isNull(projects.deletedAt))).orderBy(desc(images.createdAt));
  res.json(ListAllMultiverseImagesResponse.parse(rows.map(r=>imageJson(r.image))));
});
router.get('/images/:id/file',async(req,res,next):Promise<void>=>{
  const [image]=await db.select().from(images).where(and(eq(images.id,String(req.params.id)),eq(images.ownerId,res.locals.ownerId)));
  if(!image||!image.objectPath)throw new ProjectError(404,'Artwork not found for this browser.');
  const storage=new ObjectStorageService();
  try{
    const file=await storage.getObjectEntityFile(image.objectPath);
    res.set({'Content-Type':'image/png','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'});
    file.createReadStream().on('error',next).pipe(res);
  }catch{res.status(404).json({error:'This saved artwork is temporarily unavailable.'});}
});
// Intentionally no POST/PUT or generation provider: this router is read-only.
export default router;
