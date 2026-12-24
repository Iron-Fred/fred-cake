import {env} from 'cloudflare:workers';
import {isAdmin} from '../../admin-auth';
import {categoryKey,getCategories} from '../../category-store';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store'};
const fail=(error:string,status=400)=>Response.json({error},{status,headers});
export async function POST(request:Request){
 if(!await isAdmin())return fail('Accès réservé à Fred.',403);
 if(!request.headers.get('content-type')?.includes('application/json'))return fail('Format invalide.');
 try{
  if(!env.DB)throw Error();
  const {name}=await request.json() as {name:unknown};
  if(typeof name!=='string')return fail('Saisissez un nom de catégorie.');
  const cleaned=name.trim().replace(/\s+/g,' ').normalize('NFC');
  if(!cleaned||cleaned.length>60)return fail('Le nom doit contenir entre 1 et 60 caractères.');
  const key=categoryKey(cleaned);
  if(key==='toutes'||(await getCategories()).some(c=>categoryKey(c)===key))return fail('Cette catégorie existe déjà ou ce nom est réservé.',409);
  const result=await env.DB.prepare('INSERT OR IGNORE INTO custom_categories (key,name,created_at) VALUES (?,?,?)').bind(key,cleaned,new Date().toISOString()).run();
  if(!result.meta.changes)return fail('Cette catégorie existe déjà.',409);
  return Response.json({ok:true,name:cleaned,categories:await getCategories()},{status:201,headers});
 }catch{return fail('Impossible d’ajouter la catégorie. Réessayez.',500);}
}
