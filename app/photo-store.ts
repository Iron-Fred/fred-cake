import {env} from 'cloudflare:workers';
import {type PhotoSets,items} from './creations';
export async function getPhotoSets():Promise<PhotoSets>{
 const {results}=await env.DB!.prepare('SELECT creation_id,photo_ids FROM creation_photo_sets').all<{creation_id:string;photo_ids:string}>();
 return Object.fromEntries(results.map(r=>[r.creation_id,JSON.parse(r.photo_ids)]));
}
export async function creationExists(id:string){
 return items.some(i=>i.id===id)||!!(await env.DB!.prepare('SELECT id FROM uploaded_creations WHERE id=?').bind(id).first());
}
export async function photoBytes(image:unknown){
 if(!(image instanceof File)||image.type!=='image/jpeg'||image.size>5_000_000||image.size<4)throw Error('Photo JPEG invalide ou trop volumineuse.');
 const b=new Uint8Array(await image.arrayBuffer());
 if(b[0]!==255||b[1]!==216||b[2]!==255||b[b.length-2]!==255||b[b.length-1]!==217)throw Error('Photo JPEG invalide.');
 return b;
}
export async function storePhoto(id:string,bytes:Uint8Array){
 await env.BUCKET!.put('creations/'+id+'.jpg',bytes,{httpMetadata:{contentType:'image/jpeg'}});
}
