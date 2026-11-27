import { objectStorageClient } from './objectStorage';
export function privateAsset(relative:string){
  const dir=process.env.PRIVATE_OBJECT_DIR;
  if(!dir)throw new Error('Artwork storage is not configured.');
  const path=dir.replace(/^\/+/,'').replace(/\/$/,'');
  const split=path.indexOf('/');
  if(split<0)throw new Error('Artwork storage path is incomplete.');
  return objectStorageClient.bucket(path.slice(0,split)).file(`${path.slice(split+1)}/${relative}`);
}
