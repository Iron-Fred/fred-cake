import {env} from 'cloudflare:workers';
import {isAdmin} from '../../admin-auth';
import {items,MAX_PHOTOS} from '../../creations';
import {getCategories} from '../../category-store';
import {getPhotoSets,photoBytes,storePhoto} from '../../photo-store';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'};
const validText=(title:unknown,comment:unknown)=>typeof title==='string'&&title.trim().length>0&&title.length<=120&&typeof comment==='string'&&comment.length<=2500;
const fail=(error:string,status=400)=>Response.json({error},{status,headers});
export async function GET(){
 try{
  if(!env.DB)throw Error();
  const {results}=await env.DB!.prepare('SELECT id,title,comment,category FROM creation_details').all<{id:string,title:string,comment:string,category:string|null}>();
  const {results:uploads}=await env.DB!.prepare('SELECT id,title,category,comment FROM uploaded_creations ORDER BY created_at DESC').all<{id:string,title:string,category:string,comment:string}>();
  const details=Object.fromEntries([...results.filter(r=>items.some(i=>i.id===r.id)),...uploads].map(r=>[r.id,{title:r.title,comment:r.comment,cat:r.category||items.find(i=>i.id===r.id)?.cat||'Autres'}]));
  const extra=uploads.map(r=>({id:r.id,title:r.title,cat:r.category,pos:'50% 50%'}));
  return Response.json({details,extra,photos:await getPhotoSets(),categories:await getCategories(),isAdmin:await isAdmin()},{headers});
 }catch{return fail('Les créations ne sont pas disponibles pour le moment.',503);}
}
export async function POST(request:Request){
 if(!await isAdmin())return fail('Accès réservé à Fred.',403);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return fail('Format invalide.');
 if(Number(request.headers.get('content-length')||0)>26_000_000)return fail('Photos trop volumineuses.',413);
 try{
  if(!env.DB||!env.BUCKET)throw Error();
  const form=await request.formData();
  const title=form.get('title'),comment=form.get('comment'),category=form.get('category'),images=form.getAll('image');
  if(!validText(title,comment)||typeof category!=='string'||!(await getCategories()).includes(category)||!images.length||images.length>MAX_PHOTOS)return fail('Renseignez le nom, la catégorie et 1 à 10 photos.');
  if(images.reduce((n,f)=>n+(f instanceof File?f.size:0),0)>25_000_000)return fail('Photos trop volumineuses.',413);
  let bytes:Uint8Array[];
  try{bytes=await Promise.all(images.map(photoBytes))}catch(e){return fail(e instanceof Error?e.message:'Photo invalide.')}
  const photoIds=images.map(()=> 'new-'+crypto.randomUUID()),id=photoIds[0],stored:string[]=[];
  try{
   for(let i=0;i<photoIds.length;i++){await storePhoto(photoIds[i],bytes[i]);stored.push(photoIds[i]);}
   await env.DB!.batch([
    env.DB!.prepare('INSERT INTO uploaded_creations (id,title,category,comment,created_at) VALUES (?,?,?,?,?)').bind(id,(title as string).trim(),category,(comment as string).trim(),new Date().toISOString()),
    env.DB!.prepare('INSERT INTO creation_photo_sets (creation_id,photo_ids) VALUES (?,?)').bind(id,JSON.stringify(photoIds))
   ]);
  }catch(e){await Promise.allSettled(stored.map(x=>env.BUCKET!.delete('creations/'+x+'.jpg')));throw e;}
  return Response.json({ok:true,photoIds,item:{id,title:(title as string).trim(),cat:category,pos:'50% 50%'},detail:{title:(title as string).trim(),comment:(comment as string).trim(),cat:category}},{headers,status:201});
 }catch{return fail('Publication impossible. Réessayez.',500);}
}
export async function PUT(request:Request){
 if(!await isAdmin())return fail('Accès réservé à Fred.',403);
 if(!request.headers.get('content-type')?.includes('application/json'))return fail('Format invalide.');
 try{
  const {id,title,comment,cat}=await request.json() as {id:unknown;title:unknown;comment:unknown;cat?:unknown};
  if(typeof id!=='string'||!validText(title,comment))return fail('Vérifiez le titre et le commentaire.');
  if(!env.DB)throw Error();
  const t=(title as string).trim(),c=(comment as string).trim();
  const base=items.find(x=>x.id===id);
  const existing=base?await env.DB!.prepare('SELECT category FROM creation_details WHERE id=?').bind(id).first<{category:string|null}>():await env.DB!.prepare('SELECT category FROM uploaded_creations WHERE id=?').bind(id).first<{category:string}>();
  const category=cat===undefined?(existing?.category||base?.cat):cat;
  if(typeof category!=='string'||!(await getCategories()).includes(category))return fail('Sélectionnez une catégorie valide.');
  if(base){
    await env.DB!.prepare('INSERT INTO creation_details (id,title,comment,category,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,comment=excluded.comment,category=excluded.category,updated_at=excluded.updated_at').bind(id,t,c,category,new Date().toISOString()).run();
  }else if(/^new-[0-9a-f-]{36}$/.test(id)){
    const result=await env.DB!.prepare('UPDATE uploaded_creations SET title=?,comment=?,category=? WHERE id=?').bind(t,c,category,id).run();
    if(!result.meta.changes)return fail('Création introuvable.',404);
  }else return fail('Création introuvable.',404);
  return Response.json({ok:true,title:t,comment:c,cat:category},{headers});
 }catch{return fail('Enregistrement impossible. Réessayez.',500);}
}
