import { randomUUID } from 'node:crypto';
import cookieParser from 'cookie-parser';
import type { Request, Response, NextFunction } from 'express';

const secret=process.env.SESSION_SECRET;
if(!secret)throw new Error('SESSION_SECRET must be configured before anonymous persistence can start.');
export const parseAnonymousCookie=cookieParser(secret);
export function anonymousIdentity(req:Request,res:Response,next:NextFunction):void {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Vary','Cookie');
  // API requests use same-origin cookies and JSON. Reject cross-site writes.
  if(!['GET','HEAD','OPTIONS'].includes(req.method)){
    const origin=req.get('origin');
    const expectedHost=req.get('x-forwarded-host')?.split(',')[0]?.trim()??req.get('host');
    if(origin){
      try{if(new URL(origin).host!==expectedHost){res.status(403).json({error:'Cross-origin changes are not allowed.'});return;}}
      catch{res.status(403).json({error:'Invalid origin.'});return;}
    }
    if(!req.is('application/json')&&req.method!=='DELETE'){res.status(415).json({error:'Send changes as application/json.'});return;}
  }
  let owner:unknown=req.signedCookies?.mv_identity;
  if(typeof owner!=='string'||!/^[0-9a-f-]{36}$/.test(owner)){
    owner=randomUUID();
  }
  const secure=req.secure||req.get('x-forwarded-proto')?.split(',')[0]==='https';
  res.cookie('mv_identity',owner,{signed:true,httpOnly:true,secure,sameSite:secure?'none':'lax',maxAge:365*24*60*60*1000,path:'/api'});
  res.locals.ownerId=owner;
  next();
}
