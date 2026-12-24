import {env} from 'cloudflare:workers';
import {isAdmin} from '../../admin-auth';
import {MAX_PHOTOS} from '../../creations';
import {creationExists,photoBytes,storePhoto} from '../../photo-store';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'};
const fail=(error:string,status=400)=>Response.json({error},{status,headers});
async function current(id:string){
 await env.DB!.prepare('INSERT OR IGNORE INTO creation_photo_sets (creation_id,photo_ids) VALUES (?,?)').bind(id,JSON.stringify([id])).run();
 const row=await env.DB!.prepare('SELECT photo_ids FROM creation_photo_sets WHERE creation_id=?').bind(id).first<{photo_ids:string}>();
 if(!row)throw Error();
 return {raw:row.photo_ids,ids:JSON.parse(row.photo_ids) as string[]};
}
async function update(id:string,raw:string,ids:string[]){
 const r=await env.DB!.prepare('UPDATE creation_photo_sets SET photo_ids=? WHERE creation_id=? AND photo_ids=?').bind(JSON.stringify(ids),id,raw).run();
 return !!r.meta.changes;
}
export async function POST(request:Request){
 if(!await isAdmin())return fail('Accès réservé à Fred.',403);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return fail('Format invalide.');
 if(Number(request.headers.get('content-length')||0)>6_000_000)return fail('Photo trop volumineuse.',413);
 try{
  const f=await request.formData(),id=f.get('id');
  if(typeof id!=='string'||!await creationExists(id))return fail('Création introuvable.',404);
  const c=await current(id);
  if(c.ids.length>=MAX_PHOTOS)return fail('10 photos maximum.');
  let bytes:Uint8Array;
  try{bytes=await photoBytes(f.get('image'))}catch(e){return fail(e instanceof Error?e.message:'Photo invalide.')}
  const nextId='new-'+crypto.randomUUID(),ids=[...c.ids,nextId];
  await storePhoto(nextId,bytes);
  let changed:boolean;
  try{changed=await update(id,c.raw,ids)}catch(e){await env.BUCKET!.delete('creations/'+nextId+'.jpg');throw e;}
  if(!changed){await env.BUCKET!.delete('creations/'+nextId+'.jpg');return fail('La galerie a changé. Rechargez la page.',409);}
  return Response.json({photoIds:ids},{headers});
 }catch{return fail('Ajout impossible. Réessayez.',500);}
}
export async function PUT(request:Request){
 if(!await isAdmin())return fail('Accès réservé à Fred.',403);
 try{
  const {id,photoIds,previous}=await request.json() as {id:unknown;photoIds:unknown;previous:unknown};
  if(typeof id!=='string'||!await creationExists(id))return fail('Création introuvable.',404);
  const c=await current(id);
  if(JSON.stringify(previous)!==JSON.stringify(c.ids))return fail('La galerie a changé. Rechargez la page.',409);
  if(!Array.isArray(photoIds)||!photoIds.length||photoIds.length>MAX_PHOTOS||new Set(photoIds).size!==photoIds.length||!photoIds.every(x=>typeof x==='string'&&c.ids.includes(x)))return fail('Liste de photos invalide.');
  if(!await update(id,c.raw,photoIds))return fail('La galerie a changé. Rechargez la page.',409);
  // Keep the original file for existing links, and remove only newly added unused photos.
  await Promise.allSettled(c.ids.filter(x=>x!==id&&!photoIds.includes(x)).map(x=>env.BUCKET!.delete('creations/'+x+'.jpg')));
  return Response.json({photoIds},{headers});
 }catch{return fail('Modification impossible. Réessayez.',500);}
}
