import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { createSession,addToSession,mutatePossibility } from './index';
const base='http://localhost:80/api/multiverse';
type Browser={cookie:string};
async function request(browser:Browser,path:string,method='GET',body?:unknown){
  const response=await fetch(base+path,{method,headers:{...(browser.cookie?{Cookie:browser.cookie}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const cookie=response.headers.get('set-cookie');
  if(cookie)browser.cookie=cookie.split(';')[0]!;
  return response;
}
test('backend saves, protects ownership, rejects stale writes, preserves versions and restores trash',async()=>{
  const a={cookie:''},b={cookie:''};
  assert.equal((await request(a,'/identity')).status,200);
  assert.equal((await request(b,'/identity')).status,200);
  const id=randomUUID(),session=createSession({text:'Create a neighborhood cafe for API verification',mode:'make-it-weird',seed:41});
  session.id=id;
  const payload={title:session.title,mode:session.input.mode,session,expectedRevision:0,action:'started',mutationId:randomUUID()};
  let response=await request(a,`/projects/${id}`,'PUT',payload);
  assert.equal(response.status,200,await response.clone().text());
  let p=await response.json();
  assert.equal(p.revision,1);
  assert.equal((await request(b,`/projects/${id}`)).status,404);
  assert.equal((await request(b,`/projects/${id}/versions`)).status,404);
  assert.equal((await request(a,`/projects/${id}`,'PUT',payload)).status,200,'retry must be idempotent');
  const changed=addToSession(session,mutatePossibility({possibility:session.possibilities[0]!,operation:'Make it practical',seed:15}),'Made a practical version');
  response=await request(a,`/projects/${id}`,'PUT',{...payload,session:changed,expectedRevision:1,action:'modified',mutationId:randomUUID()});
  assert.equal(response.status,200,await response.clone().text());
  p=await response.json();assert.equal(p.revision,2);
  response=await request(a,`/projects/${id}`,'PUT',{...payload,expectedRevision:1,mutationId:randomUUID()});
  assert.equal(response.status,409,'stale tab cannot overwrite');
  let versions=await (await request(a,`/projects/${id}/versions`)).json();
  assert.equal(versions.length,2);
  response=await request(a,`/projects/${id}/restore`,'POST',{versionId:versions[1].id,expectedRevision:2});
  assert.equal(response.status,200);
  p=await response.json();assert.equal(p.revision,3);assert.equal(p.session.possibilities.length,3);
  versions=await (await request(a,`/projects/${id}/versions`)).json();
  assert.equal(versions.length,3,'newer version remains available after restore');
  response=await request(a,`/projects/${id}/duplicate`,'POST',{versionId:versions[1].id});
  assert.equal(response.status,201);
  const copy=await response.json();
  assert.notEqual(copy.id,id);assert.equal(copy.session.possibilities.length,4);
  assert.equal((await request(b,`/projects/${id}`,'PATCH',{expectedRevision:3,title:'Stolen'})).status,404);
  response=await request(a,`/projects/${id}`,'PATCH',{expectedRevision:3,favorite:true,status:'completed',title:'Verified API world'});
  assert.equal(response.status,200);p=await response.json();
  const journal=await (await request(a,'/activity?q=Verified')).json();
  assert.ok(journal.some((e:{projectId:string})=>e.projectId===id));
  assert.equal((await request(a,`/activity/${journal[0].id}`,'DELETE')).status,204);
  const retained=await (await request(a,`/projects/${id}/versions`)).json();
  assert.equal(retained.length,4,'hiding activity must retain versions');
  response=await request(a,`/projects/${id}`,'PATCH',{expectedRevision:p.revision,deleted:true});
  p=await response.json();assert.ok(p.deletedAt);
  assert.ok((await (await request(a,'/projects?trash=true')).json()).some((x:{id:string})=>x.id===id));
  response=await request(a,`/projects/${id}`,'PATCH',{expectedRevision:p.revision,deleted:false});
  p=await response.json();assert.equal(p.deletedAt,null);
  // Keep test-created work recoverable but out of the active collection.
  await request(a,`/projects/${id}`,'PATCH',{expectedRevision:p.revision,deleted:true});
  await request(a,`/projects/${copy.id}`,'PATCH',{expectedRevision:copy.revision,deleted:true});
});
test('paid image generation routes are absent and existing static paintings are served',async()=>{
  const a={cookie:''};await request(a,'/identity');
  for(const path of ['/projects/unknown/images','/images/generate','/generate-image','/openai/images']){
    const response=await request(a,path,'POST',{prompt:'This must never call a provider'});
    assert.equal(response.status,404,`generation route ${path} must not exist`);
  }
  for(const name of ['entrance','forest','lab','ocean']){
    const response=await request(a,`/art/${name}`);
    assert.equal(response.status,200);
    assert.match(response.headers.get('content-type')??'',/image\/jpeg/);
    assert.ok((await response.arrayBuffer()).byteLength>10000);
  }
});
